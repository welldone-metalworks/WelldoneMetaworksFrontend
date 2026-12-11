import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PROJECTS } from "./content";
import { BTN_OUTLINE, CONTAINER, EYEBROW, H2, LEAD, SECTION_Y } from "./ui";

export default function ProjectShowcase() {
  return (
    <section id="projects" aria-labelledby="mf-projects-title" className={`${SECTION_Y} bg-white`}>
      <div className={CONTAINER}>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className={EYEBROW}>Project Showcase</p>
            <h2 id="mf-projects-title" className={H2}>
              Mild Steel Work by Welldone Metalworks
            </h2>
            <p className={LEAD}>
              Canopies, gazebos, gates, staircases and structural frames from
              our own fabrication and installation work.
            </p>
          </div>
          <Link href="/gallery" className={`${BTN_OUTLINE} self-start lg:self-auto`}>
            View Full Gallery
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3 lg:gap-5">
          {PROJECTS.map((p, i) => (
            <li
              key={p.title}
              className={`group relative overflow-hidden rounded-(--wm-radius-md) bg-wm-surface-blue ${
                i === 0 ? "aspect-[4/3] sm:col-span-2 lg:row-span-2 lg:aspect-auto" : "aspect-[4/3]"
              }`}
            >
              <figure className="absolute inset-0 m-0">
                <Image
                  src={p.image}
                  unoptimized
                  alt={p.alt}
                  fill
                  sizes={
                    i === 0
                      ? "(min-width: 1280px) 820px, (min-width: 1024px) 66vw, 100vw"
                      : "(min-width: 1280px) 400px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  }
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
                <figcaption className="absolute bottom-4 left-4 max-w-[calc(100%-2rem)] rounded-(--wm-radius-sm) bg-white/95 px-4 py-3 shadow-(--wm-shadow-sm)">
                  <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-wm-primary-dark">
                    {p.category}
                  </span>
                  <span className={`block font-bold text-wm-heading ${i === 0 ? "text-lg" : ""}`}>
                    {p.title}
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
