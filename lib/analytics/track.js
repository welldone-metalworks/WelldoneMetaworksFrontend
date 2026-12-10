/**
 * Minimal GA4 / Google Ads event helper for the metal fabrication landing page.
 * Never pass personal data (names, phone numbers, emails, free text) here.
 */

export const PAGE_TYPE = "local_landing";

export function track(eventName, params = {}) {
  if (typeof window === "undefined") return;
  const payload = { page_type: PAGE_TYPE, ...params };
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag === "function") {
    window.gtag("event", eventName, payload);
  } else {
    // Queue in the same Arguments shape gtag() uses so gtag.js replays it.
    (function () {
      window.dataLayer.push(arguments);
    })("event", eventName, payload);
  }
}
