/**
 * First-party marketing attribution (UTM parameters and Google click IDs).
 *
 * - first touch is written once and never overwritten;
 * - last touch is replaced whenever a visit carries campaign parameters;
 * - localStorage (cross-visit) is used only after the visitor opts in to
 *   analytics or advertising cookies; otherwise sessionStorage only.
 * The data is attached to the quote form submission. It is never sent to GA4.
 */

import { persistentStorageAllowed } from "@/lib/consent/consent";

const FIRST_KEY = "wm_attr_first";
const LAST_KEY = "wm_attr_last";
const PARAMS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "utm_id",
  "gclid",
  "gbraid",
  "wbraid",
];

function stores() {
  const list = [];
  try {
    list.push(window.sessionStorage);
  } catch {}
  if (persistentStorageAllowed()) {
    try {
      list.unshift(window.localStorage);
    } catch {}
  }
  return list;
}

function read(key) {
  const candidates = [];
  try {
    candidates.push(window.localStorage);
  } catch {}
  try {
    candidates.push(window.sessionStorage);
  } catch {}
  for (const s of candidates) {
    try {
      const raw = s.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch {}
  }
  return null;
}

function write(key, value) {
  for (const s of stores()) {
    try {
      s.setItem(key, JSON.stringify(value));
    } catch {}
  }
}

function clean(value) {
  return String(value).slice(0, 150).replace(/[<>]/g, "");
}

/** Referrer reduced to origin + path, so query strings never get stored. */
function safeReferrer() {
  try {
    if (!document.referrer) return "";
    const url = new URL(document.referrer);
    if (url.hostname === window.location.hostname) return "";
    return `${url.origin}${url.pathname}`;
  } catch {
    return "";
  }
}

export function captureAttribution() {
  if (typeof window === "undefined") return;
  const query = new URLSearchParams(window.location.search);
  const campaign = {};
  PARAMS.forEach((p) => {
    const v = query.get(p);
    if (v) campaign[p] = clean(v);
  });
  const hasCampaign = Object.keys(campaign).length > 0;

  const touch = {
    ...campaign,
    landing_page: window.location.pathname,
    referrer: safeReferrer(),
    ts: new Date().toISOString(),
  };

  const first = read(FIRST_KEY);
  if (!first) write(FIRST_KEY, touch);
  else write(FIRST_KEY, first); // promote to localStorage after opt-in

  if (hasCampaign || !read(LAST_KEY)) write(LAST_KEY, touch);
  else write(LAST_KEY, read(LAST_KEY));
}

/** Removes cross-visit attribution after consent is withdrawn. */
export function clearPersistentAttribution() {
  try {
    window.localStorage.removeItem(FIRST_KEY);
    window.localStorage.removeItem(LAST_KEY);
  } catch {}
}

export function getAttribution() {
  if (typeof window === "undefined") return { first: null, last: null };
  return { first: read(FIRST_KEY), last: read(LAST_KEY) };
}

/** Plain-text block appended to the enquiry message for the sales team. */
export function formatAttribution({ first, last }) {
  const line = (label, t) => {
    if (!t) return `${label}: (none)`;
    const parts = PARAMS.filter((p) => t[p]).map((p) => `${p}=${t[p]}`);
    if (t.referrer) parts.push(`referrer=${t.referrer}`);
    parts.push(`landing=${t.landing_page}`, `at=${t.ts}`);
    return `${label}: ${parts.join(" | ")}`;
  };
  return [line("First touch", first), line("Last touch", last)].join("\n");
}
