import { useEffect, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Star,
  Images,
  Upload,
  ArrowUp,
  ArrowDown,
  X,
  CheckCircle,
  Image as ImageIcon,
} from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';
import MediaPickerModal from './MediaPickerModal';

const EVENT_CATEGORIES = ['Workshop', 'Hackathon', 'Seminar', 'Competition', 'Bootcamp', 'Meetup', 'Other'];
const EVENT_STATUSES = ['Upcoming', 'Registrations Open', 'Registration Closed', 'Completed', 'Cancelled'];

const emptyForm = {
  title: '',
  shortDescription: '',
  fullDescription: '',
  category: 'Workshop',
  date: new Date().toISOString().slice(0, 10),
  startTime: '',
  endTime: '',
  venue: '',
  isOnline: false,
  meetingLink: '',
  registrationUrl: '',
  registrationDeadline: '',
  status: 'Upcoming',
  isFeatured: false,
  isPublished: true,
  coverImageUrl: '',
};

export default function AdminEvents() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [pickerOpen, setPickerOpen] = useState(false);

  // Gallery Manager modal state
  const [galleryEvent, setGalleryEvent] = useState(null);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/events');
      setItems(data.items || []);
      if (galleryEvent) {
        const updated = (data.items || []).find((e) => e._id === galleryEvent._id);
        if (updated) setGalleryEvent(updated);
      }
    } catch {
      toast.error('Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openNew = () => {
    setEditing('new');
    setForm(emptyForm);
  };

  const openEdit = (evt) => {
    setEditing(evt._id);
    setForm({
      title: evt.title || '',
      shortDescription: evt.shortDescription || '',
      fullDescription: evt.fullDescription || '',
      category: evt.category || 'Workshop',
      date: evt.date ? evt.date.slice(0, 10) : '',
      startTime: evt.startTime || '',
      endTime: evt.endTime || '',
      venue: evt.venue || '',
      isOnline: Boolean(evt.isOnline),
      meetingLink: evt.meetingLink || '',
      registrationUrl: evt.registrationUrl || '',
      registrationDeadline: evt.registrationDeadline ? evt.registrationDeadline.slice(0, 10) : '',
      status: evt.status || 'Upcoming',
      isFeatured: Boolean(evt.isFeatured),
      isPublished: evt.isPublished !== false,
      coverImageUrl: evt.coverImageUrl || '',
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        registrationDeadline: form.registrationDeadline || null,
      };
      if (editing === 'new') {
        await api.post('/admin/events', payload);
        toast.success('Event created');
      } else {
        await api.put(`/admin/events/${editing}`, payload);
        toast.success('Event updated');
      }
      setEditing(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    }
  };

  const handleDelete = async (evt) => {
    if (!window.confirm(`Delete event "${evt.title}" and its gallery?`)) return;
    try {
      await api.delete(`/admin/events/${evt._id}`);
      toast.success('Event deleted');
      load();
    } catch {
      toast.error('Delete failed');
    }
  };

  const toggleFeatured = async (evt) => {
    try {
      await api.put(`/admin/events/${evt._id}`, { isFeatured: !evt.isFeatured });
      toast.success(evt.isFeatured ? 'Removed from Popular Events' : 'Marked as Popular Event');
      load();
    } catch {
      toast.error('Update failed');
    }
  };

  // Unlimited multi-image upload
  const handleUploadGallery = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0 || !galleryEvent) return;
    setUploadingPhotos(true);
    try {
      const formData = new FormData();
      files.forEach((f) => formData.append('images', f));
      const { data } = await api.post(`/admin/events/${galleryEvent._id}/images`, formData);
      setGalleryEvent(data.event);
      toast.success(`Uploaded ${files.length} photo(s)!`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploadingPhotos(false);
    }
  };

  const handleRemovePhoto = async (imageId) => {
    if (!galleryEvent) return;
    try {
      const { data } = await api.delete(`/admin/events/${galleryEvent._id}/images/${imageId}`);
      setGalleryEvent(data.event);
      toast.success('Photo removed');
      load();
    } catch {
      toast.error('Failed to remove photo');
    }
  };

  const handleMovePhoto = async (idx, dir) => {
    if (!galleryEvent) return;
    const imgs = [...(galleryEvent.images || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= imgs.length) return;
    [imgs[idx], imgs[targetIdx]] = [imgs[targetIdx], imgs[idx]];
    try {
      const { data } = await api.put(`/admin/events/${galleryEvent._id}/images/reorder`, {
        images: imgs.map((im, i) => ({ _id: im._id, caption: im.caption || '', order: i })),
      });
      setGalleryEvent(data.event);
      load();
    } catch {
      toast.error('Reorder failed');
    }
  };

  const handleCaptionBlur = async (imgId, caption) => {
    if (!galleryEvent) return;
    const imgs = [...(galleryEvent.images || [])].map((im) =>
      im._id === imgId ? { ...im, caption } : im
    );
    try {
      const { data } = await api.put(`/admin/events/${galleryEvent._id}/images/reorder`, {
        images: imgs.map((im, i) => ({ _id: im._id, caption: im.caption || '', order: i })),
      });
      setGalleryEvent(data.event);
    } catch {
      toast.error('Caption save failed');
    }
  };

  const handleSetCover = async (url) => {
    if (!galleryEvent) return;
    try {
      const { data } = await api.put(`/admin/events/${galleryEvent._id}`, { coverImageUrl: url });
      setGalleryEvent(data.item);
      toast.success('Cover image updated');
      load();
    } catch {
      toast.error('Failed to set cover image');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-[#09090B]">Events &amp; Galleries</h1>
          <p className="text-sm text-zinc-500">
            Create unlimited events, toggle Popular status, and upload unlimited event photographs.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-red-700 hover:bg-red-600 text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" />
          Create Event
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="p-6 rounded-2xl bg-white border border-zinc-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
            <h2 className="font-display font-bold text-lg">
              {editing === 'new' ? 'Create Event' : 'Edit Event'}
            </h2>
            <button type="button" onClick={() => setEditing(null)} className="text-zinc-500">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2">
              <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">Event Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-sm"
              >
                {EVENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">Date *</label>
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">Start Time</label>
              <input
                type="text"
                placeholder="e.g. 10:00 AM"
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">End Time</label>
              <input
                type="text"
                placeholder="e.g. 04:00 PM"
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-sm"
              >
                {EVENT_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">Venue</label>
              <input
                type="text"
                placeholder="e.g. Auditorium / Block C"
                value={form.venue}
                onChange={(e) => setForm({ ...form, venue: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">Registration URL</label>
              <input
                type="url"
                placeholder="https://..."
                value={form.registrationUrl}
                onChange={(e) => setForm({ ...form, registrationUrl: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">Short Description *</label>
            <textarea
              rows={2}
              required
              value={form.shortDescription}
              onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">Full Description</label>
            <textarea
              rows={4}
              value={form.fullDescription}
              onChange={(e) => setForm({ ...form, fullDescription: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={form.coverImageUrl}
              onChange={(e) => setForm({ ...form, coverImageUrl: e.target.value })}
              placeholder="Cover Image URL"
              className="flex-1 min-w-[220px] px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-900 text-white text-xs font-semibold"
            >
              <ImageIcon className="w-4 h-4" /> Choose / Upload Cover
            </button>
          </div>

          <div className="flex flex-wrap gap-6 pt-1">
            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
              />
              Published
            </label>
            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
              />
              Featured / Popular Event
            </label>
            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.isOnline}
                onChange={(e) => setForm({ ...form, isOnline: e.target.checked })}
              />
              Online Event
            </label>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 rounded-lg border border-zinc-300 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-red-700 hover:bg-red-600 text-white text-sm font-semibold"
            >
              Save Event
            </button>
          </div>
        </form>
      )}

      {/* Events List */}
      <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-sm">
        {loading ? (
          <p className="p-6 text-sm text-zinc-500">Loading events...</p>
        ) : items.length === 0 ? (
          <p className="p-8 text-center text-sm text-zinc-500">No events created yet.</p>
        ) : (
          <div className="divide-y divide-zinc-100">
            {items.map((evt) => (
              <div key={evt._id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  {evt.coverImageUrl ? (
                    <img
                      src={evt.coverImageUrl}
                      alt={evt.title}
                      className="w-16 h-16 rounded-xl object-cover border border-zinc-200 shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-zinc-100 border border-zinc-200 flex items-center justify-center shrink-0 text-zinc-400">
                      <Images className="w-6 h-6" />
                    </div>
                  )}
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-red-50 text-red-700 text-[11px] font-mono font-semibold">
                        {evt.category}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-zinc-100 text-zinc-700 text-[11px] font-medium">
                        {evt.status}
                      </span>
                      <span className="text-xs font-mono text-zinc-500">
                        {new Date(evt.date).toLocaleDateString('en-IN')}
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-[#09090B]">{evt.title}</h3>
                    <p className="text-xs text-zinc-500">
                      {evt.images?.length || 0} gallery photo(s)
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setGalleryEvent(evt)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#09090B] hover:bg-red-700 text-white text-xs font-semibold transition-colors"
                  >
                    <Images className="w-3.5 h-3.5" />
                    Manage Photos ({evt.images?.length || 0})
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFeatured(evt)}
                    className={`p-2 rounded-lg border ${
                      evt.isFeatured
                        ? 'bg-amber-50 border-amber-300 text-amber-600'
                        : 'border-zinc-200 text-zinc-500 hover:bg-zinc-50'
                    }`}
                    title="Toggle Popular / Featured"
                  >
                    <Star className={`w-4 h-4 ${evt.isFeatured ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(evt)}
                    className="p-2 rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50"
                    title="Edit Event"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(evt)}
                    className="p-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                    title="Delete Event"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Unlimited Event Gallery Manager Modal */}
      {galleryEvent && (
        <div className="fixed inset-0 z-[75] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col border border-zinc-200 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-display font-bold text-[#09090B]">
                  Photo Gallery — {galleryEvent.title}
                </h3>
                <p className="text-xs text-zinc-500">
                  Upload unlimited photographs, reorder them, edit captions, or set the cover image.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setGalleryEvent(null)}
                className="p-2 rounded-lg text-zinc-500 hover:bg-zinc-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 border-b border-zinc-100 flex items-center justify-between gap-4 bg-[#FAFAFA]">
              <span className="text-xs font-mono text-zinc-600">
                Total Photos: <strong>{galleryEvent.images?.length || 0}</strong>
              </span>
              <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-red-700 hover:bg-red-600 text-white text-xs font-semibold">
                <Upload className="w-4 h-4" />
                {uploadingPhotos ? 'Uploading...' : 'Upload Multiple Photos'}
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  className="hidden"
                  disabled={uploadingPhotos}
                  onChange={handleUploadGallery}
                />
              </label>
            </div>

            <div className="p-6 overflow-y-auto flex-1">
              {!galleryEvent.images || galleryEvent.images.length === 0 ? (
                <div className="py-12 text-center text-sm text-zinc-500 border border-dashed border-zinc-300 rounded-xl">
                  No photographs uploaded yet. Click &quot;Upload Multiple Photos&quot; to add images.
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[...galleryEvent.images]
                    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
                    .map((img, idx, arr) => {
                      const isCover = galleryEvent.coverImageUrl === img.url;
                      return (
                        <div
                          key={img._id}
                          className={`rounded-xl border overflow-hidden bg-white ${
                            isCover ? 'border-red-600 ring-2 ring-red-600/20' : 'border-zinc-200'
                          }`}
                        >
                          <div className="relative h-40 bg-zinc-100">
                            <img src={img.url} alt={img.caption || 'Event photo'} className="w-full h-full object-cover" />
                            {isCover && (
                              <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-red-700 text-white text-[10px] font-mono uppercase">
                                Cover
                              </span>
                            )}
                          </div>
                          <div className="p-3 space-y-2.5">
                            <input
                              type="text"
                              defaultValue={img.caption || ''}
                              onBlur={(e) => handleCaptionBlur(img._id, e.target.value)}
                              placeholder="Add optional caption..."
                              className="w-full px-2.5 py-1.5 rounded border border-zinc-200 text-xs"
                            />
                            <div className="flex items-center justify-between gap-1">
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() => handleMovePhoto(idx, -1)}
                                  className="p-1.5 rounded border border-zinc-200 disabled:opacity-30 hover:bg-zinc-50"
                                  title="Move Left / Up"
                                >
                                  <ArrowUp className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === arr.length - 1}
                                  onClick={() => handleMovePhoto(idx, 1)}
                                  className="p-1.5 rounded border border-zinc-200 disabled:opacity-30 hover:bg-zinc-50"
                                  title="Move Right / Down"
                                >
                                  <ArrowDown className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <div className="flex items-center gap-1">
                                {!isCover && (
                                  <button
                                    type="button"
                                    onClick={() => handleSetCover(img.url)}
                                    className="inline-flex items-center gap-1 px-2 py-1 rounded border border-zinc-200 text-[11px] font-medium hover:bg-zinc-50"
                                  >
                                    <CheckCircle className="w-3 h-3 text-red-700" /> Set Cover
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleRemovePhoto(img._id)}
                                  className="p-1.5 rounded border border-red-200 text-red-600 hover:bg-red-50"
                                  title="Remove Photo"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <MediaPickerModal
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        folder="events"
        onSelect={(url) => setForm((f) => ({ ...f, coverImageUrl: url }))}
      />
    </div>
  );
}
