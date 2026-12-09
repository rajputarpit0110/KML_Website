import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Send, Instagram, Linkedin, Github, Youtube, Twitter } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';
import KrivaLogo from '../common/KrivaLogo';
import KietLogo from '../common/KietLogo';
import DeveloperCredit, { DEVELOPER } from '../common/DeveloperCredit';

export default function ContactAndFooter({ settings }) {
  const toast = useToast();
  const contact = settings?.contact || {};
  const social = settings?.socialLinks || {};
  const footer = settings?.footer || {};

  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const socialItems = [
    { key: 'instagram', label: 'Instagram', url: social.instagram, icon: Instagram },
    { key: 'linkedin', label: 'LinkedIn', url: social.linkedin, icon: Linkedin },
    { key: 'github', label: 'GitHub', url: social.github, icon: Github },
    { key: 'youtube', label: 'YouTube', url: social.youtube, icon: Youtube },
    { key: 'twitter', label: 'X / Twitter', url: social.twitter, icon: Twitter },
  ].filter((s) => Boolean(s.url && s.url.trim()));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error('Please fill in your name, email, and message.');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/public/contact', form);
      toast.success(data.message || 'Message sent successfully!');
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not send message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Contact Section */}
      {settings?.sectionVisibility?.contact !== false && (
        <section id="contact" className="py-20 sm:py-28 bg-white border-t border-zinc-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-12 gap-12">
              <div className="lg:col-span-5 space-y-6">
                <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-red-700">
                  <span className="w-6 h-px bg-red-700" />
                  <span>Get In Touch</span>
                </div>

                <h2 data-split className="text-3xl sm:text-4xl font-display font-bold text-[#09090B]">
                  Connect with KRIVA ML Society
                </h2>

                <p className="text-zinc-600 leading-relaxed">
                  Have questions about workshops, collaborations, sponsorships, or joining the
                  society at KIET Deemed to be University? Reach out to us.
                </p>

                <div className="space-y-4 pt-2">
                  {contact.email && (
                    <div className="flex items-start gap-3.5">
                      <div className="w-10 h-10 rounded-lg bg-red-50 text-red-700 flex items-center justify-center shrink-0">
                        <Mail className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-xs font-mono uppercase text-zinc-500">Email</div>
                        <a
                          href={`mailto:${contact.email}`}
                          className="text-sm font-semibold text-[#09090B] hover:text-red-700"
                        >
                          {contact.email}
                        </a>
                      </div>
                    </div>
                  )}

                  {contact.phone && (
                    <div className="flex items-start gap-3.5">
                      <div className="w-10 h-10 rounded-lg bg-zinc-100 text-zinc-800 flex items-center justify-center shrink-0">
                        <Phone className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-xs font-mono uppercase text-zinc-500">Phone</div>
                        <span className="text-sm font-semibold text-[#09090B]">{contact.phone}</span>
                      </div>
                    </div>
                  )}

                  {contact.address && (
                    <div className="flex items-start gap-3.5">
                      <div className="w-10 h-10 rounded-lg bg-zinc-100 text-zinc-800 flex items-center justify-center shrink-0">
                        <MapPin className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-xs font-mono uppercase text-zinc-500">Campus</div>
                        <span className="text-sm text-zinc-700">{contact.address}</span>
                      </div>
                    </div>
                  )}
                </div>

                {socialItems.length > 0 && (
                  <div className="pt-4">
                    <div className="text-xs font-mono uppercase text-zinc-500 mb-3">
                      Follow Our Channels
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                      {socialItems.map((s) => {
                        const Icon = s.icon;
                        return (
                          <a
                            key={s.key}
                            href={s.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#FAFAFA] border border-zinc-200 text-xs font-semibold text-zinc-700 hover:border-red-700 hover:text-red-700 transition-colors"
                          >
                            <Icon className="w-4 h-4" />
                            {s.label}
                          </a>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Contact Form */}
              {contact.formEnabled !== false && (
                <div className="lg:col-span-7">
                  <form
                    onSubmit={handleSubmit}
                    className="p-6 sm:p-8 rounded-2xl bg-[#FAFAFA] border border-zinc-200 shadow-sm space-y-5"
                  >
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-2"
                        >
                          Full Name *
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          required
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          placeholder="Your name"
                          className="w-full px-4 py-2.5 rounded-lg bg-white border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-2"
                        >
                          Email Address *
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          required
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          placeholder="you@kiet.edu"
                          className="w-full px-4 py-2.5 rounded-lg bg-white border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-subject"
                        className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-2"
                      >
                        Subject
                      </label>
                      <input
                        id="contact-subject"
                        type="text"
                        value={form.subject}
                        onChange={(e) => setForm({ ...form, subject: e.target.value })}
                        placeholder="Workshop inquiry, collaboration, recruitment..."
                        className="w-full px-4 py-2.5 rounded-lg bg-white border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-2"
                      >
                        Message *
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        required
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                        placeholder="How can we help?"
                        className="w-full px-4 py-2.5 rounded-lg bg-white border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700 resize-y"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#09090B] hover:bg-red-700 text-white text-sm font-semibold transition-colors disabled:opacity-60"
                    >
                      <Send className="w-4 h-4" />
                      {submitting ? 'Sending...' : 'Send Message'}
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="bg-white text-zinc-700 border-t border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid md:grid-cols-12 gap-10 pb-10 border-b border-zinc-200">
            <div className="md:col-span-5 space-y-4">
              <KrivaLogo
                logoUrl={settings?.logoUrl}
                clubName={settings?.clubName || 'KRIVA ML Society'}
                shortName={settings?.shortName || 'KML'}
                dark={false}
                size="md"
              />
              <p className="text-[15px] text-zinc-600 leading-relaxed max-w-md">
                {footer.description}
              </p>
              <a
                href="https://www.kiet.edu"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 pt-2 group"
              >
                <KietLogo variant="full" className="h-14 w-auto px-2 py-1 border border-zinc-200 group-hover:border-red-300 transition-colors" />
              </a>
              <p className="text-xs font-mono text-zinc-500">
                {settings?.institution || 'KIET Deemed to be University, Ghaziabad, Uttar Pradesh, India'}
              </p>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h4 className="text-xs font-mono uppercase tracking-wider text-[#09090B] font-bold">
                Navigation
              </h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link to="/winter-internship" className="text-zinc-600 hover:text-red-700 transition-colors">
                    ❄ Winter Internship 2027
                  </Link>
                </li>
                {(footer.quickLinks || []).map((ql, i) => (
                  <li key={i}>
                    {ql.url.startsWith('/') ? (
                      <Link to={ql.url} className="text-zinc-600 hover:text-red-700 transition-colors">
                        {ql.label}
                      </Link>
                    ) : (
                      <a href={ql.url} className="text-zinc-600 hover:text-red-700 transition-colors">
                        {ql.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3">
              <h4 className="text-xs font-mono uppercase tracking-wider text-[#09090B] font-bold">
                Contact &amp; Social
              </h4>
              {contact.email && (
                <p className="text-sm text-zinc-600">
                  Email:{' '}
                  <a href={`mailto:${contact.email}`} className="text-[#09090B] font-semibold hover:text-red-700">
                    {contact.email}
                  </a>
                </p>
              )}
              {socialItems.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {socialItems.map((s) => {
                    const Icon = s.icon;
                    return (
                      <a
                        key={s.key}
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2.5 rounded-lg bg-[#FAFAFA] border border-zinc-200 text-zinc-600 hover:text-red-700 hover:border-red-300 transition-colors"
                        aria-label={s.label}
                      >
                        <Icon className="w-4 h-4" />
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="pt-10">
            <DeveloperCredit />
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
            <p>
              {footer.copyrightText}
              <span className="block sm:inline sm:ml-2">
                · Crafted with <span className="text-red-600">♥</span> by{' '}
                <a href={DEVELOPER.linkedin} target="_blank" rel="noopener noreferrer" className="font-semibold text-zinc-700 hover:text-red-700">
                  {DEVELOPER.name}
                </a>
              </span>
            </p>
            <Link to="/admin/login" className="text-zinc-500 hover:text-red-700 transition-colors font-medium">
              Admin Portal
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}
