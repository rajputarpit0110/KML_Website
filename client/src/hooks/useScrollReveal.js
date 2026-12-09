import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { splitText } from '../utils/split';

gsap.registerPlugin(ScrollTrigger);

/**
 * Site-wide scroll choreography, run once the page content is mounted.
 *  - [data-split]        headings reveal word-by-word
 *  - [data-reveal]       fade + rise
 *  - [data-reveal-group] direct children stagger in as they enter
 *  - [data-parallax="n"] moves at n * 100px over its scroll range
 */
export default function useScrollReveal(enabled = true, scopeRef = null) {
  useEffect(() => {
    if (!enabled) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const scope = scopeRef?.current || document.body;
    const splits = [];

    const ctx = gsap.context(() => {
      scope.querySelectorAll('[data-split]').forEach((el) => {
        const split = splitText(el, { type: 'words', mask: 'words' });
        splits.push(split);
        gsap.from(split.words, {
          yPercent: 110,
          opacity: 0,
          duration: 0.9,
          stagger: 0.05,
          ease: 'power4.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        });
      });

      scope.querySelectorAll('[data-reveal]').forEach((el) => {
        gsap.from(el, {
          y: 40,
          opacity: 0,
          duration: 0.9,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        });
      });

      scope.querySelectorAll('[data-reveal-group]').forEach((group) => {
        const items = Array.from(group.children);
        if (!items.length) return;
        gsap.set(items, { y: 50, opacity: 0 });
        ScrollTrigger.batch(items, {
          start: 'top 92%',
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              y: 0,
              opacity: 1,
              duration: 0.8,
              stagger: 0.08,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            }),
        });
      });

      scope.querySelectorAll('[data-parallax]').forEach((el) => {
        const amt = parseFloat(el.dataset.parallax) || 0.2;
        gsap.fromTo(
          el,
          { y: amt * 100 },
          {
            y: -amt * 100,
            ease: 'none',
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
          }
        );
      });
    }, scope);

    const refresh = setTimeout(() => ScrollTrigger.refresh(), 400);

    return () => {
      clearTimeout(refresh);
      ctx.revert();
      splits.forEach((s) => s.revert());
    };
  }, [enabled, scopeRef]);
}
