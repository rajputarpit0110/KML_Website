import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, CalendarDays, Clock3, Snowflake, Gift } from 'lucide-react';
import Snowfall from '../winter/Snowfall';
import { GiftBox, StarField } from '../winter/WinterArt';
import { INTERNSHIP } from '../../data/winterInternship';

gsap.registerPlugin(ScrollTrigger);

const fmt = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

export default function WinterPromoSection() {
  const ref = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.from('.promo-card', {
        clipPath: 'inset(12% 12% 12% 12% round 40px)',
        duration: 1.3,
        ease: 'expo.out',
        scrollTrigger: { trigger: ref.current, start: 'top 80%', once: true },
      });
      gsap.from('.promo-item', {
        y: 30,
        opacity: 0,
        stagger: 0.1,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: ref.current, start: 'top 70%', once: true },
      });
      gsap.to('.promo-gift', {
        y: -12,
        rotate: (i) => (i % 2 ? 6 : -6),
        duration: 2.2,
        stagger: 0.3,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} id="winter-internship" className="relative py-16 sm:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="promo-card relative overflow-hidden rounded-[2rem] winter-page text-white px-6 py-12 sm:px-12 sm:py-16 shadow-2xl shadow-blue-950/40">
          <StarField count={50} />
          <Snowfall fixed={false} density={0.45} />
          <div className="absolute -top-24 -right-16 w-72 h-72 rounded-full bg-[radial-gradient(circle,#fffbe6_0%,#fde68a_35%,transparent_70%)] opacity-30 blur-md" aria-hidden="true" />

          <div className="relative z-10 grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <span className="promo-item inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 ring-1 ring-white/20 text-xs font-mono uppercase tracking-widest text-sky-200">
                <Snowflake className="w-3.5 h-3.5" /> Applications open
              </span>
              <h2 className="promo-item mt-5 font-display font-bold text-4xl sm:text-6xl leading-[1.02]">
                <span className="text-frost">Winter</span>{' '}
                <span className="text-candy">Internship</span>
                <span className="block text-white/90 text-2xl sm:text-3xl mt-2 font-semibold">{INTERNSHIP.durationDays}-day program by KRIVA ML Society</span>
              </h2>
              <p className="promo-item mt-5 text-zinc-300 max-w-xl leading-relaxed">{INTERNSHIP.description}</p>

              <div className="promo-item mt-7 flex flex-wrap gap-3 text-sm">
                <span className="glass-ice inline-flex items-center gap-2 px-3.5 py-2 rounded-xl">
                  <CalendarDays className="w-4 h-4 text-sky-300" />
                  {fmt(INTERNSHIP.startDate)} – {fmt(INTERNSHIP.endDate)}
                </span>
                <span className="glass-ice inline-flex items-center gap-2 px-3.5 py-2 rounded-xl">
                  <Clock3 className="w-4 h-4 text-sky-300" /> {INTERNSHIP.durationDays} days · {INTERNSHIP.mode}
                </span>
                <span className="glass-ice inline-flex items-center gap-2 px-3.5 py-2 rounded-xl">
                  <Gift className="w-4 h-4 text-red-300" /> {INTERNSHIP.fee || INTERNSHIP.format}
                </span>
              </div>

              <Link
                to="/winter-internship"
                className="promo-item shine-sweep group mt-9 inline-flex items-center gap-2 px-7 py-4 rounded-xl bg-white text-[#0b1a3a] font-semibold shadow-xl shadow-sky-500/20"
              >
                Explore the internship
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            <div className="lg:col-span-5 relative h-56 sm:h-72 hidden sm:block" aria-hidden="true">
              <GiftBox className="promo-gift absolute left-[8%] bottom-0 w-32" color="#dc2626" ribbon="#fde047" />
              <GiftBox className="promo-gift absolute left-[38%] bottom-6 w-40" color="#1d4ed8" ribbon="#f8fafc" />
              <GiftBox className="promo-gift absolute right-[6%] bottom-0 w-28" color="#15803d" ribbon="#f87171" />
              <GiftBox className="promo-gift absolute left-[30%] top-0 w-20 opacity-80" color="#a21caf" ribbon="#fde047" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
