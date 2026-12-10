import { Clock, Mail, MapPin, Phone } from "lucide-react";
import QuoteForm from "./QuoteForm";
import TrackedLink from "./TrackedLink";
import WhatsAppIcon from "./WhatsAppIcon";
import { BUSINESS, MAIL_HREF, TEL_HREF, WHATSAPP_HREF } from "./content";
import { CONTAINER, EYEBROW, FOCUS, H2, LEAD, SECTION_Y } from "./ui";

const NEXT_STEPS = [
  { title: "We call you back", text: "to understand the requirement and location." },
  { title: "Measurement and planning", text: "site visit for suitable projects." },
  { title: "Quotation", text: "based on design, size and site conditions." },
];

const CONTACT_LINK = `${FOCUS} group flex min-h-11 items-center gap-4 rounded-sm text-wm-heading`;
const ICON_BOX =
  "grid size-11 shrink-0 place-items-center rounded-(--wm-radius-sm) border border-wm-border-blue bg-white text-wm-primary-dark";

export default function QuoteSection() {
  return (
    <section id="request-quote" aria-labelledby="mf-quote-title" className={`${SECTION_Y} bg-wm-surface-blue`}>
      {/* Backward-compatible anchor for older links to #enquiry-form */}
      <span id="enquiry-form" aria-hidden="true" />
      <div className={`${CONTAINER} grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:gap-16`}>
        <div>
          <p className={EYEBROW}>Free Quotation</p>
          <h2 id="mf-quote-title" className={H2}>
            Request a Free Metal Fabrication Quote
          </h2>
          <p className={LEAD}>
            Tell us what you need and where. It takes about a minute, and
            there is no obligation.
          </p>

          <ul className="mt-10 grid gap-5">
            <li>
              <TrackedLink href={TEL_HREF} className={CONTACT_LINK} event="phone_click" params={{ click_location: "quote_section" }}>
                <span className={ICON_BOX}><Phone size={19} aria-hidden="true" /></span>
                <span>
                  <span className="block text-sm text-wm-body">Call</span>
                  <span className="font-bold group-hover:text-wm-primary-dark">{BUSINESS.phoneDisplay}</span>
                </span>
              </TrackedLink>
            </li>
            <li>
              <TrackedLink
                href={WHATSAPP_HREF}
                target="_blank"
                rel="noopener noreferrer"
                className={CONTACT_LINK}
                event="whatsapp_click"
                params={{ click_location: "quote_section" }}
              >
                <span className={ICON_BOX}><WhatsAppIcon size={19} /></span>
                <span>
                  <span className="block text-sm text-wm-body">WhatsApp</span>
                  <span className="font-bold group-hover:text-wm-primary-dark">Send photos or drawings</span>
                </span>
              </TrackedLink>
            </li>
            <li>
              <TrackedLink href={MAIL_HREF} className={CONTACT_LINK} event="email_click" params={{ click_location: "quote_section" }}>
                <span className={ICON_BOX}><Mail size={19} aria-hidden="true" /></span>
                <span>
                  <span className="block text-sm text-wm-body">Email</span>
                  <span className="font-bold break-all group-hover:text-wm-primary-dark">{BUSINESS.email}</span>
                </span>
              </TrackedLink>
            </li>
            <li className="flex items-center gap-4 text-wm-heading">
              <span className={ICON_BOX}><Clock size={19} aria-hidden="true" /></span>
              <span>
                <span className="block text-sm text-wm-body">Office hours</span>
                <span className="font-bold">{BUSINESS.officeHours}</span>
              </span>
            </li>
            <li className="flex items-center gap-4 text-wm-heading">
              <span className={ICON_BOX}><MapPin size={19} aria-hidden="true" /></span>
              <span>
                <span className="block text-sm text-wm-body">Location</span>
                <span className="font-bold">Ahmedabad, Gujarat · serving Ahmedabad &amp; Gandhinagar</span>
              </span>
            </li>
          </ul>

          <div className="mt-10 border-t border-wm-border-blue pt-8">
            <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-wm-heading">What happens next</h3>
            <ol className="mt-5 grid gap-4">
              {NEXT_STEPS.map((s, i) => (
                <li key={s.title} className="flex gap-4">
                  <span
                    aria-hidden="true"
                    className="grid size-7 shrink-0 place-items-center rounded-full bg-wm-primary-dark text-xs font-bold text-white"
                  >
                    {i + 1}
                  </span>
                  <p className="text-[15px] text-wm-body">
                    <strong className="font-bold text-wm-heading">{s.title}</strong> {s.text}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <QuoteForm />
      </div>
    </section>
  );
}
