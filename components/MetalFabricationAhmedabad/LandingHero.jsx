import Image from "next/image";
import { ArrowRight, Check, MapPin } from "lucide-react";
import TrackedLink from "./TrackedLink";
import { IMAGES, QUOTE_ANCHOR } from "./content";
import { BTN_OUTLINE, BTN_PRIMARY, CONTAINER } from "./ui";

const POINTS = ["Mild steel specialists", "Site measurement", "Professional installation"];

export default function LandingHero() {
  return (
    <section
      aria-labelledby="mf-hero-title"
      className="relative overflow-hidden bg-gradient-to-b from-wm-surface-soft to-white"
    >
      <div
        className={`${CONTAINER} grid items-center gap-12 pt-12 pb-16 sm:pt-16 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pt-20 lg:pb-24`}
      >
        <div>
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-wm-border-blue bg-white px-4 py-2 text-xs font-extrabold uppercase tracking-[0.16em] text-wm-primary-dark">
            Custom Mild Steel Fabrication · Ahmedabad
          </p>
          <h1
            id="mf-hero-title"
            className="text-[2.125rem] font-extrabold leading-[1.08] tracking-[-0.03em] text-wm-heading sm:text-5xl lg:text-[3.5rem]"
          >
            Custom Metal Fabrication in Ahmedabad,{" "}
            <span className="text-wm-primary-dark">Built Around Your Vision.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-wm-body">
            From custom gates and elegant railings to industrial structures,
            sheds and gazebos, we deliver customized mild steel fabrication
            with precision, dependable workmanship and professional
            installation.
          </p>

          <div className="mt-9 flex flex-col gap-3 min-[480px]:flex-row">
            <TrackedLink
              href={QUOTE_ANCHOR}
              className={BTN_PRIMARY}
              event="cta_click"
              params={{ cta_name: "request_quote", cta_location: "hero" }}
            >
              Request a Free Quote
              <ArrowRight size={18} aria-hidden="true" />
            </TrackedLink>
            <TrackedLink
              href="#projects"
              className={BTN_OUTLINE}
              event="cta_click"
              params={{ cta_name: "explore_projects", cta_location: "hero" }}
            >
              Explore Our Projects
            </TrackedLink>
          </div>

          <p className="mt-8 flex items-center gap-2 font-semibold text-wm-heading">
            <MapPin size={18} className="text-wm-primary-dark" aria-hidden="true" />
            Serving Ahmedabad and Gandhinagar.
          </p>

          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-3 border-t border-wm-border pt-6">
            {POINTS.map((p) => (
              <li key={p} className="flex items-center gap-2 text-[15px] text-wm-text">
                <span className="grid size-5 place-items-center rounded-full bg-wm-surface-icon text-wm-primary-dark">
                  <Check size={13} strokeWidth={3} aria-hidden="true" />
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative lg:pl-6">
          <div
            aria-hidden="true"
            className="absolute -top-6 -right-6 hidden h-3/4 w-3/4 rounded-(--wm-radius-xl) bg-wm-surface-blue lg:block"
          />
          <div className="relative aspect-[4/3] overflow-hidden rounded-(--wm-radius-lg) bg-wm-surface-blue shadow-(--wm-shadow-lg) lg:aspect-[6/5]">
            <Image
              src={IMAGES.hero.src}
              unoptimized
              alt={IMAGES.hero.alt}
              fill
              preload
              fetchPriority="high"
              sizes="(min-width: 1280px) 560px, (min-width: 1024px) 46vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="relative -mt-10 ml-4 inline-flex max-w-[calc(100%-2rem)] flex-col rounded-(--wm-radius-md) border border-wm-border bg-white px-5 py-4 shadow-(--wm-shadow-md) sm:ml-6 lg:absolute lg:bottom-8 lg:-left-4 lg:mt-0 lg:ml-0">
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-wm-primary-dark">
              Recent work
            </span>
            <span className="mt-1 font-bold text-wm-heading">
              MS Ralling · fabricated &amp; installed
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
