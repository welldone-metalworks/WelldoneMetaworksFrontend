"use client";

import { openConsentPreferences } from "@/lib/consent/consent";

export default function CookiePreferencesButton({ className }) {
  return (
    <button type="button" onClick={openConsentPreferences} className={className}>
      Cookie preferences
    </button>
  );
}
