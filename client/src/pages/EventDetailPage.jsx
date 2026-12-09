import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Video,
  ExternalLink,
  X,
  ChevronLeft,
  ChevronRight,
  Images,
} from 'lucide-react';
import api from '../api/client';
import { DUMMY_IMAGES, pickImage } from '../utils/placeholders';
import Navbar from '../components/public/Navbar';
import ContactAndFooter from '../components/public/ContactAndFooter';

export default function EventDetailPage() {
  const { idOrSlug } = useParams();
  const [settings, setSettings] = useState(null);
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lightboxIdx, setLightboxIdx] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get('/public/bootstrap').then((r) => r.data.data.settings).catch(() => null),
      api.get(`/public/events/${idOrSlug}`).then((r) => r.data.event).catch(() => null),
    ]).then(([s, evt]) => {
      setSettings(s);
      setEvent(evt);
      setLoading(false);
    });
  }, [idOrSlug]);

  const images = event?.images || [];

  const handleNext = useCallback(() => {
    if (images.length === 0) return;
    setLightboxIdx((prev) => (prev + 1) % images.length);
  }, [images.length]);

  const handlePrev = useCallback(() => {
    if (images.length === 0) return;
    setLightboxIdx((prev) => (prev - 1 + images.length) % images.length);
  }, [images.length]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, handleNext, handlePrev]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
      <Navbar settings={settings} />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/#events"
            className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-zinc-500 hover:text-red-700 mb-6"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Events
          </Link>

          {loading ? (
            <div className="py-20 text-center font-mono text-sm text-zinc-500">
              Loading event details...
            </div>
          ) : !event ? (
            <div className="p-12 rounded-2xl bg-white border border-zinc-200 text-center">
              <h1 className="text-2xl font-display font-bold mb-2">Event Not Found</h1>
              <p className="text-zinc-500 text-sm mb-6">
                This event may have been unpublished or removed.
              </p>
              <Link
                to="/"
                className="px-5 py-2.5 rounded-lg bg-[#09090B] text-white text-sm font-semibold"
              >
                Return Home
              </Link>
            </div>
          ) : (
            <article className="space-y-10">
              {/* Header */}
              <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-sm">
                {(
                  <div className="h-64 sm:h-96 bg-zinc-900">
                    <img
                      src={event.coverImageUrl || images[0]?.url || pickImage(DUMMY_IMAGES.event, event._id || event.title)}
                      alt={event.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div className="p-6 sm:p-10 space-y-6">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="px-3 py-1 rounded-md bg-red-50 text-red-700 border border-red-200 text-xs font-mono font-semibold uppercase">
                      {event.category}
                    </span>
                    <span className="px-3 py-1 rounded-md bg-zinc-100 text-zinc-800 border border-zinc-200 text-xs font-medium">
                      {event.status}
                    </span>
                  </div>

                  <h1 className="text-3xl sm:text-4xl font-display font-bold text-[#09090B]">
                    {event.title}
                  </h1>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 py-4 border-y border-zinc-100 text-sm text-zinc-700">
                    <div className="flex items-center gap-2.5">
                      <Calendar className="w-4 h-4 text-red-700 shrink-0" />
                      <span>
                        {new Date(event.date).toLocaleDateString('en-IN', {
                          weekday: 'short',
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </span>
                    </div>

                    {(event.startTime || event.endTime) && (
                      <div className="flex items-center gap-2.5">
                        <Clock className="w-4 h-4 text-red-700 shrink-0" />
                        <span>
                          {event.startTime}
                          {event.endTime ? ` – ${event.endTime}` : ''}
                        </span>
                      </div>
                    )}

                    {event.venue && (
                      <div className="flex items-center gap-2.5">
                        <MapPin className="w-4 h-4 text-red-700 shrink-0" />
                        <span>{event.venue}</span>
                      </div>
                    )}

                    {event.isOnline && event.meetingLink && (
                      <div className="flex items-center gap-2.5">
                        <Video className="w-4 h-4 text-red-700 shrink-0" />
                        <a
                          href={event.meetingLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-red-700 hover:underline font-medium"
                        >
                          Online Meeting Link
                        </a>
                      </div>
                    )}
                  </div>

                  <div className="prose max-w-none text-zinc-700 leading-relaxed whitespace-pre-line">
                    {event.fullDescription || event.shortDescription}
                  </div>

                  {event.registrationUrl &&
                    ['Upcoming', 'Registrations Open'].includes(event.status) && (
                      <div className="pt-2">
                        <a
                          href={event.registrationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-red-700 hover:bg-red-600 text-white font-semibold text-sm transition-colors"
                        >
                          Register for Event
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      </div>
                    )}
                </div>
              </div>

              {/* Unlimited Event Photo Gallery */}
              <section className="space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Images className="w-5 h-5 text-red-700" />
                    <h2 className="text-2xl font-display font-bold text-[#09090B]">
                      Event Gallery ({images.length})
                    </h2>
                  </div>
                </div>

                {images.length === 0 ? (
                  <div className="p-10 rounded-2xl bg-white border border-dashed border-zinc-300 text-center text-sm text-zinc-500">
                    No photographs have been uploaded for this event yet.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    {images.map((img, idx) => (
                      <button
                        key={img._id || idx}
                        type="button"
                        onClick={() => setLightboxIdx(idx)}
                        className="group relative aspect-[4/3] rounded-xl overflow-hidden bg-zinc-200 border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-red-700"
                      >
                        <img
                          src={img.url}
                          alt={img.caption || `${event.title} photo ${idx + 1}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                        {img.caption && (
                          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-2.5 text-left opacity-0 group-hover:opacity-100 transition-opacity">
                            <p className="text-xs text-white truncate">{img.caption}</p>
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </section>
            </article>
          )}
        </div>
      </main>

      {/* Responsive Full-Screen Lightbox */}
      <AnimatePresence>
        {lightboxIdx !== null && images[lightboxIdx] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-[90] bg-black/95 backdrop-blur-sm flex flex-col items-center justify-center p-4"
          >
            <div className="w-full max-w-6xl flex items-center justify-between text-white mb-4">
              <span className="font-mono text-xs text-zinc-400">
                {lightboxIdx + 1} / {images.length}
              </span>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white"
                aria-label="Close lightbox"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div
              className="relative w-full max-w-5xl flex items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              {images.length > 1 && (
                <button
                  type="button"
                  onClick={handlePrev}
                  className="absolute left-2 sm:-left-12 p-3 rounded-full bg-black/60 hover:bg-red-700 text-white transition-colors"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
              )}

              <motion.img
                key={images[lightboxIdx].url}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                src={images[lightboxIdx].url}
                alt={images[lightboxIdx].caption || 'Event gallery photo'}
                className="max-h-[75vh] max-w-full rounded-xl object-contain shadow-2xl"
              />

              {images.length > 1 && (
                <button
                  type="button"
                  onClick={handleNext}
                  className="absolute right-2 sm:-right-12 p-3 rounded-full bg-black/60 hover:bg-red-700 text-white transition-colors"
                  aria-label="Next image"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              )}
            </div>

            {images[lightboxIdx].caption && (
              <p className="mt-4 text-sm text-zinc-300 text-center max-w-2xl">
                {images[lightboxIdx].caption}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <ContactAndFooter settings={settings} />
    </div>
  );
}
