// Optional analytics: only explicit adult opt-in for this visible public guide.
// Grants are never persisted or automatically resumed on navigation/reload.
const projectId = import.meta.env.VITE_CLARITY_PROJECT_ID?.trim();
const canonicalOrigin = 'https://jenga-forge.vercel.app';
const paths = new Set([
  '/discover/ai-tools-kenya.html',
  '/discover/compare-ai-tools.html',
  '/discover/ai-workflow-stacks.html',
]);
const preferenceKey = 'jf-discovery-analytics-v2';
type Clarity = ((...args: unknown[]) => void) & { q?: unknown[][] };
const trackingWindow = window as Window & { clarity?: Clarity };
const panel = document.getElementById('analytics-preferences');
const enable = document.getElementById('enable-analytics');
const decline = document.getElementById('decline-analytics');
const adult = document.getElementById('analytics-adult') as HTMLInputElement | null;
const status = document.getElementById('analytics-status');
const safeLocation = () => window.location.origin === canonicalOrigin &&
  paths.has(window.location.pathname) && !window.location.search && !window.location.hash;
const safeReferrer = () => {
  try {
    if (!document.referrer) return true;
    const referrer = new URL(document.referrer);
    return referrer.origin === canonicalOrigin && paths.has(referrer.pathname) &&
      !referrer.search && !referrer.hash && !referrer.username && !referrer.password;
  } catch { return false; }
};

if (projectId && /^[a-zA-Z0-9]{6,20}$/.test(projectId) && safeLocation() &&
  safeReferrer() && panel && enable && decline && adult && status) {
  let active = false;
  let tag: HTMLScriptElement | undefined;
  let currentEpoch: string | null = null;
  let channel: BroadcastChannel | undefined;
  let storageReady = false;
  // A cross-tab revocation marker only: there is no persistent consent grant.
  const readEpoch = () => window.localStorage.getItem(preferenceKey);
  const revoke = (broadcast: boolean) => {
    if (broadcast) {
      try { channel?.postMessage('revoke'); } catch { /* Best effort; storage is the second channel. */ }
      try {
        window.localStorage.setItem(preferenceKey, 'revoked-' + crypto.randomUUID());
      } catch {
        // Suspend this page even if browser storage is unavailable.
      }
    }
    adult.checked = false;
    enable.hidden = false;
    decline.textContent = 'Keep analytics off';
    status.textContent = 'Optional analytics off.';
    if (!active) return;
    active = false;
    // Prevent an in-flight tag from being attached; a loaded SDK cannot be
    // unloaded reliably, so navigate immediately. Deny consent before leaving.
    tag?.remove();
    try {
      trackingWindow.clarity?.('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' });
    } finally {
      window.location.reload();
    }
  };
  const checkEpoch = () => {
    if (!active) return;
    try {
      if (!safeLocation() || readEpoch() !== currentEpoch) revoke(false);
    } catch { revoke(false); }
  };
  // Probe storage before presenting a working opt-in. No tracker request here.
  try {
    const probe = preferenceKey + '-probe';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    readEpoch();
    channel = new BroadcastChannel(preferenceKey);
    channel.addEventListener('message', event => { if (event.data === 'revoke') revoke(false); });
    storageReady = true;
    panel.hidden = false;
  } catch {
    panel.hidden = false;
    enable.hidden = true;
    adult.disabled = true;
    status.textContent = 'Browser storage is unavailable; analytics remain off.';
  }
  enable.addEventListener('click', () => {
    if (!storageReady || active || !adult.checked || !safeLocation() || !safeReferrer()) return;
    try {
      // Probe write too, since a successful read alone does not guarantee storage.
      const probe = preferenceKey + '-probe';
      window.localStorage.setItem(probe, '1');
      window.localStorage.removeItem(probe);
      currentEpoch = readEpoch();
    } catch {
      status.textContent = 'Browser storage is unavailable; analytics remain off.';
      return;
    }
    if (trackingWindow.clarity) return;
    const clarity: Clarity = (...args) => (clarity.q ??= []).push(args);
    trackingWindow.clarity = clarity;
    clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
    tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    tag.src = 'https://www.clarity.ms/tag/' + projectId;
    tag.addEventListener('error', () => revoke(false));
    active = true;
    status.textContent = 'Optional analytics enabled for this guide visit.';
    enable.hidden = true;
    decline.textContent = 'Turn off analytics';
    document.head.appendChild(tag);
    checkEpoch();
  });
  decline.addEventListener('click', () => revoke(true));
  adult.addEventListener('change', () => { if (!adult.checked && active) revoke(true); });
  window.addEventListener('storage', event => {
    if (event.key === null) revoke(false);
    else if (event.key === preferenceKey) checkEpoch();
  });
  window.addEventListener('hashchange', checkEpoch);
  window.addEventListener('popstate', checkEpoch);
  window.addEventListener('pageshow', event => {
    if (event.persisted) revoke(false);
    else checkEpoch();
  });
  document.addEventListener('visibilitychange', checkEpoch);
  window.addEventListener('focus', checkEpoch);
}
