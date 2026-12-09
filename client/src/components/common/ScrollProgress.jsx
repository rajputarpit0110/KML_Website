import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';

export default function ScrollProgress() {
  const barRef = useRef(null);
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');
  const isWinter = pathname.startsWith('/winter-internship');

  useEffect(() => {
    if (isAdmin) return;
    const bar = barRef.current;
    const setScale = gsap.quickTo(bar, 'scaleX', { duration: 0.25, ease: 'power2.out' });
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScale(max > 0 ? window.scrollY / max : 0);
    };
    gsap.set(bar, { scaleX: 0, transformOrigin: 'left center' });
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [isAdmin, pathname]);

  if (isAdmin) return null;

  return (
    <div
      ref={barRef}
      aria-hidden="true"
      className={`fixed top-0 left-0 right-0 h-[3px] z-[60] pointer-events-none ${
        isWinter
          ? 'bg-gradient-to-r from-sky-300 via-white to-red-400'
          : 'bg-gradient-to-r from-red-800 via-red-600 to-orange-500'
      }`}
    />
  );
}
