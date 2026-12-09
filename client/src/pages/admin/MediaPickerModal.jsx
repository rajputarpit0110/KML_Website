import { useEffect, useState } from 'react';
import { X, Upload, Check, Search } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';
import ImageCropModal from '../../components/admin/ImageCropModal';

/**
 * crop (optional): { aspect = 1, shape = 'round' | 'rect', outputSize = 800 }
 * When set, a new upload or a picked library image opens the cropper first.
 */
export default function MediaPickerModal({ isOpen, onClose, onSelect, folder = 'general', crop }) {
  const toast = useToast();
  const [assets, setAssets] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [cropTarget, setCropTarget] = useState(null); // { src, name, revoke?, original? }

  const closeCropper = () => {
    if (cropTarget?.revoke) URL.revokeObjectURL(cropTarget.src);
    setCropTarget(null);
  };

  const uploadFiles = async (files) => {
    const formData = new FormData();
    files.forEach((f) => formData.append('files', f));
    formData.append('folder', folder);
    const { data } = await api.post('/admin/media/upload', formData);
    return data;
  };

  const handleCropped = async (blob) => {
    setUploading(true);
    try {
      const base = (cropTarget?.name || 'photo').replace(/\.[^.]+$/, '');
      const file = new File([blob], `${base}-cropped.jpg`, { type: 'image/jpeg' });
      const data = await uploadFiles([file]);
      if (!data.items?.[0]?.url) throw new Error('Upload failed');
      toast.success('Photo cropped and uploaded!');
      onSelect(data.items[0].url);
      closeCropper();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  // "Use original": a library image is selected as-is; a fresh file is uploaded uncropped
  const handleSkipCrop = async () => {
    if (cropTarget?.file) {
      setUploading(true);
      try {
        const data = await uploadFiles([cropTarget.file]);
        onSelect(data.items[0].url);
        toast.success('Image uploaded!');
      } catch (err) {
        toast.error(err.response?.data?.message || 'Upload failed');
        setUploading(false);
        return;
      }
      setUploading(false);
    } else if (cropTarget?.original) {
      onSelect(cropTarget.original);
    }
    closeCropper();
    onClose();
  };

  const loadMedia = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/media', { params: { search: search || undefined } });
      setAssets(data.items || []);
    } catch {
      toast.error('Failed to load media library');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) loadMedia();
  }, [isOpen]);

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;
    if (crop && files.length === 1) {
      const file = files[0];
      setCropTarget({ src: URL.createObjectURL(file), name: file.name, revoke: true, file });
      return;
    }
    setUploading(true);
    try {
      const data = await uploadFiles(files);
      toast.success('Image uploaded!');
      if (data.items?.length === 1) {
        onSelect(data.items[0].url);
        onClose();
      } else {
        loadMedia();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[85vh] flex flex-col border border-zinc-200 shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
          <h3 className="text-lg font-display font-bold text-[#09090B]">
            Select or Upload Image
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-zinc-500 hover:bg-zinc-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 border-b border-zinc-100 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && loadMedia()}
              placeholder="Search uploaded images..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-zinc-300 text-sm"
            />
          </div>

          <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-700 hover:bg-red-600 text-white text-xs font-semibold">
            <Upload className="w-4 h-4" />
            {uploading ? 'Uploading...' : 'Upload New'}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={uploading}
              onChange={handleUpload}
            />
          </label>
        </div>

        <div className="p-5 overflow-y-auto flex-1">
          {loading ? (
            <p className="text-center text-sm text-zinc-500 py-10">Loading media...</p>
          ) : assets.length === 0 ? (
            <p className="text-center text-sm text-zinc-500 py-10">
              No images in library yet. Click &quot;Upload New&quot; above.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {assets.map((asset) => (
                <button
                  key={asset._id}
                  type="button"
                  onClick={() => {
                    if (crop) {
                      setCropTarget({ src: asset.url, name: asset.originalName, original: asset.url });
                      return;
                    }
                    onSelect(asset.url);
                    onClose();
                  }}
                  className="group relative aspect-square rounded-xl overflow-hidden border border-zinc-200 hover:border-red-700 focus:outline-none"
                >
                  <img
                    src={asset.url}
                    alt={asset.altText || asset.originalName}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-red-700 text-white text-xs font-semibold">
                      <Check className="w-3.5 h-3.5" /> Select
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <ImageCropModal
        isOpen={!!cropTarget}
        src={cropTarget?.src}
        aspect={crop?.aspect ?? 1}
        shape={crop?.shape ?? 'round'}
        outputSize={crop?.outputSize ?? 800}
        busy={uploading}
        onCancel={closeCropper}
        onConfirm={handleCropped}
        onSkip={handleSkipCrop}
      />
    </div>
  );
}
