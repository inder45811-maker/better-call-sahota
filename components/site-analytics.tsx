'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { Analytics, type BeforeSendEvent } from '@vercel/analytics/next';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getGoogleConsent, saveGoogleConsent, subscribeGoogleConsent, stopGoogleAnalytics, trackGooglePage } from '@/lib/google-analytics';
import styles from './google-analytics.module.css';

const preferenceKey = 'bcs-analytics-opt-out';
const preferenceEvent = 'bcs-analytics-preference';

function analyticsEnabled() {
  try {
    return window.localStorage.getItem(preferenceKey) !== 'yes';
  } catch {
    return false;
  }
}

function subscribe(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(preferenceEvent, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(preferenceEvent, callback);
  };
}

function useAnalyticsEnabled() {
  return useSyncExternalStore(subscribe, analyticsEnabled, () => false);
}

function filterAnalytics(event: BeforeSendEvent) {
  if (!analyticsEnabled() || event.type !== 'pageview') return null;
  const url = new URL(event.url, window.location.origin);
  return { ...event, url: url.origin + url.pathname };
}

export function SiteAnalytics() {
  const enabled = useAnalyticsEnabled();
  return <>{enabled && <Analytics beforeSend={filterAnalytics} />}<GoogleAnalytics /></>;
}

export function AnalyticsPreference() {
  const enabled = useAnalyticsEnabled();
  const [error, setError] = useState(false);

  function toggle() {
    try {
      if (enabled) window.localStorage.setItem(preferenceKey, 'yes');
      else window.localStorage.removeItem(preferenceKey);
      window.dispatchEvent(new Event(preferenceEvent));
      setError(false);
    } catch {
      setError(true);
    }
  }

  return (
    <>
    <section
      id="analytics-preference"
      aria-labelledby="analytics-preference-heading"
    >
      <h2 id="analytics-preference-heading">Website analytics</h2>
      <p>
        Vercel Web Analytics helps us understand how often people visit, which
        pages they use and where visits come from. It uses no tracking cookies.
        We remove query strings and fragments from tracked page URLs.
      </p>
      <p>
        You can turn off analytics for this browser. Your preference is stored
        on this device.
      </p>
      <button type="button" className="button" onClick={toggle}>
        {enabled ? 'Turn off website analytics' : 'Turn on website analytics'}
      </button>
      <p role="status">
        {error
          ? 'Your browser could not save this preference.'
          : enabled
            ? 'Website analytics allowed in this browser.'
            : 'Website analytics off in this browser.'}
      </p>
    </section>
    <GoogleAnalyticsPreference />
    </>
  );
}

function useConsent() {
  return useSyncExternalStore(
    subscribeGoogleConsent, getGoogleConsent, () => 'pending' as const,
  );
}

function ChoiceButtons() {
  const [error, setError] = useState(false);
  function choose(value: 'granted' | 'denied') {
    try {
      saveGoogleConsent(value);
      setError(false);
    } catch {
      setError(true);
    }
  }
  return (
    <>
      <div className={styles.actions}>
        <button type="button" onClick={() => choose('granted')}>Accept analytics cookies</button>
        <button type="button" onClick={() => choose('denied')}>Reject analytics cookies</button>
      </div>
      {error && <p role="alert">Your browser could not save your choice. Google Analytics remains off.</p>}
    </>
  );
}

export function GoogleAnalytics() {
  const consent = useConsent();
  const pathname = usePathname();
  useEffect(() => {
    if (consent === 'granted') trackGooglePage();
    else stopGoogleAnalytics();
  }, [consent, pathname]);

  if (consent !== 'unset' || pathname === '/cookies') return null;
  return (
    <section className={styles.banner} aria-label="Analytics cookie choices">
      <div>
        <h2>Help us improve your visit</h2>
        <p>With your permission, Google Analytics uses cookies to measure visits, pages viewed and sent enquiries.
          We do not send your form answers or calculator figures.</p>
        <Link href="/cookies">Cookies and analytics settings</Link>
      </div>
      <ChoiceButtons />
    </section>
  );
}

export function GoogleAnalyticsPreference() {
  const consent = useConsent();
  return (
    <section className={styles.preference} aria-labelledby="google-analytics-heading">
      <h2 id="google-analytics-heading">Optional Google Analytics cookies</h2>
      <p>Google Analytics helps us understand visits, popular pages, referring websites and how many review requests are sent.
        It loads only after you accept. Advertising features are off.</p>
      <p>We send recognised campaign labels, such as the social network and whether the link was in a profile or a post.</p>
      <p>We remove query strings and fragments from page URLs and do not send names, contact details,
        form answers or calculator figures. You can withdraw consent here at any time.</p>
      <p>Google uses first-party cookies named _ga and _ga_75QSEDY16N. We set their lifetime to six months.
        Your consent choice is saved on this browser for six months.</p>
      <ChoiceButtons />
      <p>{consent === 'granted' ? 'Google Analytics cookies accepted.' :
        consent === 'pending' ? 'Checking your saved choice…' : 'Google Analytics cookies are off.'}</p>
      <p>The website analytics switch above also overrides Google Analytics when switched off.</p>
      <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">Google privacy policy</a>
    </section>
  );
}
