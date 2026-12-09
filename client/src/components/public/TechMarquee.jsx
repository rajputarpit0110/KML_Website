import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const ITEMS = [
  'Machine Learning', 'Deep Learning', 'Generative AI', 'Computer Vision', 'NLP',
  'Web Development', 'DSA', 'Open Source', 'Data Science', 'Hackathons',
];

/** Infinite two-row marquee; scroll velocity temporarily speeds it up. */
export default function TechMarquee() {
  const rootRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      const rows = gsap.utils.toArray('.marquee-track');
      const tweens = rows.map((row, i) =>
        gsap.fromTo(
          row,
          { xPercent: i % 2 ? -50 : 0 },
          { xPercent: i % 2 ? 0 : -50, duration: 38, ease: 'none', repeat: -1 }
        )
      );
      ScrollTrigger.create({
        trigger: rootRef.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const boost = Math.min(Math.abs(self.getVelocity()) / 300, 5);
          tweens.forEach((t) =>
            gsap.to(t, {
              timeScale: 1 + boost,
              duration: 0.3,
              overwrite: true,
              onComplete: () => gsap.to(t, { timeScale: 1, duration: 1, overwrite: true }),
            })
          );
        },
      });
    }, rootRef);
    return () => ctx.revert();
  }, []);

  const Row = ({ outline }) => (
    <div className="marquee-track">
      {[...ITEMS, ...ITEMS].map((t, i) => (
        <span
          key={i}
          className={`flex items-center gap-6 pr-6 font-display font-bold text-3xl sm:text-5xl whitespace-nowrap ${
            outline ? 'text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.35)]' : 'text-white'
          }`}
        >
          {t}
          <span className="text-red-500 text-2xl sm:text-3xl">✦</span>
        </span>
      ))}
    </div>
  );

  return (
    <div
      ref={rootRef}
      className="relative bg-[#09090B] py-8 sm:py-10 overflow-hidden -rotate-1 scale-[1.02] border-y border-red-900/40 z-10"
      aria-hidden="true"
    >
      <div className="space-y-3">
        <Row />
        <Row outline />
      </div>
      <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#09090B] to-transparent" />
      <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#09090B] to-transparent" />
    </div>
  );
}
