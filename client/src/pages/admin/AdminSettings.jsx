import { useEffect, useState } from 'react';
import { Save, Image as ImageIcon, Plus, X } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../context/ToastContext';
import MediaPickerModal from './MediaPickerModal';

export default function AdminSettings() {
  const toast = useToast();
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pickerTarget, setPickerTarget] = useState(null); // 'logoUrl' | 'heroBg'

  useEffect(() => {
    api
      .get('/admin/settings')
      .then((res) => setSettings(res.data.settings))
      .catch(() => toast.error('Failed to load website settings'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/admin/settings', settings);
      setSettings(data.settings);
      toast.success('Website settings saved and published!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !settings) {
    return <div className="py-10 text-sm font-mono text-zinc-500">Loading settings...</div>;
  }

  const updateNested = (section, key, val) => {
    setSettings((prev) => ({
      ...prev,
      [section]: { ...(prev[section] || {}), [key]: val },
    }));
  };

  return (
    <form onSubmit={handleSave} className="space-y-8 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-4 sticky top-0 z-20 bg-[#FAFAFA]/95 backdrop-blur py-3 border-b border-zinc-200">
        <div>
          <h1 className="text-2xl font-display font-bold text-[#09090B]">Website Settings</h1>
          <p className="text-sm text-zinc-500">
            Configure branding, hero content, about &amp; stats, join CTA, social links, and visibility.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-red-700 hover:bg-red-600 text-white text-sm font-semibold disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save All Changes'}
        </button>
      </div>

      {/* 1. Branding & SEO */}
      <section className="p-6 rounded-2xl bg-white border border-zinc-200 space-y-4">
        <h2 className="text-lg font-display font-bold">Brand Identity &amp; SEO</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1">Club Name</label>
            <input
              type="text"
              value={settings.clubName || ''}
              onChange={(e) => setSettings({ ...settings, clubName: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1">Short Name</label>
            <input
              type="text"
              value={settings.shortName || ''}
              onChange={(e) => setSettings({ ...settings, shortName: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1">Institution</label>
            <input
              type="text"
              value={settings.institution || ''}
              onChange={(e) => setSettings({ ...settings, institution: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            placeholder="Official Logo URL (leave blank for built-in KRIVA geometric logo)"
            value={settings.logoUrl || ''}
            onChange={(e) => setSettings({ ...settings, logoUrl: e.target.value })}
            className="flex-1 min-w-[240px] px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
          />
          <button
            type="button"
            onClick={() => setPickerTarget('logoUrl')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-900 text-white text-xs font-semibold"
          >
            <ImageIcon className="w-4 h-4" /> Upload / Select Logo
          </button>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1">SEO Title</label>
            <input
              type="text"
              value={settings.seo?.title || ''}
              onChange={(e) => updateNested('seo', 'title', e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1">SEO Description</label>
            <input
              type="text"
              value={settings.seo?.description || ''}
              onChange={(e) => updateNested('seo', 'description', e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
          </div>
        </div>
      </section>

      {/* 2. Hero Section */}
      <section className="p-6 rounded-2xl bg-white border border-zinc-200 space-y-4">
        <h2 className="text-lg font-display font-bold">Hero Section</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1">Top Badge Text</label>
            <input
              type="text"
              value={settings.hero?.badgeText || ''}
              onChange={(e) => updateNested('hero', 'badgeText', e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1">Hero Heading</label>
            <input
              type="text"
              value={settings.hero?.heading || ''}
              onChange={(e) => updateNested('hero', 'heading', e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-zinc-600 mb-1">Hero Subheading</label>
          <textarea
            rows={3}
            value={settings.hero?.subheading || ''}
            onChange={(e) => updateNested('hero', 'subheading', e.target.value)}
            className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
          />
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <input
            type="text"
            placeholder="Primary CTA Text"
            value={settings.hero?.primaryCtaText || ''}
            onChange={(e) => updateNested('hero', 'primaryCtaText', e.target.value)}
            className="px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
          />
          <input
            type="text"
            placeholder="Primary CTA Link"
            value={settings.hero?.primaryCtaLink || ''}
            onChange={(e) => updateNested('hero', 'primaryCtaLink', e.target.value)}
            className="px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
          />
          <input
            type="text"
            placeholder="Secondary CTA Text"
            value={settings.hero?.secondaryCtaText || ''}
            onChange={(e) => updateNested('hero', 'secondaryCtaText', e.target.value)}
            className="px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
          />
          <input
            type="text"
            placeholder="Secondary CTA Link"
            value={settings.hero?.secondaryCtaLink || ''}
            onChange={(e) => updateNested('hero', 'secondaryCtaLink', e.target.value)}
            className="px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            placeholder="Hero Background Image URL (Optional)"
            value={settings.hero?.backgroundImageUrl || ''}
            onChange={(e) => updateNested('hero', 'backgroundImageUrl', e.target.value)}
            className="flex-1 min-w-[240px] px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
          />
          <button
            type="button"
            onClick={() => setPickerTarget('heroBg')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-900 text-white text-xs font-semibold"
          >
            <ImageIcon className="w-4 h-4" /> Choose / Upload Hero Image
          </button>
        </div>

        <div className="flex flex-wrap gap-6 pt-1">
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={settings.hero?.showNeuralNetwork !== false}
              onChange={(e) => updateNested('hero', 'showNeuralNetwork', e.target.checked)}
            />
            Show Neural Network Canvas
          </label>
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={settings.hero?.showFloatingShapes !== false}
              onChange={(e) => updateNested('hero', 'showFloatingShapes', e.target.checked)}
            />
            Show Floating Geometric Shapes
          </label>
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={settings.hero?.showMouseGlow !== false}
              onChange={(e) => updateNested('hero', 'showMouseGlow', e.target.checked)}
            />
            Show Mouse Glow Effect
          </label>
        </div>
      </section>

      {/* 3. About & Stats */}
      <section className="p-6 rounded-2xl bg-white border border-zinc-200 space-y-4">
        <h2 className="text-lg font-display font-bold">About, Mission, Vision &amp; Stats</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="About Title"
            value={settings.about?.title || ''}
            onChange={(e) => updateNested('about', 'title', e.target.value)}
            className="px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
          />
          <input
            type="text"
            placeholder="About Subtitle"
            value={settings.about?.subtitle || ''}
            onChange={(e) => updateNested('about', 'subtitle', e.target.value)}
            className="px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
          />
        </div>
        <textarea
          rows={3}
          placeholder="About Description"
          value={settings.about?.description || ''}
          onChange={(e) => updateNested('about', 'description', e.target.value)}
          className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
        />
        <div className="grid sm:grid-cols-2 gap-4">
          <textarea
            rows={3}
            placeholder="Mission"
            value={settings.about?.mission || ''}
            onChange={(e) => updateNested('about', 'mission', e.target.value)}
            className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
          />
          <textarea
            rows={3}
            placeholder="Vision"
            value={settings.about?.vision || ''}
            onChange={(e) => updateNested('about', 'vision', e.target.value)}
            className="w-full px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
          />
        </div>

        {/* Configurable Stats */}
        <div className="pt-3 border-t border-zinc-100 space-y-3">
          <div className="flex items-center justify-between">
            <label className="inline-flex items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={Boolean(settings.about?.showStats)}
                onChange={(e) => updateNested('about', 'showStats', e.target.checked)}
              />
              Display Club Statistics on Homepage
            </label>
            <button
              type="button"
              onClick={() =>
                updateNested('about', 'stats', [
                  ...(settings.about?.stats || []),
                  { label: 'Total Members', value: '', suffix: '+', visible: true },
                ])
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-red-700"
            >
              <Plus className="w-3.5 h-3.5" /> Add Stat
            </button>
          </div>

          {(settings.about?.stats || []).map((st, idx) => (
            <div key={idx} className="flex flex-wrap gap-2 items-center">
              <input
                type="text"
                placeholder="Label (e.g. Total Members)"
                value={st.label}
                onChange={(e) => {
                  const next = [...settings.about.stats];
                  next[idx] = { ...next[idx], label: e.target.value };
                  updateNested('about', 'stats', next);
                }}
                className="flex-1 min-w-[160px] px-3 py-1.5 rounded-lg border border-zinc-300 text-sm"
              />
              <input
                type="text"
                placeholder="Value (e.g. 120)"
                value={st.value}
                onChange={(e) => {
                  const next = [...settings.about.stats];
                  next[idx] = { ...next[idx], value: e.target.value };
                  updateNested('about', 'stats', next);
                }}
                className="w-28 px-3 py-1.5 rounded-lg border border-zinc-300 text-sm"
              />
              <input
                type="text"
                placeholder="Suffix (+)"
                value={st.suffix || ''}
                onChange={(e) => {
                  const next = [...settings.about.stats];
                  next[idx] = { ...next[idx], suffix: e.target.value };
                  updateNested('about', 'stats', next);
                }}
                className="w-20 px-3 py-1.5 rounded-lg border border-zinc-300 text-sm"
              />
              <button
                type="button"
                onClick={() =>
                  updateNested(
                    'about',
                    'stats',
                    settings.about.stats.filter((_, i) => i !== idx)
                  )
                }
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Join, Contact & Social Links */}
      <section className="p-6 rounded-2xl bg-white border border-zinc-200 space-y-4">
        <h2 className="text-lg font-display font-bold">Join Section, Contact &amp; Social Media</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Join Heading"
            value={settings.joinSection?.heading || ''}
            onChange={(e) => updateNested('joinSection', 'heading', e.target.value)}
            className="px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
          />
          <input
            type="text"
            placeholder="Recruitment Registration URL"
            value={settings.joinSection?.registrationUrl || ''}
            onChange={(e) => updateNested('joinSection', 'registrationUrl', e.target.value)}
            className="px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
          />
          <input
            type="text"
            placeholder="Recruitment Status Message"
            value={settings.joinSection?.recruitmentStatus || ''}
            onChange={(e) => updateNested('joinSection', 'recruitmentStatus', e.target.value)}
            className="px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
          />
          <input
            type="text"
            placeholder="Join CTA Text"
            value={settings.joinSection?.ctaText || ''}
            onChange={(e) => updateNested('joinSection', 'ctaText', e.target.value)}
            className="px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
          />
        </div>

        <div className="grid sm:grid-cols-3 gap-4 pt-2">
          <input
            type="email"
            placeholder="Contact Email"
            value={settings.contact?.email || ''}
            onChange={(e) => updateNested('contact', 'email', e.target.value)}
            className="px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
          />
          <input
            type="text"
            placeholder="Contact Phone (Optional)"
            value={settings.contact?.phone || ''}
            onChange={(e) => updateNested('contact', 'phone', e.target.value)}
            className="px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
          />
          <input
            type="text"
            placeholder="Campus Address"
            value={settings.contact?.address || ''}
            onChange={(e) => updateNested('contact', 'address', e.target.value)}
            className="px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
          />
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          {['instagram', 'linkedin', 'github', 'youtube', 'twitter'].map((key) => (
            <input
              key={key}
              type="url"
              placeholder={`${key.charAt(0).toUpperCase() + key.slice(1)} URL`}
              value={settings.socialLinks?.[key] || ''}
              onChange={(e) => updateNested('socialLinks', key, e.target.value)}
              className="px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
            />
          ))}
        </div>

        <div className="grid sm:grid-cols-2 gap-4 pt-2">
          <input
            type="text"
            placeholder="Footer Description"
            value={settings.footer?.description || ''}
            onChange={(e) => updateNested('footer', 'description', e.target.value)}
            className="px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
          />
          <input
            type="text"
            placeholder="Copyright Text"
            value={settings.footer?.copyrightText || ''}
            onChange={(e) => updateNested('footer', 'copyrightText', e.target.value)}
            className="px-3.5 py-2 rounded-lg border border-zinc-300 text-sm"
          />
        </div>
      </section>

      {/* 5. Homepage Section Visibility */}
      <section className="p-6 rounded-2xl bg-white border border-zinc-200 space-y-3">
        <h2 className="text-lg font-display font-bold">Homepage Section Visibility</h2>
        <div className="flex flex-wrap gap-5">
          {['hero', 'about', 'domains', 'announcements', 'events', 'members', 'projects', 'join', 'contact'].map(
            (sec) => (
              <label key={sec} className="inline-flex items-center gap-2 text-sm capitalize">
                <input
                  type="checkbox"
                  checked={settings.sectionVisibility?.[sec] !== false}
                  onChange={(e) => updateNested('sectionVisibility', sec, e.target.checked)}
                />
                {sec}
              </label>
            )
          )}
        </div>
      </section>

      <MediaPickerModal
        isOpen={Boolean(pickerTarget)}
        onClose={() => setPickerTarget(null)}
        folder="branding"
        onSelect={(url) => {
          if (pickerTarget === 'logoUrl') {
            setSettings((s) => ({ ...s, logoUrl: url }));
          } else if (pickerTarget === 'heroBg') {
            updateNested('hero', 'backgroundImageUrl', url);
          }
        }}
      />
    </form>
  );
}
