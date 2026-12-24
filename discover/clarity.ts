// Optional analytics are confined to static marketing pages. Never load on the app,
// authenticated surfaces, share URLs, or pages with arbitrary query/fragment data.
const projectId = import.meta.env.VITE_CLARITY_PROJECT_ID?.trim();
const canonicalOrigin = 'https://jenga-forge.vercel.app';
const paths = new Set([
  '/discover/ai-tools-kenya.html',
  '/discover/compare-ai-tools.html',
  '/discover/ai-workflow-stacks.html',
]);
const preferenceKey = 'jf-discovery-analytics-v1';
type Clarity = ((...args: unknown[]) => void) & { q?: unknown[][] };
const trackingWindow = window as Window & { clarity?: Clarity };

const panel = document.getElementById('analytics-preferences');
const enable = document.getElementById('enable-analytics');
const decline = document.getElementById('decline-analytics');
const status = document.getElementById('analytics-status');
const safeReferrer = () => {
  try {
    if (!document.referrer) return true;
    const referrer = new URL(document.referrer);
    return !referrer.search && !referrer.hash;
  } catch {
    return false;
  }
};

if (
  projectId && /^[a-zA-Z0-9]{6,20}$/.test(projectId) &&
  window.location.origin === canonicalOrigin &&
  paths.has(window.location.pathname) &&
  !window.location.search && !window.location.hash && safeReferrer() &&
  panel && enable && decline && status
) {
  const readPreference = () => {
    try { return window.localStorage.getItem(preferenceKey); } catch { return null; }
  };
  const savePreference = (value: 'granted' | 'denied') => {
    try { window.localStorage.setItem(preferenceKey, value); return true; } catch { return false; }
  };
  const start = () => {
    if (trackingWindow.clarity) return;
    const clarity: Clarity = (...args) => (clarity.q ??= []).push(args);
    trackingWindow.clarity = clarity;
    clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
    const tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    tag.src = 'https://www.clarity.ms/tag/' + projectId;
    tag.addEventListener('error', () => { status.textContent = 'Analytics could not load. Your preference is saved.'; });
    document.head.appendChild(tag);
  };
  const showPreference = (value: 'granted' | 'denied' | null) => {
    status.textContent = value === 'granted'
      ? 'Optional analytics enabled for public guides.'
      : 'Optional analytics off.';
    enable.hidden = value === 'granted';
    decline.textContent = value === 'granted' ? 'Turn off analytics' : 'Keep analytics off';
  };
  panel.hidden = false;
  const existing = readPreference();
  showPreference(existing === 'granted' || existing === 'denied' ? existing : null);
  if (existing === 'granted') start();
  enable.addEventListener('click', () => {
    if (!savePreference('granted')) {
      status.textContent = 'Browser storage is unavailable; analytics remain off.';
      return;
    }
    showPreference('granted');
    start();
  });
  decline.addEventListener('click', () => {
    const saved = savePreference('denied');
    const clarity = trackingWindow.clarity;
    if (clarity) {
      clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' });
      // Denied mode may still emit limited telemetry; navigate to stop the tag.
      // On storage failure, leave the marketing page entirely.
      if (saved) window.location.reload();
      else window.location.replace('/#/');
    } else {
      showPreference('denied');
    }
  });
}
