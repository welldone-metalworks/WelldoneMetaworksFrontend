/**
 * First-party consent state for Google Consent Mode v2.
 *
 * The defaults are applied in app/layout.jsx (beforeInteractive) so that they
 * are in the dataLayer before gtag.js loads. This module reads and writes the
 * visitor's choice and sends the matching `consent update` command.
 */

export const CONSENT_STORAGE_KEY = "wm_consent_v1";
export const CONSENT_CHANGED_EVENT = "wm:consent-changed";
export const OPEN_CONSENT_EVENT = "wm:open-consent";

function canUseDOM() {
  return typeof window !== "undefined";
}

/** @returns {{v:1, analytics:boolean, ads:boolean, ts:string} | null} */
export function readConsent() {
  if (!canUseDOM()) return null;
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.v === 1) return parsed;
  } catch {
    // Storage unavailable or corrupted: treat as no decision.
  }
  return null;
}

export function toConsentModeState({ analytics, ads }) {
  return {
    analytics_storage: analytics ? "granted" : "denied",
    ad_storage: ads ? "granted" : "denied",
    ad_user_data: ads ? "granted" : "denied",
    ad_personalization: ads ? "granted" : "denied",
  };
}

function gtagSafe(...args) {
  if (!canUseDOM()) return;
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag === "function") {
    window.gtag(...args);
  } else {
    // gtag.js only processes Arguments objects, so push the same shape.
    (function () {
      window.dataLayer.push(arguments);
    })(...args);
  }
}

/** Removes Google Analytics / Ads first-party cookies after withdrawal. */
function clearGoogleCookies() {
  if (!canUseDOM()) return;
  const host = window.location.hostname;
  const domains = ["", host, `.${host}`, `.${host.replace(/^www\./, "")}`];
  document.cookie.split(";").forEach((pair) => {
    const name = pair.split("=")[0].trim();
    if (/^(_ga|_gid|_gat|_gcl_)/.test(name)) {
      domains.forEach((d) => {
        document.cookie = `${name}=; Max-Age=0; path=/${d ? `; domain=${d}` : ""}`;
      });
    }
  });
}

/**
 * Persist a consent decision and update Consent Mode.
 * @param {{analytics:boolean, ads:boolean}} choice
 */
export function saveConsent(choice) {
  if (!canUseDOM()) return;
  const record = {
    v: 1,
    analytics: Boolean(choice.analytics),
    ads: Boolean(choice.ads),
    ts: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // If storage is blocked the choice still applies for this page view.
  }
  gtagSafe("consent", "update", toConsentModeState(record));
  if (!record.analytics && !record.ads) clearGoogleCookies();
  window.dispatchEvent(new CustomEvent(CONSENT_CHANGED_EVENT, { detail: record }));
}

/** Persistent (cross-visit) first-party storage is only used after an opt-in. */
export function persistentStorageAllowed() {
  const c = readConsent();
  return Boolean(c && (c.analytics || c.ads));
}

export function openConsentPreferences() {
  if (!canUseDOM()) return;
  window.dispatchEvent(new CustomEvent(OPEN_CONSENT_EVENT));
}
