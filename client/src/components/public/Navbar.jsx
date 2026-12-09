import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X, ArrowUpRight, Snowflake } from 'lucide-react';
import KrivaLogo from '../common/KrivaLogo';
import KietLogo from '../common/KietLogo';

const NAV_ITEMS = [
  { label: 'Home', href: '#hero', sectionId: 'hero' },
  { label: 'About', href: '#about', sectionId: 'about' },
  { label: 'Domains', href: '#domains', sectionId: 'domains' },
  { label: 'Events', href: '#events', sectionId: 'events' },
  { label: 'Members', href: '#members', sectionId: 'members' },
  { label: 'Contact', href: '#contact', sectionId: 'contact' },
];

export default function Navbar({ settings, dark = false }) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/';

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 36);
      // hide when scrolling down past the fold, reveal when scrolling up
      if (Math.abs(y - lastY) > 6) {
        setHidden(y > lastY && y > 320);
        lastY = y;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!isHome) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-40% 0px -50% 0px' }
    );
    NAV_ITEMS.forEach((item) => {
      const el = document.getElementById(item.sectionId);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [isHome]);

  const handleNavClick = (e, item) => {
    e.preventDefault();
    setMobileOpen(false);
    if (!isHome) {
      navigate(`/${item.href}`);
      setTimeout(() => {
        document.getElementById(item.sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
      return;
    }
    document.getElementById(item.sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const joinUrl = settings?.joinSection?.registrationUrl || '#join';
  const joinCta = settings?.joinSection?.ctaText || 'Join KML';
  const isExternalJoin = joinUrl.startsWith('http');

  const navThemeDark = dark;
  const isWinter = location.pathname.startsWith('/winter-internship');

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        hidden && !mobileOpen ? '-translate-y-full' : 'translate-y-0'
      } ${
        navThemeDark
          ? scrolled
            ? 'bg-[#050816]/80 backdrop-blur-xl border-b border-white/10 shadow-lg shadow-black/30 py-3'
            : 'bg-transparent border-b border-transparent py-4'
          : scrolled
          ? 'bg-white/85 backdrop-blur-xl border-b border-zinc-200/90 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.15)] py-3'
          : 'bg-white/70 backdrop-blur-md border-b border-zinc-200/60 py-3.5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <Link to="/" className="shrink-0 focus:outline-none" aria-label="KRIVA ML Society Home">
          <KrivaLogo
            logoUrl={settings?.logoUrl}
            clubName={settings?.clubName || 'KRIVA ML Society'}
            shortName={settings?.shortName || 'KML'}
            dark={navThemeDark}
            size="md"
          />
        </Link>

        <a
          href="https://www.kiet.edu"
          target="_blank"
          rel="noopener noreferrer"
          className={`hidden xl:flex items-center pl-4 border-l ${navThemeDark ? 'border-white/15' : 'border-zinc-200'}`}
          aria-label="KIET Deemed to be University website"
        >
          <KietLogo variant="emblem" className="2xl:hidden h-11 w-11 p-0.5 shadow-sm" />
          <KietLogo variant="full" className="hidden 2xl:block h-11 w-auto px-1.5 py-0.5 shadow-sm" />
        </a>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = isHome && activeSection === item.sectionId;
            return (
              <a
                key={item.sectionId}
                href={item.href}
                onClick={(e) => handleNavClick(e, item)}
                className={`relative px-2.5 xl:px-3.5 py-2 text-[14px] xl:text-[15px] font-semibold rounded-lg transition-colors ${
                  navThemeDark
                    ? isActive
                      ? 'text-white'
                      : 'text-zinc-200 hover:text-white'
                    : isActive
                    ? 'text-red-700'
                    : 'text-zinc-700 hover:text-zinc-950'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    className={`absolute inset-x-2 -bottom-0.5 h-0.5 rounded-full ${
                      navThemeDark ? 'bg-red-500' : 'bg-red-700'
                    }`}
                  />
                )}
              </a>
            );
          })}
          <Link
            to="/winter-internship"
            className={`group relative ml-2 inline-flex items-center gap-1.5 whitespace-nowrap px-3.5 py-2 rounded-full text-[14px] font-semibold transition-all overflow-hidden ${
              isWinter
                ? 'bg-sky-400/15 text-sky-100 ring-1 ring-sky-300/40'
                : navThemeDark
                ? 'text-sky-100 ring-1 ring-white/20 hover:bg-white/10'
                : 'text-[#0b1a3a] bg-gradient-to-r from-sky-50 to-blue-50 ring-1 ring-sky-200 hover:ring-sky-400'
            }`}
          >
            <Snowflake className="w-4 h-4 text-sky-500 group-hover:rotate-180 transition-transform duration-700" />
            <span className="hidden xl:inline">Winter</span> Internship
            <span className="ml-0.5 px-1.5 py-px rounded-full bg-red-600 text-white text-[9px] font-mono tracking-wider animate-pulse">
              NEW
            </span>
          </Link>
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          {isExternalJoin ? (
            <a
              href={joinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 whitespace-nowrap px-4 py-2 rounded-lg bg-red-700 hover:bg-red-600 text-white text-sm font-semibold transition-all shadow-sm hover:shadow-red-700/25"
            >
              {joinCta}
              <ArrowUpRight className="w-4 h-4" />
            </a>
          ) : (
            <a
              href="#join"
              onClick={(e) => {
                e.preventDefault();
                if (!isHome) navigate('/#join');
                else document.getElementById('join')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 whitespace-nowrap px-4 py-2 rounded-lg bg-red-700 hover:bg-red-600 text-white text-sm font-semibold transition-all shadow-sm hover:shadow-red-700/25"
            >
              {joinCta}
              <ArrowUpRight className="w-4 h-4" />
            </a>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className={`lg:hidden p-2 rounded-lg transition-colors ${
            navThemeDark
              ? 'text-white hover:bg-white/10'
              : 'text-zinc-900 hover:bg-zinc-100'
          }`}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Animated Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`lg:hidden border-b shadow-lg overflow-hidden ${
              navThemeDark ? 'bg-[#050816]/95 backdrop-blur-xl border-white/10' : 'bg-white border-zinc-200'
            }`}
          >
            <div className="px-4 py-5 flex flex-col gap-1">
              <Link
                to="/winter-internship"
                onClick={() => setMobileOpen(false)}
                className="mb-2 flex items-center justify-between px-4 py-3 rounded-xl bg-gradient-to-r from-[#0b1a3a] to-[#7f1d1d] text-white text-[15px] font-semibold"
              >
                <span className="inline-flex items-center gap-2">
                  <Snowflake className="w-4 h-4 text-sky-300" /> Winter Internship 2026
                </span>
                <span className="px-1.5 py-px rounded-full bg-red-600 text-[9px] font-mono">NEW</span>
              </Link>
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.sectionId}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item)}
                  className={`px-4 py-3 rounded-lg text-[15px] font-semibold transition-colors ${
                    isHome && activeSection === item.sectionId
                      ? 'bg-red-50 text-red-700 border border-red-200'
                      : navThemeDark
                      ? 'text-zinc-200 hover:bg-white/10 hover:text-white'
                      : 'text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950'
                  }`}
                >
                  {item.label}
                </a>
              ))}
              <div className={`pt-3 mt-2 border-t ${navThemeDark ? 'border-white/10' : 'border-zinc-200'}`}>
                <a
                  href={isExternalJoin ? joinUrl : '#join'}
                  target={isExternalJoin ? '_blank' : undefined}
                  rel={isExternalJoin ? 'noopener noreferrer' : undefined}
                  onClick={() => setMobileOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-red-700 hover:bg-red-600 text-white text-sm font-semibold"
                >
                  {joinCta}
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
