import { ArrowRight, Phone } from "lucide-react";
import TrackedLink from "./TrackedLink";
import WhatsAppIcon from "./WhatsAppIcon";
import { QUOTE_ANCHOR, TEL_HREF, WHATSAPP_HREF } from "./content";
import { BTN_ON_DARK_OUTLINE, BTN_ON_DARK_SOLID, CONTAINER, EYEBROW_ON_DARK } from "./ui";

export default function FinalCTA() {
  return (
    <section aria-labelledby="mf-final-title" className="bg-wm-navy py-16 text-white sm:py-20">
      <div className={`${CONTAINER} grid gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-12`}>
        <div>
          <p className={EYEBROW_ON_DARK}>Start Your Project</p>
          <h2
            id="mf-final-title"
            className="text-[1.75rem] font-extrabold leading-[1.15] tracking-[-0.02em] text-white sm:text-4xl"
          >
            Planning a Gate, Railing, Shed or Structure?
          </h2>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-white/80">
            Share your requirement with Welldone Metalworks for mild steel
            fabrication and installation in Ahmedabad and Gandhinagar.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:flex-nowrap lg:justify-end">
          <TrackedLink
            href={QUOTE_ANCHOR}
            className={BTN_ON_DARK_SOLID}
            event="cta_click"
            params={{ cta_name: "request_quote", cta_location: "final_cta" }}
          >
            Request a Free Quote
            <ArrowRight size={18} aria-hidden="true" />
          </TrackedLink>
          <TrackedLink href={TEL_HREF} className={BTN_ON_DARK_OUTLINE} event="phone_click" params={{ click_location: "final_cta" }}>
            <Phone size={18} aria-hidden="true" />
            Call Now
          </TrackedLink>
          <TrackedLink
            href={WHATSAPP_HREF}
            target="_blank"
            rel="noopener noreferrer"
            className={BTN_ON_DARK_OUTLINE}
            event="whatsapp_click"
            params={{ click_location: "final_cta" }}
          >
            <WhatsAppIcon size={18} />
            WhatsApp
          </TrackedLink>
        </div>
      </div>
    </section>
  );
}
