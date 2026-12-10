import { Clock, Hammer, MapPin, Phone, Ruler } from "lucide-react";
import TrackedLink from "./TrackedLink";
import { BUSINESS, TEL_HREF } from "./content";
import { CONTAINER, FOCUS } from "./ui";

/** Verified business facts only (see BUSINESS_STRATEGY.md). */
const ITEMS = [
  { icon: Hammer, title: "Mild steel (MS) fabrication", text: "Custom fabrication in mild steel only" },
  { icon: Ruler, title: "Measurement & installation", text: "On site, for suitable projects" },
  { icon: MapPin, title: "Ahmedabad & Gandhinagar", text: "Homes, businesses and industry" },
  { icon: Clock, title: "Office hours", text: BUSINESS.officeHours },
];

export default function BusinessSnapshot() {
  return (
    <section aria-label="Business overview" className="border-y border-wm-border bg-wm-surface-blue">
      <div className={CONTAINER}>
        <ul className="grid grid-cols-1 divide-y divide-wm-border-blue sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-5 lg:divide-x">
          {ITEMS.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-center gap-4 py-5 sm:py-6 lg:px-6 lg:first:pl-0">
              <Icon size={24} strokeWidth={1.75} className="shrink-0 text-wm-primary-dark" aria-hidden="true" />
              <div>
                <p className="font-bold text-wm-heading">{title}</p>
                <p className="text-sm text-wm-body">{text}</p>
              </div>
            </li>
          ))}
          <li className="flex items-center gap-4 py-5 sm:py-6 lg:px-6 lg:pr-0">
            <Phone size={24} strokeWidth={1.75} className="shrink-0 text-wm-primary-dark" aria-hidden="true" />
            <div>
              <p className="font-bold text-wm-heading">Call or WhatsApp</p>
              <TrackedLink
                href={TEL_HREF}
                event="phone_click"
                params={{ click_location: "business_snapshot" }}
                className={`${FOCUS} rounded-sm text-sm font-semibold text-wm-primary-dark hover:underline`}
              >
                {BUSINESS.phoneDisplay}
              </TrackedLink>
            </div>
          </li>
        </ul>
      </div>
    </section>
  );
}
