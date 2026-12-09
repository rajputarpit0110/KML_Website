import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock3,
  MapPin,
  Snowflake,
  Ticket,
  Users,
  ArrowLeft,
  Video,
  GitBranch,
  GitMerge,
  AlertTriangle,
  Flag,
  ClipboardCheck,
  UserCheck,
  Sun,
} from 'lucide-react';

import api from '../api/client';
import Navbar from '../components/public/Navbar';
import DynamicIcon from '../components/common/DynamicIcon';
import KietLogo from '../components/common/KietLogo';
import DeveloperCredit from '../components/common/DeveloperCredit';
import Snowfall from '../components/winter/Snowfall';
import {
  ChristmasTree,
  GiftBox,
  SantaSleigh,
  SnowGround,
  Snowman,
  StarField,
  StringLights,
} from '../components/winter/WinterArt';
import useMagnetic from '../hooks/useMagnetic';
import { INTERNSHIP } from '../data/winterInternship';
import { splitText } from '../utils/split';

gsap.registerPlugin(ScrollTrigger, SplitText, MotionPathPlugin);

const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const GIFT_COLORS = [
  ['#dc2626', '#fde047'],
  ['#1d4ed8', '#f8fafc'],
  ['#15803d', '#f87171'],
  ['#a21caf', '#fde047'],
  ['#ea580c', '#f8fafc'],
];

/* ------------------------------------------------------------------ */
/*  Countdown                                                          */
/* ------------------------------------------------------------------ */
function useCountdown(target) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const diff = Math.max(0, new Date(target).getTime() - now);
  return {
    done: diff === 0,
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff / 3600000) % 24),
    minutes: Math.floor((diff / 60000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

function Countdown() {
  const start = useCountdown(INTERNSHIP.startDate);
  const ended = Date.now() > new Date(INTERNSHIP.endDate).getTime();

  if (start.done) {
    return (
      <div className="glass-ice inline-flex items-center gap-3 rounded-2xl px-5 py-4">
        <span className={`w-2.5 h-2.5 rounded-full ${ended ? 'bg-zinc-400' : 'bg-emerald-400 animate-pulse'}`} />
        <span className="font-semibold">
          {ended ? 'This edition has wrapped up. See you next winter!' : 'The internship is live right now!'}
        </span>
      </div>
    );
  }

  const units = [
    ['Days', start.days],
    ['Hours', start.hours],
    ['Mins', start.minutes],
    ['Secs', start.seconds],
  ];
  return (
    <div>
      <p className="text-xs font-mono uppercase tracking-[0.25em] text-sky-200/80 mb-3">Kicks off in</p>
      <div className="flex gap-2.5 sm:gap-3">
        {units.map(([label, val]) => (
          <div key={label} className="glass-ice rounded-2xl w-[68px] sm:w-20 py-3 text-center">
            <div className="font-display font-bold text-2xl sm:text-3xl tabular-nums text-white">
              {String(val).padStart(2, '0')}
            </div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-sky-200/70 mt-0.5">{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  FAQ item                                                           */
/* ------------------------------------------------------------------ */
function FaqItem({ q, a, open, onToggle }) {
  return (
    <div className="glass-ice rounded-2xl overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-4 text-left px-5 sm:px-6 py-5 font-semibold text-white"
      >
        <span>{q}</span>
        <ChevronDown className={`w-5 h-5 shrink-0 text-sky-300 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>
      <div className={`grid transition-[grid-template-rows] duration-500 ease-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden">
          <p className="px-5 sm:px-6 pb-5 text-zinc-300 leading-relaxed">{a}</p>
        </div>
      </div>
    </div>
  );
}

function SectionHeading({ eyebrow, title, sub }) {
  return (
    <div className="max-w-2xl mx-auto text-center mb-12 sm:mb-16">
      <span className="w-reveal inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.25em] text-sky-300">
        <Snowflake className="w-3.5 h-3.5" /> {eyebrow}
      </span>
      <h2 className="w-split mt-4 font-display font-bold text-3xl sm:text-5xl text-white leading-tight">{title}</h2>
      {sub && <p className="w-reveal mt-4 text-zinc-400 leading-relaxed">{sub}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */
export default function WinterInternshipPage() {
  const pageRef = useRef(null);
  const heroRef = useRef(null);
  const santaRef = useRef(null);
  const dropRefs = useRef([]);
  const [settings, setSettings] = useState({});
  const [openFaq, setOpenFaq] = useState(0);
  const [openGifts, setOpenGifts] = useState({});
  const ctaRef = useMagnetic(0.3);

  const regUrl = INTERNSHIP.registrationUrl;
  const regIsExternal = regUrl?.startsWith('http');

  useEffect(() => {
    document.title = `${INTERNSHIP.title} | KRIVA ML Society × KIET`;
    window.scrollTo(0, 0);
    let mounted = true;
    api
      .get('/public/bootstrap')
      .then((res) => {
        if (mounted && res.data?.success) setSettings(res.data.data.settings || {});
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  /* ---------------- hero intro + ambient loops ---------------- */
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    let split;

    const ctx = gsap.context(() => {
      split = splitText(gsap.utils.toArray('.w-hero-title', pageRef.current), { type: 'chars,words' });

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('.w-moon', { scale: 0.3, opacity: 0, duration: 1.6, ease: 'expo.out' })
        .from('.w-lights', { y: -60, opacity: 0, duration: 0.9 }, 0.2)
        .from('.w-badge', { y: 20, opacity: 0, duration: 0.6 }, 0.4)
        .from(
          split.chars,
          {
            y: () => gsap.utils.random(-260, -120),
            x: () => gsap.utils.random(-40, 40),
            rotate: () => gsap.utils.random(-90, 90),
            opacity: 0,
            duration: 1.4,
            ease: 'bounce.out',
            stagger: { each: 0.04, from: 'random' },
          },
          0.5
        )
        .from('.w-hero-fade', { y: 30, opacity: 0, duration: 0.8, stagger: 0.12 }, 1.2)
        .from('.w-ground', { yPercent: 60, opacity: 0, duration: 1.2, ease: 'expo.out' }, 0.3)
        .from('.w-tree', { y: 120, scale: 0.85, opacity: 0, duration: 1.3, ease: 'back.out(1.4)' }, 0.6)
        .from('.w-snowman', { y: 100, opacity: 0, duration: 1.1, ease: 'back.out(1.6)' }, 0.8)
        .from('.w-gift', { y: -300, opacity: 0, duration: 1, ease: 'bounce.out', stagger: 0.12 }, 1)
        .from('.w-ornament', { y: -160, duration: 1.2, ease: 'elastic.out(1, 0.4)', stagger: 0.1 }, 0.6);

      // tree lights twinkle randomly
      gsap.utils.toArray('.tree-light').forEach((el) => {
        gsap.to(el, {
          opacity: 0.25,
          duration: gsap.utils.random(0.4, 1.1),
          repeat: -1,
          yoyo: true,
          delay: gsap.utils.random(0, 2),
          ease: 'sine.inOut',
        });
      });
      gsap.to('.tree-star', {
        scale: 1.12,
        transformOrigin: '50% 50%',
        duration: 1.2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
      gsap.to('.tree-star-glow', { opacity: 0.4, duration: 1.2, repeat: -1, yoyo: true, ease: 'sine.inOut' });
      gsap.to('.w-ornament', {
        rotate: (i) => (i % 2 ? 7 : -7),
        transformOrigin: '50% 0%',
        duration: (i) => 2 + i * 0.4,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
      gsap.to('.w-snowman', { rotate: 2, transformOrigin: '50% 100%', duration: 2.5, repeat: -1, yoyo: true, ease: 'sine.inOut' });
      gsap.to('.w-gift-bob', { y: -8, duration: 1.8, repeat: -1, yoyo: true, ease: 'sine.inOut', stagger: 0.35, delay: 2.8 });

      // moon parallax
      gsap.to('.w-moon', {
        yPercent: 60,
        ease: 'none',
        scrollTrigger: { trigger: heroRef.current, start: 'top top', end: 'bottom top', scrub: true },
      });
      if (window.innerWidth >= 1024)
        gsap.to('.w-hero-content', {
        y: 120,
        opacity: 0.2,
        ease: 'none',
        scrollTrigger: { trigger: heroRef.current, start: 'top top', end: 'bottom top', scrub: true },
      });
    }, pageRef);

    return () => {
      ctx.revert();
      split?.revert();
    };
  }, []);

  /* ---------------- santa flight + gift drop ---------------- */
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const santa = santaRef.current;
    const hero = heroRef.current;
    if (!santa || !hero) return;
    if (reduced) {
      gsap.set(santa, { x: window.innerWidth * 0.55, y: 90, opacity: 1 });
      return;
    }

    let flightTl;
    let delayed;
    let dropIndex = 0;
    let leftToRight = true;

    const dropGift = () => {
      const gift = dropRefs.current[dropIndex % dropRefs.current.length];
      dropIndex += 1;
      if (!gift) return;
      const x = gsap.getProperty(santa, 'x') + (leftToRight ? 60 : santa.offsetWidth - 120);
      const y = gsap.getProperty(santa, 'y') + santa.offsetHeight * 0.4;
      const floor = hero.offsetHeight - 70;
      gsap.killTweensOf(gift);
      gsap
        .timeline()
        .set(gift, { x, y, opacity: 1, rotate: 0, scale: 0.6 })
        .to(gift, { y: floor, duration: 1.6, ease: 'bounce.out' })
        .to(gift, { x: x + (leftToRight ? 120 : -120), rotate: leftToRight ? 200 : -200, scale: 1, duration: 1.6, ease: 'power1.out' }, '<')
        .to(gift, { opacity: 0, duration: 0.6, delay: 2 });
    };

    const fly = () => {
      const w = window.innerWidth;
      const sw = santa.offsetWidth;
      const pts = [
        { x: -sw - 40, y: 170 },
        { x: w * 0.22, y: 50 },
        { x: w * 0.5, y: 110 },
        { x: w * 0.76, y: 200 }, // passes in front of the moon
        { x: w + 60, y: 70 },
      ];
      // mirror the route for the return flight (right → left)
      const path = leftToRight ? pts : pts.map((p) => ({ x: w - sw - p.x, y: p.y }));
      gsap.set(santa, { scaleX: leftToRight ? 1 : -1 });

      flightTl = gsap.timeline({
        onComplete: () => {
          leftToRight = !leftToRight;
          delayed = gsap.delayedCall(3.5, fly);
        },
      });
      flightTl
        .fromTo(
          santa,
          { x: path[0].x, y: path[0].y, opacity: 1 },
          { motionPath: { path, curviness: 1.25 }, duration: w < 768 ? 8 : 12, ease: 'none' }
        )
        .add(dropGift, '35%')
        .add(dropGift, '62%');
    };

    delayed = gsap.delayedCall(1.8, fly);

    return () => {
      delayed?.kill();
      flightTl?.kill();
      gsap.killTweensOf(dropRefs.current);
    };
  }, []);

  /* ---------------- scroll reveals ---------------- */
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    const splits = [];

    const ctx = gsap.context(() => {
      gsap.utils.toArray('.w-split').forEach((el) => {
        const s = splitText(el, { type: 'words', mask: 'words' });
        splits.push(s);
        gsap.from(s.words, {
          yPercent: 110,
          duration: 0.9,
          stagger: 0.05,
          ease: 'power4.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        });
      });

      gsap.utils.toArray('.w-reveal').forEach((el) => {
        gsap.from(el, {
          y: 30,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        });
      });

      gsap.utils.toArray('.w-group').forEach((group) => {
        gsap.from(group.children, {
          y: 60,
          opacity: 0,
          rotateX: -15,
          duration: 0.9,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: group, start: 'top 85%', once: true },
        });
      });

      // stat counters
      gsap.utils.toArray('.w-stat').forEach((el) => {
        const raw = el.dataset.value || '';
        const num = parseInt(raw, 10);
        if (Number.isNaN(num)) return;
        const suffix = raw.replace(String(num), '');
        const obj = { v: 0 };
        gsap.to(obj, {
          v: num,
          duration: 1.6,
          ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          onUpdate: () => {
            el.textContent = `${Math.round(obj.v)}${suffix}`;
          },
        });
      });

      // timeline progress line
      gsap.utils.toArray('.w-timeline').forEach((tlEl) => {
        gsap.fromTo(
          tlEl.querySelector('.w-tl-progress'),
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: { trigger: tlEl, start: 'top 70%', end: 'bottom 60%', scrub: true },
          }
        );
        tlEl.querySelectorAll('.w-tl-item').forEach((item) => {
          ScrollTrigger.create({
            trigger: item,
            start: 'top 68%',
            onEnter: () => item.classList.add('is-active'),
            onLeaveBack: () => item.classList.remove('is-active'),
          });
          gsap.from(item, {
            x: 40,
            opacity: 0,
            duration: 0.7,
            ease: 'power3.out',
            scrollTrigger: { trigger: item, start: 'top 90%', once: true },
          });
        });
      });

      // touch devices have no hover: unwrap the gifts as they scroll in
      if (!window.matchMedia('(hover: hover)').matches) {
        gsap.utils.toArray('.gift-card').forEach((card) => {
          ScrollTrigger.create({
            trigger: card,
            start: 'top 65%',
            once: true,
            onEnter: () => card.classList.add('is-open'),
          });
        });
      }

      // evaluation weight bars fill in
      gsap.utils.toArray('.w-bar').forEach((bar, i) => {
        gsap.from(bar, {
          scaleX: 0,
          transformOrigin: '0% 50%',
          duration: 1.2,
          delay: i * 0.08,
          ease: 'power3.out',
          scrollTrigger: { trigger: bar, start: 'top 92%', once: true },
        });
      });

      // final CTA tree grows in
      gsap.from('.w-cta-gift', {
        y: 80,
        opacity: 0,
        stagger: 0.12,
        duration: 1,
        ease: 'back.out(1.7)',
        scrollTrigger: { trigger: '.w-cta', start: 'top 75%', once: true },
      });
    }, pageRef);

    const t = setTimeout(() => ScrollTrigger.refresh(), 500);
    return () => {
      clearTimeout(t);
      ctx.revert();
      splits.forEach((s) => s.revert());
    };
  }, []);

  // plain render function (not a component) so the magnetic ref's DOM node survives re-renders
  const renderRegisterButton = (innerRef) => (
    <a
      ref={innerRef}
      href={regIsExternal ? regUrl : '#register'}
      target={regIsExternal ? '_blank' : undefined}
      rel={regIsExternal ? 'noopener noreferrer' : undefined}
      onClick={(e) => {
        if (!regIsExternal) {
          e.preventDefault();
          document.getElementById('register')?.scrollIntoView({ behavior: 'smooth' });
        }
      }}
      className="shine-sweep group inline-flex items-center gap-2 px-7 py-4 rounded-2xl bg-gradient-to-r from-red-700 via-red-600 to-rose-500 text-white font-semibold shadow-[0_10px_40px_-8px_rgba(239,68,68,0.7)]"
    >
      <Ticket className="w-5 h-5" />
      Register Now
      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
    </a>
  );

  return (
    <div ref={pageRef} className="winter-page relative min-h-screen text-white overflow-x-clip selection:bg-sky-300 selection:text-[#020617]">
      {/* ---------- fixed sky layers ---------- */}
      <div className="fixed inset-0 pointer-events-none" aria-hidden="true">
        <StarField count={110} />
        <div className="absolute -top-40 left-1/4 w-[600px] h-[400px] rounded-full bg-blue-600/10 blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[400px] rounded-full bg-red-700/10 blur-[140px]" />
      </div>
      <Snowfall density={1} className="z-20" />

      <Navbar settings={settings} dark />

      {/* =========================== HERO =========================== */}
      <section ref={heroRef} className="relative min-h-[100svh] flex items-center pt-36 pb-64 sm:pb-72 overflow-hidden">
        <div className="w-lights absolute top-[68px] sm:top-[76px] inset-x-0 z-10">
          <StringLights count={28} />
        </div>

        <div className="w-moon absolute top-[150px] right-3 sm:top-[22%] sm:right-[7%] z-[1] pointer-events-none w-14 h-14 sm:w-28 sm:h-28 lg:w-40 lg:h-40 rounded-full bg-[radial-gradient(circle_at_35%_35%,#fffdf0_0%,#fef3c7_45%,#fcd34d_100%)] shadow-[0_0_80px_20px_rgba(254,243,199,0.35),0_0_200px_60px_rgba(147,197,253,0.15)]">
          <span className="absolute top-[30%] left-[55%] w-5 h-5 rounded-full bg-amber-200/60" />
          <span className="absolute top-[58%] left-[30%] w-3 h-3 rounded-full bg-amber-200/60" />
          <span className="absolute top-[22%] left-[28%] w-2.5 h-2.5 rounded-full bg-amber-200/50" />
        </div>

        {/* hanging ornaments */}
        <div className="absolute top-[76px] right-[18%] hidden md:flex gap-10 z-10" aria-hidden="true">
          {[['#ef4444', 90], ['#facc15', 140], ['#38bdf8', 70]].map(([c, len], i) => (
            <div key={i} className="w-ornament flex flex-col items-center" style={{ height: len + 34 }}>
              <span className="w-px bg-zinc-500/70" style={{ height: len }} />
              <span className="w-2.5 h-2 rounded-sm bg-zinc-400" />
              <span
                className="w-8 h-8 rounded-full shadow-[inset_-4px_-6px_10px_rgba(0,0,0,0.35)]"
                style={{ background: `radial-gradient(circle at 30% 30%, #fff 0%, ${c} 35%, ${c} 100%)`, boxShadow: `0 0 24px ${c}80` }}
              />
            </div>
          ))}
        </div>

        {/* santa */}
        <div
          ref={santaRef}
          className="absolute top-20 left-0 z-[6] w-56 sm:w-80 pointer-events-none opacity-0 will-change-transform"
          aria-hidden="true"
        >
          <SantaSleigh className="w-full h-auto drop-shadow-[0_0_18px_rgba(255,216,107,0.35)]" />
        </div>

        {/* dropped gifts pool */}
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            ref={(el) => (dropRefs.current[i] = el)}
            className="absolute top-0 left-0 w-10 sm:w-12 z-[7] opacity-0 pointer-events-none"
            aria-hidden="true"
          >
            <GiftBox color={GIFT_COLORS[i][0]} ribbon={GIFT_COLORS[i][1]} className="w-full h-auto" />
          </div>
        ))}

        {/* ground scene */}
        <div className="absolute inset-x-0 bottom-0 z-[8] pointer-events-none" aria-hidden="true">
          <SnowGround className="w-ground block w-full h-40 sm:h-56" />
          <div className="w-tree absolute bottom-10 sm:bottom-14 right-[2%] sm:right-[6%] w-32 sm:w-56 lg:w-80">
            <ChristmasTree className="w-full h-auto drop-shadow-[0_0_40px_rgba(250,204,21,0.25)]" />
          </div>
          <div className="absolute bottom-6 sm:bottom-10 right-[1%] sm:right-[4%] flex items-end gap-1 sm:gap-2">
            <GiftBox className="w-gift w-gift-bob w-12 sm:w-16" color="#dc2626" ribbon="#fde047" />
            <GiftBox className="w-gift w-gift-bob w-9 sm:w-12" color="#1d4ed8" ribbon="#f8fafc" />
          </div>
          <div className="absolute bottom-6 sm:bottom-9 right-[20%] sm:right-[27%] lg:right-[30%] flex items-end gap-1 sm:gap-2">
            <GiftBox className="w-gift w-gift-bob w-10 sm:w-14" color="#15803d" ribbon="#f87171" />
            <GiftBox className="w-gift w-gift-bob w-14 sm:w-20" color="#a21caf" ribbon="#fde047" />
            <GiftBox className="w-gift w-8 sm:w-11" color="#ea580c" ribbon="#f8fafc" />
          </div>
          <div className="w-snowman absolute bottom-8 sm:bottom-12 left-[3%] w-20 sm:w-28 lg:w-32 hidden sm:block">
            <Snowman className="w-full h-auto" />
          </div>
        </div>

        <div className="w-hero-content relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="max-w-3xl">
            <div className="w-badge inline-flex flex-wrap items-center gap-3 mb-7">
              <div className="flex items-center gap-2 pl-1.5 pr-3.5 py-1.5 rounded-full glass-ice">
                <img src={settings?.logoUrl || '/kriva-logo.jpg'} alt="KRIVA ML Society logo" className="w-7 h-7 rounded-full object-contain bg-white p-0.5" />
                <span className="text-[10px] text-sky-200">×</span>
                <KietLogo variant="emblem" className="w-7 h-7 rounded-full p-0.5" />
                <span className="text-xs sm:text-sm font-medium text-sky-100">KRIVA ML Society presents</span>
              </div>
            </div>

            <h1 className="font-display font-bold leading-[0.95] tracking-tight">
              <span className="w-hero-title block text-[3.2rem] sm:text-7xl lg:text-[6.5rem] text-frost">Winter</span>
              <span className="w-hero-title block text-[3.2rem] sm:text-7xl lg:text-[6.5rem] text-candy pb-2">Internship</span>
              <span className="w-hero-fade mt-2 inline-flex items-center gap-3 text-2xl sm:text-4xl text-white/90">
                {INTERNSHIP.year}
                <span className="h-px w-16 sm:w-24 bg-gradient-to-r from-sky-300 to-transparent" />
                <span className="text-base sm:text-xl font-mono font-medium text-sky-200 tracking-wide">{INTERNSHIP.durationDays}-day program</span>
              </span>
            </h1>

            <p className="w-hero-fade mt-6 text-lg sm:text-xl text-zinc-300 max-w-2xl leading-relaxed">
              <span className="text-white font-semibold">{INTERNSHIP.tagline}</span>{' '}
              {INTERNSHIP.description}
            </p>

            <div className="w-hero-fade mt-7 flex flex-wrap gap-2.5 text-sm">
              <span className="glass-ice inline-flex items-center gap-2 px-3.5 py-2 rounded-xl">
                <CalendarDays className="w-4 h-4 text-sky-300" />
                {fmtDate(INTERNSHIP.startDate)} – {fmtDate(INTERNSHIP.endDate)}
              </span>
              <span className="glass-ice inline-flex items-center gap-2 px-3.5 py-2 rounded-xl">
                <MapPin className="w-4 h-4 text-sky-300" /> {INTERNSHIP.mode}
              </span>
              <span className="glass-ice inline-flex items-center gap-2 px-3.5 py-2 rounded-xl">
                <Flag className="w-4 h-4 text-sky-300" /> {INTERNSHIP.format}
              </span>
              {INTERNSHIP.seats && (
                <span className="glass-ice inline-flex items-center gap-2 px-3.5 py-2 rounded-xl">
                  <Users className="w-4 h-4 text-sky-300" /> {INTERNSHIP.seats}
                </span>
              )}
            </div>

            <div className="w-hero-fade mt-9 flex flex-col sm:flex-row sm:items-end gap-8">
              <div className="flex flex-wrap items-center gap-3">
                {renderRegisterButton(ctaRef)}
                <a
                  href="#curriculum"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('curriculum')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl text-sky-100 ring-1 ring-white/20 hover:bg-white/10 font-semibold transition-colors"
                >
                  View timeline
                </a>
              </div>
            </div>

            <div className="w-hero-fade mt-10">
              <Countdown />
            </div>
          </div>
        </div>
      </section>

      {/* =========================== STATS =========================== */}
      <section className="relative z-10 pt-24 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#cfe0f3] via-[#cfe0f3]/40 to-transparent pointer-events-none" aria-hidden="true" />
        <div className="w-group relative max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {INTERNSHIP.stats.map((s) => (
            <div key={s.label} className="glass-ice rounded-3xl p-6 text-center">
              <div className="w-stat font-display font-bold text-4xl sm:text-5xl text-frost" data-value={s.value}>
                {s.value}
              </div>
              <div className="mt-1 text-xs font-mono uppercase tracking-[0.2em] text-sky-200/70">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* =========================== ABOUT =========================== */}
      <section className="relative z-10 py-24 sm:py-32 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="w-reveal inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.25em] text-sky-300">
              <Snowflake className="w-3.5 h-3.5" /> About the program
            </span>
            <h2 className="w-split mt-4 font-display font-bold text-3xl sm:text-5xl leading-tight">
              Spend your winter break building, not scrolling.
            </h2>
            <p className="w-reveal mt-6 text-zinc-300 leading-relaxed">
              The <strong className="text-white">{INTERNSHIP.fullTitle}</strong> is a{' '}
              <strong className="text-white">{INTERNSHIP.durationDays}-day, 100% online</strong> program run by KRIVA ML
              Society at <strong className="text-white">KIET Deemed to be University</strong>. It runs in three phases:
              setup, making, and engineering enhancement. Every team ends with a functional multi-agent project, a
              genuine Git history and observability in place.
            </p>
            <ul className="w-reveal mt-6 space-y-3">
              {INTERNSHIP.highlights.map((t) => (
                <li key={t} className="flex items-start gap-3 text-zinc-200">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" /> {t}
                </li>
              ))}
            </ul>
          </div>

          <div className="w-reveal relative">
            <div className="glass-ice rounded-[2rem] p-8 sm:p-10">
              <div className="flex items-center justify-center gap-5 sm:gap-8">
                <img src={settings?.logoUrl || '/kriva-logo.jpg'} alt="KRIVA ML Society logo" className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl object-contain bg-white p-1.5 shadow-2xl" />
                <Snowflake className="w-8 h-8 text-sky-300 animate-[spin_8s_linear_infinite]" />
                <KietLogo variant="emblem" className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl p-2 shadow-2xl" />
              </div>
              <div className="mt-8 grid grid-cols-2 gap-3 text-sm">
                {[
                  ['Organised by', INTERNSHIP.organiser],
                  ['Mode', INTERNSHIP.mode],
                  ['Duration', `${INTERNSHIP.durationDays} days · 3 phases`],
                  INTERNSHIP.fee ? ['Fee', INTERNSHIP.fee] : ['Format', INTERNSHIP.format],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-2xl bg-white/5 ring-1 ring-white/10 p-4">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-sky-200/70">{k}</div>
                    <div className="mt-1 font-semibold text-white">{v}</div>
                  </div>
                ))}
              </div>
              <div className="mt-6 flex flex-col items-center gap-3">
                <KietLogo variant="full" className="h-16 w-auto px-3 py-1.5" />
                <span className="text-xs font-mono uppercase tracking-[0.3em] text-sky-200/80">{INTERNSHIP.motto}</span>
              </div>
            </div>
            <GiftBox className="absolute -top-8 -right-4 w-20 rotate-12 w-gift-bob" color="#dc2626" ribbon="#fde047" />
            <GiftBox className="absolute -bottom-6 -left-6 w-16 -rotate-12 w-gift-bob" color="#1d4ed8" ribbon="#f8fafc" />
          </div>
        </div>
      </section>

      {/* =========================== PHASES OVERVIEW =========================== */}
      <section className="relative z-10 py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <SectionHeading
            eyebrow="Project phases"
            title="Three phases. One working product."
            sub={`Setup, making and engineering enhancement over ${INTERNSHIP.durationDays} days. Guardrails are optional.`}
          />
          <div className="w-group grid md:grid-cols-3 gap-5" style={{ perspective: 1000 }}>
            {INTERNSHIP.phases.map((ph, i) => (
              <div
                key={ph.label}
                className="group relative glass-ice rounded-3xl p-6 sm:p-7 overflow-hidden transition-all duration-500 hover:-translate-y-2 hover:border-sky-300/40 hover:shadow-[0_20px_60px_-15px_rgba(56,189,248,0.35)]"
              >
                <div className="absolute -top-16 -right-16 w-40 h-40 rounded-full bg-sky-400/10 blur-2xl group-hover:bg-sky-400/25 transition-colors" />
                <div className="absolute top-4 right-5 font-mono text-5xl font-bold text-white/5">0{i + 1}</div>
                <div className="relative flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center shadow-lg shadow-sky-500/30 group-hover:rotate-[10deg] group-hover:scale-110 transition-transform">
                    <DynamicIcon name={ph.icon} className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <div className="text-xs font-mono uppercase tracking-wider text-sky-300">{ph.label}</div>
                    <div className="text-sm text-zinc-400">
                      {ph.dates} · {ph.length}
                    </div>
                  </div>
                </div>
                <h3 className="relative mt-5 text-2xl font-display font-bold">{ph.title}</h3>
                <dl className="relative mt-4 space-y-3 text-sm">
                  <div>
                    <dt className="text-[11px] font-mono uppercase tracking-wider text-sky-200/70">Focus</dt>
                    <dd className="mt-0.5 text-zinc-200">{ph.focus}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-mono uppercase tracking-wider text-sky-200/70">Deliverable</dt>
                    <dd className="mt-0.5 text-zinc-200">{ph.deliverable}</dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================== TIMELINE =========================== */}
      <section id="curriculum" className="relative z-10 py-20 sm:py-28 px-4 sm:px-6 lg:px-8 scroll-mt-20">
        <div className="max-w-7xl mx-auto">
          <SectionHeading
            eyebrow={`${INTERNSHIP.durationDays}-day roadmap`}
            title="Day-by-day timeline"
            sub="Milestone reviews and professional sessions are marked on the days they happen."
          />
          <div className="grid lg:grid-cols-3 gap-10 lg:gap-8">
            {INTERNSHIP.phases.map((ph) => (
              <div key={ph.label} className="w-timeline relative">
                <div className="w-reveal mb-8">
                  <span className="px-3 py-1 rounded-full bg-gradient-to-r from-red-600 to-rose-500 text-xs font-mono font-bold uppercase tracking-wider">
                    {ph.label} · {ph.dates}
                  </span>
                  <h3 className="mt-3 font-display font-bold text-xl sm:text-2xl">{ph.title}</h3>
                </div>
                <div className="relative pl-10">
                  <div className="absolute left-[13px] top-2 bottom-2 w-0.5 bg-white/10 rounded-full" />
                  <div className="w-tl-progress absolute left-[13px] top-2 bottom-2 w-0.5 rounded-full bg-gradient-to-b from-sky-300 via-white to-red-400 origin-top" />
                  <div className="space-y-4">
                    {ph.days.map((d) => (
                      <div key={d.day} className="w-tl-item group relative">
                        <span className="absolute -left-10 top-4 w-7 h-7 rounded-full bg-[#0b1226] ring-2 ring-white/15 flex items-center justify-center transition-all duration-500 group-[.is-active]:ring-sky-300 group-[.is-active]:bg-sky-400 group-[.is-active]:shadow-[0_0_20px_rgba(125,211,252,0.8)]">
                          <Snowflake className="w-3.5 h-3.5 text-white/40 group-[.is-active]:text-[#0b1226] transition-colors" />
                        </span>
                        <div className="glass-ice rounded-2xl p-4 transition-colors duration-500 group-[.is-active]:border-sky-300/30">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-sky-300">{d.day}</span>
                            {d.tag && (
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold uppercase tracking-wider ${
                                  d.tag.startsWith('Milestone')
                                    ? 'bg-amber-400/15 text-amber-200 ring-1 ring-amber-300/30'
                                    : 'bg-emerald-400/15 text-emerald-200 ring-1 ring-emerald-300/30'
                                }`}
                              >
                                {d.tag}
                              </span>
                            )}
                          </div>
                          <div className="mt-1 text-sm text-zinc-200 leading-relaxed">{d.text}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                {ph.note && (
                  <p className="w-reveal mt-5 ml-10 text-xs text-sky-100/80 leading-relaxed rounded-xl bg-sky-400/5 ring-1 ring-sky-300/15 p-3">
                    {ph.note}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================== MILESTONES =========================== */}
      <section className="relative z-10 py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <SectionHeading
            eyebrow="Milestones & submissions"
            title="What to submit, and when"
            sub="Each milestone has a hard deadline and a set of mandatory submissions."
          />
          <div className="w-group grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {INTERNSHIP.milestones.map((m) => (
              <div key={m.code} className="relative glass-ice rounded-3xl p-6 flex flex-col">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center justify-center min-w-12 h-12 px-3 rounded-2xl bg-gradient-to-br from-amber-300 to-red-500 font-display font-bold text-lg shadow-lg shadow-red-500/30">
                    {m.code}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-xs font-mono font-semibold">
                    <CalendarDays className="w-3.5 h-3.5 text-sky-300" /> {m.deadline}
                  </span>
                </div>
                <h3 className="mt-5 text-xl font-display font-bold">{m.title}</h3>
                <p className="mt-1 text-sm text-sky-200/80">{m.evaluation}</p>
                <ul className="mt-5 space-y-2 text-sm text-zinc-300 border-t border-white/10 pt-4">
                  {m.submissions.map((x) => (
                    <li key={x} className="flex items-start gap-2">
                      <ClipboardCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" /> {x}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================== RULES =========================== */}
      <section className="relative z-10 py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <SectionHeading
            eyebrow="Rules for project making"
            title="How teams work"
            sub="Clear ownership, a daily rhythm and a real GitHub workflow from day one."
          />

          {/* team roles */}
          <div className="w-group flex flex-wrap justify-center gap-3 mb-10">
            {INTERNSHIP.teamRoles.map((r) => (
              <span key={r.name} className="glass-ice inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-medium">
                <DynamicIcon name={r.icon} className="w-4 h-4 text-sky-300" /> {r.name}
              </span>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="w-reveal glass-ice rounded-[2rem] p-7 sm:p-8">
              <h3 className="flex items-center gap-2 font-display font-bold text-xl sm:text-2xl">
                <Users className="w-5 h-5 text-sky-300" /> Team and execution
              </h3>
              <ul className="mt-5 space-y-3">
                {INTERNSHIP.teamRules.map((r) => (
                  <li key={r} className="flex items-start gap-3 text-sm text-zinc-300 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" /> {r}
                  </li>
                ))}
              </ul>
            </div>

            <div className="w-reveal glass-ice rounded-[2rem] p-7 sm:p-8">
              <h3 className="flex items-center gap-2 font-display font-bold text-xl sm:text-2xl">
                <Sun className="w-5 h-5 text-amber-300" /> Daily routine
              </h3>
              <div className="mt-5 space-y-3">
                {INTERNSHIP.dailyRoutine.map((r) => (
                  <div key={r.time} className="flex items-center gap-4 rounded-2xl bg-white/5 ring-1 ring-white/10 px-4 py-3">
                    <span className="w-28 shrink-0 text-xs font-mono font-semibold text-sky-300">{r.time}</span>
                    <span className="text-sm text-zinc-200">{r.text}</span>
                  </div>
                ))}
              </div>
              <h4 className="mt-8 flex items-center gap-2 font-display font-bold text-lg">
                <UserCheck className="w-5 h-5 text-sky-300" /> Mentor responsibilities
              </h4>
              <ul className="mt-3 space-y-2">
                {INTERNSHIP.mentorDuties.map((r) => (
                  <li key={r} className="flex items-start gap-3 text-sm text-zinc-300">
                    <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" /> {r}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* github workflow */}
          <div className="w-reveal mt-6 glass-ice rounded-[2rem] p-7 sm:p-8">
            <div className="grid lg:grid-cols-2 gap-8 items-center">
              <div>
                <h3 className="flex items-center gap-2 font-display font-bold text-xl sm:text-2xl">
                  <GitBranch className="w-5 h-5 text-sky-300" /> Mandatory GitHub workflow
                </h3>
                <ul className="mt-5 space-y-3">
                  {INTERNSHIP.githubRules.map((r) => (
                    <li key={r} className="flex items-start gap-3 text-sm text-zinc-300 leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" /> {r}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl bg-[#050b1c] ring-1 ring-white/10 p-5 font-mono text-xs sm:text-sm overflow-x-auto">
                <div className="flex items-center gap-2 text-emerald-300">
                  <GitMerge className="w-4 h-4" /> main <span className="text-zinc-500">(stable · no direct commits)</span>
                </div>
                <div className="ml-2 mt-1 border-l-2 border-sky-400/40 pl-4 pt-2">
                  <div className="flex items-center gap-2 text-sky-300">
                    <GitBranch className="w-4 h-4" /> develop <span className="text-zinc-500">(integration)</span>
                  </div>
                  <div className="ml-2 mt-1 border-l-2 border-amber-300/30 pl-4 pt-1 space-y-1.5">
                    {INTERNSHIP.featureBranches.map((b) => (
                      <div key={b} className="text-amber-200/90 whitespace-nowrap">
                        <span className="text-zinc-600">└─ </span>
                        {b}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-4 text-zinc-500">feat: · fix: · test: · docs: · refactor:</div>
              </div>
            </div>
            <div className="mt-7 flex items-start gap-3 rounded-2xl bg-red-500/10 ring-1 ring-red-400/30 p-4 text-sm">
              <AlertTriangle className="w-5 h-5 text-red-300 shrink-0" />
              <p className="text-red-100">
                <strong className="text-white">Non-negotiable:</strong> {INTERNSHIP.nonNegotiable}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================== DELIVERABLES + EVALUATION =========================== */}
      <section className="relative z-10 py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <SectionHeading
            eyebrow="Rules for project submission"
            title="Deliverables & evaluation"
            sub="Final team deliverables are due on 19 Jan. Live demos and scoring happen on 20 Jan."
          />
          <div className="grid lg:grid-cols-5 gap-6">
            <div className="lg:col-span-3 grid sm:grid-cols-2 gap-6">
              <div className="w-reveal glass-ice rounded-[2rem] p-7">
                <h3 className="font-display font-bold text-xl">Team deliverables</h3>
                <ol className="mt-5 space-y-2.5">
                  {INTERNSHIP.teamDeliverables.map((d, i) => (
                    <li key={d} className="flex items-start gap-3 text-sm text-zinc-300">
                      <span className="w-6 h-6 shrink-0 rounded-full bg-white/10 text-[11px] font-mono font-bold flex items-center justify-center text-sky-200">
                        {i + 1}
                      </span>
                      {d}
                    </li>
                  ))}
                </ol>
              </div>
              <div className="w-reveal glass-ice rounded-[2rem] p-7">
                <h3 className="font-display font-bold text-xl">From each participant</h3>
                <ol className="mt-5 space-y-2.5">
                  {INTERNSHIP.participantDeliverables.map((d, i) => (
                    <li key={d} className="flex items-start gap-3 text-sm text-zinc-300">
                      <span className="w-6 h-6 shrink-0 rounded-full bg-red-500/20 text-[11px] font-mono font-bold flex items-center justify-center text-red-200">
                        {INTERNSHIP.teamDeliverables.length + i + 1}
                      </span>
                      {d}
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="w-reveal lg:col-span-2 glass-ice rounded-[2rem] p-7">
              <h3 className="font-display font-bold text-xl">Evaluation criteria</h3>
              <div className="mt-5 space-y-4">
                {INTERNSHIP.evaluation.map((e) => (
                  <div key={e.criteria}>
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                      <span className="text-zinc-200">{e.criteria}</span>
                      <span className="font-mono font-bold text-sky-200">{e.weight}%</span>
                    </div>
                    <div className="mt-1.5 h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="w-bar h-full rounded-full bg-gradient-to-r from-sky-400 via-white to-red-400"
                        style={{ width: `${(e.weight / 30) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 font-display font-bold">
                <span>Total</span>
                <span>{INTERNSHIP.evaluation.reduce((a, e) => a + e.weight, 0)}%</span>
              </div>
              <p className="mt-4 text-xs text-zinc-400 leading-relaxed">{INTERNSHIP.evaluationNote}</p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================== INDUSTRY SESSIONS =========================== */}
      <section className="relative z-10 py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <SectionHeading
            eyebrow="Industry sessions"
            title="Four weekend sessions for your career"
            sub={`All sessions run ${INTERNSHIP.sessionInfo.time} on ${INTERNSHIP.sessionInfo.platform}. ${INTERNSHIP.sessionInfo.note}`}
          />
          <div className="w-group grid sm:grid-cols-2 gap-5">
            {INTERNSHIP.sessions.map((s, i) => (
              <div key={s.title} className="group relative glass-ice rounded-3xl p-6 sm:p-7 overflow-hidden">
                <div className="absolute -right-3 -top-6 font-display font-bold text-[7rem] leading-none text-white/[0.04] group-hover:text-sky-300/10 transition-colors">
                  {i + 1}
                </div>
                <div className="relative flex flex-wrap items-center gap-2 text-xs font-mono">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-red-600 to-rose-500 font-bold uppercase tracking-wider">
                    Session {i + 1}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10">
                    <CalendarDays className="w-3.5 h-3.5 text-sky-300" /> {s.date}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10">
                    <Video className="w-3.5 h-3.5 text-sky-300" /> 7:00 PM
                  </span>
                </div>
                <h3 className="relative mt-4 text-xl font-display font-bold leading-snug">{s.title}</h3>
                <div className="relative mt-4 flex flex-wrap gap-1.5">
                  {s.topics.map((t) => (
                    <span key={t} className="px-2.5 py-1 rounded-full bg-white/5 ring-1 ring-white/10 text-[11px] font-mono text-sky-100">
                      {t}
                    </span>
                  ))}
                </div>
                <div className="relative mt-5 rounded-2xl bg-emerald-400/10 ring-1 ring-emerald-300/20 p-4 text-sm">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-300">Practical assignment</div>
                  <div className="mt-1 text-zinc-200">{s.assignment}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================== PERKS (gift cards) =========================== */}
      <section className="relative z-10 py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <SectionHeading
            eyebrow="Unwrap your perks"
            title="What you take home"
            sub="Hover over (or tap) a gift to unwrap it."
          />
          <div className="w-group grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {INTERNSHIP.perks.map((p, i) => (
              <button
                type="button"
                key={p.title}
                onClick={() => setOpenGifts((o) => ({ ...o, [i]: !o[i] }))}
                className={`gift-card text-left rounded-3xl min-h-[210px] ring-1 ring-white/10 bg-[#0b1226] ${openGifts[i] ? 'is-open' : ''}`}
                aria-label={`Perk: ${p.title}`}
              >
                <div className="gift-wrap" style={i % 2 ? { background: 'repeating-linear-gradient(45deg, rgba(255,255,255,0.05) 0 12px, transparent 12px 24px), linear-gradient(145deg, #7f1d1d, #450a0a)' } : undefined} />
                <div className="ribbon-v" style={i % 2 ? { background: 'linear-gradient(90deg,#ca8a04,#fde047,#ca8a04)' } : undefined} />
                <div className="ribbon-h" style={i % 2 ? { background: 'linear-gradient(180deg,#ca8a04,#fde047,#ca8a04)' } : undefined} />
                <div className="gift-bow" aria-hidden="true">🎀</div>

                <div className="relative p-7 h-full flex flex-col">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-300 to-red-500 flex items-center justify-center shadow-lg shadow-red-500/30">
                    <DynamicIcon name={p.icon} className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="mt-5 text-xl font-display font-bold">{p.title}</h3>
                  <p className="mt-2 text-sm text-zinc-400 leading-relaxed">{p.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* =========================== ELIGIBILITY + STEPS =========================== */}
      <section className="relative z-10 py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-5 gap-8">
          <div className="w-reveal lg:col-span-2 glass-ice rounded-[2rem] p-8">
            <span className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.25em] text-sky-300">
              <Snowflake className="w-3.5 h-3.5" /> Eligibility
            </span>
            <h3 className="mt-3 font-display font-bold text-2xl sm:text-3xl">Who can apply?</h3>
            <ul className="mt-6 space-y-4">
              {INTERNSHIP.eligibility.map((e) => (
                <li key={e} className="flex items-start gap-3 text-zinc-300">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" /> {e}
                </li>
              ))}
            </ul>
            <div className="mt-8 rounded-2xl bg-red-500/10 ring-1 ring-red-400/30 p-4 text-sm">
              <div className="flex items-center gap-2 font-semibold text-red-200">
                <Clock3 className="w-4 h-4" /> {INTERNSHIP.registrationDeadline ? 'Registration closes' : 'Program starts'}
              </div>
              <div className="mt-1 text-white font-display text-lg">
                {fmtDate(INTERNSHIP.registrationDeadline || INTERNSHIP.startDate)}
              </div>
            </div>
          </div>

          <div className="lg:col-span-3">
            <span className="w-reveal inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.25em] text-sky-300">
              <Snowflake className="w-3.5 h-3.5" /> How to join
            </span>
            <h3 className="w-split mt-3 font-display font-bold text-2xl sm:text-4xl">Four steps to get started</h3>
            <div className="w-group mt-8 grid sm:grid-cols-2 gap-4">
              {INTERNSHIP.steps.map((s, i) => (
                <div key={s.title} className="relative glass-ice rounded-3xl p-6 overflow-hidden group">
                  <span className="absolute -right-2 -bottom-6 font-display font-bold text-[7rem] leading-none text-white/[0.04] group-hover:text-sky-300/10 transition-colors">
                    {i + 1}
                  </span>
                  <span className="inline-flex w-9 h-9 rounded-full bg-white text-[#0b1226] font-bold items-center justify-center">
                    {i + 1}
                  </span>
                  <h4 className="mt-4 font-display font-bold text-lg">{s.title}</h4>
                  <p className="mt-1 text-sm text-zinc-400">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =========================== FAQ =========================== */}
      <section className="relative z-10 py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <SectionHeading eyebrow="FAQ" title="Frequently asked questions" />
          <div className="w-group space-y-3">
            {INTERNSHIP.faqs.map((f, i) => (
              <FaqItem key={f.q} q={f.q} a={f.a} open={openFaq === i} onToggle={() => setOpenFaq(openFaq === i ? -1 : i)} />
            ))}
          </div>
        </div>
      </section>

      {/* =========================== FINAL CTA =========================== */}
      <section id="register" className="w-cta relative z-10 pt-24 sm:pt-32 overflow-hidden scroll-mt-16">
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center pb-56 sm:pb-64">
          <div className="text-5xl mb-4" aria-hidden="true">🎅</div>
          <h2 className="w-split font-display font-bold text-4xl sm:text-6xl leading-tight">
            Make this winter <span className="text-candy">count.</span>
          </h2>
          <p className="w-reveal mt-5 text-zinc-300 text-lg max-w-xl mx-auto">
            {INTERNSHIP.seats ? `Seats are limited to ${INTERNSHIP.seats.replace(' seats', '')}. ` : ''}
            {INTERNSHIP.registrationDeadline ? (
              <>
                Register before{' '}
                <span className="text-white font-semibold">{fmtDate(INTERNSHIP.registrationDeadline)}</span> to save your spot.
              </>
            ) : (
              <>
                {INTERNSHIP.durationDays} days, one multi-agent project, starting{' '}
                <span className="text-white font-semibold">{fmtDate(INTERNSHIP.startDate)}</span>.
              </>
            )}
          </p>
          <div className="w-reveal mt-9 flex flex-wrap justify-center gap-3">
            {regIsExternal ? (
              renderRegisterButton()
            ) : (
              <span className="inline-flex flex-col items-center gap-3">
                <span className="inline-flex items-center gap-2 px-7 py-4 rounded-2xl bg-white/10 ring-1 ring-white/20 text-white font-semibold">
                  <Ticket className="w-5 h-5 text-red-300" /> Registration link opens soon
                </span>
                <Link to="/#contact" className="text-sm text-sky-300 hover:text-sky-200 inline-flex items-center gap-1">
                  Questions? Contact KML <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </span>
            )}
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 pointer-events-none" aria-hidden="true">
          <SnowGround className="block w-full h-44 sm:h-56" />
          <div className="absolute bottom-8 inset-x-0 flex justify-center items-end gap-2 sm:gap-4">
            {GIFT_COLORS.map(([c, r], i) => (
              <GiftBox key={i} className={`w-cta-gift ${['w-12', 'w-16', 'w-20', 'w-14', 'w-10'][i]} sm:scale-125`} color={c} ribbon={r} />
            ))}
          </div>
          <div className="absolute bottom-10 left-[4%] w-24 sm:w-40 opacity-90">
            <ChristmasTree className="w-full h-auto" />
          </div>
          <div className="absolute bottom-10 right-[4%] w-24 sm:w-40 opacity-90">
            <ChristmasTree className="w-full h-auto" />
          </div>
        </div>
      </section>

      {/* =========================== FOOTER =========================== */}
      <footer className="relative z-10 bg-[#cfe0f3] text-[#0b1226]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <DeveloperCredit />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <img src={settings?.logoUrl || '/kriva-logo.jpg'} alt="KRIVA ML Society logo" className="w-12 h-12 rounded-xl object-contain bg-white p-0.5" />
            <KietLogo variant="full" className="h-12 w-auto px-2 py-0.5" />
          </div>
          <p className="text-sm text-center">
            © {new Date().getFullYear()} {INTERNSHIP.organiser} · {INTERNSHIP.institution}
          </p>
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold hover:text-red-700 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to KML home
          </Link>
        </div>
      </footer>
    </div>
  );
}
