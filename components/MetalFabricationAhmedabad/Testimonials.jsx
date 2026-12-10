import { TESTIMONIALS } from "./content";
import { CONTAINER, EYEBROW, H2, SECTION_Y } from "./ui";

/**
 * Renders only verified testimonials. With none supplied, nothing renders.
 * @param {{ items?: {quote:string, name:string, context?:string}[] }} props
 */
export default function Testimonials({ items = TESTIMONIALS }) {
  const verified = (items || []).filter((t) => t && t.quote && t.name);
  if (verified.length === 0) return null;

  return (
    <section id="testimonials" aria-labelledby="mf-testimonials-title" className={`${SECTION_Y} bg-wm-surface-soft`}>
      <div className={CONTAINER}>
        <p className={EYEBROW}>Customer Feedback</p>
        <h2 id="mf-testimonials-title" className={H2}>
          What Our Customers Say
        </h2>
        <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {verified.map((t) => (
            <li key={`${t.name}-${t.quote.slice(0, 24)}`}>
              <figure className="m-0 h-full rounded-(--wm-radius-md) border border-wm-border bg-white p-7">
                <blockquote className="m-0 text-[17px] leading-relaxed text-wm-text">
                  <p>{t.quote}</p>
                </blockquote>
                <figcaption className="mt-5 border-t border-wm-border-light pt-4 font-bold text-wm-heading">
                  {t.name}
                  {t.context && <span className="block text-sm font-normal text-wm-muted">{t.context}</span>}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
