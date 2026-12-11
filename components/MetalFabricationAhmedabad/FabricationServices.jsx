import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import TrackedLink from "./TrackedLink";
import { QUOTE_ANCHOR, SERVICES } from "./content";
import { CONTAINER, EYEBROW, FOCUS, H2, LEAD, SECTION_Y, TEXT_LINK } from "./ui";

export default function FabricationServices() {
  return (
    <section id="services" aria-labelledby="mf-services-title" className={`${SECTION_Y} bg-white`}>
      <div className={CONTAINER}>
        <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-16">
          <div>
            <p className={EYEBROW}>Our Services</p>
            <h2 id="mf-services-title" className={H2}>
              Mild Steel Fabrication Services in Ahmedabad
            </h2>
          </div>
          <p className={`${LEAD} lg:mt-0`}>
            Fabrication for homes, commercial buildings and industrial sites,
            each planned around the site, the use and the design you want.
          </p>
        </div>

        <ul className="mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-14">
          {SERVICES.map((service, i) => (
            <li key={service.title} className="group relative flex flex-col">
              <div className="relative aspect-[4/3] overflow-hidden rounded-(--wm-radius-md) bg-wm-surface-blue">
                <Image
                  src={service.image}
                  unoptimized
                  alt={service.alt}
                  fill
                  sizes="(min-width: 1280px) 384px, (min-width: 1024px) 31vw, (min-width: 640px) 48vw, 100vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
              </div>
              <div className="mt-5 flex items-baseline gap-3 border-b border-wm-border pb-3">
                <span className="text-sm font-bold tabular-nums text-wm-primary-dark">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-xs font-bold uppercase tracking-[0.14em] text-wm-muted">
                  {service.tag}
                </span>
              </div>
              <h3 className="mt-4 text-xl font-bold tracking-tight text-wm-heading">
                <Link
                  href={service.href}
                  className={`${FOCUS} rounded-sm after:absolute after:inset-0 after:content-[''] group-hover:text-wm-primary-dark`}
                >
                  {service.title}
                </Link>
              </h3>
              <p className="mt-2 flex-1 text-[15px] leading-relaxed text-wm-body">
                {service.description}
              </p>
              <span
                aria-hidden="true"
                className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-wm-primary-dark"
              >
                Learn more
                <ArrowUpRight
                  size={16}
                  className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
                />
              </span>
            </li>
          ))}
        </ul>

        <p className="mt-14 rounded-(--wm-radius-md) border border-wm-border bg-wm-surface-soft px-6 py-5 text-center text-wm-body">
          Need something not listed?{" "}
          <TrackedLink
            href={QUOTE_ANCHOR}
            event="cta_click"
            params={{ cta_name: "request_quote", cta_location: "services" }}
            className={TEXT_LINK}
          >
            Tell us about your project
          </TrackedLink>
          .
        </p>
      </div>
    </section>
  );
}
