"use client";

import { useEffect } from "react";
import { track } from "@/lib/analytics/track";
import {
  captureAttribution,
  clearPersistentAttribution,
} from "@/lib/analytics/attribution";
import { CONSENT_CHANGED_EVENT } from "@/lib/consent/consent";

const THRESHOLDS = [25, 50, 75, 90];

/**
 * Scroll-depth events and first-party attribution capture.
 * page_view is sent by the existing gtag config in app/layout.jsx, so it is
 * not sent again here.
 */
export default function LandingAnalytics() {
  useEffect(() => {
    captureAttribution();

    const onConsent = (e) => {
      const c = e.detail || {};
      if (c.analytics || c.ads) captureAttribution();
      else clearPersistentAttribution();
    };
    window.addEventListener(CONSENT_CHANGED_EVENT, onConsent);

    const fired = new Set();
    let ticking = false;
    const measure = () => {
      ticking = false;
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      if (scrollable <= 0) return;
      const percent = ((window.scrollY || doc.scrollTop) / scrollable) * 100;
      THRESHOLDS.forEach((t) => {
        if (percent >= t && !fired.has(t)) {
          fired.add(t);
          track("scroll_depth", { percent_scrolled: t });
        }
      });
      if (fired.size === THRESHOLDS.length) {
        window.removeEventListener("scroll", onScroll);
      }
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(measure);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener(CONSENT_CHANGED_EVENT, onConsent);
    };
  }, []);

  return null;
}
