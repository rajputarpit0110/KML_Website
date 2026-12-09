/**
 * Keep-alive pinger.
 *
 * Free hosting tiers (Render, Railway, etc.) put the server to sleep after ~15 minutes
 * without incoming traffic. Every 8 minutes this sends a request to the server's own
 * PUBLIC /api/health URL. The request goes through the host's proxy, so it counts as
 * traffic and the server stays awake.
 *
 * URL used (first one set wins):
 *   KEEP_ALIVE_URL       full URL to ping, e.g. https://kml-api.onrender.com/api/health
 *   RENDER_EXTERNAL_URL  set automatically by Render; /api/health is appended
 *
 * Pinging localhost would not keep a hosted server awake, so nothing runs when
 * neither variable is set (local development).
 * Set KEEP_ALIVE_DISABLED=true to switch it off.
 */
const INTERVAL_MS = 8 * 60 * 1000;
const TIMEOUT_MS = 30 * 1000;

const resolvePingUrl = () => {
  if (process.env.KEEP_ALIVE_URL) return process.env.KEEP_ALIVE_URL;
  if (process.env.RENDER_EXTERNAL_URL) {
    return `${process.env.RENDER_EXTERNAL_URL.replace(/\/+$/, '')}/api/health`;
  }
  return null;
};

export const startKeepAlive = () => {
  if (process.env.KEEP_ALIVE_DISABLED === 'true') {
    console.log('[keep-alive] disabled via KEEP_ALIVE_DISABLED');
    return null;
  }

  const url = resolvePingUrl();
  if (!url) {
    console.log('[keep-alive] no public URL configured (KEEP_ALIVE_URL / RENDER_EXTERNAL_URL), skipping');
    return null;
  }

  const ping = async () => {
    const started = Date.now();
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'kml-keep-alive' },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      console.log(`[keep-alive] ${res.status} ${url} (${Date.now() - started}ms)`);
    } catch (err) {
      console.warn(`[keep-alive] ping failed: ${err.message}`);
    }
  };

  console.log(`[keep-alive] pinging ${url} every ${INTERVAL_MS / 60000} minutes`);
  const timer = setInterval(ping, INTERVAL_MS);
  timer.unref?.(); // never keep the process alive on its own (clean shutdowns)
  return timer;
};
