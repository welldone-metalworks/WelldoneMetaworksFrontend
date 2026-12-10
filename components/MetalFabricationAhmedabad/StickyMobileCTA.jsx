import { FileText, Phone } from "lucide-react";
import TrackedLink from "./TrackedLink";
import WhatsAppIcon from "./WhatsAppIcon";
import { QUOTE_ANCHOR, TEL_HREF, WHATSAPP_HREF } from "./content";
import { FOCUS } from "./ui";

const BTN = `${FOCUS} inline-flex min-h-12 items-center justify-center gap-1.5 rounded-(--wm-radius-sm) px-2 text-[15px] font-bold`;

/** Mobile-only bottom bar (hidden from 768px). */
export default function StickyMobileCTA() {
  return (
    <nav
      aria-label="Quick contact"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-[1fr_1fr_1.3fr] gap-2 border-t border-wm-border bg-white/95 pl-[calc(0.75rem+env(safe-area-inset-left))] pr-[calc(0.75rem+env(safe-area-inset-right))] pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-(--wm-shadow-md) backdrop-blur md:hidden"
    >
      <TrackedLink
        href={TEL_HREF}
        className={`${BTN} border border-wm-border-blue bg-white text-wm-heading`}
        event="phone_click"
        params={{ click_location: "sticky_mobile" }}
      >
        <Phone size={18} className="text-wm-primary-dark" aria-hidden="true" />
        Call
      </TrackedLink>
      <TrackedLink
        href={WHATSAPP_HREF}
        target="_blank"
        rel="noopener noreferrer"
        className={`${BTN} border border-wm-border-blue bg-white text-wm-heading`}
        event="whatsapp_click"
        params={{ click_location: "sticky_mobile" }}
      >
        <WhatsAppIcon size={18} className="text-wm-primary-dark" />
        WhatsApp
      </TrackedLink>
      <TrackedLink
        href={QUOTE_ANCHOR}
        className={`${BTN} bg-wm-primary-dark text-white`}
        event="cta_click"
        params={{ cta_name: "request_quote", cta_location: "sticky_mobile" }}
      >
        <FileText size={18} aria-hidden="true" />
        Free Quote
      </TrackedLink>
    </nav>
  );
}
