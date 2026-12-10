# Welldone Metalworks — Frontend Technical Audit

**Scope:** `WelldoneMetaworksFrontend` (Next.js App Router), with focus on `/metal-fabrication-ahmedabad`
**Branch inspected:** `website-redevelopment` (one pre-existing uncommitted change in `app/page.tsx`, left untouched)
**Audit date:** 2026-12-10
**Type:** Analysis only. No source, configuration, dependency, route or Git changes were made.

### How to read this report

| Label | Meaning |
|---|---|
| **[Code]** | Verified by reading source code (file and line given) |
| **[Live]** | Verified against production `https://www.welldone-metalworks.in` with `curl` (single sample, from one location) |
| **[Build]** / **[Lint]** | Verified by running the project's own `npm run build` / `npm run lint` |
| **[Recommendation]** | Proposed change, not yet implemented |
| **[Unverified]** | Needs confirmation by a tool not available in this session (Lighthouse, real browser, GA4/Ads admin) or by the business |

The repository's own `BUSINESS_STRATEGY.md` is treated as the source of truth for business facts. In particular, the canonical email is **info@welldonemetalworks.com**, the phone is **+91 96499 57698**, office hours are **9:00 AM – 7:00 PM**, the only verified social profile is **Instagram `welldone_metalworks_`**, and the business offers **MS only, with site measurement and installation**.

---

## 1. Executive Summary

The frontend is a working Next.js 16 / React 19 / Tailwind 4 site that **builds successfully**. The landing page has clear, honest, MS-only messaging and a good start on event tracking. However, a set of production problems undermine lead generation, measurement and search visibility. Most of them are cheap to fix.

**Most serious findings**

1. **A live lead form that does nothing.** The quote form on `/metal-staircase-ahmedabad` only calls `e.preventDefault()`, so every submission is lost (`components/MetalStaircase/QuoteSection.jsx:226`). [Code]
2. **Anyone can create an admin account.** `POST /api/auth/register` has no authentication, and `/admin/register` is publicly routed (`WelldoneMetalworksBackend/routes/auth.routes.js:10`). [Code — not exploited/tested]
3. **The landing page downloads about 33 MB of images.** `banner01/02/03.webp` (8.9 MB, 12.5 MB, 11.4 MB) are served through raw `<img>` with no lazy loading or resizing. Production served `banner02.webp` at 12,535,394 bytes. [Code + Live]
4. **Conversion data is inflated or ambiguous.** `quote_request` fires both on *CTA clicks* and on *form success*, and one successful form fires three lead events (`enquiry_submit`, `generate_lead`, `quote_request`). [Code]
5. **32 navigation and sitemap URLs return 404.** Every `/services/<category>/<sub-service>` link in the mega-menu and `sitemap.xml` has no route. [Code + Live]
6. **Canonical and domain conflicts.** The apex domain 307-redirects to `www`, while nearly every canonical, `og:url` and sitemap URL points to the apex. Service pages instead use `www` canonicals. [Live + Code]
7. **Broken SEO assets.** The homepage OG/Twitter image `/banner/banner05.webp` and the schema logo `/logo/logo.png` both return 404 in production (case-sensitive path / non-existent folder). [Live]
8. **Inconsistent business contact data.** Three different email addresses appear across the site. [Code]
9. **The landing page has no structured data and is missing from `sitemap.xml`.** [Code + Live]
10. **`/blog` time-to-first-byte measured at 29.3 s** (`force-dynamic` page waiting on the backend API). [Live, single sample]

**Overall health:** Fair. Build passes; lint fails (15 errors, 52 warnings). The architecture is understandable but heavily client-rendered (135 of 157 component/page files are `"use client"`), styling is inconsistent across landing pages, and analytics exist only on one page.

**Issue count:** 66 issues — **P0: 4 · P1: 22 · P2: 28 · P3: 12** (full table in §17).

---

## 2. Current Frontend Technology Stack

All versions read from `package.json` / build output. [Code + Build]

| Area | Technology | Version / Notes |
|---|---|---|
| Framework | Next.js (App Router, Turbopack build) | **16.1.1** |
| UI library | React / React DOM | **19.2.3** |
| Styling | Tailwind CSS v4 via `@tailwindcss/postcss` (CSS-first config, no `tailwind.config.*`) | ^4 |
| Language | JavaScript (JSX) for almost everything; `app/page.tsx` is the only TSX page; `tsconfig.json` `strict: true`, `allowJs: true` | TypeScript ^5 |
| Animation | framer-motion (imported in **73** files) | ^12.23.26 |
| Icons | lucide-react (primary), react-icons (`fa` set, 7 imports, mostly `FaWhatsapp`) | ^0.562.0 / ^5.5.0 |
| HTTP | axios (`lib/api.js`, `lib/serverApi.js`) plus `fetch` | ^1.13.2 |
| Email | `@emailjs/browser` (client-side) | ^4.4.1 |
| Rich text (admin) | react-quill-new | ^3.8.3 |
| Lightbox | yet-another-react-lightbox — **declared but never imported** | ^3.28.0 |
| Lint | ESLint 9 + `eslint-config-next` (core-web-vitals + typescript) | 16.1.1 |
| Fonts | **None loaded.** `body` uses `Arial, Helvetica, sans-serif`; `--font-geist-*` variables are referenced but never defined | — |
| Hosting | Vercel (`Server: Vercel`, region `bom1`) | [Live] |
| Analytics | gtag.js: GA4 `G-5S7MZ2457H` and Google Ads `AW-18385196479` | `app/layout.jsx:19-38` |
| Backend | Separate Express/MongoDB API (`WelldoneMetalworksBackend`), reached via `NEXT_PUBLIC_API_URL` | blogs, categories, tags, auth, contact |
| Env vars | `.env.local` defines `NEXT_PUBLIC_API_URL` only; `NEXT_PUBLIC_IMAGE_URL` is referenced (`lib/imageUrl.js`) but not set (falls back) | values not reproduced here |

Package scripts: `dev`, `build`, `start`, `lint`. There is **no `typecheck` or `test` script and no test files**.

---

## 3. Complete Frontend Architecture

```
WelldoneMetaworksFrontend/
├── app/
│   ├── layout.jsx                 Root layout: globals.css, gtag scripts, <LayoutWrapper>
│   ├── page.tsx                   Homepage (generateMetadata uses headers() → dynamic) + JSON-LD
│   ├── globals.css                Tailwind import, Quill CSS import, --wm-* tokens, utilities
│   ├── robots.js                  Allow all, sitemap link
│   ├── sitemap.xml/route.js       Hand-written XML route (static list)
│   ├── sitemap/page.jsx           HTML sitemap page
│   ├── (website)/                 Route group (no layout file of its own)
│   │   ├── about, contact, enquiry, gallery, services, services/[slug]
│   │   ├── gazebo, metal-fabrication-ahmedabad, metal-staircase-ahmedabad   ← "landing pages"
│   │   ├── blog, blog/[slug], blog/category/[slug], blog/tag/[slug]
│   │   └── privacy-policy, terms-and-conditions
│   └── admin/
│       ├── login, register
│       └── (dashboard)/layout.jsx (client-side token guard) + blogs, categories, tags,
│           dashboard, enquiries, seo, settings
├── components/
│   ├── Navbar.jsx (1,015 lines), Footer.jsx, LayoutWrapper.jsx, FloatingContact.jsx
│   ├── CallButton.jsx, WhatsAppButton.jsx            ← unused
│   ├── Home/, About/, Contact/, Enquiry/, Gallery/, Services/, service-details/, Blog/
│   ├── MetalFabricationAhmedabad/ (13 components)    ← audited landing page
│   ├── MetalStaircase/ (17), Gazebo/ (11)            ← sibling landing pages
│   └── admin/ (Header, Sidebar)
├── data/services.js, data/serviceDetails.js           Service content (8 categories)
├── lib/api.js, lib/serverApi.js, lib/imageUrl.js      Axios clients, image URL helper
├── pages-ui/Home.jsx                                   Homepage body ("use client")
└── public/ (555 files, ~127 MB)
```

### A. Architecture assessment

| Question | Finding |
|---|---|
| Organised properly? | Partly. Page-specific folders are clear. But every landing page has its own copy of FAQ, Testimonials, QuoteSection, FinalCTA, Process and similar sections (Home, MetalFabricationAhmedabad, MetalStaircase, Gazebo, service-details each have their own). No `components/common` or `ui` layer exists: no shared Button, Section, SectionHeader, Card or Form primitives. |
| App Router used correctly? | Mostly. Metadata API and `generateStaticParams` are used. Problems: (1) `generateMetadata` calls `headers()` on `/`, `/about`, `/contact`, `/enquiry`, `/gallery`, `/services`, which forces **dynamic rendering** of pages that could be static (build marks them `ƒ`) [Build]; (2) no `not-found.js`, `error.js` or `loading.js` anywhere; (3) the `(website)` route group has no layout, so "landing vs. normal page" chrome is decided at runtime by a client component (`LayoutWrapper`) using `usePathname()`. |
| Server vs. Client components | Overused client components. **135 of 157** JSX/TSX files start with `"use client"`. Examples that need no client JS: `WhyMSFabrication`, `FabricationProcess`, `ApplicationsSection`, `AhmedabadServiceArea` (no state, no handlers). The entire homepage body `pages-ui/Home.jsx:1` is a client component. `LayoutWrapper` (client) wraps every page. |
| Coupling | Low between components (they are self-contained), but **content and contact data are hard-coded inside JSX**. The phone appears in ~80 places and three email variants are scattered across files. |
| Duplication | High. `trackEvent` is re-implemented in 4 landing components. EmailJS + Google Sheets submission logic is copied in `QuoteSection.jsx` and `Enquiry/EnquiryForm.jsx`. Three FAQ accordions, three testimonial sections and three quote sections exist with different markup. |
| Naming | Mostly PascalCase components. Inconsistencies: `Services/ServiceProcess.jsx` vs `Services/ServicesProcess.jsx` (one unused); folder `service-details` (kebab) vs `MetalStaircase` (Pascal); `--wm-navy-dark` (#17384f) is *lighter* than `--wm-navy` (#12324a). |

### B. Server/Client component map for the landing page

| Component | `"use client"` | Needed? |
|---|---|---|
| LandingHero | Yes | Only for `onClick` tracking. Could be a server component with a small tracked-link client island. |
| BusinessSnapshot | No | ✓ |
| FabricationServices | Yes | Only for `onClick` tracking (same as above) |
| WhyMSFabrication | Yes | **No** |
| FabricationProcess | Yes | **No** |
| ApplicationsSection | Yes | **No** |
| MeasurementInstallation | No | ✓ |
| ProjectShowcase | Yes | Only for `onClick` tracking |
| AhmedabadServiceArea | Yes | **No** |
| Testimonials | No | ✓ |
| FAQ | Yes | Yes (state). Could use native `<details>` instead. |
| QuoteSection | Yes | Form island only; header, image and contact cards could be server-rendered |
| FinalCTA | Yes | Only for `onClick` tracking |

---

## 4. Existing Routes and Page Inventory

[Build] route output, plus [Live] status checks on `https://www.welldone-metalworks.in`.

| Route | Render | Live status | Canonical (source) | In sitemap.xml | Notes |
|---|---|---|---|---|---|
| `/` | ƒ dynamic (`headers()`) | 200 (TTFB ≈1.1 s) | `/` → apex | ✓ | OG image 404 (§11) |
| `/about` | ƒ dynamic | 200 | `/about` | ✓ | |
| `/services` | ƒ dynamic | 200 | `/services` | ✓ | |
| `/services/[slug]` (8 SSG) | ● SSG | 200 | **`https://www.`…** (`services/[slug]/page.jsx:55`) | ✓ | Only route that uses `www` |
| `/services/<cat>/<sub>` (32 URLs) | **no route** | **404** | — | **✓ (listed!)** | Linked from Navbar mega-menu, `data/services.js`, sitemap |
| `/gallery` | ƒ dynamic | not probed | `/gallery` | ✓ | |
| `/enquiry` | ƒ dynamic | not probed | `/enquiry` | ✓ | EmailJS + Sheets form |
| `/contact` | ƒ dynamic | not probed | `/contact` | ✓ | Backend API form |
| `/gazebo` | ○ static | not probed | `/gazebo` | **✗** | Landing layout (no nav/footer) |
| `/metal-fabrication-ahmedabad` | ○ static | 200 (TTFB ≈0.5 s) | absolute apex URL | **✗** | **Audited page** |
| `/metal-staircase-ahmedabad` | ○ static | not probed | `/metal-staircase-ahmedabad` | **✗** | **Quote form is non-functional** |
| `/blog` | ƒ `force-dynamic` | 200, **TTFB 29.3 s** | apex | **✗** | |
| `/blog/[slug]`, `/blog/category/[slug]`, `/blog/tag/[slug]` | ƒ | not probed | apex | **✗** | |
| `/privacy-policy`, `/terms-and-conditions` | ○ | not probed | apex | ✓ | |
| `/sitemap` (HTML) | ○ | not probed | apex | ✗ | |
| `/pergola`, `/canopy` | **no route** | `/pergola` → 404 | — | ✗ | Listed in `LayoutWrapper.jsx:12-18` as landing pages (dead config) |
| `/admin/*` | ○ / ƒ | not probed | none | ✗ | Not disallowed in robots; client-only auth guard |
| `/admin/register` | ○ | not probed | — | ✗ | **Public admin self-registration (§17, MF-002)** |

**Domain behaviour [Live]:** `https://welldone-metalworks.in/*` returns **307 Temporary Redirect** to `https://www.welldone-metalworks.in/*`. Canonicals, `og:url`, schema `@id`s, `robots.txt` sitemap link and every `<loc>` in `sitemap.xml` use the **apex** (redirecting) host. Search engines receive canonicals that point to a redirect.

**Redirects:** none are configured in `next.config.ts`; the apex→www redirect comes from the Vercel domain settings.

**Routing conflicts:** none between real routes. The `(website)` group adds no URL segment.

---

## 5. Shared Components Analysis

| Component | File | Assessment |
|---|---|---|
| **LayoutWrapper** | `components/LayoutWrapper.jsx` | Client component that hides Navbar/Footer/FloatingContact on landing and admin routes via `pathname.startsWith`. Renders a `<main>`, and **14 pages render a second `<main>` inside it** (invalid landmark nesting). `landingPages` lists `/pergola` and `/canopy`, which do not exist. Stray comment `// Add Commnet` (L23). **Recommendation:** replace with route-group layouts (`(website)/(site)/layout` and `(website)/(landing)/layout`) so the decision happens on the server and needs no client JS. |
| **Navbar** | `components/Navbar.jsx` (1,015 lines) | Large client component with services data hard-coded inside it. Fixed 92 px header with desktop mega-menu (hover + click) and a mobile accordion. **Problems:** (1) every sub-service link (`/services/<cat>/<sub>`, e.g. L53) returns 404; (2) `mailto:info@welldone-metalworks.in` (L963) uses a non-canonical email; (3) Facebook, LinkedIn and Instagram links are `href="#"` (L976-994), although a verified Instagram exists; (4) the closed mobile menu uses `max-h-0 opacity-0`, so its links **stay in the tab order and accessibility tree** (L755-760); (5) the Services toggle button has no `aria-expanded` / `aria-controls` (L358); (6) hover-only opening plus a `mousedown` outside-click listener, with no Escape-key handling; (7) it reads `window.innerWidth` on resize. Colours are hard-coded hex (`#1687C5`, `#17384F`) instead of tokens. |
| **Footer** | `components/Footer.jsx` | Client component without needing to be one. Email `info@welldonemetalworks.in` (L276, L289) is non-canonical. Social links `href="#"` (L176, L184). Shows only "Ahmedabad, Gujarat", with no street address. Links to `/sitemap`, legal pages and service categories (good). |
| **FloatingContact** | `components/FloatingContact.jsx` | WhatsApp and Call floating buttons, shown on non-landing pages only. Implemented as `<button>` + `window.open` / `location.href` instead of real links, which breaks long-press, copy-link, and links for crawlers and assistive tech. **No analytics events.** On desktop it opens `web.whatsapp.com` instead of `wa.me` (which handles routing itself). Accessible labels are present (good). |
| **WhatsAppButton**, **CallButton** | `components/*.jsx` | **Unused.** CallButton uses `tel:919649957698` without `+`. WhatsAppButton uses `animate-pulse` (constant motion). |
| **Buttons** | (none shared) | No Button component. Landing CTAs are hand-styled `<a>` elements with at least 6 radius/size variants (`rounded-xl`, `rounded-full`, `min-h-14`, `min-h-[58px]`, `h-[50px]`, `py-3.5`). Primary colour `#1687c5` with white text is **3.96:1** contrast, below AA (4.5:1) for 14 px text, and its hover `#46a9d8` drops to **2.65:1**. |
| **Cards** | (none shared) | The same "icon + number + title + description + hover line + corner accent" card is re-implemented in FabricationServices, WhyMSFabrication and ApplicationsSection with slightly different sizes. Non-link cards show link affordances (arrow icons, "Fabrication detail", hover lift). |
| **Forms** | `Contact/ContactForm`, `Enquiry/EnquiryForm`, `MetalFabricationAhmedabad/QuoteSection`, `MetalStaircase/QuoteSection`, `Home/TestimonialsHome` | **Five forms, four behaviours.** Contact → backend API `/contact/send-enquiry`. Enquiry and landing Quote → EmailJS + Google Apps Script (no-cors). Staircase Quote → **does nothing**. Homepage testimonial form → **shows "submitted" without sending anything** (`TestimonialsHome.jsx:38-47`). |
| **Modals** | none | — |
| **FAQ accordions** | Home/FAQ, MetalFabricationAhmedabad/FAQ, MetalStaircase/FAQ, Gazebo/FAQ, service-details/ServiceFAQ | All use `aria-expanded` (good). None use `aria-controls` / `id` / `role="region"`. Implementations differ: some keep closed answers in the DOM with opacity, others unmount them. |

---

## 6. Metal Fabrication Ahmedabad Landing Page Analysis

**Source:** `app/(website)/metal-fabrication-ahmedabad/page.jsx` (61 lines, static `○`).

**Current section order (verified):**
`LandingHero → BusinessSnapshot → FabricationServices → WhyMSFabrication → FabricationProcess → ApplicationsSection → MeasurementInstallation → ProjectShowcase → AhmedabadServiceArea → Testimonials (renders nothing) → FAQ → QuoteSection → FinalCTA`

The component list in the brief matches the source exactly; all 13 components are still imported.

**Page-level facts [Live HTML]:**

| Item | Value |
|---|---|
| `<title>` | "Metal Fabrication Ahmedabad \| Custom MS Fabrication \| Welldone Metalworks" (≈74 chars, likely truncated in SERPs) |
| Meta description | ≈170 chars, mentions gates, railings, sheds, gazebos, pergolas, measurement and installation |
| Canonical | `https://welldone-metalworks.in/metal-fabrication-ahmedabad` (apex, which 307-redirects to www) |
| Open Graph | title, description, url, type. **No `og:image`, no `og:site_name`, no `og:locale`** |
| Twitter | auto-derived `summary` card (no image) |
| Robots meta | none (defaults to index, follow) |
| JSON-LD | **none** |
| Headings | 1 × H1, 14 × H2, 38 × H3, 6 × H4 |
| Landmarks | **2 × `<main>` (nested)**, 0 × `<nav>`, 0 × `<footer>` (landing layout hides site chrome) |
| Images | 6 `<img>`. 5 are raw, unsized, not lazy; 1 is `next/image` (lazy) |
| JS | 15 chunks, ≈247 KB gzip transferred [Live, measured] |
| CSS | 1 file, 244 KB raw / ≈30 KB gzip, containing ~1,085 `ql-` (Quill editor) selectors [Live] |
| Elements SSR-rendered with `opacity:0` | 3 (QuoteSection framer-motion wrappers: header, image panel, form) |

**What works well:** honest, non-inflated copy (no fake stats); a consistent MS-only material statement; a keyword-relevant H1 ("Custom Metal Fabrication in Ahmedabad"); tel/WhatsApp/email CTAs with event tracking; a well-labelled form with proper `autocomplete`; a complete, visible process explanation; Gandhinagar mentioned throughout.

**Main weaknesses:** very heavy images; a primary CTA that sends visitors off the page; no navigation, footer or privacy link on a page that collects personal data; repetitive "measurement and installation" claims (stated in 7 sections); decorative noise (grids, glows, oversized background numbers in every section); tiny 8–10 px text (55 occurrences); no social proof or structured data; generic project cards.

---

## 7. Component-by-Component Audit

Ratings use ★1–5 (5 = strong). Findings are [Code] unless marked otherwise.

### 7.1 LandingHero — `components/MetalFabricationAhmedabad/LandingHero.jsx`
| Aspect | Assessment |
|---|---|
| Purpose | Above-the-fold value proposition and primary CTAs |
| Implementation | Client component. Dark navy section with radial gradients plus a CSS grid texture. Two-column grid (`min-h-[680px]`). Raw `<img src="/Banner/banner05.webp">` (L167-171), a decorative floating badge and frames. Local `trackEvent` (L14-27) |
| Design ★3 | Strong typographic H1. But the "glass" label, floating badge, two decorative frames and glow dot make it busy. The blue palette reads as "tech" more than "industrial" |
| Content ★4 | Clear, honest. H1 "Custom Metal Fabrication in Ahmedabad" is keyword-relevant but omits "MS / Mild Steel", which appears only in the eyebrow. The SS/Aluminium exclusion is stated above the fold, which is useful qualification but uses prime space |
| Mobile ★3 | Stacks to a single column; `min-h-[680px]` plus the 4:4.5 image pushes the image far below the fold on 360–430 px. The CTA buttons stack full-width (good). [Unverified in browser] |
| Accessibility ★3 | Correct H1. CTA contrast 3.96:1 (fail). The `text-white/45` label is ≈3.8:1 at 12 px (fail). No reduced-motion handling for hover transforms |
| SEO ★3 | H1 good; hero image alt is descriptive. No `fetchpriority`, so the LCP candidate image is a plain `<img>` |
| Performance ★3 | `banner05.webp` is 232 KB (reasonable) but not served via `next/image`: no responsive `srcset`, no width/height (CLS is contained by the aspect-ratio box), no priority hint |
| Conversion ★2 | "Request a Quote" links to **`/enquiry`**, taking a paid visitor off the landing page, even though a full form already exists on this page at `#enquiry-form`. WhatsApp, the most-used channel in India, is not offered in the hero |
| Recommended | Server component with a small tracked-CTA island. `next/image` with `priority` and `sizes`. Primary CTA scrolls to the on-page form; add WhatsApp as a CTA; put "MS / Mild Steel" in the H1 or the subheading; remove decorative frames/badge; consolidate BusinessSnapshot into a compact trust strip beneath the CTAs |

### 7.2 BusinessSnapshot — `components/MetalFabricationAhmedabad/BusinessSnapshot.jsx`
| Aspect | Assessment |
|---|---|
| Purpose | Four-item strip: Material, Service Area, Planning, Execution |
| Implementation | Server component (good). Four cards in a bordered grid with hover effects |
| Design ★3 / Content ★2 | Repeats exactly the three "quick facts" already in the hero (Ahmedabad & Gandhinagar, Site Measurement, Installation Support) |
| Accessibility ★2 | Uses **four `<h2>` elements** (L70) for short labels like "Mild Steel (MS)", which distorts the document outline ahead of the real section headings. Text sizes 10 px / 12 px |
| SEO ★2 | Adds weak H2s |
| Conversion ★2 | No new information |
| Recommended | **MERGE** into the hero trust strip; use `<p>` / `<dl>` instead of headings |

### 7.3 FabricationServices — `components/MetalFabricationAhmedabad/FabricationServices.jsx`
| Aspect | Assessment |
|---|---|
| Purpose | Nine MS service cards |
| Implementation | Client component (for tracking only). All nine cards and both secondary links point to **`/services`** (L202, L223-225, L323). The header comment says "All services intentionally point to /services". The lint rule `@next/next/no-html-link-for-pages` raises 3 errors here |
| Design ★3 | Clean grid, but the icon-only cards look identical; `Building2` is reused for two services. No imagery, so customers can't see the product |
| Content ★4 | Accurate MS-only descriptions. Includes Pergolas, Grills and Architectural metalwork (all listed in `BUSINESS_STRATEGY.md`). "Structural / Industrial / Welding" services from the main site are absent, which is inconsistent with the brief's service list [Unverified business decision] |
| Mobile ★4 | 1 → 2 → 3 columns; `min-h-[285px]` creates empty space on mobile |
| Accessibility ★3 | Whole card is a link (good target size); arrow icons have no text alternative (decorative, fine) |
| SEO ★2 | Misses the main internal-linking opportunity: matching service pages exist (`/services/gates-railings`, `/services/sheds-canopies`, `/services/gazebos-outdoor`, `/services/staircase-fabrication`, `/services/custom-metal-fabrication`, plus `/metal-staircase-ahmedabad` and `/gazebo`) |
| Performance ★4 | Lightweight apart from unnecessary client JS |
| Conversion ★3 | Service clicks are tracked (`service_cta_click`), but every click leaves the page for a generic listing |
| Recommended | **IMPROVE:** link each card to its real service page (or dedicated landing page), add a real project thumbnail per service, use `next/link`, and render on the server with a tracked-link island |

### 7.4 WhyMSFabrication — `components/MetalFabricationAhmedabad/WhyMSFabrication.jsx`
| Aspect | Assessment |
|---|---|
| Purpose | "Why custom MS": six approach points, a material card and an information bar |
| Implementation | **Unnecessary client component.** Sticky left column, six cards with 92 px watermark numbers, hover lifts, arrow buttons and the label "Fabrication detail" (L283-291) on **non-interactive** cards |
| Design ★2 | Visually heavy; card affordances suggest clickability that doesn't exist |
| Content ★2 | Generic and repetitive. "Installation Support", "Site-Based Planning" and "Clear Material Scope" repeat the hero, BusinessSnapshot and MeasurementInstallation. The bottom bar repeats Dimensions / Design / Installation again. No real differentiators (finish options, workshop, how quotes are prepared, examples) |
| Accessibility ★2 | `text-[8px]` and `text-[9px]` labels (L148, L165, L202); `<h4>` cards under an `<h3>` (acceptable) |
| SEO ★2 | Thin, repeated content |
| Conversion ★2 | No CTA |
| Recommended | **MERGE** with MeasurementInstallation into one "Why Welldone" section with 3–4 verifiable differentiators and real photos |

### 7.5 FabricationProcess — `components/MetalFabricationAhmedabad/FabricationProcess.jsx`
| Aspect | Assessment |
|---|---|
| Purpose | Six-step process (Discuss → Measure → Plan → Fabricate → Finish → Install) |
| Implementation | **Unnecessary client component.** Desktop horizontal timeline, mobile vertical list. Unused import `ArrowRight` (L4) and unused `index` (L164) [Lint] |
| Design ★4 | Clear; one of the better sections |
| Content ★4 | Accurate and helpful; step 5 "Finishing & Preparation" is vague (finishes such as primer/paint could be named if verified) |
| Mobile ★4 | Separate mobile layout with icon plus title; description indented `pl-[83px]` |
| Accessibility ★2 | Step descriptions use `text-white/40` at 11–12 px (≈3.4:1, fail); "Step 01" labels at 8 px; not an ordered list (`<ol>`) |
| Recommended | **KEEP / IMPROVE:** server component, `<ol>` semantics, raise text contrast and size, add a CTA after the last step |

### 7.6 ApplicationsSection — `components/MetalFabricationAhmedabad/ApplicationsSection.jsx`
| Aspect | Assessment |
|---|---|
| Purpose | Six application areas (Residential, Commercial, Parking, Gardens, Entrances, Utility) |
| Implementation | **Unnecessary client component.** Cards with watermark numbers; an empty footer `<div>` (L221-227); an `ArrowUpRight` circle in the bottom panel that is not a link |
| Content ★2 | Overlaps heavily with FabricationServices (gates, sheds, gazebos and grills restated as applications) |
| Conversion ★1 | No links, no CTA |
| Recommended | **MERGE** into the services section as "Used for: residential / commercial / outdoor" tags, or **REMOVE** |

### 7.7 MeasurementInstallation — `components/MetalFabricationAhmedabad/MeasurementInstallation.jsx`
| Aspect | Assessment |
|---|---|
| Purpose | Explains measurement and installation support |
| Implementation | Server component (good). Raw `<img src="/Banner/banner02.webp">` (L17-21). **This file is 12.5 MB** [Live], loaded eagerly |
| Content ★3 | Useful "what to share when requesting a quote" box. The rest repeats earlier sections |
| Performance ★1 | One of the largest single resources on the site |
| Recommended | **MERGE** into "Why Welldone"; keep the "what to share" guidance near the form; use an optimised image |

### 7.8 ProjectShowcase — `components/MetalFabricationAhmedabad/ProjectShowcase.jsx`
| Aspect | Assessment |
|---|---|
| Purpose | Portfolio preview |
| Implementation | Client component (tracking). Three cards using `banner01/02/03.webp` via raw `<img>` (L114-118), all linking to `/gallery`. `banner02` is also used by MeasurementInstallation and QuoteSection, so the same photo appears three times on the page |
| Image weight | 8.9 MB + 12.5 MB + 11.4 MB (raw files; no lazy loading) [Code + file sizes] |
| Content ★1 | Titles are generic ("Custom MS Fabrication", "MS Shed Work", "Site-Specific Fabrication"); descriptions say nothing project-specific; the footnote "presented according to available portfolio information" reads as a disclaimer |
| SEO ★2 | Alt text is the generic title plus "by Welldone Metalworks" |
| Conversion ★2 | `gallery_view` fires on click (it is really a click event, not a view) |
| Opportunity | `public/gallery/` already contains categorised real images (`gazebo/` 67, `railing/` 31, `garden/` 15, `roof/` 9, `heavy/` 6) plus 383 images in `GalleryImage/` |
| Recommended | **REDESIGN:** 6–8 real project images grouped by category (gates/railings, sheds/roofing, gazebos, staircases, structural), `next/image` with `sizes` and lazy loading, factual captions (type, application; location only if verified), and links to the relevant service page or gallery filter |

### 7.9 AhmedabadServiceArea — `components/MetalFabricationAhmedabad/AhmedabadServiceArea.jsx`
| Aspect | Assessment |
|---|---|
| Purpose | Local relevance: 14 Ahmedabad areas plus Gandhinagar |
| Implementation | **Unnecessary client component.** Area chips are numbered (01–14) for no reason; decorative circles and grid |
| Content ★3 | Good local terms (Satellite, Bodakdev, Thaltej, SG Highway, Bopal, Shela, Gota and others). Gandhinagar gets a single card with no detail (e.g. sectors, GIFT City — only if served). The visible copy "Area references communicate local service relevance and are not separate location-specific service pages" (L280-281) is SEO meta-commentary addressed to search engines, not customers |
| Local SEO ★2 | No map, no address, no link to Google Business Profile. `MapEmbed` already exists (`components/Contact/MapEmbed.jsx`, lazy iframe) and is used on Home/Contact |
| Recommended | **IMPROVE:** server component; add the lazy map (or a click-to-load static map); show NAP consistently; give Gandhinagar equal treatment; remove the meta copy |

### 7.10 Testimonials — `components/MetalFabricationAhmedabad/Testimonials.jsx`
| Aspect | Assessment |
|---|---|
| Implementation | Returns `null` when no testimonials are passed (L8-10). `page.jsx:53` passes none, so **the section never renders** |
| Design | Shows five filled stars for every testimonial regardless of actual rating (hard-coded `length: 5`), which would misrepresent ratings if unverified |
| Opportunity | `BUSINESS_STRATEGY.md §2.3` states existing repository testimonials are genuine (Home, MetalStaircase, Gazebo). Note: `Gazebo/Testimonials.jsx:29` contains a placeholder entry "Your Client Name" that is visible on `/gazebo` |
| Structured data | Do **not** add `Review` / `AggregateRating` markup for self-hosted testimonials on a LocalBusiness: Google ignores self-serving reviews for LocalBusiness/Organization rich results |
| Recommended | **IMPROVE:** pass 2–3 verified testimonials with attribution (first name + area), remove star icons unless the rating is real, optionally link to Google reviews |

### 7.11 FAQ — `components/MetalFabricationAhmedabad/FAQ.jsx`
| Aspect | Assessment |
|---|---|
| Implementation | Client accordion, first item open. `aria-expanded` present; **no `aria-controls` / `id` / region**. Closed answers remain in the DOM (CSS `grid-rows-[0fr] opacity-0`), so screen readers still read them |
| Content ★4 | Eight relevant, honest questions (MS only, SS/aluminium not offered, measurement, installation, customisation, quote info, areas). Missing high-intent questions: what affects cost, typical timelines (answer qualitatively), finishes/painting, whether drawings are needed, gate automation (only if offered) |
| SEO | No `FAQPage` JSON-LD here (the homepage has one). Since August 2023 Google shows FAQ rich results only for well-known government and health sites, so FAQ markup has low rich-result value. Visible Q&A content still helps relevance and AI answers |
| Recommended | **IMPROVE:** native `<details>/<summary>` or full ARIA pattern; add 3–4 intent questions; optional FAQPage JSON-LD matching visible text exactly |

### 7.12 QuoteSection — `components/MetalFabricationAhmedabad/QuoteSection.jsx` (812 lines)
| Aspect | Assessment |
|---|---|
| Purpose | **Primary conversion:** quote form |
| Fields | Name*, Email*, Phone*, Service Category* (11 options), Project Requirement* (textarea). **All five required.** No location/area field, although every section asks users to share location |
| Validation | Native HTML only (`required`, `type=email`, `type=tel`). No phone pattern, no `maxLength`, no inline error messages, no `aria-invalid` |
| Submission (L118-200) | 1) `emailjs.send(service_d3cmn09, template_896zkcf, …, VNkGJBgBYKU8OjweK)` (public key in source, by EmailJS design); 2) **then** `fetch` to a Google Apps Script URL with `mode: "no-cors"`. Failure modes: if step 2 throws after step 1 succeeded, the user sees an **error even though the email was sent**, and a retry creates duplicates. A no-cors response is opaque, so Sheets failures are never detected. No spam protection (honeypot, rate limit, captcha); the EmailJS IDs and Sheets URL can be reused by anyone |
| Backend | Does **not** use the existing backend `POST /api/contact/send-enquiry` (used by `/contact`), so leads are stored in three different places depending on the page |
| Feedback | Loading state on the button (good). Success and error panels are **not in an `aria-live` region**. Error text gives phone/email fallback (good) |
| Tracking | `contact_form_start` on first focus (good). On success it fires `enquiry_submit` **and** `generate_lead` **and** `quote_request` (L170-183) — three lead events for one submission. No `form_error` / validation events; no UTM/gclid capture |
| Animation | Header, image panel and form wrappers are framer-motion `whileInView` with `initial={{opacity:0}}`. SSR HTML ships `style="opacity:0"` [Live], so **the form is invisible until JS hydrates** and the element scrolls into view. No reduced-motion support |
| Image | Only `next/image` on the page (good), but again `banner02.webp` |
| Accessibility ★3 | Labels correctly associated (`htmlFor`/`id`); focus ring present; labels 11 px uppercase; footer note 10 px |
| Mobile ★3 | Single column; the 510 px-tall image panel sits *above* the form on mobile, pushing the form further down [Unverified in browser] |
| Conversion ★3 | Position near the bottom of a ~12-section page; long required textarea; no "we'll respond within X" expectation (only use if verified) |
| Recommended | **REDESIGN** (§19-20 of the plan): shorter form (Name, Phone, Service, Area, Message optional; email optional), single server-side submission route, honeypot, UTM/gclid hidden fields, one `generate_lead` event on confirmed success, `aria-live` status, no opacity-0 SSR |

### 7.13 FinalCTA — `components/MetalFabricationAhmedabad/FinalCTA.jsx`
| Aspect | Assessment |
|---|---|
| Implementation | Client component (tracking). Large glass panel with Quote, Phone and WhatsApp buttons, a four-feature grid, and an email/hours/business bar. WhatsApp uses `wa.me` with a prefilled message (good) |
| Content ★3 | Duplicates facts again (MS only, areas, measurement, installation). "Office Hours 9 AM – 7 PM" matches the business strategy. The email is shown twice. The "01" decorative watermark is meaningless |
| Accessibility ★3 | `text-white/30`–`/35` labels at 9–10 px (≈2.5–2.9:1, fail) |
| Conversion ★4 | All three channels are present and tracked. The Quote button again links to `/enquiry` instead of the on-page form directly above it |
| Recommended | **IMPROVE:** simplify to one strong line plus three buttons; Quote → `#enquiry-form`; raise contrast |

---

## 8. UI/UX and Visual Design Audit

### 8.1 Current visual identity [Code — `app/globals.css`]

| Token | Value | Notes |
|---|---|---|
| Primary | `#1687c5` (sky blue) | White text on it: **3.96:1** (fails AA for normal text) |
| Primary dark / light | `#0b6fa8` / `#46a9d8` | The light variant is used as a **hover background with white text: 2.65:1** |
| Navy / Navy-dark | `#12324a` / `#17384f` | Naming inverted ("dark" is lighter) |
| Surfaces | `#ffffff`, `#f8fcfe`, `#eff9fe`, `#eaf7fd` | Nearly indistinguishable blue-tinted whites |
| Borders | `#dceff7`, `#e8f3f8`, `#bfe4f3` | `#bfe4f3` is used as **text** for card numbers (1.35:1) |
| Text | heading `#12324a`, body `#475569`, muted `#64748b`, placeholder `#94a3b8` | Muted passes on white (4.76); placeholder fails (2.48), which is acceptable only as a placeholder |
| Radius tokens | 10/14/20/28 px | **Unused.** Components use arbitrary `rounded-[20px]`, `[22px]`, `[24px]`, `[26px]`, `[28px]`, `[30px]` |
| Shadow tokens | sm/md/lg | Used, plus many inline arbitrary shadows |
| Container | 1280 px, padding 20/24/32 px | Good; used by landing components (Navbar re-implements it) |
| Typography | Arial / Helvetica fallback; utility classes `.wm-eyebrow` (11 px, 0.22em), `.wm-heading`, `.wm-body` | No webfont; no type scale tokens |

**Sibling landing pages don't use the design system:** Gazebo and MetalStaircase hard-code other darks (`#071b2a`, `#081c2b`, `#07131d`) and their own section styles, so the three landing pages look like three different brands.

### 8.2 Consistency problems

| Problem | Evidence |
|---|---|
| Inconsistent buttons | ≥6 primary-button variants on the landing page alone (radius `xl`/`full`, heights 50/56/58/`min-h-14`, padding variants); Navbar has its own |
| Inconsistent heading sizes | H2s range `text-3xl…lg:text-[48px]`, `[50px]`, `[52px]`, `lg:text-5xl` (48), `sm:text-4xl` only (MeasurementInstallation) |
| Multiple card designs for the same purpose | Services, Why and Applications cards are near-duplicates with different paddings and min-heights |
| Excess decoration | Almost every section has a grid texture, 1–2 blurred glows, watermark numbers, corner accents and hover underline bars. Adds visual noise and DOM weight |
| Micro-typography | 55 instances of 8/9/10 px text on the landing page; heavy use of uppercase plus wide letter-spacing for supporting text |
| Spacing rhythm | Section padding alternates between `py-20 sm:py-24 lg:py-28` (Services, Testimonials) and `py-10 lg:py-14` (most others), which makes the vertical rhythm uneven |
| Backgrounds | White / soft-blue alternation is mostly consistent; dark sections (Hero, Process, FinalCTA, Service Area panel) are well spaced |
| Weak hierarchy | Repeated sections at similar visual weight; the primary conversion (form) is not visually dominant until section 12 |
| Outdated / "AI-template" patterns | Glassmorphism labels, glow dots, "WM / 01" pseudo-technical labels, "06 capabilities" counters — the patterns `AGENTS.md §7` asks to avoid |

### 8.3 Evaluation of the proposed industrial palette

| Proposed | Use | Contrast check (computed) | Verdict |
|---|---|---|---|
| Charcoal `#111827` | Primary text, dark sections | White on it 17.7:1; on `#F4F6F8` 16.4:1 | ✓ Excellent |
| Steel navy `#25364A` | Secondary dark surfaces, header/footer | White on it 12.3:1 | ✓ |
| Steel grey `#64748B` | Muted text | On white 4.76 ✓; on `#F4F6F8` **4.39 ✗**; on `#25364A` 2.59 ✗ | Use `#475569` for muted text on light grey (6.99:1) and `#CBD5E1` on dark (8.3:1+) |
| Amber `#D69E36` | Accent / CTA | **White text on amber 2.39 ✗**; charcoal on amber 7.44 ✓; amber as text on white 2.39 ✗; amber on `#111827` 7.44 ✓ | Amber CTAs must use **charcoal text**. For amber text on light backgrounds, use a darker variant such as `#8A5A12` (5.91:1) |
| Light `#F4F6F8` / White | Surfaces | — | ✓ |
| Headings Manrope / body Inter | Typography | Both on Google Fonts; load with `next/font/google` (self-hosted, no external request), weights 600/700/800 (Manrope) and 400/500/600 (Inter) | ✓ Suitable, more "industrial-modern" than Arial |

Conclusion: the proposed direction is suitable and fits "premium industrial" better than the current sky-blue. It is **viable only with the two contrast rules above**. Full token proposals are in the redesign plan (§C).

---

## 9. Performance Audit

> **No Lighthouse, WebPageTest or real-browser measurement was available in this session.** LCP, INP, CLS, FCP and real-user TTFB values are **not reported**. The figures below are code-level findings and `curl` transfer measurements.

### 9.1 Measured (curl, single sample) [Live]

| URL | HTTP | Bytes | TTFB |
|---|---|---|---|
| `/metal-fabrication-ahmedabad` (HTML) | 200 | 217,724 | 0.51 s |
| `/` (HTML) | 200 | 283,117 | 1.12 s |
| `/blog` (HTML) | 200 | 158,245 | **29.34 s** |
| `/Banner/banner02.webp` | 200 | **12,535,394** | 0.20 s |
| `/Banner/banner05.webp` | 200 | 232,400 | 0.20 s |
| Landing JS (15 chunks, gzip) | — | ≈247 KB total | — |
| Global CSS (gzip / raw) | — | ≈30 KB / 244 KB | — |

### 9.2 Images

| Finding | Evidence | Impact |
|---|---|---|
| ~33 MB of unoptimised images on the landing page | `banner01` 8.9 MB, `banner02` 12.5 MB (rendered twice raw + once via next/image), `banner03` 11.4 MB; raw `<img>` in ProjectShowcase L114 and MeasurementInstallation L17 | Very high data usage on mobile, slow load on 4G, likely poor LCP/Speed Index if any of these enter the viewport early. [Unverified metric] |
| Raw `<img>` vs `next/image` | 25 raw `<img>` site-wide (lint `no-img-element` ×25) vs 13 files using `next/image`; landing page has 5 raw / 1 optimised | No AVIF/WebP resizing or `srcset` |
| No lazy loading on below-fold raw images | 0 of 5 raw images have `loading="lazy"` [Live HTML] | All fetched at load |
| Hero image not prioritised | No `priority` / `fetchpriority="high"` | Slower LCP discovery |
| Missing width/height | Raw images rely on aspect-ratio/absolute containers (CLS mitigated by containers) | Low CLS risk; still no intrinsic size hints |
| Large public assets | `public/` ≈127 MB; 11 files > 1 MB, including 8 staircase PNGs and polycarbonate roof JPGs | Repo/deploy weight; risk wherever used raw |
| `next.config.ts` remote patterns | Only `images.unsplash.com` and `http://localhost:5000/uploads/**` | Production backend images cannot use `next/image` optimisation [Recommendation: add production host] |

### 9.3 JavaScript

- 135/157 files are client components, so most static marketing content ships as hydrated JS. The landing page loads ≈247 KB gzip JS for a mostly static page.
- framer-motion is used in 73 files. On the landing page it is used only by QuoteSection, for fade-ins that hide content until hydration.
- `react-icons` is pulled in for `FaWhatsapp` alongside `lucide-react` (tree-shaken per icon, so small; a single inline SVG would suffice).
- `@emailjs/browser` is bundled client-side on the landing, enquiry and staircase pages.
- `yet-another-react-lightbox` is declared but unused (not bundled, but adds install weight).
- Navbar: `mousedown` and `resize` listeners are global. It is not loaded on landing pages.
- No unnecessary `useEffect` on the landing page. The FAQ and QuoteSection `useState` are legitimate.

### 9.4 Fonts
- No `next/font`, no external font requests (fast, but generic Arial). The Tailwind theme maps `--font-sans` to the undefined `--font-geist-sans`.

### 9.5 CSS
- `globals.css:2` imports **Quill editor CSS globally** (~1,085 `ql-` selectors), which is only needed in `/admin/blogs`. That accounts for most of the 244 KB raw stylesheet that every public page loads (render-blocking).
- Many arbitrary values (`text-[9px]`, `rounded-[26px]`, inline `style` background grids) increase CSS size and hurt maintainability.
- `html { scroll-behavior: smooth }` with no `prefers-reduced-motion` override.

### 9.6 Next.js rendering
- `/`, `/about`, `/contact`, `/enquiry`, `/gallery`, `/services` are **dynamic** only because `generateMetadata` reads `headers()` to switch `metadataBase` between localhost and production. They could be static with an env-based `metadataBase`. [Build]
- `/blog` is `force-dynamic` and waits on the backend; the measured 29 s TTFB suggests a backend cold start or slow DB [Unverified cause]. ISR (`revalidate`) or caching would decouple page speed from the API.
- The landing page itself is static (`○`), which is good.

### 9.7 Core Web Vitals status

| Metric | Status |
|---|---|
| LCP | **Requires measurement.** Code risks: unprioritised raw hero image; QuoteSection content hidden until hydration |
| INP | **Requires measurement.** Low JS interactivity on landing page; risk mainly from hydration cost |
| CLS | **Requires measurement.** Images sit in fixed-ratio containers (low risk); the fixed header on normal pages needs offset checks |
| FCP | **Requires measurement.** Render-blocking 244 KB CSS (Quill) is a risk |
| TTFB | Single curl samples only: landing 0.51 s, home 1.12 s (dynamic), blog 29.3 s. Field data needed (CrUX / Search Console) |

---

## 10. Accessibility Audit (WCAG 2.1 AA)

> Code-based review plus contrast computation. Not tested with a screen reader or real keyboard session in a browser. [Unverified items noted]

| Severity | Issue | Location | WCAG |
|---|---|---|---|
| **High** | Primary CTA white on `#1687c5` = 3.96:1 (14 px bold); hover `#46a9d8` = 2.65:1 | All landing CTAs, e.g. `LandingHero.jsx:86`, `QuoteSection.jsx:591`, `FinalCTA.jsx:208`; Navbar | 1.4.3 |
| **High** | Text at 8–10 px (55 occurrences on the landing page), often uppercase with low-alpha colours | e.g. `WhyMSFabrication.jsx:148,165`, `FabricationProcess.jsx:188,196,211`, `FinalCTA.jsx:281,302` | 1.4.3 / 1.4.4 |
| **High** | Low-contrast text on dark: `text-white/40` (3.43:1), `/35` (2.89), `/30` (2.51), `/25` (2.18) | `FabricationProcess.jsx:111,219,228`, `FinalCTA.jsx:281,302,320,337` | 1.4.3 |
| **High** | Closed mobile menu still focusable and announced (`max-h-0 opacity-0`, links not `inert`/hidden) | `Navbar.jsx:755-760` | 2.4.3 / 4.1.2 |
| **High** | Quote form and headings SSR-rendered with `opacity:0` until JS runs (invisible content if JS fails/slow) | `QuoteSection.jsx:236-241, 273-278, 404-409` | 1.3.1 (robustness) |
| Medium | Services mega-menu toggle lacks `aria-expanded`/`aria-controls`; no Escape to close; hover-dependent | `Navbar.jsx:358` | 4.1.2 / 2.1.1 |
| Medium | FAQ buttons lack `aria-controls`; collapsed panels remain in accessibility tree | `MetalFabricationAhmedabad/FAQ.jsx:91-123` | 4.1.2 |
| Medium | Form success/error messages not announced (`aria-live`/`role="status"` missing); no `aria-invalid`/inline errors | `QuoteSection.jsx:619-686` | 4.1.3 / 3.3.1 |
| Medium | Nested `<main>` landmarks on 14 pages | `LayoutWrapper.jsx:32` + page `<main>` (e.g. landing `page.jsx:33`) | 1.3.1 |
| Medium | No skip-to-content link (site pages have a 92 px fixed header with ~7 links + mega-menu) | global | 2.4.1 |
| Medium | No `prefers-reduced-motion` support anywhere (0 references); framer-motion entrance + hover translate/scale; `scroll-behavior: smooth` | global | 2.3.3 (AAA) / best practice |
| Medium | BusinessSnapshot uses four `<h2>` for label text | `BusinessSnapshot.jsx:70` | 1.3.1 / 2.4.6 |
| Medium | Non-interactive cards styled as interactive (arrow buttons, hover lift, "Fabrication detail") | `WhyMSFabrication.jsx:283-291`, `ApplicationsSection.jsx:278-293` | 3.2 (predictability), usability |
| Low | Card number text `#bfe4f3` on white (1.35:1) — decorative, but rendered as text | `FabricationServices.jsx:251`, `WhyMSFabrication.jsx:264` | 1.4.3 (if not decorative) |
| Low | FloatingContact uses `<button>` + `window.open` instead of links | `FloatingContact.jsx:44-136` | 4.1.2 (role semantics) |
| Low | Social icon links with `href="#"` (focusable dead links) | `Navbar.jsx:976-994`, `Footer.jsx:176,184` | 2.4.4 |
| ✓ Good | `lang="en"`; single H1 per page; form labels properly associated; `autocomplete` on inputs; hero image alt; aria-labels on icon-only floating buttons; touch targets on primary CTAs ≥ 48 px | — | — |

Touch targets: primary CTAs `min-h-14` / `min-h-[58px]` / `h-[50px]` meet 44–48 px. FAQ chevrons are 32 px but the full row is the button (fine). Area chips are not interactive. [Unverified in browser]

---

## 11. Technical SEO Audit

| Item | Status | Evidence |
|---|---|---|
| Titles | Present on all pages. Landing title ≈74 chars (may truncate). Homepage and landing page target near-identical intent ("Metal Fabrication (Services) in Ahmedabad") — **cannibalisation risk** | `app/page.tsx:38`, landing `page.jsx:16` |
| Meta descriptions | Present. Root layout default is generic; homepage description uses lowercase "ms fabrication" | `app/layout.jsx:10`, `app/page.tsx:47` |
| Canonicals | Point to **apex** (which 307-redirects to `www`); service pages use **`www`**. Mixed hosts, and canonical targets are redirects | `services/[slug]/page.jsx:55` vs all others; [Live] 307 |
| Redirect type | Apex→www is **307 (temporary)**, not 308/301 | [Live] Vercel domain config |
| Robots | `robots.txt` allows everything including `/admin/*`; admin pages have no `noindex` | `app/robots.js` |
| Sitemap | Hand-coded; **includes 32 URLs that 404**; **omits** `/metal-fabrication-ahmedabad`, `/metal-staircase-ahmedabad`, `/gazebo`, `/blog` and all posts; all `<loc>` on apex; static `changefreq weekly`, no `lastmod` | `app/sitemap.xml/route.js:33-99` |
| Open Graph | Homepage OG image **404** (`/banner/` vs real `/Banner/`); landing page has no OG image | [Live] `app/page.tsx:121,143` |
| Twitter | Homepage `summary_large_image` with the 404 image; landing `summary` without image | [Live] |
| Headings | Single H1 everywhere checked; BusinessSnapshot H2 misuse | §10 |
| Internal links | Landing page links only to `/services`, `/gallery`, `/enquiry`, `/contact` — **no links to specific service pages**; no breadcrumbs; landing pages have no nav/footer, so they are orphan-like apart from the homepage/menus not linking to them | Code |
| Broken links | 32 sub-service URLs (Navbar + `data/services.js` + sitemap); `/pergola` | [Live] |
| Image alt | Present on landing images; generic phrasing | §7.8 |
| Duplicate content | Three blocks ("MS only", "measurement and installation", "Ahmedabad & Gandhinagar") repeated across all pages and sections; homepage vs landing intent overlap | Code |
| Indexability | Landing page indexable (200, no robots meta) but not in sitemap and canonical points to a redirect | [Live] |
| Structured data | See below | |

### Structured data inventory [Code + Live]

| Page | Types | Problems |
|---|---|---|
| `/` | `app/page.tsx` @graph (LocalBusiness, WebSite, WebPage, Service, BreadcrumbList) **+** `pages-ui/Home.jsx` (LocalBusiness, Service-with-nested-LocalBusiness, FAQPage) → **3 LocalBusiness nodes** | Two LocalBusiness nodes share `@id #business` with **conflicting** data (areaServed Gandhinagar vs Gujarat state; Home.jsx `serviceType` includes **"Sports Fencing"**, which is not a listed service). `logo` → `/logo/logo.png` **404**; `image` → `/banner/banner05.webp` **404**. `openingHoursSpecification` claims **7 days** 09:00–19:00 (days unverified; strategy only confirms hours) |
| `/about`, `/contact`, `/enquiry`, `/gallery`, `/services` | LocalBusiness/Organization graphs | `logo` → `/logo/logo.png` **404** |
| `/services/[slug]` | Service + FAQPage | provider LocalBusiness minimal; URL host apex vs canonical www |
| `/gazebo` | LocalBusiness | **Wrong domain** `welldonemetalworks.com`, `og-gazebo.jpg` (does not exist in `public/`), placeholder `sameAs` (`https://www.instagram.com/`, `https://www.facebook.com/`), unverified `priceRange "₹₹₹"` (`gazebo/page.jsx:118-158`) |
| `/metal-fabrication-ahmedabad` | **None** | Missing LocalBusiness reference, Service, BreadcrumbList, WebPage |

---

## 12. Local SEO Audit

| Target query | Current coverage | Gap |
|---|---|---|
| Metal fabrication Ahmedabad | Landing H1/title + homepage title | Two pages compete for the same query. Decide the primary target (recommendation: homepage = brand + broad "metal fabrication Ahmedabad"; landing = paid / "custom MS fabrication Ahmedabad" with distinct copy), or canonicalise intentionally |
| Mild steel fabrication Ahmedabad | Mentioned in copy ("mild-steel"), homepage keywords | Not in any H1/H2 on the landing page; "MS" is used, but "mild steel" phrasing is rarely in headings |
| Custom metal fabrication Ahmedabad | Landing H1 | ✓ Good |
| MS gate fabrication Ahmedabad | Card on landing page → `/services`; `/services/gates-railings` exists | No dedicated gate landing; landing card doesn't link to the gate page |
| MS staircase fabrication Ahmedabad | `/metal-staircase-ahmedabad` exists | Not in sitemap; its quote form is broken; landing card doesn't link to it |
| Industrial fabrication Ahmedabad | `/services/industrial-fabrication` exists | Absent from the landing services grid; sub-pages 404 |
| Metal fabrication Gandhinagar | Mentioned as secondary area in copy and schema | No section with Gandhinagar-specific content (localities, examples). Avoid a city-swap doorway page; add genuine Gandhinagar project examples if available |

**NAP consistency** [Code]:

| Field | Canonical (BUSINESS_STRATEGY.md) | Variants found |
|---|---|---|
| Name | Welldone Metalworks | "WellDone Metalworks" in Google Maps embed label (external) |
| Phone | +91 96499 57698 | Consistent number; format varies (`+919649957698`, `+91 9649957698`, `+91 96499 57698`). Admin settings placeholder `+91 9876543210` |
| Email | **info@welldonemetalworks.com** (37 uses) | **info@welldone-metalworks.in** (Navbar L963, MetalStaircase/QuoteSection L171, admin settings) · **info@welldonemetalworks.in** (Footer L276/289, HomeCTA L141/154) |
| Address | Not stated in repo beyond "Ahmedabad, Gujarat" | Map embed points to coordinates ≈23.081, 72.514. **Street address must be supplied by the business** before adding `streetAddress`/`postalCode` |
| Social | Instagram `welldone_metalworks_` | Navbar/Footer `#`; gazebo schema generic URLs |

**Google Business Profile:** no link from the site and no `sameAs` to the GBP/Maps URL. [Recommendation: add once confirmed]

**Schema recommendations** (only accurate types):
- One sitewide `LocalBusiness` node (the most specific fitting subtype is `HomeAndConstructionBusiness`, or plain `LocalBusiness`) with a stable `@id` on the **www** host, verified NAP, `areaServed` Ahmedabad and Gandhinagar, a real logo URL, and `sameAs` Instagram (plus GBP once confirmed). **Do not** add `aggregateRating`, `review`, `priceRange`, `foundingDate` or certifications unless verified.
- `Organization` + `WebSite` (sitewide, once).
- Landing page: `WebPage` + `Service` (provider → `@id`) + `BreadcrumbList` (Home → Metal Fabrication Ahmedabad).
- `FAQPage` optional (low rich-result value since 2023); must match visible text.

---

## 13. Analytics and Conversion Tracking Audit

### 13.1 Current implementation [Code]

| Item | Finding |
|---|---|
| Tag | gtag.js loaded once in `app/layout.jsx:19-38` (`afterInteractive`), `config` for GA4 `G-5S7MZ2457H` and Ads `AW-18385196479` |
| GTM | **Not present** (no `GTM-` container) |
| Consent | **None.** No Consent Mode v2 defaults (`ad_storage`, `analytics_storage`, `ad_user_data`, `ad_personalization`); no banner/CMP |
| Page views | Default gtag `config` page_view on first load. App Router client navigations are captured only if GA4 Enhanced Measurement "page changes based on browser history events" is enabled. **[Unverified — check GA4 admin]** |
| Google Ads conversions | **No `send_to: 'AW-…/label'` conversion events anywhere.** Ads conversions must currently come from GA4 imports or not exist. **[Unverified — check Google Ads]** |
| Event helper | `trackEvent` copied into LandingHero, FinalCTA and QuoteSection; FabricationServices and ProjectShowcase have their own variants. Each calls `gtag('event', …)` **and** `dataLayer.push({event, …})` |
| Duplicate risk | With gtag.js only, plain `dataLayer.push({event})` objects are ignored by gtag (no duplication today). **If GTM is added later with GA4 event tags, every event will be sent twice.** |
| Coverage | Events exist **only on `/metal-fabrication-ahmedabad`**. Navbar phone, FloatingContact (WhatsApp/Call on all other pages), Footer, `/contact` form, `/enquiry` form, staircase and gazebo landings send **no events** |
| PII | No PII sent in events (good; follows AGENTS.md §20) |

### 13.2 Event inventory on the landing page

| Event | Fired from | Problem |
|---|---|---|
| `quote_request` | Hero CTA click (L80), FinalCTA click (L204), **and** form success (QuoteSection L181) | **One name for both "clicked a button" and "submitted a lead"** → any conversion based on it is inflated by clicks |
| `click_phone` | Hero, QuoteSection, FinalCTA | ✓ (`cta_location` param) |
| `click_whatsapp` | FinalCTA only | ✓; hero has no WhatsApp CTA |
| `click_email` | QuoteSection, FinalCTA | ✓ |
| `service_cta_click` | FabricationServices cards | ✓ |
| `gallery_view` | ProjectShowcase clicks | Name implies a view; it is a click |
| `contact_form_start` | QuoteSection first focus | ✓ |
| `enquiry_submit` + `generate_lead` + `quote_request` | QuoteSection success | **Three lead events per submission**; `generate_lead` (GA4 recommended) alone is sufficient |
| form error / validation | — | Missing |
| FAQ open | — | Missing |
| Map interaction | — | No map on page |
| Scroll depth | — | Only GA4 Enhanced Measurement 90% (if enabled); no 25/50/75 |

### 13.3 Requirement coverage

| Event | Required | Current | Gap |
|---|---|---|---|
| Page view | Navigation | Partial (initial + EM history, unverified) | Verify EM; consider explicit SPA page_view only if EM is off (avoid duplicates) |
| CTA click (button + section) | ✓ | Partial (landing only; `cta_location` present, `cta_label` only on hero) | Standardise params sitewide |
| Quote form start | ✓ | ✓ (landing) | Add to /enquiry, /contact |
| Quote form submit | ✓ | Over-counted (3 events) | Single `generate_lead` after confirmed success |
| Phone click | ✓ | Landing only | FloatingContact, Navbar, Footer, other pages |
| WhatsApp click | ✓ | Landing FinalCTA only | FloatingContact, hero, other pages |
| Email click | ✓ | Landing only | Sitewide |
| Scroll depth 25/50/75/90 | ✓ | ✗ | Add a lightweight IntersectionObserver-based tracker, or GTM trigger |
| FAQ interaction | ✓ | ✗ | `faq_toggle` with question index |
| Map interaction | ✓ | ✗ (no map) | Click-to-load map with `map_open` |
| Form abandonment | ✓ | ✗ | `form_abandon` on `visibilitychange`/`pagehide` after start without submit (field *names* only, never values) |
| UTM attribution | ✓ | ✗ | GA4 handles session attribution automatically, but **leads in email/Sheets carry no source**. Capture `utm_*`, `gclid`, landing page and referrer into hidden form fields (first-touch in `sessionStorage`) |

### 13.4 Consent and privacy
- No Consent Mode v2. Google requires it for measuring EEA/UK users with Ads personalisation. Most traffic here is Indian, but India's **DPDP Act 2023** introduces notice and consent obligations for personal data. The site collects name, email and phone and sends them to EmailJS and Google Sheets (third parties). **[Recommendation — confirm requirements with the business/legal advisor]:** add Consent Mode v2 defaults, a lightweight consent banner, and a privacy-policy link plus a short consent notice next to every form submit button. The landing page currently shows **no privacy link at all**, because footer/nav are hidden.

---

## 14. Responsive Design Audit

> **No browser or device emulation was available in this session.** None of the listed viewports (360/390/430/768/1024/1280/1440/1920) were rendered. Findings below come from reading Tailwind breakpoints and layout code and are **[Unverified]** until checked in a browser.

| Area | Code-level observation | Risk |
|---|---|---|
| Header / navigation | Landing page has none (by design). Site Navbar: fixed 92 px; switches to hamburger below `md` (768 px); desktop phone link only at `xl` | 768–1023 px: 5 links + Services + CTA in one row may be tight (check) |
| Hero | `min-h-[680px]` + stacked image (aspect 4/4.5, max 590 px) → on 360–430 px, roughly 1.5–2 screens tall before Services | Image and trust facts far below fold |
| Heading wrapping | H1 `text-4xl` (36 px) on mobile with forced line breaks (`block` spans) → 3 lines; fine | Low |
| Images | All in fixed-ratio/absolute containers; `object-cover` | Low overflow risk |
| Service grids | 1 → 2 (`sm` 640) → 3 (`lg` 1024) | `min-h-[285px]` leaves empty space on mobile |
| Project gallery | 1 column until `lg` → three tall cards stacked on tablet | Long scroll at 768 px |
| Forms | `md:grid-cols-2` inputs; full-width submit; 510 px image panel above form on mobile/tablet | Form pushed down; large scroll |
| Buttons | Stack full-width on mobile | ✓ |
| Footer | Not present on landing page | Missing privacy/legal links |
| Horizontal overflow | Decorative elements use negative offsets (`-right-5`, `-left-40`) inside `overflow-hidden` sections | Likely contained; verify at 360 px |
| Readability | 8–10 px text unreadable on small screens | High |
| Sticky mobile CTA | None on landing (FloatingContact hidden) | Conversion loss on long mobile scroll |
| 1920 px | Container capped at 1280 px; dark sections full-bleed | ✓ |

---

## 15. Code Quality and Maintainability

| Category | Findings |
|---|---|
| Unused files | `components/CallButton.jsx`, `components/WhatsAppButton.jsx`, `components/Services/ServiceList.jsx`, `components/Services/ServiceProcess.jsx`, `components/Blog/FeaturedBlogs.jsx`, `components/service-details/WhyChooseUs.jsx`, empty `components/service-details/index.js` |
| Unused dependency | `yet-another-react-lightbox` |
| Unused imports/vars | 26 `no-unused-vars` warnings, e.g. `FabricationProcess.jsx:4,164` |
| Dead config | `LayoutWrapper.jsx:12-18` (`/pergola`, `/canopy`); `tsconfig.json:32` includes non-existent `app/sitemap.js` |
| Stray comments | `page.jsx:58` `{/* /Chirag */}`, `LayoutWrapper.jsx:23` `// Add Commnet`, `app/page.tsx:1-2` festival comments (the current uncommitted change) |
| Duplicated logic | `trackEvent` ×4+; EmailJS/Sheets submit ×2; FAQ ×5; testimonials ×3; quote sections ×3; LocalBusiness JSON-LD ×7 pages |
| Hard-coded values | Phone ~80×, emails 45×, GA/Ads IDs in layout, EmailJS IDs and Sheets URL in two components, colours as hex in Navbar/Gazebo/Staircase |
| Component responsibility | QuoteSection (812 lines) mixes layout, form state, transport, analytics and animation; Navbar (1,015 lines) holds data plus UI |
| Error handling | `console.error` in production paths (QuoteSection L193, EnquiryForm L111, ContactForm L67); no route `error.js`/`not-found.js` |
| Loading states | Form button has a loading state; no route-level `loading.js` (blog waits ~29 s with no feedback) |
| Security-sensitive | **Open admin registration** (backend `auth.routes.js:10` + `/admin/register`); admin auth token in `localStorage` (XSS-exposed) with client-only route guard; EmailJS IDs and Sheets endpoint public with no spam protection; fake-success testimonial form |
| Lint | 15 errors / 52 warnings (§16) |
| TypeScript | Effectively JS; strict TS applies only to `app/page.tsx` |

**Preserve:** landing copy tone (honest, MS-only), process content, FAQ content, tracking intent and parameter naming (`cta_location`, `page_type`), form field labels and `autocomplete`, EmailJS + Sheets integration until a replacement is verified, `data/serviceDetails.js` structure, `MapEmbed`.
**Refactor:** QuoteSection (split), tracking into `lib/analytics`, contacts into `lib/site-config`, LayoutWrapper → route-group layouts.
**Simplify:** decorative layers, BusinessSnapshot/Applications/Measurement merges.
**Remove (after approval):** unused components/dependency, dead config, placeholder testimonial, `#` social links.

---

## 16. Build, Lint and Test Results

All commands run from `WelldoneMetaworksFrontend/` with Node v24.16.0. No configuration was changed.

| Command | Result | Details |
|---|---|---|
| `npm run lint` | **Failed (exit 1)** — 67 problems: **15 errors, 52 warnings** | Errors: `react/no-unescaped-entities` ×9 (`app/admin/(dashboard)/seo/page.jsx:334`, `app/admin/login/page.jsx:385`, `components/Gallery/GallerySeoContent.jsx:308`, `components/Home/HomeCTA.jsx:108`, `components/MetalStaircase/Applications.jsx:240`, `components/MetalStaircase/FinalCTA.jsx:82,94`, `components/MetalStaircase/QuoteSection.jsx:76`, `components/Services/ServicesCTA.jsx:216`); `@next/next/no-html-link-for-pages` ×3 (`components/MetalFabricationAhmedabad/FabricationServices.jsx:202,223,323`); React-hooks "setState synchronously within an effect" ×3 (`app/admin/(dashboard)/blogs/components/Editor.jsx:149`, `components/Blog/BlogSearch.jsx:23`, `components/Blog/ShareButtons.jsx:17`). Warnings: `no-unused-vars` ×26, `@next/next/no-img-element` ×25, `react-hooks/exhaustive-deps` ×1 |
| `npm run build` | **Passed (exit 0)** | Next.js 16.1.1 (Turbopack), compiled in 10.4 s, TypeScript step passed, 35 static pages generated. Dynamic: `/`, `/about`, `/blog*`, `/contact`, `/enquiry`, `/gallery`, `/services`; SSG: 8 `/services/[slug]`; static: landing pages, legal, admin, robots, sitemap.xml. No build warnings printed. Note: rewrites the git-ignored `.next/` folder |
| `npm run typecheck` | **Not available** (no script) | Not substituted, per instructions |
| Tests | **None exist** (no test script, no test files) | — |
| Lighthouse / browser tests | **Not available** in this session | CWV and responsive results require measurement |

---

## 17. Identified Technical Problems

| ID | Priority | Category | File Path | Line | Problem | Impact | Recommended Solution |
|---|---|---|---|---|---|---|---|
| MF-001 | P0 | Conversion | components/MetalStaircase/QuoteSection.jsx | 226 | Quote form `onSubmit={(e) => e.preventDefault()}` — submissions go nowhere | Every lead on `/metal-staircase-ahmedabad` is lost | Wire to the shared lead-submission service; add success/error states and tracking |
| MF-002 | P0 | Security | WelldoneMetalworksBackend/routes/auth.routes.js; app/admin/register/page.jsx | 10 | Unauthenticated `POST /auth/register` creates admin accounts; public `/admin/register` UI | Anyone can obtain admin access to CMS/enquiries | Disable public registration (require existing-admin auth or a one-time setup token); remove/guard the page; review existing admin accounts |
| MF-003 | P0 | Performance | components/MetalFabricationAhmedabad/ProjectShowcase.jsx; MeasurementInstallation.jsx | 7-23,114; 17 | Raw `<img>` of 8.9/12.5/11.4 MB banners, eager-loaded (~33 MB) | Severe mobile data/load cost on the paid landing page | Re-encode sources (≤2400 px, quality ~75), use `next/image` with `sizes` + lazy loading |
| MF-004 | P0 | Analytics | LandingHero.jsx; FinalCTA.jsx; QuoteSection.jsx | 80; 204; 170-183 | `quote_request` used for CTA clicks **and** submissions; 3 lead events per submission | Inflated/ambiguous conversions; corrupt Ads bidding if any of these are imported as conversions [verify in GA4/Ads] | Rename clicks to `cta_click` (`cta_type: quote`); fire only `generate_lead` on confirmed success; audit GA4 key events / Ads imports |
| MF-005 | P1 | SEO / Routing | app/sitemap.xml/route.js; components/Navbar.jsx; data/services.js | 33-99; 53+ | 32 `/services/<cat>/<sub>` URLs have no route → 404 | Broken nav UX, crawl waste, soft quality signal | Either build `services/[slug]/[sub]` pages from `serviceDetails.features` or point links to anchors on category pages; remove from sitemap until live |
| MF-006 | P1 | SEO | app/page.tsx; pages-ui/Home.jsx | 121,143,199,308; 35 | OG/Twitter/schema image `/banner/banner05.webp` → 404 (folder is `Banner`) | No share preview; invalid schema image | Use correct case or a dedicated 1200×630 OG image in `/og/` |
| MF-007 | P1 | SEO | app/page.tsx; about, contact, enquiry, gallery, services page.jsx | 197; 242,450; 198; 199; 192; 207 | Schema `logo` → `/logo/logo.png` → 404 (file is `/logo.png`) | Logo not eligible in knowledge panel | Single site-config logo URL that exists |
| MF-008 | P1 | SEO | All metadata; services/[slug]/page.jsx; Vercel domains | 55 | Apex 307→www, canonicals on apex, service canonicals on www | Canonical targets redirect; mixed host signals | Pick www (current primary); 308 apex→www; set `metadataBase` once from env; all canonicals/sitemap/schema on www |
| MF-009 | P1 | Performance | app/(website)/blog/page.jsx | 45 | `force-dynamic`; measured TTFB 29.3 s | Blog effectively unusable/uncrawlable at times | ISR (`revalidate`), fetch caching, backend warm-up/timeout with fallback UI |
| MF-010 | P1 | SEO | app/sitemap.xml/route.js | 4-107 | Landing pages, gazebo, staircase, blog & posts missing; no lastmod | Key commercial pages under-discovered | Migrate to `app/sitemap.js` generated from route/data sources incl. blog API |
| MF-011 | P1 | Local SEO / Trust | Navbar.jsx; Footer.jsx; Home/HomeCTA.jsx; MetalStaircase/QuoteSection.jsx | 963; 276,289; 141,154; 171 | Three email addresses in use; canonical is info@welldonemetalworks.com | NAP inconsistency; possibly undeliverable emails | Central `site-config` constants used everywhere |
| MF-012 | P1 | SEO | app/(website)/metal-fabrication-ahmedabad/page.jsx | 15-29 | No JSON-LD on landing page | Weaker entity/service understanding | Add WebPage + Service + BreadcrumbList referencing sitewide LocalBusiness `@id` |
| MF-013 | P1 | CRO | LandingHero.jsx; FinalCTA.jsx | 78; 202 | Primary "Request a Quote" links to `/enquiry` despite on-page form | Paid visitors leave landing page; split attribution | Link to `#enquiry-form` (smooth scroll, focus first field) |
| MF-014 | P1 | CRO | components/LayoutWrapper.jsx | 12-26 | Landing pages hide FloatingContact; no sticky mobile CTA | Fewer phone/WhatsApp contacts on long mobile scroll | Landing-specific sticky bottom bar (Call · WhatsApp · Quote) |
| MF-015 | P1 | Reliability / Security | QuoteSection.jsx; Enquiry/EnquiryForm.jsx | 142-164; 81-93 | Sequential EmailJS → no-cors Sheets; Sheets throw shows error after email sent; no spam protection | False errors, duplicate leads, spam | Server route (Route Handler/Server Action) that fan-outs to email + sheet/backend, honeypot + rate limit, idempotency |
| MF-016 | P1 | Analytics | QuoteSection.jsx | 128-134 | No UTM/gclid/landing-page captured with lead | Cannot attribute leads to campaigns offline | Capture first-touch params to hidden fields / submission payload |
| MF-017 | P1 | Privacy | app/layout.jsx | 19-38 | No Consent Mode v2 defaults or consent UI | Compliance risk (DPDP/EEA), Ads modelling limits | Consent defaults before gtag; consent banner; privacy link at forms |
| MF-018 | P1 | Analytics | FloatingContact.jsx; Navbar.jsx; Footer.jsx; Contact/ContactForm.jsx; Enquiry/EnquiryForm.jsx | — | No events outside the metal-fabrication landing page | Phone/WhatsApp/form conversions untracked sitewide | Central `lib/analytics` + tracked link component used sitewide |
| MF-019 | P1 | Accessibility | Landing CTAs; Navbar | e.g. LandingHero 86 | White on `#1687c5` 3.96:1; hover 2.65:1 | Fails WCAG 1.4.3 | New tokens (charcoal on amber 7.44:1 or white on `#25364A` 12.3:1) |
| MF-020 | P1 | Accessibility | components/MetalFabricationAhmedabad/* | many | 55 instances of 8–10 px text | Unreadable on mobile; fails contrast at low alpha | Minimum 12 px (prefer 13–14 px) for meaningful text |
| MF-021 | P1 | Accessibility | components/Navbar.jsx | 755-760 | Closed mobile menu links remain focusable/announced | Keyboard/SR users tab into invisible links | `inert`/`hidden` when closed, focus management, Escape to close |
| MF-022 | P1 | SEO | app/page.tsx; pages-ui/Home.jsx | 180-372; 24-140 | 3 LocalBusiness nodes, two with same `@id` and conflicting data ("Sports Fencing", Gujarat vs Gandhinagar) | Conflicting entity data | One sitewide LocalBusiness graph; remove Home.jsx duplicates |
| MF-023 | P1 | SEO | app/(website)/gazebo/page.jsx | 118-158 | Schema uses wrong domain `welldonemetalworks.com`, non-existent image, placeholder `sameAs`, unverified `priceRange` | Incorrect entity data | Reference sitewide `@id`; remove placeholders |
| MF-024 | P1 | Trust / Content | components/Gazebo/Testimonials.jsx | 29 | Visible testimonial named "Your Client Name" | Damages credibility | Remove placeholder; show only verified entries |
| MF-025 | P1 | Trust / Conversion | components/Home/TestimonialsHome.jsx | 38-47 | Feedback form shows success but sends nothing | Users believe feedback was submitted | Connect to backend or remove the form |
| MF-026 | P1 | Performance | LandingHero.jsx | 167-171 | Hero (likely LCP) is raw `<img>`, no priority/srcset | Slower LCP [unverified metric] | `next/image` `priority` + `sizes` |
| MF-027 | P2 | SEO | metal-fabrication-ahmedabad/page.jsx | 22-28 | No `og:image`, `siteName`, `locale`; Twitter `summary` | Poor share previews (WhatsApp shares common) | Full OG/Twitter set with 1200×630 image |
| MF-028 | P2 | Performance / A11y | QuoteSection.jsx | 236-241,273-278,404-409,709-714 | framer-motion SSR `opacity:0`; no reduced-motion | Form invisible until hydration; motion sensitivity | CSS-only reveal with `prefers-reduced-motion`, or no animation on form |
| MF-029 | P2 | Accessibility | FabricationProcess.jsx; FinalCTA.jsx | 111,219,228; 281,302,320,337 | `text-white/25–/40` on navy (2.2–3.4:1) | Fails 1.4.3 | Use `#CBD5E1`/`#D1D5DB` on dark |
| MF-030 | P2 | Accessibility | components/Navbar.jsx | 358 | Services toggle lacks `aria-expanded/controls`; no Escape | SR/keyboard ambiguity | Disclosure pattern |
| MF-031 | P2 | Accessibility | MetalFabricationAhmedabad/FAQ.jsx | 91-123 | No `aria-controls`/region; hidden answers read by SR | Confusing SR output | `<details>` or full accordion ARIA, `hidden` when closed |
| MF-032 | P2 | Accessibility | QuoteSection.jsx | 619-686 | Success/error not in `aria-live`; no `aria-invalid` | Status not announced | `role="status"`/`aria-live="polite"`; inline errors |
| MF-033 | P2 | Accessibility | global | — | No skip link | Keyboard inefficiency | Add "Skip to content" |
| MF-034 | P2 | Accessibility | app/globals.css; framer-motion users | 116 | No `prefers-reduced-motion` handling | Motion sensitivity | Global reduced-motion rules; `MotionConfig reducedMotion="user"` |
| MF-035 | P2 | Semantics | LayoutWrapper.jsx + 14 pages | 32 | Nested `<main>` | Landmark confusion | Single `<main>` in layout |
| MF-036 | P2 | Semantics / SEO | BusinessSnapshot.jsx | 70 | Four `<h2>` for label text | Distorted outline | `<p>`/`<dl>` |
| MF-037 | P2 | UX | WhyMSFabrication.jsx; ApplicationsSection.jsx | 283-291; 278-293 | Link affordances on non-interactive cards | Confusing interaction | Remove arrows/hover lift or make cards real links |
| MF-038 | P2 | Performance | WhyMSFabrication, FabricationProcess, ApplicationsSection, AhmedabadServiceArea; pages-ui/Home.jsx | 1 | Unnecessary `"use client"`; entire homepage client-rendered | Extra JS/hydration | Server components + small client islands |
| MF-039 | P2 | Performance | app/globals.css | 2 | Quill CSS imported globally | ~200 KB raw render-blocking CSS on every public page | Import only in admin editor |
| MF-040 | P2 | Design / Perf | app/layout.jsx; app/globals.css | —; 107-108,124 | No `next/font`; Arial; undefined Geist vars | Generic typography; broken token | `next/font` Manrope + Inter with CSS variables |
| MF-041 | P2 | Performance | app/page.tsx; about/contact/enquiry/gallery/services page.jsx | 10-26; 13-16 | `headers()` in generateMetadata forces dynamic rendering | Slower TTFB, no static caching | Env-based `metadataBase` in root layout |
| MF-042 | P2 | Content | components/Gazebo/About.jsx | 250 | "7+ Years Experience" unverified | Possible false claim | Verify with business or remove |
| MF-043 | P2 | Local SEO | Navbar.jsx; Footer.jsx | 976-994; 176,184 | Social links `href="#"` although Instagram verified | Dead links; missed `sameAs` | Link verified Instagram only |
| MF-044 | P2 | CRO | metal-fabrication-ahmedabad/page.jsx | 53 | Testimonials section never renders | No social proof on landing | Pass verified testimonials |
| MF-045 | P2 | SEO | FabricationServices.jsx | 202,223,323 | All service cards → `/services` | Lost internal links to service pages | Link to specific service/landing pages via `next/link` |
| MF-046 | P2 | Content | ProjectShowcase.jsx | 5-30 | Generic projects; same banner reused 3× on page | Weak portfolio credibility | Real categorised projects from `/public/gallery` |
| MF-047 | P2 | Local SEO | AhmedabadServiceArea.jsx | — | No map/address; Gandhinagar thin; SEO meta-copy visible (L280) | Weaker local signals | Lazy map, NAP block, Gandhinagar content |
| MF-048 | P2 | SEO / Security | app/robots.js; app/admin | — | `/admin` crawlable; no noindex | Admin URLs may be indexed | Disallow `/admin`, `noindex` metadata on admin layout |
| MF-049 | P2 | Code quality | see §16 | — | Lint fails: 15 errors | CI gate impossible | Fix errors (unescaped entities, Link usage, effects) |
| MF-050 | P2 | Resilience | app/ | — | No `not-found.js`/`error.js`/`loading.js` | Default 404/crash pages; no blog loading UI | Branded 404 with CTAs, error boundary, blog loading state |
| MF-051 | P2 | Maintainability | ~40 files | — | Phone/email/IDs hard-coded ~125 times | Inconsistency (see MF-011) | `lib/site-config.js` |
| MF-052 | P2 | Architecture | ContactForm.jsx; EnquiryForm.jsx; QuoteSection.jsx | 58; 81-93; 142-164 | Three lead pipelines (backend API, EmailJS+Sheets ×2) | Leads scattered; inconsistent handling | One lead service (decide target with business) |
| MF-053 | P2 | Structured data | app/page.tsx | 224-242 | Opening hours declared for 7 days (days unverified) | Possibly inaccurate hours in search | Confirm working days |
| MF-054 | P2 | Compliance / UX | metal-fabrication-ahmedabad (landing layout) | — | No nav/footer → no privacy/terms link on a PII form page | Trust & policy compliance (Google Ads landing page policy expects accessible privacy info) | Minimal landing footer with NAP + privacy/terms |
| MF-055 | P3 | Code quality | components/LayoutWrapper.jsx | 12-18 | `/pergola`, `/canopy` in landing list (no routes) | Dead config | Remove |
| MF-056 | P3 | Code quality | components/CallButton.jsx etc. | — | 6 unused components + empty index.js | Noise | Remove after approval |
| MF-057 | P3 | Dependencies | package.json | 21 | `yet-another-react-lightbox` unused | Install weight | Remove after approval |
| MF-058 | P3 | Code quality | e.g. FabricationProcess.jsx | 4,164 | 26 unused vars/imports | Noise | Clean up |
| MF-059 | P3 | Code quality | QuoteSection.jsx; EnquiryForm.jsx; ContactForm.jsx | 193; 111; 67 | `console.error` in production | Log noise | Central error reporting |
| MF-060 | P3 | Code quality | page.jsx; LayoutWrapper.jsx; app/page.tsx | 58; 23; 1-2 | Stray comments ("/Chirag", "Add Commnet", festival lines) | Noise | Remove (respect current uncommitted change) |
| MF-061 | P3 | Config | tsconfig.json | 32 | Includes non-existent `app/sitemap.js` | Confusion | Remove entry |
| MF-062 | P3 | Design tokens | app/globals.css | 18-19 | `--wm-navy-dark` lighter than `--wm-navy` | Token confusion | Rename in new token set |
| MF-063 | P3 | UX | FloatingContact.jsx | 15-22 | Desktop WhatsApp opens `web.whatsapp.com`; `<button>` not link | Fails for desktop-app users; no link semantics | `<a href="https://wa.me/...">` |
| MF-064 | P3 | Content | app/admin/(dashboard)/settings/page.jsx | 25-26 | Placeholder phone/wrong email defaults | Admin confusion | Use site-config |
| MF-065 | P3 | Business scope | FabricationServices.jsx; QuoteSection.jsx | 56-62; 35-36 | Pergolas listed (in BUSINESS_STRATEGY.md but not in the audit brief's service list) | Possible scope mismatch | Confirm with business |
| MF-066 | P3 | Content | AhmedabadServiceArea.jsx | 280-281 | Visible copy addresses search engines ("not separate location-specific service pages") | Odd for users | Replace with customer-facing sentence |

**Totals:** P0 = 4 · P1 = 22 · P2 = 28 · P3 = 12 · **Total = 66**

---

## 18. Recommended Improvements

**[Recommendation]** In order of value per effort:

1. **Stop lead loss and secure admin (P0):** fix the staircase form; close public admin registration.
2. **Fix measurement (P0):** separate click and lead events; single `generate_lead`; audit GA4 key events and Ads conversion imports; add sitewide CTA tracking through one `lib/analytics` module.
3. **Image pipeline (P0/P1):** re-encode the three 9–12 MB banners and the >1 MB PNG/JPGs; switch landing images to `next/image` with `priority` for the hero and lazy loading elsewhere.
4. **Domain/canonical hygiene (P1):** www as primary, 308 redirect, `metadataBase` from env, all canonicals/sitemap/schema on www.
5. **Sitemap and broken links (P1):** generated `app/sitemap.js`; remove or build the 32 sub-service URLs; add landing pages and blog.
6. **Single source of business facts (P1):** `lib/site-config.js` (name, phone, WhatsApp, email, hours, areas, Instagram, logo, OG image) used by components and JSON-LD.
7. **Structured data consolidation (P1):** one sitewide LocalBusiness/Organization/WebSite graph in the root layout; page-level WebPage/Service/Breadcrumb; remove duplicates and placeholders.
8. **Landing CRO (P1):** on-page quote anchor, WhatsApp in the hero, sticky mobile CTA bar, shorter form with attribution fields, verified testimonials, landing footer with privacy link.
9. **Accessibility baseline (P1/P2):** contrast tokens, ≥12 px text, mobile menu `inert`, skip link, `aria-live`, reduced motion.
10. **Performance hygiene (P2):** remove global Quill CSS; static rendering for `/`, `/about` and others; server components for static sections; blog ISR.
11. **Design system (P2):** new tokens, Manrope/Inter via `next/font`, shared `Button`, `Section`, `SectionHeader`, `Card` primitives.
12. **Cleanup (P3):** unused files/deps, dead config, comments, lint to zero errors.

---

## 19. Landing Page Redesign Strategy (summary)

Full detail is in `docs/METAL_FABRICATION_LANDING_PAGE_REDESIGN_PLAN.md`.

- **Keep the URL, canonical intent, H1 keyword and honest MS-only positioning.**
- **Reduce 13 sections to about 10** by merging repeated "measurement / installation / MS-only / areas" content; every section must add new information or a conversion path.
- **Make the form the centre of gravity:** a hero CTA scrolls to it; a sticky mobile bar offers Call · WhatsApp · Quote; the form is shorter and carries attribution.
- **Show real work:** categorised real project photos from `public/gallery/` replace the reused banners.
- **Industrial design system:** charcoal / steel navy / amber, Manrope / Inter, fewer decorative layers, consistent buttons and cards.
- **Measurement first:** analytics utility and event taxonomy land before visual work, so the redesign can be compared against a clean baseline.

---

## 20. Recommended Component Architecture

```
lib/
  site-config.js          NAP, hours, areas, social, IDs (single source of truth)
  analytics/
    track.js              track(event, params): gtag + (future) dataLayer, PII guard, consent-aware
    events.js             Event name constants + param builders
  attribution.js          First-touch UTM/gclid/referrer capture (sessionStorage)
  seo/jsonld.js           buildLocalBusiness(), buildService(), buildBreadcrumb()

components/
  ui/                     Button, LinkButton, Section, SectionHeader, Card, Container, Badge
  common/
    TrackedLink.jsx       ("use client") <a>/<Link> wrapper that fires track() — the only client piece CTAs need
    JsonLd.jsx            Server component rendering <script type="application/ld+json">
    Accordion.jsx         Accessible FAQ (details/summary or ARIA)
  forms/
    LeadForm.jsx          ("use client") shared form: fields config, honeypot, attribution, aria-live
    submitLead.js         Server Action / Route Handler → email + sheet/backend
  landing/
    LandingHeader.jsx     Logo + phone + WhatsApp + Quote (server + TrackedLink)
    LandingFooter.jsx     NAP + privacy/terms + Instagram
    StickyMobileCTA.jsx   ("use client") Call · WhatsApp · Quote bar
  MetalFabricationAhmedabad/   Page sections (server components by default)

app/(website)/
  (site)/layout.jsx       Navbar + Footer + FloatingContact
  (landing)/layout.jsx    LandingHeader + LandingFooter + StickyMobileCTA
```

Route groups do not change URLs. Moving pages between `(site)` and `(landing)` keeps every path identical, which removes the need for `LayoutWrapper`'s client-side pathname check.

---

## 21. Implementation Roadmap

| Phase | Scope | Depends on | Priority |
|---|---|---|---|
| 0. Hotfixes | MF-001 staircase form, MF-002 admin registration, MF-024 placeholder testimonial, MF-025 fake form | — | P0 (immediately, separate from redesign) |
| 1. Foundations | `site-config`, `analytics` + event taxonomy (MF-004/018), attribution, consent defaults, `metadataBase`/www canonicals, sitemap generator, robots | Business confirms: primary domain, email, working days, address, consent approach, lead destination | P0/P1 |
| 2. Asset pipeline | Re-encode banners and large PNG/JPGs; OG image; logo path | — | P0/P1 |
| 3. Design system | Tokens, fonts, ui primitives, contrast rules, reduced motion | Approval of palette/typography | P1 |
| 4. Landing layout | `(landing)` route group, LandingHeader/Footer, StickyMobileCTA | 1, 3 | P1 |
| 5. Landing sections | Hero, services, projects, why, process, form, testimonials, area, FAQ, CTA (see plan) | 1–4; verified testimonials/projects | P1 |
| 6. Lead pipeline | Shared LeadForm + server submission, spam protection; apply to landing, enquiry, staircase | 1; business decision on destination | P1 |
| 7. SEO/schema | Sitewide graph, landing Service/Breadcrumb, remove duplicates (MF-022/023) | 1 | P1 |
| 8. Sitewide propagation | Apply analytics/site-config/a11y fixes to Navbar, Footer, FloatingContact, other landings | 1, 3 | P2 |
| 9. Performance & cleanup | Quill CSS, static rendering, server components, blog ISR, lint to zero, remove unused | — | P2/P3 |
| 10. QA & measurement | Lighthouse (mobile/desktop), real-device checks at 360–1920, keyboard/SR pass, GA4 DebugView, Rich Results Test, Search Console coverage | All | Required before release |
