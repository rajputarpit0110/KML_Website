import { motion } from 'motion/react';
import { Megaphone, Pin, Calendar, ExternalLink, Sparkles } from 'lucide-react';

const formatDateTime = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export default function AnnouncementsSection({ announcements = [] }) {
  return (
    <section id="announcements" className="py-20 sm:py-24 bg-white border-y border-zinc-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-red-700 mb-3">
              <Megaphone className="w-4 h-4" />
              <span>What&apos;s Happening</span>
            </div>
            <h2 data-split className="text-3xl sm:text-4xl font-display font-bold text-[#09090B]">
              Official Announcements
            </h2>
          </div>
          <p className="text-base text-zinc-600 max-w-md">
            Live updates on workshops, society recruitments, hackathons, and technical sessions at
            KRIVA ML Society.
          </p>
        </div>

        {announcements.length === 0 ? (
          <div className="p-10 rounded-2xl bg-[#FAFAFA] border border-dashed border-zinc-300 text-center">
            <Megaphone className="w-8 h-8 text-zinc-400 mx-auto mb-3" />
            <h3 className="text-base font-display font-semibold text-zinc-800">
              No active announcements right now
            </h3>
            <p className="text-sm text-zinc-500 mt-1">
              Check back soon for upcoming workshops, recruitments, and technical sessions.
            </p>
          </div>
        ) : (
          <div data-reveal-group className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {announcements.map((item) => (
              <motion.article
                key={item._id}
                whileHover={{ y: -3 }}
                className={`flex flex-col justify-between rounded-2xl border overflow-hidden transition-all shadow-sm hover:shadow-lg ${
                  item.isPinned || item.isFeatured
                    ? 'bg-[#09090B] text-white border-red-600/40'
                    : 'bg-[#FAFAFA] text-[#09090B] border-zinc-200'
                }`}
              >
                <div>
                  {item.imageUrl && (
                    <div className="h-44 overflow-hidden bg-zinc-900">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>
                  )}

                  <div className="p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                      <span
                        className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold uppercase tracking-wider ${
                          item.isPinned || item.isFeatured
                            ? 'bg-red-600/20 text-red-400 border border-red-500/30'
                            : 'bg-red-50 text-red-700 border border-red-200'
                        }`}
                      >
                        {item.category}
                      </span>

                      <div className="flex items-center gap-2">
                        {item.isPinned && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-mono text-amber-400">
                            <Pin className="w-3 h-3" /> Pinned
                          </span>
                        )}
                        {item.isFeatured && !item.isPinned && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-mono text-red-400">
                            <Sparkles className="w-3 h-3" /> Featured
                          </span>
                        )}
                      </div>
                    </div>

                    <h3
                      className={`text-xl font-display font-bold mb-2.5 leading-snug ${
                        item.isPinned || item.isFeatured ? 'text-white' : 'text-[#09090B]'
                      }`}
                    >
                      {item.title}
                    </h3>

                    <p
                      className={`text-[15px] leading-relaxed mb-4 whitespace-pre-line ${
                        item.isPinned || item.isFeatured ? 'text-zinc-300' : 'text-zinc-600'
                      }`}
                    >
                      {item.message}
                    </p>
                  </div>
                </div>

                <div
                  className={`px-6 py-4 border-t flex flex-col gap-3 ${
                    item.isPinned || item.isFeatured ? 'border-zinc-800' : 'border-zinc-200/80'
                  }`}
                >
                  <div
                    className={`flex items-center gap-2 text-xs font-mono ${
                      item.isPinned || item.isFeatured ? 'text-zinc-400' : 'text-zinc-500'
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5 text-red-600" />
                    <span>{formatDateTime(item.date)}</span>
                  </div>

                  {Array.isArray(item.links) && item.links.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {item.links.map((lnk, idx) => (
                        <a
                          key={idx}
                          href={lnk.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-700 hover:bg-red-600 text-white text-xs font-semibold transition-colors"
                        >
                          {lnk.label || 'Open Link'}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
