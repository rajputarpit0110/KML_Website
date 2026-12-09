import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Star, Eye, EyeOff, Image as ImageIcon, X } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';
import MemberAvatar from '../../components/common/MemberAvatar';
import MediaPickerModal from './MediaPickerModal';

const DESIGNATIONS = [
  'President',
  'Vice President',
  'Technical Lead',
  'Domain Lead',
  'Core Team Member',
  'Executive Member',
  'Member',
];

const emptyForm = {
  fullName: '',
  photoUrl: '',
  domain: 'Artificial Intelligence & Machine Learning',
  designation: 'Member',
  batchYear: new Date().getFullYear(),
  branch: '',
  bio: '',
  linkedinUrl: '',
  githubUrl: '',
  portfolioUrl: '',
  isFeatured: false,
  isVisible: true,
  order: 0,
};

export default function AdminMembers() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [domains, setDomains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [pickerOpen, setPickerOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [mRes, dRes] = await Promise.all([api.get('/admin/members'), api.get('/admin/domains')]);
      setItems(mRes.data.items || []);
      setDomains(dRes.data.items || []);
    } catch {
      toast.error('Failed to load members');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openNew = () => {
    setEditing('new');
    setForm({
      ...emptyForm,
      domain: domains[0]?.name || 'Artificial Intelligence & Machine Learning',
    });
  };

  const openEdit = (m) => {
    setEditing(m._id);
    setForm({
      fullName: m.fullName || '',
      photoUrl: m.photoUrl || '',
      domain: m.domain || '',
      designation: m.designation || 'Member',
      batchYear: m.batchYear || new Date().getFullYear(),
      branch: m.branch || '',
      bio: m.bio || '',
      linkedinUrl: m.linkedinUrl || '',
      githubUrl: m.githubUrl || '',
      portfolioUrl: m.portfolioUrl || '',
      isFeatured: Boolean(m.isFeatured),
      isVisible: m.isVisible !== false,
      order: m.order ?? 0,
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, batchYear: Number(form.batchYear) };
      if (editing === 'new') {
        await api.post('/admin/members', payload);
        toast.success('Member added');
      } else {
        await api.put(`/admin/members/${editing}`, payload);
        toast.success('Member updated');
      }
      setEditing(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    }
  };

  const handleDelete = async (m) => {
    if (!window.confirm(`Remove member "${m.fullName}"?`)) return;
    try {
      await api.delete(`/admin/members/${m._id}`);
      toast.success('Member removed');
      load();
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-[#09090B]">Members Directory</h1>
          <p className="text-sm text-zinc-500">
            Add or edit members. Profile photographs are completely optional — initials avatars are generated automatically.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-red-700 hover:bg-red-600 text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" />
          Add Member
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="p-6 rounded-2xl bg-white border border-zinc-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
            <h2 className="font-display font-bold text-lg">
              {editing === 'new' ? 'Add Member' : 'Edit Member'}
            </h2>
            <button type="button" onClick={() => setEditing(null)} className="text-zinc-500">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">Full Name *</label>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">Designation *</label>
              <input
                type="text"
                list="designation-options"
                required
                value={form.designation}
                onChange={(e) => setForm({ ...form, designation: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
              />
              <datalist id="designation-options">
                {DESIGNATIONS.map((d) => (
                  <option key={d} value={d} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">Domain *</label>
              <input
                type="text"
                list="domain-options"
                required
                value={form.domain}
                onChange={(e) => setForm({ ...form, domain: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
              />
              <datalist id="domain-options">
                {domains.map((d) => (
                  <option key={d._id} value={d.name} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">Batch / Year *</label>
              <input
                type="number"
                required
                min={2015}
                max={2040}
                value={form.batchYear}
                onChange={(e) => setForm({ ...form, batchYear: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">Branch (Optional)</label>
              <input
                type="text"
                placeholder="e.g. CSE (AI & ML)"
                value={form.branch}
                onChange={(e) => setForm({ ...form, branch: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">Display Order</label>
              <input
                type="number"
                value={form.order}
                onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
              />
            </div>
          </div>

          {/* Optional Profile Photograph */}
          <div className="flex flex-wrap items-center gap-4 p-4 rounded-xl bg-[#FAFAFA] border border-zinc-200">
            <MemberAvatar name={form.fullName || 'KM'} photoUrl={form.photoUrl} size="md" />
            <div className="flex-1 min-w-[200px] space-y-2">
              <label className="block text-xs font-semibold uppercase text-zinc-600">
                Profile Photograph (Optional)
              </label>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={form.photoUrl}
                  onChange={(e) => setForm({ ...form, photoUrl: e.target.value })}
                  placeholder="Leave blank for initials avatar"
                  className="flex-1 min-w-[180px] px-3 py-1.5 rounded-lg border border-zinc-300 text-sm bg-white"
                />
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 text-white text-xs font-semibold"
                >
                  <ImageIcon className="w-3.5 h-3.5" /> Upload / Select
                </button>
                {form.photoUrl && (
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, photoUrl: '' })}
                    className="px-3 py-1.5 rounded-lg border border-zinc-300 text-xs text-zinc-600 hover:bg-zinc-100"
                  >
                    Clear Photo
                  </button>
                )}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1.5">Short Bio (Optional)</label>
            <textarea
              rows={2}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <input
              type="url"
              placeholder="LinkedIn URL (Optional)"
              value={form.linkedinUrl}
              onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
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
              placeholder="Portfolio URL (Optional)"
              value={form.portfolioUrl}
              onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
              className="px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-6">
            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.isVisible}
                onChange={(e) => setForm({ ...form, isVisible: e.target.checked })}
              />
              Visible on Public Directory
            </label>
            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
              />
              Featured on Homepage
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
              Save Member
            </button>
          </div>
        </form>
      )}

      {/* List */}
      <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-sm">
        {loading ? (
          <p className="p-6 text-sm text-zinc-500">Loading members...</p>
        ) : items.length === 0 ? (
          <p className="p-8 text-center text-sm text-zinc-500">No members added yet.</p>
        ) : (
          <div className="divide-y divide-zinc-100">
            {items.map((m) => (
              <div key={m._id} className="p-4 sm:p-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <MemberAvatar name={m.fullName} photoUrl={m.photoUrl} size="sm" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-display font-bold text-[#09090B] truncate">{m.fullName}</h3>
                      {m.isFeatured && <Star className="w-3.5 h-3.5 text-amber-500 fill-current shrink-0" />}
                    </div>
                    <p className="text-xs text-zinc-600 truncate">
                      <span className="font-semibold text-red-700">{m.designation}</span> • {m.domain} • Batch {m.batchYear}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="hidden sm:inline-flex items-center gap-1 text-xs font-mono text-zinc-500 mr-2">
                    {m.isVisible ? <Eye className="w-3.5 h-3.5 text-emerald-600" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </span>
                  <button
                    type="button"
                    onClick={() => openEdit(m)}
                    className="p-2 rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(m)}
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
        folder="members"
        crop={{ aspect: 1, shape: 'round', outputSize: 800 }}
        onSelect={(url) => setForm((f) => ({ ...f, photoUrl: url }))}
      />
    </div>
  );
}
