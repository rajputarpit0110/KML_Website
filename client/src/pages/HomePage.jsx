import { useCallback, useEffect, useState } from 'react';
import api from '../api/client';
import Navbar from '../components/public/Navbar';
import HeroSection from '../components/public/HeroSection';
import AboutSection from '../components/public/AboutSection';
import DomainsSection from '../components/public/DomainsSection';
import AnnouncementsSection from '../components/public/AnnouncementsSection';
import EventsSection from '../components/public/EventsSection';
import MembersShowcase from '../components/public/MembersShowcase';
import ProjectsSection from '../components/public/ProjectsSection';
import JoinSection from '../components/public/JoinSection';
import ContactAndFooter from '../components/public/ContactAndFooter';
import TechMarquee from '../components/public/TechMarquee';
import WinterPromoSection from '../components/public/WinterPromoSection';
import Preloader from '../components/common/Preloader';
import useScrollReveal from '../hooks/useScrollReveal';

// show the full intro only on the first visit of a browser session
const shouldShowPreloader = () => {
  try {
    return !sessionStorage.getItem('kml_intro_seen');
  } catch {
    return true;
  }
};

export default function HomePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showPreloader, setShowPreloader] = useState(shouldShowPreloader);
  const [revealed, setRevealed] = useState(() => !shouldShowPreloader());
  const handleReveal = useCallback(() => setRevealed(true), []);

  const handlePreloaderDone = useCallback(() => {
    try {
      sessionStorage.setItem('kml_intro_seen', '1');
    } catch {
      /* ignore */
    }
    setShowPreloader(false);
  }, []);

  useScrollReveal(!loading && !error && !!data);

  // honour /#section links coming from other pages
  useEffect(() => {
    if (loading || !window.location.hash) return;
    const t = setTimeout(() => {
      document.querySelector(window.location.hash)?.scrollIntoView({ behavior: 'smooth' });
    }, 300);
    return () => clearTimeout(t);
  }, [loading]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const res = await api.get('/public/bootstrap');
        if (mounted && res.data.success) {
          setData(res.data.data);
          const seo = res.data.data.settings?.seo;
          if (seo?.title) document.title = seo.title;
        }
      } catch (err) {
        if (mounted) {
          setError('Unable to load website content. Please verify the backend server is running.');
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const preloader = showPreloader ? (
    <Preloader ready={!loading} onReveal={handleReveal} onDone={handlePreloaderDone} />
  ) : null;

  if (loading) {
    if (showPreloader) return <>{preloader}</>;
    return (
      <div className="min-h-screen bg-[#09090B] flex flex-col items-center justify-center text-white gap-4">
        <div className="w-10 h-10 rounded-full border-2 border-red-600 border-t-transparent animate-spin" />
        <span className="font-mono text-xs uppercase tracking-widest text-zinc-400">
          Initializing KRIVA ML Society...
        </span>
      </div>
    );
  }

  if (error) {
    return (
      <>
      {preloader}
      <div className="min-h-screen bg-[#09090B] flex flex-col items-center justify-center text-white px-4 text-center">
        <h1 className="text-2xl font-display font-bold mb-2">Connection Error</h1>
        <p className="text-zinc-400 text-sm max-w-md mb-6">{error}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="px-5 py-2.5 rounded-lg bg-red-700 hover:bg-red-600 text-sm font-semibold"
        >
          Retry
        </button>
      </div>
      </>
    );
  }

  const settings = data?.settings || {};
  const vis = settings.sectionVisibility || {};

  return (
    <>
    {preloader}
    <div className="min-h-screen flex flex-col">
      <Navbar settings={settings} />
      <main className="flex-1">
        {vis.hero !== false && <HeroSection settings={settings} play={revealed} />}
        <TechMarquee />
        <WinterPromoSection />
        {vis.about !== false && <AboutSection settings={settings} />}
        {vis.domains !== false && <DomainsSection domains={data?.domains || []} />}
        {vis.announcements !== false && (
          <AnnouncementsSection announcements={data?.announcements || []} />
        )}
        {vis.events !== false && (
          <EventsSection events={data?.events || {}} activities={data?.activities || []} />
        )}
        {vis.members !== false && (
          <MembersShowcase members={data?.featuredMembers || []} />
        )}
        {vis.projects !== false && <ProjectsSection projects={data?.projects || []} />}
        {vis.join !== false && <JoinSection settings={settings} />}
      </main>
      <ContactAndFooter settings={settings} />
    </div>
    </>
  );
}
