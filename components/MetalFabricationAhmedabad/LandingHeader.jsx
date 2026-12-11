import Image from "next/image";
import Link from "next/link";
import { Phone } from "lucide-react";
import TrackedLink from "./TrackedLink";
import { BUSINESS, IMAGES, QUOTE_ANCHOR, TEL_HREF } from "./content";
import { BTN_PRIMARY, CONTAINER, FOCUS } from "./ui";

const NAV = [
  { href: "#services", label: "Services" },
  { href: "#projects", label: "Projects" },
  { href: "#process", label: "Process" },
  { href: "#faq", label: "FAQ" },
];

export default function LandingHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-wm-border-light bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/90">
      <div className={`${CONTAINER} flex min-h-[72px] items-center justify-between gap-6`}>
        <Link
          href="/"
          className={`${FOCUS} flex items-center gap-3 rounded-sm text-[17px] font-extrabold tracking-tight text-wm-heading`}
        >
          <Image
            src={IMAGES.logo.src}
            unoptimized
            alt=""
            width={IMAGES.logo.width}
            height={IMAGES.logo.height}
            sizes="56px"
            className="h-11 w-auto"
          />
          <span className="hidden min-[400px]:inline">{BUSINESS.name}</span>
          <span className="sr-only">home page</span>
        </Link>

        <nav aria-label="Page sections" className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {NAV.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className={`${FOCUS} rounded-sm text-[15px] font-semibold text-wm-text transition-colors hover:text-wm-primary-dark`}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-5">
          <TrackedLink
            href={TEL_HREF}
            className={`${FOCUS} inline-flex min-h-11 items-center gap-2 rounded-sm font-bold text-wm-heading hover:text-wm-primary-dark`}
            event="phone_click"
            params={{ click_location: "header" }}
          >
            <span className="grid size-10 place-items-center rounded-full bg-wm-surface-icon text-wm-primary-dark">
              <Phone size={18} aria-hidden="true" />
            </span>
            <span className="hidden md:inline">{BUSINESS.phoneDisplay}</span>
            <span className="sr-only md:hidden">Call {BUSINESS.phoneDisplay}</span>
          </TrackedLink>
          <div className="hidden md:block">
            <TrackedLink
              href={QUOTE_ANCHOR}
              className={`${BTN_PRIMARY} min-h-11 px-5`}
              event="cta_click"
              params={{ cta_name: "request_quote", cta_location: "header" }}
            >
              Get a Free Quote
            </TrackedLink>
          </div>
        </div>
      </div>
    </header>
  );
}
