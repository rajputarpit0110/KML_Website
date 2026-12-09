import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Pin, Eye, EyeOff, Image as ImageIcon, X } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';
import MediaPickerModal from './MediaPickerModal';

const CATEGORIES = ['Workshop', 'Recruitment', 'Hackathon', 'Technical Session', 'Club Update', 'General'];

const emptyForm = {
  title: '',
  message: '',
  imageUrl: '',
  category: 'General',
  date: new Date().toISOString().slice(0, 10),
  links: [],
  isFeatured: false,
  isPinned: false,
  isPublished: true,
  publishAt: '',
  expiresAt: '',
};

export default function AdminAnnouncements() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [pickerOpen, setPickerOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/announcements');
      setItems(data.items || []);
    } catch {
      toast.error('Failed to load announcements');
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

  const openEdit = (item) => {
    setEditing(item._id);
    setForm({
      title: item.title || '',
      message: item.message || '',
      imageUrl: item.imageUrl || '',
      category: item.category || 'General',
      date: item.date ? item.date.slice(0, 10) : '',
      links: item.links || [],
      isFeatured: Boolean(item.isFeatured),
      isPinned: Boolean(item.isPinned),
      isPublished: item.isPublished !== false,
      publishAt: item.publishAt ? item.publishAt.slice(0, 16) : '',
      expiresAt: item.expiresAt ? item.expiresAt.slice(0, 16) : '',
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        publishAt: form.publishAt || null,
        expiresAt: form.expiresAt || null,
        links: form.links.filter((l) => l.label.trim() && l.url.trim()),
      };
      if (editing === 'new') {
        await api.post('/admin/announcements', payload);
        toast.success('Announcement created');
      } else {
        await api.put(`/admin/announcements/${editing}`, payload);
        toast.success('Announcement updated');
      }
      setEditing(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete announcement "${item.title}"?`)) return;
    try {
      await api.delete(`/admin/announcements/${item._id}`);
      toast.success('Announcement deleted');
      load();
    } catch {
      toast.error('Delete failed');
    }
  };

  const togglePublish = async (item) => {
    try {
      await api.put(`/admin/announcements/${item._id}`, { isPublished: !item.isPublished });
      toast.success(item.isPublished ? 'Unpublished' : 'Published');
      load();
    } catch {
      toast.error('Update failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-[#09090B]">Announcements</h1>
          <p className="text-sm text-zinc-500">Publish, pin, schedule, and attach links or images.</p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-red-700 hover:bg-red-600 text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" />
          New Announcement
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="p-6 rounded-2xl bg-white border border-zinc-200 shadow-sm space-y-5"
        >
          <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
            <h2 className="font-display font-bold text-lg">
              {editing === 'new' ? 'Create Announcement' : 'Edit Announcement'}
            </h2>
            <button type="button" onClick={() => setEditing(null)} className="text-zinc-500 hover:text-zinc-900">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-sm"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">Date</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-sm"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">Message *</label>
            <textarea
              rows={4}
              required
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
          </div>

          {/* Image Picker */}
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              placeholder="Optional image URL"
              className="flex-1 min-w-[220px] px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-900 text-white text-xs font-semibold"
            >
              <ImageIcon className="w-4 h-4" /> Choose / Upload Image
            </button>
          </div>

          {/* Multiple Links */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase text-zinc-600">External Links</label>
              <button
                type="button"
                onClick={() => setForm({ ...form, links: [...form.links, { label: '', url: '' }] })}
                className="text-xs font-semibold text-red-700 hover:underline"
              >
                + Add Link
              </button>
            </div>
            {form.links.map((lnk, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Link label (e.g. Register Now)"
                  value={lnk.label}
                  onChange={(e) => {
                    const next = [...form.links];
                    next[idx] = { ...next[idx], label: e.target.value };
                    setForm({ ...form, links: next });
                  }}
                  className="w-1/3 px-3 py-2 rounded-lg border border-zinc-300 text-sm"
                />
                <input
                  type="url"
                  placeholder="https://..."
                  value={lnk.url}
                  onChange={(e) => {
                    const next = [...form.links];
                    next[idx] = { ...next[idx], url: e.target.value };
                    setForm({ ...form, links: next });
                  }}
                  className="flex-1 px-3 py-2 rounded-lg border border-zinc-300 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setForm({ ...form, links: form.links.filter((_, i) => i !== idx) })}
                  className="px-2.5 text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Scheduling & Toggles */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">
                Schedule Publish At (Optional)
              </label>
              <input
                type="datetime-local"
                value={form.publishAt}
                onChange={(e) => setForm({ ...form, publishAt: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">
                Expiry Date (Optional)
              </label>
              <input
                type="datetime-local"
                value={form.expiresAt}
                onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-2">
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
                checked={form.isPinned}
                onChange={(e) => setForm({ ...form, isPinned: e.target.checked })}
              />
              Pin to Top
            </label>
            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
              />
              Featured Highlight
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-2">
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
              Save Announcement
            </button>
          </div>
        </form>
      )}

      {/* List */}
      <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-sm">
        {loading ? (
          <p className="p-6 text-sm text-zinc-500">Loading...</p>
        ) : items.length === 0 ? (
          <p className="p-8 text-center text-sm text-zinc-500">No announcements yet.</p>
        ) : (
          <div className="divide-y divide-zinc-100">
            {items.map((item) => (
              <div key={item._id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-red-50 text-red-700 text-[11px] font-mono font-semibold">
                      {item.category}
                    </span>
                    {item.isPinned && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono text-amber-600">
                        <Pin className="w-3 h-3" /> Pinned
                      </span>
                    )}
                    <span
                      className={`text-[11px] font-mono ${
                        item.isPublished ? 'text-emerald-600' : 'text-zinc-400'
                      }`}
                    >
                      {item.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-[#09090B]">{item.title}</h3>
                  <p className="text-xs text-zinc-500 line-clamp-2">{item.message}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => togglePublish(item)}
                    className="p-2 rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50"
                    title={item.isPublished ? 'Unpublish' : 'Publish'}
                  >
                    {item.isPublished ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="p-2 rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50"
                    title="Edit"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    className="p-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <MediaPickerModal
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        folder="announcements"
        onSelect={(url) => setForm((f) => ({ ...f, imageUrl: url }))}
      />
    </div>
  );
}
