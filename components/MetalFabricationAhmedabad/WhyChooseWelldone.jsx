import Image from "next/image";
import { ClipboardCheck, Hammer, Ruler, Wrench } from "lucide-react";
import TrackedLink from "./TrackedLink";
import { APPLICATIONS, IMAGES, QUOTE_ANCHOR, WHY_CHOOSE } from "./content";
import { BTN_PRIMARY, CONTAINER, EYEBROW, H2, LEAD, SECTION_Y } from "./ui";

const ICONS = [Hammer, Ruler, ClipboardCheck, Wrench];

/**
 * Replaces the former WhyMSFabrication, ApplicationsSection,
 * BusinessSnapshot details and MeasurementInstallation sections.
 */
export default function WhyChooseWelldone() {
  return (
    <section
      id="why-welldone"
      aria-labelledby="mf-why-title"
      className={`${SECTION_Y} bg-wm-surface-soft`}
    >
      <div className={`${CONTAINER} grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-20`}>
        <figure className="relative m-0">
          <div className="relative aspect-[4/5] overflow-hidden rounded-(--wm-radius-lg) bg-wm-surface-blue sm:aspect-[5/4] lg:aspect-[4/5]">
            <Image
              src={IMAGES.why.src}
              unoptimized
              alt={IMAGES.why.alt}
              fill
              sizes="(min-width: 1024px) 480px, 100vw"
              className="object-cover"
            />
          </div>
          <figcaption className="absolute right-4 bottom-4 left-4 rounded-(--wm-radius-md) bg-wm-navy/90 px-5 py-4 text-sm leading-relaxed text-white sm:right-auto sm:max-w-xs">
            Fabrication in our workshop, followed by installation at your site.
          </figcaption>
        </figure>

        <div>
          <p className={EYEBROW}>Why Welldone Metalworks</p>
          <h2 id="mf-why-title" className={H2}>
            Fabrication Planned Around Your Site
          </h2>
          <p className={LEAD}>
            Mild steel is strong, workable and well suited to gates, railings,
            staircases, sheds and structural frames. We focus on getting the
            measurements, joints and installation right for each site.
          </p>

          <ul className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {WHY_CHOOSE.map((item, i) => {
              const Icon = ICONS[i % ICONS.length];
              return (
                <li key={item.title} className="flex gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-(--wm-radius-sm) bg-wm-surface-icon text-wm-primary-dark">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-bold text-wm-heading">{item.title}</h3>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-wm-body">{item.text}</p>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="mt-10 border-t border-wm-border pt-8">
            <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-wm-heading">
              Where our fabrication is used
            </h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {APPLICATIONS.map((a) => (
                <li
                  key={a}
                  className="rounded-full border border-wm-border-blue bg-white px-3.5 py-1.5 text-sm text-wm-text"
                >
                  {a}
                </li>
              ))}
            </ul>
          </div>

          <TrackedLink
            href={QUOTE_ANCHOR}
            className={`${BTN_PRIMARY} mt-10`}
            event="cta_click"
            params={{ cta_name: "request_quote", cta_location: "why_choose" }}
          >
            Discuss Your Project
          </TrackedLink>
        </div>
      </div>
    </section>
  );
}
