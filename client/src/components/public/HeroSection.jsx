import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ArrowRight, Sparkles, Terminal, Snowflake, ChevronRight } from 'lucide-react';
import KietLogo from '../common/KietLogo';
import useMagnetic from '../../hooks/useMagnetic';
import { splitText } from '../../utils/split';


export default function HeroSection({ settings, play = true }) {
  const heroRef = useRef(null);
  const canvasRef = useRef(null);
  const mouseGlowRef = useRef(null);
  const cardRef = useRef(null);
  const primaryRef = useMagnetic(0.3);
  const secondaryRef = useMagnetic(0.3);

  const hero = settings?.hero || {};
  const showNeuralNetwork = hero.showNeuralNetwork !== false;
  const showFloatingShapes = hero.showFloatingShapes !== false;
  const showMouseGlow = hero.showMouseGlow !== false;

  // GSAP entrance animations
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !play) return;

    let split;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, delay: 0.15 });
      split = splitText(heroRef.current.querySelector('.hero-title'), { type: 'words,chars', mask: 'words' });
      tl.from('.hero-pill', { y: -20, opacity: 0, duration: 0.6 })
        .from('.hero-badge', { y: 20, opacity: 0, duration: 0.6 }, '-=0.3')
        .from(split.chars, { yPercent: 120, duration: 0.9, stagger: 0.018, ease: 'power4.out' }, '-=0.3')
        .from('.hero-stagger', { y: 30, opacity: 0, duration: 0.85, stagger: 0.12, clearProps: 'transform' }, '-=0.6')
        .from('.hero-card', { y: 60, rotateX: 18, opacity: 0, duration: 1.1, ease: 'expo.out' }, '-=0.9')
        .from('.hero-kiet', { y: 20, opacity: 0, duration: 0.6 }, '-=0.6')
        .from('.hero-scroll', { opacity: 0, duration: 0.6 }, '-=0.3');

      gsap.to('.hero-scroll-dot', { y: 12, opacity: 0, duration: 1.3, repeat: -1, ease: 'power1.in' });
      gsap.to('.hero-pill-icon', { rotate: 360, duration: 6, repeat: -1, ease: 'none' });

      if (showFloatingShapes) {
        gsap.to('.hero-float-1', {
          y: -16,
          rotation: 4,
          duration: 3.6,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
        gsap.to('.hero-float-2', {
          y: 14,
          rotation: -5,
          duration: 4.4,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }
    }, heroRef);

    // 3D tilt on the logo card
    const card = cardRef.current;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    let onMove;
    let onLeave;
    if (card && fine) {
      const rx = gsap.quickTo(card, 'rotationX', { duration: 0.6, ease: 'power3' });
      const ry = gsap.quickTo(card, 'rotationY', { duration: 0.6, ease: 'power3' });
      gsap.set(card, { transformPerspective: 900 });
      onMove = (e) => {
        const r = card.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 14);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 14);
      };
      onLeave = () => {
        rx(0);
        ry(0);
      };
      card.addEventListener('mousemove', onMove);
      card.addEventListener('mouseleave', onLeave);
    }

    return () => {
      ctx.revert();
      split?.revert();
      if (card && onMove) {
        card.removeEventListener('mousemove', onMove);
        card.removeEventListener('mouseleave', onLeave);
      }
    };
  }, [showFloatingShapes, play]);

  // Interactive Neural Network Canvas
  useEffect(() => {
    if (!showNeuralNetwork) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationId;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const isMobile = width < 768;
    const nodeCount = isMobile ? 28 : 56;
    const maxDist = isMobile ? 110 : 155;
    const mouse = { x: -9999, y: -9999 };

    const nodes = Array.from({ length: nodeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r: Math.random() * 1.8 + 1.2,
      crimson: Math.random() > 0.65,
    }));

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      if (mouseGlowRef.current && showMouseGlow) {
        mouseGlowRef.current.style.transform = `translate(${mouse.x - 180}px, ${mouse.y - 180}px)`;
      }
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;

        // Draw connections
        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dx = n.x - m.x;
          const dy = n.y - m.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.22;
            ctx.strokeStyle =
              n.crimson || m.crimson
                ? `rgba(185, 28, 28, ${alpha * 1.35})`
                : `rgba(24, 24, 27, ${alpha * 0.5})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }

        // Mouse attraction line
        const mDist = Math.hypot(n.x - mouse.x, n.y - mouse.y);
        if (mDist < 170) {
          ctx.strokeStyle = `rgba(185, 28, 28, ${(1 - mDist / 170) * 0.45})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }

        // Draw node
        ctx.fillStyle = n.crimson ? 'rgba(185, 28, 28, 0.75)' : 'rgba(24, 24, 27, 0.35)';
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      animationId = requestAnimationFrame(render);
    };

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReduced) {
      render();
    }

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [showNeuralNetwork, showMouseGlow]);

  const headingText = hero.heading || 'Where Intelligence Meets Innovation.';
  const headingWords = headingText.trim().split(/\s+/);
  const headingLead = headingWords.slice(0, -1).join(' ');
  const headingLast = headingWords[headingWords.length - 1];

  const scrollToTarget = (e, target) => {
    if (target?.startsWith('#')) {
      e.preventDefault();
      document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="hero"
      ref={heroRef}
      className="relative min-h-[92vh] flex items-center bg-white text-[#09090B] overflow-hidden pt-28 pb-20 border-b border-zinc-200/80"
    >
      {/* Optional Admin Background Image */}
      {hero.backgroundImageUrl && (
        <div
          className="absolute inset-0 bg-cover bg-center opacity-15"
          style={{ backgroundImage: `url(${hero.backgroundImageUrl})` }}
          aria-hidden="true"
        />
      )}

      {/* Subtle architectural grid & crimson ambient glow */}
      <div className="absolute inset-0 bg-tech-grid-light pointer-events-none" aria-hidden="true" />
      <div
        className="absolute -top-40 -right-40 w-[520px] h-[520px] rounded-full bg-red-600/10 blur-[120px] pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-40 -left-32 w-[420px] h-[420px] rounded-full bg-red-700/10 blur-[110px] pointer-events-none"
        aria-hidden="true"
      />

      {/* Mouse-following crimson glow */}
      {showMouseGlow && (
        <div
          ref={mouseGlowRef}
          className="hidden md:block pointer-events-none absolute top-0 left-0 w-[360px] h-[360px] rounded-full bg-red-600/10 blur-[80px] transition-transform duration-150 ease-out"
          aria-hidden="true"
        />
      )}

      {/* Neural Network Canvas */}
      {showNeuralNetwork && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        />
      )}

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          {/* Left Content */}
          <div className="lg:col-span-7">
            <Link
              to="/winter-internship"
              className="hero-pill group inline-flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full bg-[#0b1a3a] text-white text-xs sm:text-sm font-medium shadow-lg shadow-blue-950/20 mb-5 hover:shadow-blue-900/40 transition-shadow"
            >
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-sky-400 to-blue-500 text-[10px] sm:text-[11px] font-mono font-bold uppercase tracking-wider">
                <Snowflake className="hero-pill-icon w-3 h-3" /> New
              </span>
              <span>Winter Internship 2026 · 2-week program by KRIVA</span>
              <ChevronRight className="w-4 h-4 text-sky-300 group-hover:translate-x-1 transition-transform" />
            </Link>

            <div className="hero-badge flex w-fit items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-50 border border-red-200 text-xs font-mono uppercase tracking-wider text-red-700 font-semibold mb-6">
              <Sparkles className="w-3.5 h-3.5 text-red-600" />
              <span>{hero.badgeText || 'KIET DEEMED TO BE UNIVERSITY • OFFICIAL ML SOCIETY'}</span>
            </div>

            <h1 className="hero-title text-4xl sm:text-5xl lg:text-6xl xl:text-[4.5rem] font-display font-bold tracking-tight leading-[1.04] text-[#09090B] mb-6">
              {headingLead}{headingLead ? ' ' : ''}
              <span className="text-gradient-crimson">{headingLast}</span>
            </h1>

            <p className="hero-stagger text-base sm:text-xl text-zinc-600 leading-relaxed max-w-2xl mb-9 font-normal">
              {hero.subheading ||
                'Welcome to KRIVA ML Society, the technology-driven community at KIET Deemed to be University. Explore Artificial Intelligence, Machine Learning, Web Development, DSA, and emerging technologies while building, learning, and evolving together.'}
            </p>

            <div className="hero-stagger flex flex-wrap items-center gap-4">
              <a
                ref={primaryRef}
                href={hero.primaryCtaLink || '#events'}
                onClick={(e) => scrollToTarget(e, hero.primaryCtaLink || '#events')}
                className="shine-sweep group inline-flex items-center gap-2 px-7 py-4 rounded-xl bg-gradient-to-r from-red-800 to-red-600 text-white font-semibold text-sm sm:text-base shadow-xl shadow-red-700/30 hover:shadow-red-700/50 transition-shadow"
              >
                {hero.primaryCtaText || 'Explore Our Events'}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </a>

              <a
                ref={secondaryRef}
                href={hero.secondaryCtaLink || '#domains'}
                onClick={(e) => scrollToTarget(e, hero.secondaryCtaLink || '#domains')}
                className="inline-flex items-center gap-2 px-7 py-4 rounded-xl bg-white/80 backdrop-blur hover:bg-white text-[#09090B] border border-zinc-300 hover:border-zinc-400 font-semibold text-sm sm:text-base transition-colors shadow-sm"
              >
                {hero.secondaryCtaText || 'Explore Domains'}
              </a>
            </div>

            <div className="hero-kiet mt-10 flex items-center gap-4">
              <KietLogo variant="full" className="h-14 sm:h-16 w-auto px-2 py-1 border border-zinc-200 shadow-sm" />
              <div className="text-xs sm:text-sm leading-snug text-zinc-500 max-w-[220px]">
                Official technical society of{' '}
                <span className="font-semibold text-zinc-800">KIET Deemed to be University</span>, Ghaziabad
              </div>
            </div>
          </div>

          {/* Right Official Logo & Architecture Card */}
          <div className="lg:col-span-5">
            <div className="relative max-w-md mx-auto" style={{ perspective: 1000 }}>
              {/* Floating geometric accent */}
              {showFloatingShapes && (
                <>
                  <div className="hero-float-1 absolute -top-6 -right-6 w-20 h-20 rounded-xl border border-red-600/25 bg-red-50/70 backdrop-blur-sm pointer-events-none" />
                  <div className="hero-float-2 absolute -bottom-6 -left-6 w-16 h-16 rounded-full border border-zinc-300 bg-white/80 pointer-events-none" />
                </>
              )}

              <div
                ref={cardRef}
                className="hero-card relative rounded-3xl bg-white/90 backdrop-blur border border-zinc-200 p-6 sm:p-8 shadow-[0_30px_80px_-20px_rgba(127,29,29,0.35)] will-change-transform"
                style={{ transformStyle: 'preserve-3d' }}
              >
                <div className="absolute -inset-px rounded-3xl bg-gradient-to-br from-red-600/30 via-transparent to-orange-400/30 -z-10 blur-sm" aria-hidden="true" />
                <div className="flex flex-col items-center text-center pb-5 mb-5 border-b border-zinc-200">
                  <img
                    src={settings?.logoUrl || '/kriva-logo.jpg'}
                    alt="KRIVA ML Society Official Logo"
                    className="w-44 h-44 sm:w-52 sm:h-52 object-contain rounded-xl mb-3"
                  />
                  <span className="inline-flex items-center gap-2 text-xs font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 pl-1 pr-3 py-1 rounded-full">
                    <KietLogo variant="emblem" className="w-6 h-6 rounded-full" />
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    KIET DEEMED TO BE UNIVERSITY
                  </span>
                </div>

                <div className="space-y-3 font-mono text-xs sm:text-sm text-zinc-700">
                  <div className="flex items-center gap-2 text-zinc-500">
                    <Terminal className="w-4 h-4 text-red-700" />
                    <span>kriva_core.init(&quot;KIET_UNIVERSITY&quot;)</span>
                  </div>
                  <div className="p-3.5 rounded-lg bg-[#FAFAFA] border border-zinc-200 space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-zinc-500">tracks:</span>
                      <span className="text-red-700 font-semibold">[&quot;AI/ML&quot;, &quot;DL&quot;, &quot;Web&quot;, &quot;DSA&quot;]</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">motto:</span>
                      <span className="text-[#09090B] font-semibold">&quot;Create • Learn • Evolve&quot;</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="hero-scroll hidden md:flex absolute bottom-6 left-1/2 -translate-x-1/2 flex-col items-center gap-2 text-[10px] font-mono uppercase tracking-[0.3em] text-zinc-400">
        <span className="w-6 h-10 rounded-full border-2 border-zinc-300 flex justify-center pt-2">
          <span className="hero-scroll-dot w-1 h-2 rounded-full bg-red-600" />
        </span>
        Scroll
      </div>
    </section>
  );
}
