"use client";

import { useEffect, useRef, useState } from "react";
import {
  OPEN_CONSENT_EVENT,
  readConsent,
  saveConsent,
} from "@/lib/consent/consent";
import { BTN_OUTLINE, BTN_PRIMARY, TEXT_LINK } from "./ui";

const ACTION = "min-h-11 flex-1 px-4 py-2.5 text-sm";

/**
 * Cookie consent for this landing page (Google Consent Mode v2).
 * Shown when no choice is stored; reopened from the footer link to change or
 * withdraw consent.
 */
export default function ConsentBanner() {
  const [visible, setVisible] = useState(false);
  const [custom, setCustom] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [ads, setAds] = useState(false);
  const headingRef = useRef(null);

  useEffect(() => {
    // Reading localStorage must happen after hydration.
    const stored = readConsent();
    if (!stored) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sync with external storage after mount
      setVisible(true);
    }

    const open = () => {
      const current = readConsent();
      setAnalytics(Boolean(current?.analytics));
      setAds(Boolean(current?.ads));
      setCustom(true);
      setVisible(true);
      window.requestAnimationFrame(() => headingRef.current?.focus());
    };
    window.addEventListener(OPEN_CONSENT_EVENT, open);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, open);
  }, []);

  if (!visible) return null;

  const decide = (choice) => {
    saveConsent(choice);
    setVisible(false);
  };

  return (
    <section
      id="mf-consent"
      className="fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-50 max-h-[calc(100dvh-7.5rem)] overflow-y-auto rounded-(--wm-radius-md) border border-wm-border bg-white p-5 text-sm shadow-(--wm-shadow-lg) md:right-auto md:bottom-6 md:left-6 md:max-w-[400px]"
      role="region"
      aria-labelledby="mf-consent-title"
    >
      <h2
        id="mf-consent-title"
        ref={headingRef}
        tabIndex={-1}
        className="text-base font-bold text-wm-heading outline-none"
      >
        Cookie choices
      </h2>
      <p className="mt-2 leading-relaxed text-wm-muted">
        We use Google Analytics and Google Ads cookies to measure visits and
        advertising. Change this any time via &ldquo;Cookie preferences&rdquo;
        in the footer. <a href="/privacy-policy" className={TEXT_LINK}>Privacy Policy</a>
      </p>

      {custom && (
        <fieldset className="mt-4 grid gap-3 border-0 p-0">
          <legend className="sr-only">Cookie categories</legend>
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              className="mt-0.5 size-5 shrink-0 accent-wm-primary-dark"
              checked={analytics}
              onChange={(e) => setAnalytics(e.target.checked)}
            />
            <span className="text-wm-muted">
              <strong className="block text-wm-heading">Analytics</strong>
              Visit and interaction statistics (Google Analytics).
            </span>
          </label>
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              className="mt-0.5 size-5 shrink-0 accent-wm-primary-dark"
              checked={ads}
              onChange={(e) => setAds(e.target.checked)}
            />
            <span className="text-wm-muted">
              <strong className="block text-wm-heading">Advertising</strong>
              Ad conversion measurement and personalisation (Google Ads).
            </span>
          </label>
        </fieldset>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {custom ? (
          <button
            type="button"
            className={`${BTN_PRIMARY} ${ACTION}`}
            onClick={() => decide({ analytics, ads })}
          >
            Save choices
          </button>
        ) : (
          <button
            type="button"
            className={`${BTN_OUTLINE} ${ACTION}`}
            onClick={() => setCustom(true)}
          >
            Customise
          </button>
        )}
        <button
          type="button"
          className={`${BTN_OUTLINE} ${ACTION}`}
          onClick={() => decide({ analytics: false, ads: false })}
        >
          Reject all
        </button>
        <button
          type="button"
          className={`${BTN_PRIMARY} ${ACTION}`}
          onClick={() => decide({ analytics: true, ads: true })}
        >
          Accept all
        </button>
      </div>
    </section>
  );
}
