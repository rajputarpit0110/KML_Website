import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Target, Compass, CheckCircle2, Camera } from 'lucide-react';
import { DUMMY_IMAGES } from '../../utils/placeholders';

gsap.registerPlugin(ScrollTrigger);

export default function AboutSection({ settings }) {
  const sectionRef = useRef(null);
  const about = settings?.about || {};

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.about-reveal', {
        y: 28,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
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
  }, []);

  const visibleStats = (about.stats || []).filter((s) => s.visible !== false);

  return (
    <section id="about" ref={sectionRef} className="py-20 sm:py-28 bg-white border-b border-zinc-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Narrative */}
          <div className="lg:col-span-6 space-y-6">
            <div className="about-reveal inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-red-700">
              <span className="w-6 h-px bg-red-700" />
              <span>About The Society</span>
            </div>

            <h2 className="about-reveal text-3xl sm:text-4xl lg:text-[2.65rem] font-display font-bold text-[#09090B] leading-tight">
              {about.title || 'KRIVA ML Society – KIET Deemed to be University'}
            </h2>

            {about.subtitle && (
              <p className="about-reveal text-lg sm:text-xl font-medium text-zinc-700">{about.subtitle}</p>
            )}

            <p className="about-reveal text-base text-zinc-600 leading-relaxed">
              {about.description}
            </p>

            {/* Differentiators */}
            {Array.isArray(about.differentiators) && about.differentiators.length > 0 && (
              <div className="about-reveal pt-2 space-y-3">
                <h3 className="text-sm font-mono uppercase tracking-wider text-zinc-500 font-semibold">
                  What Makes KRIVA Different
                </h3>
                <ul className="space-y-3">
                  {about.differentiators.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-base text-zinc-700">
                      <CheckCircle2 className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right Mission & Vision + Optional Stats */}
          <div className="lg:col-span-6 space-y-6">
            {/* Life at KML collage (dummy photos until real ones are added) */}
            <div className="about-reveal grid grid-cols-3 grid-rows-2 gap-3 h-64 sm:h-80">
              {DUMMY_IMAGES.about.map((src, i) => (
                <div
                  key={src}
                  className={`group relative overflow-hidden rounded-2xl bg-zinc-200 shadow-sm ${
                    i === 0 ? 'col-span-2 row-span-2' : ''
                  }`}
                >
                  <img
                    src={src}
                    alt={['KML members collaborating', 'KML workshop session', 'KML hackathon'][i]}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-60 group-hover:opacity-30 transition-opacity" />
                  {i === 0 && (
                    <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur text-xs font-semibold text-zinc-900 shadow">
                      <Camera className="w-3.5 h-3.5 text-red-700" /> Life at KML
                    </span>
                  )}
                </div>
              ))}
            </div>

            <div className="about-reveal p-6 sm:p-8 rounded-2xl bg-[#FAFAFA] border border-zinc-200 hover:border-red-700/40 transition-colors shadow-sm">
              <div className="w-11 h-11 rounded-xl bg-red-700/10 text-red-700 flex items-center justify-center mb-4">
                <Target className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-display font-bold text-[#09090B] mb-2">Our Mission</h3>
              <p className="text-zinc-600 leading-relaxed text-sm sm:text-base">{about.mission}</p>
            </div>

            <div className="about-reveal p-6 sm:p-8 rounded-2xl bg-[#09090B] text-white border border-zinc-800 shadow-lg">
              <div className="w-11 h-11 rounded-xl bg-red-600/20 text-red-400 flex items-center justify-center mb-4">
                <Compass className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-display font-bold text-white mb-2">Our Vision</h3>
              <p className="text-zinc-300 leading-relaxed text-sm sm:text-base">{about.vision}</p>
            </div>

            {/* Admin-configured statistics (only shown if enabled & non-empty) */}
            {about.showStats && visibleStats.length > 0 && (
              <div className="about-reveal grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
                {visibleStats.map((stat, idx) => (
                  <div
                    key={stat._id || idx}
                    className="p-4 rounded-xl bg-white border border-zinc-200 text-center"
                  >
                    <div className="text-2xl sm:text-3xl font-display font-bold text-red-700">
                      {stat.value}
                      {stat.suffix}
                    </div>
                    <div className="text-xs font-medium text-zinc-500 mt-1">{stat.label}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
