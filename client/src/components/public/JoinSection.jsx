import { ArrowUpRight, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

export default function JoinSection({ settings }) {
  const join = settings?.joinSection || {};
  const isExternal = join.registrationUrl?.startsWith('http');

  return (
    <section
      id="join"
      className="relative py-20 sm:py-28 bg-[#FAFAFA] text-[#09090B] border-t border-zinc-200/80 overflow-hidden"
    >
      <div className="absolute inset-0 bg-tech-grid-light pointer-events-none" aria-hidden="true" />
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[320px] rounded-full bg-red-600/10 blur-[120px] pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-50 border border-red-200 text-xs font-mono uppercase tracking-widest text-red-700 font-semibold mb-6">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{join.recruitmentBadge || 'COMMUNITY'}</span>
        </div>

        <h2 data-split className="text-3xl sm:text-5xl font-display font-bold tracking-tight text-[#09090B] mb-6 leading-tight">
          {join.heading || "Don't Just Learn Technology. Build With It."}
        </h2>

        <p className="text-base sm:text-lg text-zinc-600 leading-relaxed max-w-2xl mx-auto mb-6">
          {join.description}
        </p>

        {join.recruitmentStatus && (
          <p className="text-xs sm:text-sm font-mono text-zinc-600 mb-9">
            Status:{' '}
            <span className={join.isOpen ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'}>
              {join.recruitmentStatus}
            </span>
          </p>
        )}

        <div className="flex flex-wrap items-center justify-center gap-4">
          <motion.a
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            href={join.registrationUrl || '#contact'}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-red-700 hover:bg-red-600 text-white font-semibold text-base shadow-lg shadow-red-900/30 transition-colors"
          >
            {join.ctaText || 'Join KML'}
            <ArrowUpRight className="w-4 h-4" />
          </motion.a>
        </div>
      </div>
    </section>
  );
}
