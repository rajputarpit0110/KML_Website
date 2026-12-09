import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  CalendarDays,
  CalendarClock,
  Megaphone,
  FolderGit2,
  Mail,
  Activity,
} from 'lucide-react';
import api from '../../api/client';

export default function AdminOverview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/overview')
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="py-12 text-sm font-mono text-zinc-500">Loading dashboard overview...</div>;
  }

  const stats = data?.stats || {};
  const logs = data?.recentLogs || [];

  const cards = [
    { label: 'Total Members', value: stats.totalMembers ?? 0, icon: Users, to: '/admin/members' },
    { label: 'Total Events', value: stats.totalEvents ?? 0, icon: CalendarDays, to: '/admin/events' },
    { label: 'Upcoming Events', value: stats.upcomingEvents ?? 0, icon: CalendarClock, to: '/admin/events' },
    { label: 'Published Announcements', value: stats.publishedAnnouncements ?? 0, icon: Megaphone, to: '/admin/announcements' },
    { label: 'Projects & Awards', value: stats.totalProjects ?? 0, icon: FolderGit2, to: '/admin/projects' },
    { label: 'Unread Messages', value: stats.unreadContacts ?? 0, icon: Mail, to: '/admin/contacts' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#09090B]">
          Dashboard Overview
        </h1>
        <p className="text-sm text-zinc-500 mt-1">
          Manage KRIVA ML Society content, events, members, and website configuration.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.label}
              to={c.to}
              className="p-5 rounded-2xl bg-white border border-zinc-200 hover:border-red-700/40 shadow-sm transition-all flex items-start justify-between gap-4"
            >
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-zinc-500">{c.label}</p>
                <p className="text-3xl font-display font-bold text-[#09090B] mt-2">{c.value}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-red-50 text-red-700 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-zinc-100 flex items-center gap-2">
          <Activity className="w-4 h-4 text-red-700" />
          <h2 className="text-base font-display font-bold text-[#09090B]">
            Recent Admin Activities
          </h2>
        </div>

        {logs.length === 0 ? (
          <p className="p-6 text-sm text-zinc-500">No recent activity recorded yet.</p>
        ) : (
          <div className="divide-y divide-zinc-100">
            {logs.map((log) => (
              <div
                key={log._id}
                className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
              >
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 rounded bg-zinc-100 text-zinc-800 font-mono text-[11px] font-semibold">
                    {log.action}
                  </span>
                  <span className="font-semibold text-[#09090B]">{log.entity}</span>
                  {log.details && <span className="text-zinc-500 truncate max-w-md">{log.details}</span>}
                </div>
                <span className="text-xs font-mono text-zinc-400">
                  {new Date(log.createdAt).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
