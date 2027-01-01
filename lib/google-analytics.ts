export const GOOGLE_MEASUREMENT_ID = 'G-75QSEDY16N';
export const GOOGLE_CONSENT_KEY = 'bcs-google-analytics-consent';
export const GOOGLE_CONSENT_EVENT = 'bcs-google-analytics-preference';
const consentLifetime = 180 * 24 * 60 * 60 * 1000;

type Consent = 'granted' | 'denied' | 'unset';
type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  'ga-disable-G-75QSEDY16N'?: boolean;
};
let initialized = false;
let lastPage = '';

function analyticsWindow() {
  return window as AnalyticsWindow;
}

export function getGoogleConsent(): Consent {
  try {
    if (localStorage.getItem('bcs-analytics-opt-out') === 'yes') return 'denied';
    const saved = JSON.parse(localStorage.getItem(GOOGLE_CONSENT_KEY) || 'null');
    if (saved && (saved.value === 'granted' || saved.value === 'denied') &&
        typeof saved.at === 'number' && saved.at <= Date.now() &&
        Date.now() - saved.at < consentLifetime) return saved.value;
  } catch {
    // Treat unavailable storage and invalid preferences as no consent.
  }
  return 'unset';
}

export function subscribeGoogleConsent(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(GOOGLE_CONSENT_EVENT, callback);
  window.addEventListener('bcs-analytics-preference', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(GOOGLE_CONSENT_EVENT, callback);
    window.removeEventListener('bcs-analytics-preference', callback);
  };
}

export function saveGoogleConsent(value: 'granted' | 'denied') {
  localStorage.setItem(GOOGLE_CONSENT_KEY, JSON.stringify({ value, at: Date.now() }));
  if (value === 'denied') stopGoogleAnalytics();
  window.dispatchEvent(new Event(GOOGLE_CONSENT_EVENT));
}

function permittedHost() {
  return ['https://bettercallsim.co.uk', 'https://www.bettercallsim.co.uk']
    .includes(window.location.origin);
}

// These are public campaign labels. Never forward arbitrary query values, even
// if a visitor has put them inside a UTM parameter.
const campaignLabels = [
  ['utm_source', 'campaign_source', ['facebook', 'instagram', 'tiktok', 'linkedin', 'whatsapp', 'newsletter', 'email', 'google', 'qr']],
  ['utm_medium', 'campaign_medium', ['social', 'organic', 'email', 'referral', 'messaging', 'print', 'qr']],
  ['utm_campaign', 'campaign_name', ['review', 'book_review', 'family', 'estate_planning', 'wills', 'trusts', 'iht', 'lpa', 'financial_advice', 'property_finance']],
  ['utm_content', 'campaign_content', ['bio', 'profile', 'post', 'reel', 'story', 'signature', 'video', 'leaflet', 'link']],
] as const;

export function googleCampaign(search: string) {
  const query = new URLSearchParams(search);
  const fields: Record<string, string> = {};
  for (const [param, field, labels] of campaignLabels) {
    const values = query.getAll(param);
    if (values.length !== 1) continue;
    const label = labels.find((candidate) => candidate === values[0].toLowerCase());
    if (label) fields[field] = label;
  }
  // Without a recognised source, leave browser referrer attribution alone.
  return fields.campaign_source ? fields : {};
}

function landingCampaign() {
  // The visitor may have opened cookie settings via client-side navigation.
  // Read the original document URL only when consent has been granted.
  try {
    const navigation = performance.getEntriesByType('navigation')[0];
    if (navigation) {
      const landing = new URL(navigation.name);
      if (landing.origin === window.location.origin) return googleCampaign(landing.search);
    }
  } catch {
    // Fall back to the current page when navigation timing is unavailable.
  }
  return googleCampaign(window.location.search);
}

function cleanReferrer() {
  try {
    const url = new URL(document.referrer);
    return /^https?:$/.test(url.protocol) ? url.origin + '/' : '';
  } catch {
    return '';
  }
}

export function stopGoogleAnalytics() {
  const target = analyticsWindow();
  target['ga-disable-G-75QSEDY16N'] = true;
  lastPage = '';
  // Disable collection before updating consent or clearing cookies.
  if (initialized) target.gtag?.('consent', 'update', { analytics_storage: 'denied' });
  for (const cookie of document.cookie.split(';')) {
    const name = cookie.trim().split('=')[0];
    if (name !== '_ga' && !name.startsWith('_ga_')) continue;
    for (const domain of ['', window.location.hostname, '.bettercallsim.co.uk']) {
      document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax' +
        (domain ? '; Domain=' + domain : '');
    }
  }
}

function prepareGoogleAnalytics() {
  if (getGoogleConsent() !== 'granted' || !permittedHost()) return false;
  const target = analyticsWindow();
  target['ga-disable-G-75QSEDY16N'] = false;
  if (!initialized) {
    target.dataLayer = target.dataLayer || [];
    target.gtag = function (..._args: unknown[]) {
      target.dataLayer!.push(arguments);
    };
    target.gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
    target.gtag('consent', 'update', { analytics_storage: 'granted' });
    target.gtag('js', new Date());
    target.gtag('config', GOOGLE_MEASUREMENT_ID, {
      ...landingCampaign(),
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: consentLifetime / 1000,
      page_location: window.location.origin + window.location.pathname,
      page_referrer: cleanReferrer(),
    });
    initialized = true;
    const script = document.createElement('script');
    script.id = 'bcs-google-analytics';
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + GOOGLE_MEASUREMENT_ID;
    document.head.appendChild(script);
  } else {
    target.gtag?.('consent', 'update', { analytics_storage: 'granted' });
  }
  return true;
}

export function trackGooglePage() {
  try {
    if (!prepareGoogleAnalytics()) return;
    const page = window.location.origin + window.location.pathname;
    if (lastPage === page) return;
    const details = {
      page_location: page,
      page_referrer: lastPage || cleanReferrer(),
      page_title: document.title,
    };
    analyticsWindow().gtag?.('set', details);
    analyticsWindow().gtag?.('event', 'page_view', details);
    lastPage = page;
  } catch {
    // Analytics must never prevent navigation or form use.
  }
}

export function trackSuccessfulEnquiry() {
  try {
    if (!prepareGoogleAnalytics()) return;
    analyticsWindow().gtag?.('event', 'generate_lead', {
      page_location: window.location.origin + window.location.pathname,
      page_referrer: cleanReferrer(),
    });
  } catch {
    // Delivery success must not depend on analytics.
  }
}
