import {
  BUSINESS,
  FAQS,
  IMAGES,
  PAGE_URL,
  SERVICES,
  SITE_URL,
} from "./content";

// Entity IDs shared with the rest of the site so search engines merge them.
const BUSINESS_ID = "https://welldone-metalworks.in/#business";
const WEBSITE_ID = "https://welldone-metalworks.in/#website";

/**
 * Structured data for this page. Verified facts only: no street address,
 * opening days, ratings or reviews (none verified / self-serving reviews are
 * not eligible). FAQPage mirrors the visible FAQ exactly.
 */
export default function LandingJsonLd() {
  const graph = [
    {
      "@type": "LocalBusiness",
      "@id": BUSINESS_ID,
      name: BUSINESS.name,
      url: `${SITE_URL}/`,
      telephone: BUSINESS.phoneE164,
      email: BUSINESS.email,
      logo: `${SITE_URL}/logo.png`,
      image: `${SITE_URL}${IMAGES.og}`,
      description:
        "Custom mild steel (MS) fabrication in Ahmedabad: gates, railings, staircases, sheds, canopies, gazebos, structural and industrial fabrication, with site measurement and installation.",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Ahmedabad",
        addressRegion: "Gujarat",
        addressCountry: "IN",
      },
      areaServed: [
        { "@type": "City", name: "Ahmedabad" },
        { "@type": "City", name: "Gandhinagar" },
      ],
      hasMap: BUSINESS.mapsUrl,
      sameAs: [BUSINESS.instagram],
    },
    {
      "@type": "WebPage",
      "@id": `${PAGE_URL}#webpage`,
      url: PAGE_URL,
      name: "Metal Fabrication Ahmedabad | Welldone Metalworks",
      description:
        "Custom mild steel fabrication in Ahmedabad for gates, railings, staircases, sheds, gazebos and industrial structures.",
      inLanguage: "en-IN",
      isPartOf: { "@id": WEBSITE_ID },
      about: { "@id": `${PAGE_URL}#service` },
      breadcrumb: { "@id": `${PAGE_URL}#breadcrumb` },
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: `${SITE_URL}${IMAGES.og}`,
        width: 1200,
        height: 630,
      },
    },
    {
      "@type": "Service",
      "@id": `${PAGE_URL}#service`,
      name: "Metal Fabrication in Ahmedabad",
      serviceType: "Mild steel fabrication",
      url: PAGE_URL,
      provider: { "@id": BUSINESS_ID },
      areaServed: [
        { "@type": "City", name: "Ahmedabad" },
        { "@type": "City", name: "Gandhinagar" },
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Mild steel fabrication services",
        itemListElement: SERVICES.map((s) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: s.title,
            description: s.description,
            url: `${SITE_URL}${s.href}`,
          },
        })),
      },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${PAGE_URL}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        {
          "@type": "ListItem",
          position: 2,
          name: "Metal Fabrication Ahmedabad",
          item: PAGE_URL,
        },
      ],
    },
    {
      "@type": "FAQPage",
      "@id": `${PAGE_URL}#faq`,
      mainEntity: FAQS.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    },
  ];

  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph })
    .replace(/</g, "\\u003c");

  return (
    <script
      type="application/ld+json"
      // Static, escaped JSON built from constants above.
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
