import { ExternalLink, MapPin } from "lucide-react";
import MapFacade from "./MapFacade";
import TrackedLink from "./TrackedLink";
import { BUSINESS, SERVICE_AREAS } from "./content";
import { CONTAINER, EYEBROW, H2, LEAD, SECTION_Y, TEXT_LINK } from "./ui";

export default function AhmedabadServiceArea() {
  return (
    <section id="service-area" aria-labelledby="mf-area-title" className={`${SECTION_Y} bg-white`}>
      <div className={`${CONTAINER} grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16`}>
        <div>
          <p className={EYEBROW}>Service Area</p>
          <h2 id="mf-area-title" className={H2}>
            Metal Fabrication Across Ahmedabad and Gandhinagar
          </h2>
          <p className={LEAD}>
            Ahmedabad is our primary service area, and Gandhinagar is also
            covered. We take on residential, commercial and industrial
            fabrication across the city.
          </p>

          <ul aria-label="Core service areas" className="mt-8 flex flex-wrap gap-3">
            {SERVICE_AREAS.core.map((city) => (
              <li
                key={city}
                className="inline-flex items-center gap-2 rounded-full bg-wm-navy px-4 py-2.5 font-bold text-white"
              >
                <MapPin size={17} className="text-wm-primary-light" aria-hidden="true" />
                {city}
              </li>
            ))}
          </ul>

          <h3 className="mt-8 font-bold text-wm-heading">Areas in Ahmedabad we serve include</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {SERVICE_AREAS.localities.map((area) => (
              <li
                key={area}
                className="rounded-full border border-wm-border-blue bg-wm-surface-soft px-3 py-1.5 text-sm text-wm-text"
              >
                {area}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-[15px] text-wm-muted">
            Outside these areas? Share your location in the quote form and we
            will confirm whether we can take up the project.
          </p>
        </div>

        <div>
          <MapFacade />
          <TrackedLink
            href={BUSINESS.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`${TEXT_LINK} mt-4 inline-flex min-h-11 items-center gap-1.5`}
            event="map_interaction"
            params={{ interaction_type: "open_google_maps" }}
          >
            Open in Google Maps
            <ExternalLink size={16} aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </TrackedLink>
        </div>
      </div>
    </section>
  );
}
