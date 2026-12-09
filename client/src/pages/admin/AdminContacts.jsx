import { useEffect, useState } from 'react';
import { Mail, Trash2, Check } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';

export default function AdminContacts() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/contacts');
      setItems(data.items || []);
    } catch {
      toast.error('Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markRead = async (item) => {
    try {
      await api.patch(`/admin/contacts/${item._id}`, {
        status: item.status === 'new' ? 'read' : 'new',
      });
      load();
    } catch {
      toast.error('Update failed');
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete message from "${item.name}"?`)) return;
    try {
      await api.delete(`/admin/contacts/${item._id}`);
      toast.success('Deleted');
      load();
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-[#09090B]">Contact Inbox</h1>
        <p className="text-sm text-zinc-500">Messages submitted through the public Contact form.</p>
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-sm">
        {loading ? (
          <p className="p-6 text-sm text-zinc-500">Loading...</p>
        ) : items.length === 0 ? (
          <div className="p-10 text-center text-sm text-zinc-500">
            <Mail className="w-8 h-8 mx-auto mb-2 text-zinc-400" />
            No contact submissions yet.
          </div>
        ) : (
          <div className="divide-y divide-zinc-100">
            {items.map((item) => (
              <div key={item._id} className="p-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10px] font-mono uppercase font-semibold mr-2 ${
                        item.status === 'new'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-zinc-100 text-zinc-600'
                      }`}
                    >
                      {item.status}
                    </span>
                    <span className="font-display font-bold text-[#09090B]">{item.name}</span>
                    <span className="text-xs text-zinc-500 ml-2">({item.email})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-zinc-400">
                      {new Date(item.createdAt).toLocaleString('en-IN')}
                    </span>
                    <button
                      type="button"
                      onClick={() => markRead(item)}
                      className="p-1.5 rounded border border-zinc-200 text-zinc-600 hover:bg-zinc-50"
                      title="Toggle Read"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      className="p-1.5 rounded border border-red-200 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-xs font-semibold text-zinc-700">{item.subject}</p>
                <p className="text-sm text-zinc-600 whitespace-pre-line">{item.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
