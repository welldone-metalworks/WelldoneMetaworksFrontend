import Link from "next/link";
import TrackedLink from "./TrackedLink";
import CookiePreferencesButton from "./CookiePreferencesButton";
import { BUSINESS, MAIL_HREF, TEL_HREF } from "./content";
import { CONTAINER, FOCUS_ON_DARK } from "./ui";

const LINK = `${FOCUS_ON_DARK} inline-flex min-h-11 items-center rounded-sm text-white/80 underline-offset-4 hover:text-white hover:underline`;

export default function LandingFooter() {
  return (
    <footer className="border-t border-white/10 bg-wm-navy text-sm text-white/80">
      <div className={`${CONTAINER} grid gap-6 py-10 md:grid-cols-[1fr_auto] md:items-center`}>
        <div className="space-y-1.5">
          <p className="text-base font-bold text-white">{BUSINESS.name}</p>
          <p>Custom mild steel fabrication · Ahmedabad &amp; Gandhinagar, Gujarat</p>
          <p>
            <TrackedLink href={TEL_HREF} event="phone_click" params={{ click_location: "footer" }} className={LINK}>
              {BUSINESS.phoneDisplay}
            </TrackedLink>
            <span aria-hidden="true"> · </span>
            <TrackedLink href={MAIL_HREF} event="email_click" params={{ click_location: "footer" }} className={LINK}>
              {BUSINESS.email}
            </TrackedLink>
          </p>
          <p>© {new Date().getFullYear()} {BUSINESS.name}</p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6 gap-y-1">
            <li><Link href="/" className={LINK}>Home</Link></li>
            <li><Link href="/services" className={LINK}>All services</Link></li>
            <li><Link href="/gallery" className={LINK}>Gallery</Link></li>
            <li><Link href="/privacy-policy" className={LINK}>Privacy Policy</Link></li>
            <li><CookiePreferencesButton className={`${LINK} cursor-pointer bg-transparent p-0`} /></li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
