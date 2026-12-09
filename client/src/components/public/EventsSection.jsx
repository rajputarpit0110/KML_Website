import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { DUMMY_IMAGES, pickImage } from '../../utils/placeholders';
import { INTERNSHIP } from '../../data/winterInternship';
import {
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  ArrowUpRight,
  Star,
  List,
  LayoutGrid,
  GitCommitHorizontal,
  ChevronLeft,
  ChevronRight,
  Images,
  Video,
} from 'lucide-react';

const STATUS_BADGE = {
  Upcoming: 'bg-zinc-900 text-white border-zinc-700',
  'Registrations Open': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Registration Closed': 'bg-amber-50 text-amber-700 border-amber-200',
  Completed: 'bg-zinc-100 text-zinc-700 border-zinc-200',
  Cancelled: 'bg-red-50 text-red-700 border-red-200',
  Scheduled: 'bg-zinc-900 text-white border-zinc-700',
};

const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

function EventCard({ event }) {
  const cover =
    event.coverImageUrl || event.images?.[0]?.url || pickImage(DUMMY_IMAGES.event, event._id || event.title);

  return (
    <motion.article
      whileHover={{ y: -4 }}
      className="group flex flex-col justify-between rounded-2xl bg-white border border-zinc-200 hover:border-red-700/40 overflow-hidden shadow-sm hover:shadow-xl transition-all"
    >
      <div>
        <div className="relative h-48 bg-zinc-900 overflow-hidden">
          {cover ? (
            <img
              src={cover}
              alt={event.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#09090B] via-[#18181B] to-[#7F1D1D] flex items-center justify-center">
              <CalendarIcon className="w-10 h-10 text-red-500/50" />
            </div>
          )}

          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            <span className="px-2.5 py-1 rounded-md bg-black/75 backdrop-blur-sm text-white text-[11px] font-mono uppercase">
              {event.category}
            </span>
            {event.isFeatured && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-red-700 text-white text-[11px] font-mono uppercase">
                <Star className="w-3 h-3 fill-current" /> Popular
              </span>
            )}
          </div>

          {event.images?.length > 0 && (
            <div className="absolute bottom-3 right-3 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-black/70 text-white text-[11px] font-mono">
              <Images className="w-3 h-3" />
              {event.images.length}
            </div>
          )}
        </div>

        <div className="p-6">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-mono text-red-700 font-semibold">
              {formatDate(event.date)}
            </span>
            <span
              className={`px-2 py-0.5 rounded text-[11px] font-medium border ${
                STATUS_BADGE[event.status] || STATUS_BADGE.Upcoming
              }`}
            >
              {event.status}
            </span>
          </div>

          <h3 className="text-xl font-display font-bold text-[#09090B] mb-2 leading-snug group-hover:text-red-700 transition-colors">
            {event.title}
          </h3>

          <p className="text-[15px] text-zinc-600 line-clamp-3 leading-relaxed mb-4">
            {event.shortDescription}
          </p>
        </div>
      </div>

      <div className="px-6 py-4 border-t border-zinc-100 flex items-center justify-between gap-3">
        <Link
          to={`/events/${event.slug || event._id}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#09090B] hover:text-red-700 transition-colors"
        >
          View Gallery &amp; Details
          <ArrowUpRight className="w-4 h-4" />
        </Link>

        {event.registrationUrl &&
          ['Upcoming', 'Registrations Open'].includes(event.status) && (
            <a
              href={event.registrationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg bg-red-700 hover:bg-red-600 text-white text-xs font-semibold transition-colors"
            >
              Register
            </a>
          )}
      </div>
    </motion.article>
  );
}

export default function EventsSection({ events = {}, activities = [] }) {
  const [activeTab, setActiveTab] = useState('upcoming');
  const [upcomingView, setUpcomingView] = useState('list'); // 'list' | 'calendar' | 'timeline'
  const [calendarDate, setCalendarDate] = useState(() => new Date());

  const latestList = events.latest || [];
  const popularList = events.popular || [];
  const upcomingEvents = events.upcoming || [];

  // Combine upcoming events and scheduled activities for the Upcoming & Calendar view
  const combinedSchedule = useMemo(() => {
    const mappedEvents = upcomingEvents.map((e) => ({
      ...e,
      _kind: 'event',
    }));
    const mappedActivities = activities
      .filter((a) => a.status !== 'Cancelled')
      .map((a) => ({
        ...a,
        _kind: 'activity',
        shortDescription: a.description,
      }));
    return [...mappedEvents, ...mappedActivities].sort(
      (a, b) => new Date(a.date) - new Date(b.date)
    );
  }, [upcomingEvents, activities]);

  // Calendar Grid calculation
  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = calendarDate.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });

  const itemsByDay = useMemo(() => {
    const map = {};
    combinedSchedule.forEach((item) => {
      const d = new Date(item.date);
      if (d.getFullYear() === year && d.getMonth() === month) {
        const day = d.getDate();
        if (!map[day]) map[day] = [];
        map[day].push(item);
      }
    });
    return map;
  }, [combinedSchedule, year, month]);

  const tabs = [
    { id: 'upcoming', label: 'Upcoming & Calendar', count: combinedSchedule.length },
    { id: 'latest', label: 'Latest Events', count: latestList.length },
    { id: 'popular', label: 'Popular Events', count: popularList.length },
  ];

  return (
    <section id="events" className="py-20 sm:py-28 bg-[#FAFAFA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-red-700 mb-3">
              <span className="w-6 h-px bg-red-700" />
              <span>Events &amp; Activities</span>
            </div>
            <h2 data-split className="text-3xl sm:text-4xl font-display font-bold text-[#09090B]">
              Workshops, Hackathons &amp; Sessions
            </h2>
          </div>

          {/* Category Tabs */}
          <div className="inline-flex flex-wrap p-1 rounded-xl bg-white border border-zinc-200 shadow-sm">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${
                  activeTab === tab.id
                    ? 'bg-[#09090B] text-white shadow-sm'
                    : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[11px] font-mono px-1.5 py-0.5 rounded ${
                    activeTab === tab.id ? 'bg-red-700 text-white' : 'bg-zinc-100 text-zinc-600'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* UPCOMING & CALENDAR TAB */}
        {activeTab === 'upcoming' && (
          <div>
            {/* View Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <p className="text-sm text-zinc-600">
                Switch between list, monthly calendar, or timeline format to explore upcoming events
                and scheduled club activities.
              </p>
              <div className="inline-flex p-1 rounded-lg bg-white border border-zinc-200">
                {[
                  { id: 'list', label: 'List', icon: List },
                  { id: 'calendar', label: 'Calendar', icon: LayoutGrid },
                  { id: 'timeline', label: 'Timeline', icon: GitCommitHorizontal },
                ].map((v) => {
                  const Icon = v.icon;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setUpcomingView(v.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                        upcomingView === v.id
                          ? 'bg-red-700 text-white'
                          : 'text-zinc-600 hover:text-zinc-950'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {v.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {upcomingView === 'list' && (
              <>
                {combinedSchedule.length === 0 ? (
                  <div className="relative overflow-hidden rounded-2xl min-h-[280px] flex items-center justify-center text-center p-10">
                    <img src={DUMMY_IMAGES.emptyEvents} alt="" className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#09090B]/95 via-[#09090B]/75 to-[#09090B]/50" />
                    <div className="relative text-white">
                      <CalendarIcon className="w-9 h-9 text-red-400 mx-auto mb-3" />
                      <h3 className="text-xl font-display font-semibold">No other events scheduled yet</h3>
                      <p className="text-sm text-zinc-300 mt-1 max-w-lg mx-auto">
                        Upcoming workshops, contests, and club activities published by the team will
                        appear here automatically.
                      </p>
                      {Date.now() < new Date(INTERNSHIP.endDate).getTime() && (
                        <Link
                          to="/winter-internship"
                          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-[#0b1a3a] text-sm font-semibold hover:bg-sky-50 transition-colors"
                        >
                          ❄ Next up: {INTERNSHIP.title}
                          <ArrowUpRight className="w-4 h-4" />
                        </Link>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {combinedSchedule.map((item) =>
                      item._kind === 'event' ? (
                        <EventCard key={`evt-${item._id}`} event={item} />
                      ) : (
                        <div
                          key={`act-${item._id}`}
                          className="p-6 rounded-2xl bg-white border border-zinc-200 shadow-sm flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-3">
                              <span className="px-2.5 py-1 rounded bg-red-50 text-red-700 border border-red-200 text-[11px] font-mono font-semibold uppercase">
                                {item.category || 'Activity'}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded text-[11px] font-medium border ${
                                  STATUS_BADGE[item.status] || STATUS_BADGE.Scheduled
                                }`}
                              >
                                {item.status}
                              </span>
                            </div>
                            <h3 className="text-lg font-display font-bold text-[#09090B] mb-2">
                              {item.title}
                            </h3>
                            {item.description && (
                              <p className="text-sm text-zinc-600 mb-4">{item.description}</p>
                            )}
                          </div>
                          <div className="space-y-1.5 pt-4 border-t border-zinc-100 text-xs text-zinc-600 font-mono">
                            <div className="flex items-center gap-2">
                              <CalendarIcon className="w-3.5 h-3.5 text-red-700" />
                              <span>{formatDate(item.date)}</span>
                            </div>
                            {(item.startTime || item.endTime) && (
                              <div className="flex items-center gap-2">
                                <Clock className="w-3.5 h-3.5 text-red-700" />
                                <span>
                                  {item.startTime}
                                  {item.endTime ? ` – ${item.endTime}` : ''}
                                </span>
                              </div>
                            )}
                            {item.venue && (
                              <div className="flex items-center gap-2">
                                <MapPin className="w-3.5 h-3.5 text-red-700" />
                                <span>{item.venue}</span>
                              </div>
                            )}
                            {item.registrationUrl && (
                              <a
                                href={item.registrationUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 mt-2 text-red-700 font-sans font-semibold hover:underline"
                              >
                                Register Now <ArrowUpRight className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                        </div>
                      )
                    )}
                  </div>
                )}
              </>
            )}

            {/* MONTHLY CALENDAR VIEW */}
            {upcomingView === 'calendar' && (
              <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 bg-[#09090B] text-white flex items-center justify-between">
                  <h3 className="text-lg font-display font-bold">{monthLabel}</h3>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCalendarDate(new Date(year, month - 1, 1))}
                      className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700"
                      aria-label="Previous month"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCalendarDate(new Date())}
                      className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-mono"
                    >
                      Today
                    </button>
                    <button
                      type="button"
                      onClick={() => setCalendarDate(new Date(year, month + 1, 1))}
                      className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700"
                      aria-label="Next month"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 border-b border-zinc-200 bg-zinc-50 text-center text-xs font-mono font-semibold text-zinc-500 py-2.5">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                    <div key={d}>{d}</div>
                  ))}
                </div>

                <div className="grid grid-cols-7 auto-rows-[minmax(88px,auto)] divide-x divide-y divide-zinc-200/80">
                  {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
                    <div key={`empty-${idx}`} className="bg-zinc-50/60 p-2" />
                  ))}
                  {Array.from({ length: daysInMonth }).map((_, idx) => {
                    const day = idx + 1;
                    const dayItems = itemsByDay[day] || [];
                    const isToday =
                      new Date().getDate() === day &&
                      new Date().getMonth() === month &&
                      new Date().getFullYear() === year;

                    return (
                      <div key={day} className="p-1.5 sm:p-2 min-h-[88px]">
                        <span
                          className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-mono ${
                            isToday ? 'bg-red-700 text-white font-bold' : 'text-zinc-700'
                          }`}
                        >
                          {day}
                        </span>
                        <div className="mt-1 space-y-1">
                          {dayItems.map((it) => (
                            <div
                              key={it._id}
                              className="px-1.5 py-1 rounded bg-red-50 border border-red-200/80 text-[10px] sm:text-[11px] font-medium text-red-900 truncate"
                              title={it.title}
                            >
                              {it._kind === 'event' ? (
                                <Link
                                  to={`/events/${it.slug || it._id}`}
                                  className="hover:underline"
                                >
                                  {it.title}
                                </Link>
                              ) : (
                                it.title
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TIMELINE VIEW */}
            {upcomingView === 'timeline' && (
              <div className="relative pl-6 sm:pl-8 border-l-2 border-red-700/30 space-y-6">
                {combinedSchedule.length === 0 ? (
                  <p className="text-sm text-zinc-500 py-4">No scheduled activities in timeline.</p>
                ) : (
                  combinedSchedule.map((item) => (
                    <div key={item._id} className="relative">
                      <span className="absolute -left-[33px] sm:-left-[41px] top-5 w-4 h-4 rounded-full bg-red-700 border-4 border-[#FAFAFA]" />
                      <div className="p-5 sm:p-6 rounded-2xl bg-white border border-zinc-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-red-700 font-semibold">
                            <span>{formatDate(item.date)}</span>
                            {item.startTime && <span>• {item.startTime}</span>}
                            {item.venue && (
                              <span className="text-zinc-500 font-normal">• {item.venue}</span>
                            )}
                            {item.isOnline && (
                              <span className="inline-flex items-center gap-1 text-zinc-600">
                                <Video className="w-3 h-3" /> Online
                              </span>
                            )}
                          </div>
                          <h3 className="text-lg font-display font-bold text-[#09090B]">
                            {item.title}
                          </h3>
                          <p className="text-sm text-zinc-600 max-w-2xl">
                            {item.shortDescription || item.description}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {item._kind === 'event' && (
                            <Link
                              to={`/events/${item.slug || item._id}`}
                              className="px-4 py-2 rounded-lg border border-zinc-300 text-xs font-semibold text-zinc-800 hover:bg-zinc-100"
                            >
                              Details
                            </Link>
                          )}
                          {item.registrationUrl && (
                            <a
                              href={item.registrationUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-4 py-2 rounded-lg bg-red-700 hover:bg-red-600 text-white text-xs font-semibold"
                            >
                              Register
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {/* LATEST EVENTS TAB */}
        {activeTab === 'latest' && (
          <div>
            {latestList.length === 0 ? (
              <div className="p-12 rounded-2xl bg-white border border-dashed border-zinc-300 text-center text-zinc-500">
                No past or latest events have been published yet.
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {latestList.map((evt) => (
                  <EventCard key={evt._id} event={evt} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* POPULAR EVENTS TAB */}
        {activeTab === 'popular' && (
          <div>
            {popularList.length === 0 ? (
              <div className="p-12 rounded-2xl bg-white border border-dashed border-zinc-300 text-center text-zinc-500">
                No featured/popular events have been marked by the administrator yet.
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {popularList.map((evt) => (
                  <EventCard key={evt._id} event={evt} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
