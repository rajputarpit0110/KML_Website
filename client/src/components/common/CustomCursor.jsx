import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';

const HOVER_SELECTOR = 'a, button, [role="button"], input, textarea, select, label, [data-cursor="hover"]';

export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');
  const isWinter = pathname.startsWith('/winter-internship');

  useEffect(() => {
    if (isAdmin) return;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    gsap.set([dot, ring], { xPercent: -50, yPercent: -50, x: -100, y: -100 });
    const dotX = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power3' });
    const dotY = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power3' });
    const ringX = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' });
    const ringY = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });

    const move = (e) => {
      dotX(e.clientX);
      dotY(e.clientY);
      ringX(e.clientX);
      ringY(e.clientY);
    };
    const over = (e) => {
      ring.classList.toggle('is-hover', !!e.target.closest?.(HOVER_SELECTOR));
    };
    const down = () => gsap.to(ring, { scale: 0.75, duration: 0.15 });
    const up = () => gsap.to(ring, { scale: 1, duration: 0.3, ease: 'back.out(3)' });

    window.addEventListener('mousemove', move, { passive: true });
    window.addEventListener('mouseover', over, { passive: true });
    window.addEventListener('mousedown', down);
    window.addEventListener('mouseup', up);
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseover', over);
      window.removeEventListener('mousedown', down);
      window.removeEventListener('mouseup', up);
    };
  }, [isAdmin]);

  if (isAdmin) return null;

  return (
    <>
      <div ref={ringRef} className={`kml-cursor-ring ${isWinter ? 'is-winter' : ''}`} aria-hidden="true" />
      <div ref={dotRef} className={`kml-cursor-dot ${isWinter ? 'is-winter' : ''}`} aria-hidden="true" />
    </>
  );
}
