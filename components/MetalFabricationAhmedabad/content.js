/**
 * Content for /metal-fabrication-ahmedabad.
 * Business facts come only from BUSINESS_STRATEGY.md and the existing site.
 * Do not add ratings, project counts, years in business, certifications or
 * testimonials here unless the business has verified them.
 */
// Images are stored in the public folder so they can be used in meta tags and Open Graph images.
const IMG = "/landing/metal-fabrication-ahmedabad";

export const SITE_URL = "https://www.welldone-metalworks.in";
export const PAGE_PATH = "/metal-fabrication-ahmedabad";
export const PAGE_URL = `${SITE_URL}${PAGE_PATH}`;
export const QUOTE_ANCHOR = "#request-quote";

export const BUSINESS = {
  name: "Welldone Metalworks",
  phoneDisplay: "+91 96499 57698",
  phoneE164: "+919649957698",
  whatsappNumber: "919649957698",
  email: "info@welldonemetalworks.com",
  officeHours: "9:00 AM – 7:00 PM",
  instagram: "https://www.instagram.com/welldone_metalworks_/",
  // Google Maps place link derived from the existing embed (place CID).
  mapsUrl: "https://maps.google.com/?cid=9168004052221572889",
  mapEmbedSrc:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3321.551184310247!2d72.51386717477196!3d23.08122021413805!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395e8342441cd9ff%3A0x7f3b4b1c80023719!2sWellDone%20Metalworks!5e1!3m2!1sen!2sin!4v1773210364073!5m2!1sen!2sin",
};

export const TEL_HREF = `tel:${BUSINESS.phoneE164}`;
export const MAIL_HREF = `mailto:${BUSINESS.email}`;
export const WHATSAPP_HREF = `https://wa.me/${BUSINESS.whatsappNumber}?text=${encodeURIComponent(
  "Hello Welldone Metalworks, I would like a quotation for mild steel fabrication in Ahmedabad."
)}`;

export const IMAGES = {
  hero: {
    src: `${IMG}/landing_hero.jpeg`,
    alt: "Custom mild steel sliding gate with wood-finish infill panels installed at a residence",
    width: 1280,
    height: 960,
  },
  logo: {
    src: `${IMG}/logo-welldone-metalworks.webp`,
    alt: "Welldone Metalworks",
    width: 320,
    height: 260,
  },
  why: {
    src: `${IMG}/workshop_image.jpeg`,
    alt: "Fabricator welding mild steel frames in the Welldone Metalworks workshop",
    width: 730,
    height: 912,
  },
  og: `${IMG}/og-metal-fabrication-ahmedabad.jpg`,
};

export const SERVICES = [
  {
    title: "Structural Fabrication",
    tag: "Structural",
    description:
      "Mild steel frames, mezzanines and support structures fabricated to your drawings and site dimensions.",
    href: "/services/structural-fabrication",
    image: `${IMG}/structural_fabrication.webp`,
    alt: "Mild steel mezzanine frame with beams and columns",
  },
  {
    title: "Industrial Fabrication",
    tag: "Industrial",
    description:
      "Steel framing and fabricated components for commercial and industrial spaces, planned around the use of the site.",
    href: "/services/industrial-fabrication",
    image: `${IMG}/Industrial_fabrication.webp`,
    alt: "Steel frame structure being inspected inside a commercial interior",
  },
  {
    title: "Custom Metal Fabrication",
    tag: "Custom",
    description:
      "One-off mild steel work such as patterned panels, screens and canopies built to a reference design.",
    href: "/services/custom-metal-fabrication",
    image: `${IMG}/custom_metal_fabrication.jpg`,
    alt: "Laser-cut patterned mild steel canopy on a building facade",
  },
  {
    title: "MS Gates",
    tag: "Residential",
    description:
      "Main gates, sliding gates and swing gates in mild steel, with infill and finish chosen to suit the property.",
    href: "/services/gates-railings",
    image: `${IMG}/project-ms-gate-installation.webp`,
    alt: "Residential mild steel gate with wood-finish panels",
  },
  {
    title: "MS Railings & Grills",
    tag: "Residential",
    description:
      "Balcony railings, staircase railings and safety grills fabricated to measured lengths and heights.",
    href: "/services/gates-railings",
    image: `${IMG}/service-ms-railings.webp`,
    alt: "Mild steel balcony railings on an apartment building",
  },
  {
    title: "MS Staircases",
    tag: "Residential & Commercial",
    description:
      "Straight, spiral and external mild steel staircases planned around the available space and access.",
    href: "/services/staircase-fabrication",
    image: `${IMG}/staricase.jpg`,
    alt: "Mild steel spiral staircase viewed from above",
  },
  {
    title: "Sheds & Canopies",
    tag: "Roofing",
    description:
      "MS roofing structures, sheds and canopies for terraces, parking and work areas.",
    href: "/services/sheds-canopies",
    image: `${IMG}/ms_shed_fabrication.jpg`,
    alt: "Mild steel shed roof structure with translucent roofing sheets",
  },
  {
    title: "Gazebos, Pergolas & Outdoor Structures",
    tag: "Outdoor",
    description:
      "Garden gazebos, pergolas and outdoor shade structures in mild steel for homes, terraces and farmhouses.",
    href: "/services/gazebos-outdoor",
    image: `${IMG}/gazebo_fabrication.jpeg`,
    alt: "Mild steel garden gazebo over a timber deck",
  },
  {
    title: "Welding & Installation",
    tag: "Workshop & Site",
    description:
      "Workshop welding, finishing and on-site installation of fabricated mild steel work.",
    href: "/services/welding-installation",
    image: `${IMG}/service-welding-installation.webp`,
    alt: "Mild steel frames being welded in the workshop",
  },
];

export const PROJECTS = [
  {
    title: "Terrace Canopy",
    category: "Sheds & Canopies",
    image: `${IMG}/project-ms-terrace-canopy.webp`,
    alt: "Mild steel terrace canopy with a wood-finish ceiling",
    width: 1200,
    height: 900,
  },
  {
    title: "Garden Gazebo",
    category: "Outdoor Structures",
    image: `${IMG}/project-ms-garden-gazebo.webp`,
    alt: "Mild steel gazebo installed in a landscaped garden",
    width: 1200,
    height: 900,
  },
  {
    title: "Main Gate Installation",
    category: "MS Gates",
    image: `${IMG}/project-ms-gate-installation.webp`,
    alt: "Large mild steel gate panels being installed on site",
    width: 1200,
    height: 900,
  },
  {
    title: "External Staircase",
    category: "MS Staircases",
    image: `${IMG}/project-ms-external-staircase.webp`,
    alt: "External mild steel staircase leading to a terrace",
    width: 1200,
    height: 900,
  },
  {
    title: "Rooftop Shed Framework",
    category: "Structural Fabrication",
    image: `${IMG}/project-ms-rooftop-shed-frame.webp`,
    alt: "Rooftop mild steel truss framework under fabrication",
    width: 1200,
    height: 900,
  },
  {
    title: "Staircase Railing",
    category: "MS Railings",
    image: `${IMG}/project-ms-staircase-railing.webp`,
    alt: "Mild steel staircase railing with a perforated infill panel",
    width: 960,
    height: 720,
  },
];

export const WHY_CHOOSE = [
  {
    title: "Mild steel specialists",
    text: "We work in mild steel (MS) only, so every project gets materials, joints and finishes suited to MS fabrication.",
  },
  {
    title: "Site measurement",
    text: "For suitable projects we measure on site before fabrication, so the work fits the actual opening, span or space.",
  },
  {
    title: "Built to your requirement",
    text: "Dimensions, design and finish are planned around your application, whether it is a home, shop, factory or farmhouse.",
  },
  {
    title: "Fabrication and installation",
    text: "One team handles fabrication in the workshop and installation at your site, with fewer handovers.",
  },
];

export const APPLICATIONS = [
  "Homes and bungalows",
  "Apartments and societies",
  "Shops and showrooms",
  "Offices and commercial buildings",
  "Factories and warehouses",
  "Farmhouses and outdoor spaces",
];

export const PROCESS = [
  {
    title: "Initial Consultation",
    text: "Call, WhatsApp or send the quote form. We discuss what you need and where it will be installed.",
  },
  {
    title: "Project Requirements",
    text: "We confirm the purpose, design references, approximate size and finish you prefer.",
  },
  {
    title: "Measurement and Planning",
    text: "Site dimensions are measured for suitable projects and the fabrication plan and quotation are prepared.",
  },
  {
    title: "Fabrication",
    text: "The mild steel work is cut, welded and finished in the workshop as per the agreed plan.",
  },
  {
    title: "Quality Inspection",
    text: "Joints, dimensions, alignment and finish are checked before the work leaves the workshop.",
  },
  {
    title: "Installation and Delivery",
    text: "The fabricated work is delivered and installed at your site.",
  },
];

export const SERVICE_AREAS = {
  core: ["Ahmedabad", "Gandhinagar"],
  localities: [
    "Satellite",
    "Bodakdev",
    "Thaltej",
    "SG Highway",
    "Prahladnagar",
    "Bopal",
    "South Bopal",
    "Shilaj",
    "Shela",
    "Chandkheda",
    "Gota",
    "Vastrapur",
    "Navrangpura",
    "Maninagar",
  ],
};

/**
 * Verified testimonials only. Each entry needs the customer's permission.
 * Shape: { quote: string, name: string, context?: string }
 * While this list is empty the Testimonials section does not render.
 */
export const TESTIMONIALS = [];

export const FAQS = [
  {
    question: "What type of metal fabrication does Welldone Metalworks provide?",
    answer:
      "Welldone Metalworks provides custom mild steel (MS) fabrication in Ahmedabad, including gates, railings, staircases, sheds, canopies, gazebos, pergolas, structural and industrial fabrication, and welding and installation.",
  },
  {
    question: "Do you provide stainless steel or aluminium fabrication?",
    answer:
      "No. Welldone Metalworks currently works only in mild steel (MS) and does not offer stainless steel (SS) or aluminium fabrication.",
  },
  {
    question: "Is site measurement available?",
    answer:
      "Yes. Site measurement is available for suitable projects where the actual site dimensions need to be checked before fabrication.",
  },
  {
    question: "Do you provide installation?",
    answer: "Yes. Installation is provided for suitable fabricated works.",
  },
  {
    question: "Can the design and dimensions be customised?",
    answer:
      "Yes. Fabrication is planned around the available dimensions, the intended use and your design preferences.",
  },
  {
    question: "What information should I share when requesting a quote?",
    answer:
      "Share the type of work, the project location, approximate dimensions, the intended use and any reference design or photo you have. Photos can be sent on WhatsApp.",
  },
  {
    question: "Which areas do you serve?",
    answer:
      "Ahmedabad is our primary service area, and Gandhinagar is also covered. Projects in other nearby locations are assessed based on the requirement.",
  },
];

export const PROJECT_TYPES = [
  { value: "ms_gate", label: "MS Gate" },
  { value: "ms_railing", label: "MS Railing" },
  { value: "ms_staircase", label: "MS Staircase" },
  { value: "ms_shed", label: "MS Shed" },
  { value: "ms_gazebo", label: "MS Gazebo" },
  { value: "industrial_fabrication", label: "Industrial Fabrication" },
  { value: "other", label: "Other" },
];
