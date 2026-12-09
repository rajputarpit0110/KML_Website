import { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, X } from 'lucide-react';
import DynamicIcon from '../common/DynamicIcon';
import { domainImage } from '../../utils/placeholders';

gsap.registerPlugin(ScrollTrigger);

export default function DomainsSection({ domains = [] }) {
  const sectionRef = useRef(null);
  const [selectedDomain, setSelectedDomain] = useState(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || domains.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.from('.domain-card', {
        y: 24,
        opacity: 0,
        duration: 0.6,
        stagger: 0.07,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [domains.length]);

  return (
    <section id="domains" ref={sectionRef} className="py-20 sm:py-28 bg-[#FAFAFA] bg-tech-grid-light">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-14">
          <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-red-700 mb-3">
            <span className="w-6 h-px bg-red-700" />
            <span>Technical Domains</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-[#09090B] mb-4">
            Multidisciplinary Engineering Tracks
          </h2>
          <p className="text-zinc-600 text-base sm:text-lg">
            Every member at KRIVA collaborates across specialized technical verticals — combining
            theoretical depth with production engineering.
          </p>
        </div>

        {domains.length === 0 ? (
          <div className="p-12 rounded-2xl bg-white border border-zinc-200 text-center text-zinc-500">
            Technical domains are being configured by the administrators.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {domains.map((domain, idx) => (
              <motion.div
                key={domain._id}
                whileHover={{ y: -4 }}
                className="domain-card group relative flex flex-col justify-between p-6 rounded-2xl bg-white border border-zinc-200/90 hover:border-red-700/50 shadow-sm hover:shadow-xl transition-all duration-300"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${
                        idx % 2 === 0
                          ? 'bg-[#09090B] text-white group-hover:bg-red-700'
                          : 'bg-red-50 text-red-700 border border-red-200/70 group-hover:bg-red-700 group-hover:text-white'
                      }`}
                    >
                      <DynamicIcon name={domain.iconName} className="w-6 h-6" />
                    </div>
                    <span className="font-mono text-xs text-zinc-400">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>

                  {(
                    <div className="mb-4 h-32 rounded-xl overflow-hidden bg-zinc-100 border border-zinc-200/70">
                      <img
                        src={domain.imageUrl || domainImage(domain)}
                        alt={domain.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                    </div>
                  )}

                  <h3 className="text-xl font-display font-bold text-[#09090B] mb-2.5 leading-snug">
                    {domain.name}
                  </h3>

                  <p className="text-[15px] text-zinc-600 leading-relaxed mb-4 line-clamp-3">
                    {domain.shortDescription}
                  </p>
                </div>

                <div className="space-y-4 pt-3 border-t border-zinc-100">
                  {Array.isArray(domain.technologies) && domain.technologies.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {domain.technologies.slice(0, 3).map((tech) => (
                        <span
                          key={tech}
                          className="px-2.5 py-1 text-xs font-mono rounded bg-zinc-100 text-zinc-800 border border-zinc-200/70"
                        >
                          {tech}
                        </span>
                      ))}
                      {domain.technologies.length > 3 && (
                        <span className="px-2.5 py-1 text-xs font-mono rounded bg-zinc-50 text-zinc-600">
                          +{domain.technologies.length - 3}
                        </span>
                      )}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setSelectedDomain(domain)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-700 hover:text-red-800"
                  >
                    Learn More
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Domain Detail Modal */}
      <AnimatePresence>
        {selectedDomain && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedDomain(null)}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-zinc-200 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-start justify-between gap-4 mb-5">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-red-700 text-white flex items-center justify-center shrink-0">
                    <DynamicIcon name={selectedDomain.iconName} className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-red-700 font-semibold">
                      Technical Domain
                    </span>
                    <h3 className="text-xl sm:text-2xl font-display font-bold text-[#09090B]">
                      {selectedDomain.name}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedDomain(null)}
                  className="p-2 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {(
                <div className="mb-5 h-48 rounded-xl overflow-hidden bg-zinc-100 border border-zinc-200">
                  <img
                    src={selectedDomain.imageUrl || domainImage(selectedDomain)}
                    alt={selectedDomain.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <p className="text-zinc-700 leading-relaxed mb-4">{selectedDomain.shortDescription}</p>
              {selectedDomain.fullDescription && (
                <p className="text-zinc-600 text-sm leading-relaxed mb-6">
                  {selectedDomain.fullDescription}
                </p>
              )}

              {Array.isArray(selectedDomain.technologies) && selectedDomain.technologies.length > 0 && (
                <div>
                  <h4 className="text-xs font-mono uppercase tracking-wider text-zinc-500 font-semibold mb-2.5">
                    Core Technologies &amp; Skills
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedDomain.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="px-3 py-1 text-xs font-mono rounded-md bg-zinc-100 text-zinc-800 border border-zinc-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
