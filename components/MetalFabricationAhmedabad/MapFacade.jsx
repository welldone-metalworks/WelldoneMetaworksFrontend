"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";
import { BUSINESS } from "./content";
import { track } from "@/lib/analytics/track";
import { BTN_PRIMARY } from "./ui";

/**
 * Click-to-load Google Map. The iframe (third-party JS and Google cookies)
 * loads only after the visitor asks for it. Same embed as the site's
 * existing MapEmbed component.
 */
export default function MapFacade() {
  const [loaded, setLoaded] = useState(false);

  return (
    <div
      id="mf-map"
      className="relative aspect-[4/3] overflow-hidden rounded-(--wm-radius-lg) border border-wm-border bg-wm-surface-blue"
    >
      {loaded ? (
        <iframe
          src={BUSINESS.mapEmbedSrc}
          title="Welldone Metalworks location on Google Maps"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
          className="absolute inset-0 size-full border-0"
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 p-6 text-center">
          <span
            aria-hidden="true"
            className="grid size-16 place-items-center rounded-full bg-white text-wm-primary-dark shadow-(--wm-shadow-sm)"
          >
            <MapPin size={28} />
          </span>
          <div>
            <p className="font-bold text-wm-heading">Welldone Metalworks, Ahmedabad</p>
            <p className="mt-1 max-w-xs text-sm text-wm-body">
              Loading the map shares data with Google.
            </p>
          </div>
          <button
            type="button"
            className={BTN_PRIMARY}
            onClick={() => {
              setLoaded(true);
              track("map_interaction", { interaction_type: "load_map" });
            }}
          >
            Load map
          </button>
        </div>
      )}
    </div>
  );
}
