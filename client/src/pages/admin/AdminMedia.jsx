import { useEffect, useState } from 'react';
import { Upload, Search, Trash2, Copy, AlertTriangle } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';

export default function AdminMedia() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/media', { params: { search: search || undefined } });
      setItems(data.items || []);
    } catch {
      toast.error('Failed to load media library');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      const formData = new FormData();
      files.forEach((f) => formData.append('files', f));
      formData.append('folder', 'library');
      await api.post('/admin/media/upload', formData);
      toast.success(`Uploaded ${files.length} image(s)`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (asset) => {
    try {
      // Check dependencies first
      const usageRes = await api.get(`/admin/media/${asset._id}/usage`);
      const deps = usageRes.data.dependencies || [];

      if (deps.length > 0) {
        const confirmForce = window.confirm(
          `WARNING: This image is currently used in:\n- ${deps.join('\n- ')}\n\nDeleting it may leave broken images in those sections. Delete anyway?`
        );
        if (!confirmForce) return;
        await api.delete(`/admin/media/${asset._id}?force=true`);
      } else {
        if (!window.confirm(`Permanently delete "${asset.originalName}"?`)) return;
        await api.delete(`/admin/media/${asset._id}`);
      }
      toast.success('Image deleted');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const copyUrl = (url) => {
    navigator.clipboard.writeText(url);
    toast.success('Image URL copied to clipboard');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-[#09090B]">Media Library</h1>
          <p className="text-sm text-zinc-500">
            Upload, preview, reuse, and safely manage images across the website.
          </p>
        </div>

        <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-red-700 hover:bg-red-600 text-white text-sm font-semibold">
          <Upload className="w-4 h-4" />
          {uploading ? 'Uploading...' : 'Upload Images'}
          <input
            type="file"
            multiple
            accept="image/*"
            className="hidden"
            disabled={uploading}
            onChange={handleUpload}
          />
        </label>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && load()}
            placeholder="Search by filename or folder..."
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-white border border-zinc-300 text-sm"
          />
        </div>
        <button
          type="button"
          onClick={load}
          className="px-4 py-2 rounded-lg bg-[#09090B] text-white text-sm font-semibold"
        >
          Search
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-zinc-500 py-8">Loading media assets...</p>
      ) : items.length === 0 ? (
        <div className="p-12 rounded-2xl bg-white border border-dashed border-zinc-300 text-center text-sm text-zinc-500">
          No media assets uploaded yet.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((asset) => (
            <div key={asset._id} className="rounded-xl bg-white border border-zinc-200 overflow-hidden shadow-sm">
              <div className="aspect-[4/3] bg-zinc-100">
                <img src={asset.url} alt={asset.originalName} className="w-full h-full object-cover" />
              </div>
              <div className="p-3 space-y-2">
                <p className="text-xs font-medium text-zinc-800 truncate" title={asset.originalName}>
                  {asset.originalName}
                </p>
                <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
                  <span>{Math.round(asset.size / 1024)} KB</span>
                  <span>{asset.storageProvider}</span>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => copyUrl(asset.url)}
                    className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded border border-zinc-200 text-xs font-medium hover:bg-zinc-50"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy URL
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(asset)}
                    className="p-1.5 rounded border border-red-200 text-red-600 hover:bg-red-50"
                    title="Delete with dependency check"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
