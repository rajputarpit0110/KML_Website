import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';

const emptyForm = {
  title: '',
  description: '',
  date: new Date().toISOString().slice(0, 10),
  startTime: '',
  endTime: '',
  venue: '',
  category: 'Technical Session',
  registrationUrl: '',
  status: 'Scheduled',
  isPublished: true,
};

export default function AdminCalendar() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/activities');
      setItems(data.items || []);
    } catch {
      toast.error('Failed to load activities');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openEdit = (a) => {
    setEditing(a._id);
    setForm({
      title: a.title || '',
      description: a.description || '',
      date: a.date ? a.date.slice(0, 10) : '',
      startTime: a.startTime || '',
      endTime: a.endTime || '',
      venue: a.venue || '',
      category: a.category || 'Technical Session',
      registrationUrl: a.registrationUrl || '',
      status: a.status || 'Scheduled',
      isPublished: a.isPublished !== false,
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editing === 'new') {
        await api.post('/admin/activities', form);
        toast.success('Activity scheduled');
      } else {
        await api.put(`/admin/activities/${editing}`, form);
        toast.success('Activity updated');
      }
      setEditing(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    }
  };

  const handleDelete = async (a) => {
    if (!window.confirm(`Delete activity "${a.title}"?`)) return;
    try {
      await api.delete(`/admin/activities/${a._id}`);
      toast.success('Activity deleted');
      load();
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-[#09090B]">Activity Calendar</h1>
          <p className="text-sm text-zinc-500">Schedule future workshops, bootcamps, and club activities.</p>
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
          Schedule Activity
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="p-6 rounded-2xl bg-white border border-zinc-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
            <h2 className="font-display font-bold text-lg">
              {editing === 'new' ? 'Schedule Activity' : 'Edit Activity'}
            </h2>
            <button type="button" onClick={() => setEditing(null)} className="text-zinc-500">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder="Activity Title *"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
            <input
              type="text"
              placeholder="Category (e.g. Workshop, Contest)"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
          </div>

          <div className="grid sm:grid-cols-4 gap-4">
            <input
              type="date"
              required
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
            <input
              type="text"
              placeholder="Start Time"
              value={form.startTime}
              onChange={(e) => setForm({ ...form, startTime: e.target.value })}
              className="px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
            <input
              type="text"
              placeholder="End Time"
              value={form.endTime}
              onChange={(e) => setForm({ ...form, endTime: e.target.value })}
              className="px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            >
              {['Scheduled', 'Registrations Open', 'Completed', 'Cancelled'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Venue"
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
              className="px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
            <input
              type="url"
              placeholder="Registration Link (Optional)"
              value={form.registrationUrl}
              onChange={(e) => setForm({ ...form, registrationUrl: e.target.value })}
              className="px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
          </div>

          <textarea
            rows={3}
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
          />

          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
            />
            Published on Calendar
          </label>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded-lg border border-zinc-300 text-sm font-semibold">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-red-700 hover:bg-red-600 text-white text-sm font-semibold">
              Save Activity
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-sm">
        {loading ? (
          <p className="p-6 text-sm text-zinc-500">Loading...</p>
        ) : items.length === 0 ? (
          <p className="p-8 text-center text-sm text-zinc-500">No activities scheduled yet.</p>
        ) : (
          <div className="divide-y divide-zinc-100">
            {items.map((a) => (
              <div key={a._id} className="p-5 flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-mono text-red-700 font-semibold">
                    {new Date(a.date).toLocaleDateString('en-IN')} • {a.status}
                  </span>
                  <h3 className="font-display font-bold text-[#09090B]">{a.title}</h3>
                  {a.venue && <p className="text-xs text-zinc-500">{a.venue}</p>}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button type="button" onClick={() => openEdit(a)} className="p-2 rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => handleDelete(a)} className="p-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
