import { Inter, Manrope } from "next/font/google";

import LandingHeader from "@/components/MetalFabricationAhmedabad/LandingHeader";
import LandingHero from "@/components/MetalFabricationAhmedabad/LandingHero";
import BusinessSnapshot from "@/components/MetalFabricationAhmedabad/BusinessSnapshot";
import FabricationServices from "@/components/MetalFabricationAhmedabad/FabricationServices";
import WhyChooseWelldone from "@/components/MetalFabricationAhmedabad/WhyChooseWelldone";
import ProjectShowcase from "@/components/MetalFabricationAhmedabad/ProjectShowcase";
import FabricationProcess from "@/components/MetalFabricationAhmedabad/FabricationProcess";
import AhmedabadServiceArea from "@/components/MetalFabricationAhmedabad/AhmedabadServiceArea";
import Testimonials from "@/components/MetalFabricationAhmedabad/Testimonials";
import FAQ from "@/components/MetalFabricationAhmedabad/FAQ";
import QuoteSection from "@/components/MetalFabricationAhmedabad/QuoteSection";
import FinalCTA from "@/components/MetalFabricationAhmedabad/FinalCTA";
import LandingFooter from "@/components/MetalFabricationAhmedabad/LandingFooter";
import StickyMobileCTA from "@/components/MetalFabricationAhmedabad/StickyMobileCTA";
import LandingAnalytics from "@/components/MetalFabricationAhmedabad/LandingAnalytics";
import ConsentBanner from "@/components/MetalFabricationAhmedabad/ConsentBanner";
import LandingJsonLd from "@/components/MetalFabricationAhmedabad/LandingJsonLd";
import { IMAGES, PAGE_PATH, SITE_URL } from "@/components/MetalFabricationAhmedabad/content";

// Fonts load only on this route. The site-wide body font is a plain Arial
// fallback (globals.css references Geist variables that are never loaded),
// so this page keeps its own heading/body pair.
const manrope = Manrope({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
  variable: "--font-mf-heading",
});

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mf-body",
});

const TITLE = "Metal Fabrication Ahmedabad | Welldone Metalworks";
const DESCRIPTION =
  "Custom mild steel fabrication in Ahmedabad for gates, railings, staircases, sheds, gazebos and industrial structures. Contact Welldone Metalworks for a quotation.";

/*
 * Canonical uses https://www.welldone-metalworks.in because the apex domain
 * currently 307-redirects to www (a redirecting URL must not be canonical).
 * Confirm the preferred primary domain before relying on this long term.
 */
export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PAGE_PATH },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: PAGE_PATH,
    siteName: "Welldone Metalworks",
    title: TITLE,
    description: DESCRIPTION,
    images: [
      {
        url: IMAGES.og,
        width: 1200,
        height: 630,
        alt: "Custom mild steel sliding gate fabricated by Welldone Metalworks in Ahmedabad",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [IMAGES.og],
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#12324a",
};

export default function MetalFabricationAhmedabadPage() {
  // LayoutWrapper already renders <main> (and hides the site header/footer on
  // landing routes), so this page uses a wrapper div, not a second <main>.
  return (
    <div
      className={`${manrope.variable} ${inter.variable} overflow-x-clip bg-white font-(family-name:--font-mf-body) text-wm-body antialiased [&_:is(h1,h2,h3)]:font-(family-name:--font-mf-heading) [&_[id]]:scroll-mt-24 pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0`}
    >
      <a
        href="#mf-content"
        className="sr-only rounded-(--wm-radius-sm) bg-wm-primary-dark px-4 py-3 font-bold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60]"
      >
        Skip to content
      </a>
      <LandingJsonLd />
      <LandingAnalytics />
      <LandingHeader />

      <div id="mf-content" tabIndex={-1} className="outline-none">
        <LandingHero />
        <BusinessSnapshot />
        <FabricationServices />
        <WhyChooseWelldone />
        <ProjectShowcase />
        <FabricationProcess />
        <AhmedabadServiceArea />
        <Testimonials />
        <FAQ />
        <QuoteSection />
        <FinalCTA />
      </div>

      <LandingFooter />
      <StickyMobileCTA />
      <ConsentBanner />
    </div>
  );
}
