import { useEffect, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  ArrowUp,
  ArrowDown,
  Power,
  Image as ImageIcon,
  X,
} from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';
import DynamicIcon from '../../components/common/DynamicIcon';
import MediaPickerModal from './MediaPickerModal';

const ICON_OPTIONS = [
  'Brain',
  'Globe',
  'GitBranch',
  'Trophy',
  'BarChart3',
  'Network',
  'Smartphone',
  'Cpu',
  'Code2',
  'Database',
  'Terminal',
  'Shield',
  'Layers',
  'Sparkles',
];

const emptyForm = {
  name: '',
  shortDescription: '',
  fullDescription: '',
  iconName: 'Cpu',
  imageUrl: '',
  technologiesText: '',
  isActive: true,
};

export default function AdminDomains() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [pickerOpen, setPickerOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/domains');
      setItems(data.items || []);
    } catch {
      toast.error('Failed to load domains');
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

  const openEdit = (d) => {
    setEditing(d._id);
    setForm({
      name: d.name || '',
      shortDescription: d.shortDescription || '',
      fullDescription: d.fullDescription || '',
      iconName: d.iconName || 'Cpu',
      imageUrl: d.imageUrl || '',
      technologiesText: (d.technologies || []).join(', '),
      isActive: d.isActive !== false,
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: form.name,
        shortDescription: form.shortDescription,
        fullDescription: form.fullDescription,
        iconName: form.iconName,
        imageUrl: form.imageUrl,
        isActive: form.isActive,
        technologies: form.technologiesText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      };
      if (editing === 'new') {
        await api.post('/admin/domains', payload);
        toast.success('Domain added');
      } else {
        await api.put(`/admin/domains/${editing}`, payload);
        toast.success('Domain updated');
      }
      setEditing(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    }
  };

  const handleDelete = async (d) => {
    if (!window.confirm(`Delete domain "${d.name}"?`)) return;
    try {
      await api.delete(`/admin/domains/${d._id}`);
      toast.success('Domain deleted');
      load();
    } catch {
      toast.error('Delete failed');
    }
  };

  const toggleActive = async (d) => {
    try {
      await api.put(`/admin/domains/${d._id}`, { isActive: !d.isActive });
      toast.success(d.isActive ? 'Domain deactivated' : 'Domain activated');
      load();
    } catch {
      toast.error('Update failed');
    }
  };

  const moveDomain = async (idx, dir) => {
    const next = [...items];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setItems(next);
    try {
      await api.put('/admin/domains/reorder', { orderedIds: next.map((d) => d._id) });
      toast.success('Domain order updated');
    } catch {
      toast.error('Reorder failed');
      load();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-[#09090B]">Technical Domains</h1>
          <p className="text-sm text-zinc-500">
            Add unlimited technical domains, reorder them, customize icons, or toggle visibility.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-red-700 hover:bg-red-600 text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" />
          Add Domain
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="p-6 rounded-2xl bg-white border border-zinc-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
            <h2 className="font-display font-bold text-lg">
              {editing === 'new' ? 'Add Domain' : 'Edit Domain'}
            </h2>
            <button type="button" onClick={() => setEditing(null)} className="text-zinc-500">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">Domain Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">Icon</label>
              <select
                value={form.iconName}
                onChange={(e) => setForm({ ...form, iconName: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
              >
                {ICON_OPTIONS.map((ic) => (
                  <option key={ic} value={ic}>{ic}</option>
                ))}
              </select>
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
              rows={3}
              value={form.fullDescription}
              onChange={(e) => setForm({ ...form, fullDescription: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">
              Technologies (comma-separated)
            </label>
            <input
              type="text"
              placeholder="Python, PyTorch, Scikit-learn, LangChain"
              value={form.technologiesText}
              onChange={(e) => setForm({ ...form, technologiesText: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              placeholder="Optional domain image URL"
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

          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            Active on public website
          </label>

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
              Save Domain
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-sm">
        {loading ? (
          <p className="p-6 text-sm text-zinc-500">Loading domains...</p>
        ) : items.length === 0 ? (
          <p className="p-8 text-center text-sm text-zinc-500">No domains yet.</p>
        ) : (
          <div className="divide-y divide-zinc-100">
            {items.map((d, idx) => (
              <div key={d._id} className="p-4 sm:p-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-red-50 text-red-700 flex items-center justify-center shrink-0">
                    <DynamicIcon name={d.iconName} className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-display font-bold text-[#09090B] truncate">{d.name}</h3>
                      {!d.isActive && (
                        <span className="px-2 py-0.5 rounded bg-zinc-100 text-zinc-500 text-[10px] font-mono">
                          INACTIVE
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-500 truncate">{d.shortDescription}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveDomain(idx, -1)}
                    className="p-2 rounded-lg border border-zinc-200 disabled:opacity-30 hover:bg-zinc-50"
                    title="Move Up"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === items.length - 1}
                    onClick={() => moveDomain(idx, 1)}
                    className="p-2 rounded-lg border border-zinc-200 disabled:opacity-30 hover:bg-zinc-50"
                    title="Move Down"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleActive(d)}
                    className={`p-2 rounded-lg border ${
                      d.isActive
                        ? 'border-emerald-200 text-emerald-700 bg-emerald-50'
                        : 'border-zinc-200 text-zinc-400'
                    }`}
                    title={d.isActive ? 'Deactivate' : 'Activate'}
                  >
                    <Power className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(d)}
                    className="p-2 rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(d)}
                    className="p-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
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
        folder="domains"
        onSelect={(url) => setForm((f) => ({ ...f, imageUrl: url }))}
      />
    </div>
  );
}
