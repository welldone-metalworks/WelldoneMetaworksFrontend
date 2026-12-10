"use client";

import { track } from "@/lib/analytics/track";

/**
 * Anchor that sends a GA4 event on click. Only non-personal parameters.
 * event: "cta_click" | "phone_click" | "whatsapp_click" | "email_click"
 */
export default function TrackedLink({ event, params, children, ...rest }) {
  return (
    <a
      {...rest}
      onClick={(e) => {
        track(event, params);
        rest.onClick?.(e);
      }}
    >
      {children}
    </a>
  );
}
