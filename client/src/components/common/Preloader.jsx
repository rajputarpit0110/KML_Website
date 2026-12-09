import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

/**
 * Full-screen GSAP preloader. Counts up while `ready` is false and
 * slides away (curtain) once `ready` turns true and the intro has played.
 */
export default function Preloader({ ready, onReveal, onDone }) {
  const rootRef = useRef(null);
  const countRef = useRef(null);
  const introDone = useRef(false);
  const [introFinished, setIntroFinished] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      if (reduced) {
        introDone.current = true;
        setIntroFinished(true);
        return;
      }
      const counter = { v: 0 };
      const tl = gsap.timeline({
        onComplete: () => {
          introDone.current = true;
          setIntroFinished(true);
        },
      });
      tl.from('.pl-logo', { scale: 0.4, opacity: 0, duration: 0.7, stagger: 0.15, ease: 'back.out(1.8)' })
        .from('.pl-x', { scale: 0, rotate: -180, opacity: 0, duration: 0.5, ease: 'back.out(2)' }, '-=0.45')
        .from('.pl-word', { yPercent: 110, duration: 0.6, stagger: 0.06, ease: 'power4.out' }, '-=0.3')
        .to(counter, {
          v: 100,
          duration: 1.1,
          ease: 'power2.inOut',
          onUpdate: () => {
            if (countRef.current) countRef.current.textContent = String(Math.round(counter.v)).padStart(3, '0');
          },
        }, '<')
        .to('.pl-bar', { scaleX: 1, duration: 1.1, ease: 'power2.inOut' }, '<');
    }, rootRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!ready || !introFinished) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      onReveal?.();
      onDone?.();
      return;
    }
    const tl = gsap.timeline({ onComplete: () => onDone?.() });
    tl.to('.pl-content', { y: -40, opacity: 0, duration: 0.45, ease: 'power2.in' })
      .add(() => onReveal?.())
      .to('.pl-panel', { yPercent: -100, duration: 0.85, stagger: { each: 0.1, from: 'end' }, ease: 'power4.inOut' }, '-=0.1');
    return () => tl.kill();
  }, [ready, introFinished, onReveal, onDone]);

  return (
    <div ref={rootRef} className="fixed inset-0 z-[100] pointer-events-auto" aria-live="polite" aria-busy={!ready}>
      <div className="pl-panel absolute inset-0 bg-[#7F1D1D]" />
      <div className="pl-panel absolute inset-0 bg-[#09090B] flex items-center justify-center">
        <div className="pl-content flex flex-col items-center text-white px-6">
          <div className="flex items-center gap-5 mb-8">
            <img src="/kriva-logo.jpg" alt="" className="pl-logo w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-contain bg-white p-1 shadow-2xl shadow-red-900/40" />
            <span className="pl-x font-mono text-red-500 text-2xl">×</span>
            <img src="/kiet-emblem.png" alt="" className="pl-logo w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-contain bg-white p-1.5 shadow-2xl" />
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight flex flex-wrap justify-center gap-x-3 overflow-hidden">
            {['KRIVA', 'ML', 'Society'].map((w) => (
              <span key={w} className="inline-block overflow-hidden">
                <span className={`pl-word inline-block ${w === 'ML' ? 'text-red-500' : ''}`}>{w}</span>
              </span>
            ))}
          </h1>
          <p className="mt-3 font-mono text-[11px] sm:text-xs uppercase tracking-[0.3em] text-zinc-400">
            KIET Deemed to be University
          </p>
          <div className="mt-10 w-56 sm:w-72">
            <div className="h-px w-full bg-zinc-800 overflow-hidden">
              <div className="pl-bar h-full w-full bg-gradient-to-r from-red-700 to-orange-500 origin-left scale-x-0" />
            </div>
            <div className="mt-3 flex justify-between font-mono text-[11px] text-zinc-500">
              <span>{ready ? 'READY' : 'LOADING'}</span>
              <span><span ref={countRef}>000</span>%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
