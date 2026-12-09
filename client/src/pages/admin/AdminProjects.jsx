import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Image as ImageIcon, X } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';
import MediaPickerModal from './MediaPickerModal';

const emptyForm = {
  type: 'project',
  title: '',
  description: '',
  domain: 'AI & Machine Learning',
  technologiesText: '',
  contributorsText: '',
  imageUrl: '',
  githubUrl: '',
  liveUrl: '',
  awardOrRecognition: '',
  date: new Date().toISOString().slice(0, 10),
  isFeatured: false,
  isPublished: true,
};

export default function AdminProjects() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [pickerOpen, setPickerOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/projects');
      setItems(data.items || []);
    } catch {
      toast.error('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openEdit = (p) => {
    setEditing(p._id);
    setForm({
      type: p.type || 'project',
      title: p.title || '',
      description: p.description || '',
      domain: p.domain || '',
      technologiesText: (p.technologies || []).join(', '),
      contributorsText: (p.contributors || []).join(', '),
      imageUrl: p.imageUrl || '',
      githubUrl: p.githubUrl || '',
      liveUrl: p.liveUrl || '',
      awardOrRecognition: p.awardOrRecognition || '',
      date: p.date ? p.date.slice(0, 10) : '',
      isFeatured: Boolean(p.isFeatured),
      isPublished: p.isPublished !== false,
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        technologies: form.technologiesText.split(',').map((s) => s.trim()).filter(Boolean),
        contributors: form.contributorsText.split(',').map((s) => s.trim()).filter(Boolean),
      };
      if (editing === 'new') {
        await api.post('/admin/projects', payload);
        toast.success('Item created');
      } else {
        await api.put(`/admin/projects/${editing}`, payload);
        toast.success('Item updated');
      }
      setEditing(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    }
  };

  const handleDelete = async (p) => {
    if (!window.confirm(`Delete "${p.title}"?`)) return;
    try {
      await api.delete(`/admin/projects/${p._id}`);
      toast.success('Deleted');
      load();
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-[#09090B]">Projects &amp; Achievements</h1>
          <p className="text-sm text-zinc-500">Showcase member-built projects, hackathon wins, and research milestones.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing('new');
            setForm(emptyForm);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-red-700 hover:bg-red-600 text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" />
          Add Project / Achievement
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="p-6 rounded-2xl bg-white border border-zinc-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
            <h2 className="font-display font-bold text-lg">
              {editing === 'new' ? 'Create Entry' : 'Edit Entry'}
            </h2>
            <button type="button" onClick={() => setEditing(null)} className="text-zinc-500">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
              >
                <option value="project">Project</option>
                <option value="achievement">Achievement</option>
              </select>
            </div>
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
            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">Domain</label>
              <input
                type="text"
                value={form.domain}
                onChange={(e) => setForm({ ...form, domain: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">Description *</label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Technologies (comma-separated)"
              value={form.technologiesText}
              onChange={(e) => setForm({ ...form, technologiesText: e.target.value })}
              className="px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
            <input
              type="text"
              placeholder="Contributors (comma-separated)"
              value={form.contributorsText}
              onChange={(e) => setForm({ ...form, contributorsText: e.target.value })}
              className="px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
            <input
              type="url"
              placeholder="GitHub URL (Optional)"
              value={form.githubUrl}
              onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
              className="px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
            <input
              type="url"
              placeholder="Live Demo URL (Optional)"
              value={form.liveUrl}
              onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
              className="px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Award or Recognition (Optional)"
              value={form.awardOrRecognition}
              onChange={(e) => setForm({ ...form, awardOrRecognition: e.target.value })}
              className="px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
          </div>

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

          <div className="flex gap-6">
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
              Featured
            </label>
          </div>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded-lg border border-zinc-300 text-sm font-semibold">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-red-700 hover:bg-red-600 text-white text-sm font-semibold">
              Save
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-sm">
        {loading ? (
          <p className="p-6 text-sm text-zinc-500">Loading...</p>
        ) : items.length === 0 ? (
          <p className="p-8 text-center text-sm text-zinc-500">No projects or achievements yet.</p>
        ) : (
          <div className="divide-y divide-zinc-100">
            {items.map((p) => (
              <div key={p._id} className="p-5 flex items-center justify-between gap-4">
                <div>
                  <span className="px-2 py-0.5 rounded bg-red-50 text-red-700 text-[10px] font-mono uppercase font-semibold">
                    {p.type}
                  </span>
                  <h3 className="font-display font-bold text-[#09090B] mt-1">{p.title}</h3>
                  <p className="text-xs text-zinc-500 line-clamp-1">{p.description}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button type="button" onClick={() => openEdit(p)} className="p-2 rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => handleDelete(p)} className="p-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50">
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
        folder="projects"
        onSelect={(url) => setForm((f) => ({ ...f, imageUrl: url }))}
      />
    </div>
  );
}
