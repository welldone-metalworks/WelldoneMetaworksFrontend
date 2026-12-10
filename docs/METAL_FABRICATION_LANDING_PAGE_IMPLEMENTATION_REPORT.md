# Metal Fabrication Ahmedabad Landing Page: Implementation Report

**Route:** `/metal-fabrication-ahmedabad` (URL unchanged)
**Branch:** `website-redevelopment` (no commits made; all changes are uncommitted working-tree changes)
**Date:** 2026-12-10
**Related documents:** `docs/METAL_FABRICATION_FRONTEND_AUDIT.md` and `docs/METAL_FABRICATION_LANDING_PAGE_REDESIGN_PLAN.md`

> **Revision, 2026-12-10:** the page's visual design was replaced with the brand blue-and-white system, built with Tailwind utilities only. See **§21 Visual redesign revision**. Sections 1–20 describe the first implementation. Its functionality (form, SEO, structured data, analytics, attribution, consent) is unchanged. Its visual details are **superseded**: the charcoal/amber palette, the `landing.css` stylesheet (now deleted) and the `.mf-root` class names. Where §21 and earlier sections disagree on visuals, §21 is current.

---

## Implementation table

| Task | Status | File | Verification |
|---|---|---|---|
| Hero redesign | Complete | `components/MetalFabricationAhmedabad/LandingHero.jsx` | One H1 present in the server-rendered HTML. Primary CTA `href="#request-quote"` resolves to an existing section. Hero image is preloaded with `fetchpriority="high"`. Checked at 360–1920 px in headless Chrome. |
| Services redesign | Complete | `FabricationServices.jsx`, `content.js` | 9 cards, each with a distinct project photo. All 8 linked `/services/*` URLs return 200 on production. Uses `next/link` (removes 3 lint errors). |
| Project gallery | Complete | `ProjectShowcase.jsx`, `public/landing/metal-fabrication-ahmedabad/project-*.webp` | 6 real repository photos. All images load after scrolling (QA check). Link to `/gallery` returns 200. |
| Quote form | Complete (live delivery not tested) | `QuoteForm.jsx`, `QuoteSection.jsx` | 13 automated checks against **mocked** EmailJS and Sheets endpoints: validation, failure, success, duplicate prevention, payload contents and attribution. No real test lead was sent (see §15). |
| SEO | Complete (canonical domain needs confirmation) | `app/(website)/metal-fabrication-ahmedabad/page.jsx`, `app/sitemap.xml/route.js` | Title, description, canonical, robots, OG and Twitter tags verified in the rendered HTML. Sitemap entry verified at `/sitemap.xml`. |
| Structured data | Complete | `LandingJsonLd.jsx` | One JSON-LD `@graph` containing LocalBusiness, WebPage, Service, BreadcrumbList and FAQPage. Parses as valid JSON. Not yet run through Google's Rich Results Test (needs a public URL). |
| GA4/GTM | Complete (no GTM exists; existing gtag.js used) | `lib/analytics/track.js`, `LandingAnalytics.jsx`, `TrackedLink.jsx`, `QuoteForm.jsx`, `FAQ.jsx`, `MapFacade.jsx` | All 13 event types fired with the specified parameters (QA reads the local dataLayer; gtag.js was stubbed so no test hits reached GA4). No PII in the dataLayer. No duplicate legacy events. |
| UTM attribution | Complete | `lib/analytics/attribution.js` | First touch kept and last touch updated across visits. Storage is sessionStorage before consent and localStorage after opt-in. Attribution is included in the lead payload (verified in the intercepted EmailJS request). |
| Consent Mode | Complete (regional default needs legal/business review) | `app/layout.jsx`, `lib/consent/consent.js`, `ConsentBanner.jsx`, `CookiePreferencesButton.jsx` | Defaults are queued before `config`. Reject, accept, reopen/withdraw and persistence across reload all pass. |
| Responsive testing | Complete (headless Chrome); Lighthouse pending | n/a | 0 px horizontal overflow at 360, 390, 414, 768, 1024, 1280, 1440 and 1920 px. Screenshots reviewed. Lighthouse was not run (see §17). |

---

## 1. Summary of redesign

The page was rebuilt as a focused, conversion-led local landing page with this structure:

1. Hero
2. Credibility snapshot
3. Services (9 items)
4. Why Choose Welldone
5. Project showcase
6. Fabrication process (6 steps)
7. Service area and map
8. Testimonials (hidden until verified)
9. FAQ
10. Quote form
11. Final CTA

A landing-only header, a footer and a mobile sticky CTA bar wrap these sections.

The previous version had these problems:
- 13 client-heavy sections built on framer-motion.
- About 33 MB of oversized source imagery (audit finding).
- A nested `<main>`.
- An optional email field, and three duplicate conversion events on submit.
- No OG image.
- A canonical URL on the redirecting apex domain.

The new version:
- Is built mostly from Server Components.
- Uses about 2.1 MB of optimized real project photos, served responsively through `next/image`.
- Has a scoped design system.
- Tracks one clean primary conversion.
- Adds first-party attribution and Google Consent Mode v2.

All business facts come from `BUSINESS_STRATEGY.md` and the existing site. No ratings, project counts, years in business, certifications or testimonials were added.

**H1 deviation:** the suggested H1 was "Engineered Steel Fabrication. Built Around Your Vision." The implemented H1 is **"Custom Metal Fabrication in Ahmedabad, Built Around Your Vision."** The reasons:
- It keeps the page's primary keyword and location in the H1.
- `AGENTS.md` forbids wording that could imply the business offers (stainless) steel services; "steel fabrication" on its own is ambiguous.

The eyebrow, description, CTAs and service-area line match the requested copy exactly. To revert to the suggested H1, edit one line in `LandingHero.jsx`.

## 2. Files created

All component files are in `components/MetalFabricationAhmedabad/` unless a path is given.

| File | Purpose |
|---|---|
| ~~`landing.css`~~ | *Deleted in the §21 revision; styling moved to Tailwind utilities and `ui.js`* |
| `content.js` | Single source for business constants, services, projects, process, areas, FAQs, project types and testimonials (empty) |
| `LandingHeader.jsx` | Logo, phone link and quote CTA |
| `WhyChooseWelldone.jsx` | Merges WhyMSFabrication, ApplicationsSection, MeasurementInstallation and the business details |
| `QuoteForm.jsx` (client) | Form logic, validation, submission and tracking |
| `LandingFooter.jsx` | Contact details, links, cookie preferences |
| `StickyMobileCTA.jsx` | Call / WhatsApp / Quote bar for mobile |
| `MapFacade.jsx` (client) | Click-to-load Google Map |
| `LandingAnalytics.jsx` (client) | Scroll depth and attribution capture |
| `ConsentBanner.jsx` (client) | Consent UI |
| `CookiePreferencesButton.jsx` (client) | Reopens the consent UI so visitors can change or withdraw consent |
| `LandingJsonLd.jsx` | Structured data |
| `TrackedLink.jsx` (client) | Anchor that sends a GA4 event on click |
| `WhatsAppIcon.jsx` | Inline SVG, safe in Server Components |
| `lib/analytics/track.js` | Central event helper (adds `page_type: "local_landing"`) |
| `lib/analytics/attribution.js` | UTM / gclid / gbraid / wbraid first- and last-touch capture |
| `lib/consent/consent.js` | Consent read, save and update; cookie clean-up on withdrawal |
| `public/landing/metal-fabrication-ahmedabad/*` | 16 WebP images, 1 OG JPEG, 1 logo WebP |
| `docs/METAL_FABRICATION_LANDING_PAGE_IMPLEMENTATION_REPORT.md` | This report |

## 3. Files modified

| File | Change | Effect on other pages |
|---|---|---|
| `app/(website)/metal-fabrication-ahmedabad/page.jsx` | Rewritten: new metadata, `viewport`, route-scoped fonts, `.mf-root` wrapper instead of a nested `<main>` | None |
| `LandingHero.jsx`, `BusinessSnapshot.jsx`, `FabricationServices.jsx`, `ProjectShowcase.jsx`, `FabricationProcess.jsx`, `AhmedabadServiceArea.jsx`, `Testimonials.jsx`, `FAQ.jsx`, `QuoteSection.jsx`, `FinalCTA.jsx` | Rewritten | None: imported only by this page (verified by grep) |
| `app/layout.jsx` | **Shared.** Added one `beforeInteractive` script with the Consent Mode v2 defaults. Existing GA4/Ads tags are unchanged. | Every page now sets consent defaults before gtag.js. Outside the EEA, UK and CH the default is "granted", the same measurement behaviour as before. Inside those regions the default is "denied", and the consent banner exists only on this landing page (see §18). |
| `app/sitemap.xml/route.js` | **Shared.** Added one absolute entry for this page; `<loc>` accepts absolute URLs | All existing entries render byte-for-byte as before (verified: 48 apex entries unchanged) |

**Deleted:** `WhyMSFabrication.jsx`, `ApplicationsSection.jsx` and `MeasurementInstallation.jsx`. They were used only by this page, their content is merged into `WhyChooseWelldone.jsx`, and they can be recovered from Git HEAD.

**Not touched:** `app/page.tsx` and backend `server.js` (your pre-existing uncommitted changes are preserved), all original images, and every other route.

## 4. Final landing page component architecture

```
page.jsx (Server) ─ metadata · viewport · Manrope/Inter (next/font) · <div class="mf-root">
├─ LandingJsonLd (S)          ├─ LandingAnalytics (C, renders nothing)
├─ LandingHeader (S) ─ TrackedLink (C)
└─ #mf-content
   ├─ LandingHero (S)            ├─ ProjectShowcase (S)
   ├─ BusinessSnapshot (S)       ├─ FabricationProcess (S)
   ├─ FabricationServices (S)    ├─ AhmedabadServiceArea (S) ─ MapFacade (C)
   ├─ WhyChooseWelldone (S)      ├─ Testimonials (S, renders null while empty)
   ├─ FAQ (C)                    ├─ QuoteSection (S) ─ QuoteForm (C)
   └─ FinalCTA (S)
├─ LandingFooter (S) ─ CookiePreferencesButton (C)
├─ StickyMobileCTA (S, hidden ≥768px)
└─ ConsentBanner (C)
```

S = Server Component, C = Client Component. Content lives in `content.js`. Tracking lives in `lib/analytics`, consent in `lib/consent`.

## 5. Visual improvements (first implementation, superseded by §21)

**Palette, as requested.** Measured WCAG contrast ratios:

| Colour use | Ratio |
|---|---|
| Body text `#1E293B` on white | 14.6 |
| Body text `#1E293B` on `#F4F6F8` | 13.5 |
| Secondary text `#475569` on `#F4F6F8` | 6.99 (`#64748B` is used only on white, at 4.76) |
| Amber `#D69E36` buttons with **dark** `#111827` text | 7.44 |
| Amber text `#8A5A12` on white (eyebrows, links) | 5.91 |
| `#CBD5E1` on charcoal | 11.95 |

**Typography.**
- Manrope (600–800) for headings and Inter for body text, loaded via `next/font` on this route only.
- Display size `clamp(34px, 5.2vw, 56px)`; H2 `clamp(28px, 4vw, 40px)`.

**Layout.**
- Spacing on an 8 px scale; section padding 64 px on mobile, 96 px on desktop.
- Container 1240 px.
- Alternating white, surface, charcoal and navy sections for rhythm.

**Imagery.** Real project photography replaces stock and office imagery. The hero shows a residential MS sliding gate.

**Restraint.** No gradients beyond image captions, no glassmorphism, no scroll animations. Hover feedback only, and it is disabled under `prefers-reduced-motion`.

**Accessibility.**
- Skip link.
- Visible focus ring (white plus charcoal double ring, works on light and dark backgrounds).
- Semantic lists and `figure`/`figcaption`.
- Heading order with no skipped levels (verified).

## 6. Mobile responsiveness improvements

- Measured 0 px horizontal overflow at 360, 390, 414, 768, 1024, 1280, 1440 and 1920 px (headless Chrome).
- The sticky bottom bar (Call, WhatsApp, Free Quote) appears below 768 px:
  - It has a 48 px touch height and `env(safe-area-inset-*)` padding.
  - The page sets `viewport-fit=cover`.
  - The page reserves bottom padding so the bar never covers content.
- Hero CTAs stack full-width below 480 px. The H1 is 34 px on mobile.
- No interactive element below 44 px height was found, apart from inline text links.
- Form inputs use 16 px text (no iOS zoom), plus correct `type`, `inputmode` and `autocomplete`.
- On mobile the consent banner sits above the sticky bar. The copy was shortened so it doesn't hide the primary CTA.

## 7. Image optimization results

Originals are untouched. New files were generated with `sharp` (already present via Next.js; no new dependency) as WebP q78 with an attention-based crop.

| Item | Result |
|---|---|
| Source imagery on the old page | About 33 MB of oversized JPG/PNG/WebP, including stock banners up to 6000×4000 (audit) |
| New landing image set | **2.13 MB total** for 18 files (hero 304 KB at 1280×960; service cards 28–192 KB at 960×720; projects 72–264 KB; OG 192 KB at 1200×630; logo 28 KB, previously 788 KB PNG) |
| Delivered to browsers | `next/image` serves responsive WebP. Hero is 81 KB at 640 w and 181 KB at 1080 w. |
| Loading | Hero: `preload` and `fetchpriority="high"` (`priority` is deprecated in Next 16). All other 16 images use `loading="lazy"` with accurate `sizes`. |
| Alt text | Descriptive and accurate for every image. The logo is decorative next to the visible brand name. |

All 16 landing images × 5 widths (384–1200) returned 200 from the optimizer. One transient hang was seen in a long-running local server; it did not recur after a restart.

## 8. Performance improvements

**Removed:**
- framer-motion from this route (not in any loaded chunk).
- `opacity:0` server-rendered content (0 occurrences).
- The Google Maps iframe on load (now click-to-load).

**Deferred:** EmailJS SDK. It is now a dynamic `import()` at submit time.

**Server Components:** 15 of 22 components ship no client JS.

**Measured locally (production build):**
- 13 JS chunks, about 200 KB gzip in total (measured before EmailJS was deferred, so slightly less now). Most of this is the React/Next runtime and the shared `LayoutWrapper`, which is out of scope.
- One CSS file, 29.6 KB gzip.
- Previously: about 247 KB gzip JS (audit).

**Remaining shared costs (out of scope):**
- The Quill editor CSS is imported globally in `app/globals.css` and lands on this page.
- The site-wide `LayoutWrapper` bundles Navbar/Footer code even though landing routes hide them.

## 9. SEO improvements

| Item | Value |
|---|---|
| Title | `Metal Fabrication Ahmedabad \| Welldone Metalworks` (absolute; bypasses any template) |
| Description | Exactly the requested text |
| Canonical | `https://www.welldone-metalworks.in/metal-fabrication-ahmedabad` (**see §18: domain confirmation required**) |
| Robots | `index, follow`, `max-image-preview:large`, `max-snippet:-1` |
| Open Graph | type, `en_IN`, url, site name, title, description, 1200×630 image with alt text |
| Twitter | `summary_large_image` with image |
| Headings | One H1 (keyword plus location). Eight descriptive H2s. H3s on cards, FAQ questions and steps. |
| Internal links | 8 service pages, `/gallery`, `/services`, `/`, `/privacy-policy` (all return 200) |
| Sitemap | Single absolute www entry added. Other entries are unchanged. |
| Content preserved | Existing FAQ facts (MS only; no SS or aluminium; measurement; installation; areas) and the 14-locality service-area list are kept |

The www host was chosen because the apex domain currently answers 307 → www, so the apex URL is a redirect and is not a valid canonical. Other pages still use apex canonicals; they were deliberately left unchanged.

## 10. Structured data implementation

A single `<script type="application/ld+json">` holds an `@graph`. Every `<` is escaped.

| Type | Contents |
|---|---|
| **LocalBusiness** | Reuses the site's existing `@id` (`https://welldone-metalworks.in/#business`) so entities merge. Includes: name, url, telephone, email, logo, image, description, city-level address (Ahmedabad, GJ, IN), `areaServed` (Ahmedabad, Gandhinagar), `hasMap` and `sameAs` (Instagram). **Left out deliberately:** street address, `openingHoursSpecification` (working days unverified), and any rating or review. |
| **WebPage** | Links to the WebSite `@id`, the Service, the breadcrumb and the primary image |
| **Service** | Mild steel fabrication, with the provider set to the business and an `OfferCatalog` of the 9 services and their URLs |
| **BreadcrumbList** | Home → Metal Fabrication Ahmedabad |
| **FAQPage** | Mirrors the 7 visible FAQs exactly. The answers stay in the DOM when collapsed. Google shows FAQ rich results only for limited site types; the markup is still valid and consistent. |

## 11. Analytics implementation

All events go through `lib/analytics/track.js`, which uses the existing gtag.js (GA4 `G-5S7MZ2457H`; Ads `AW-18385196479`). No GTM container exists in the codebase and none was added. Every event carries `page_type: "local_landing"`. No names, phones, emails, locations or free text are ever sent.

| Event | Parameters | Trigger | Verified |
|---|---|---|---|
| `page_view` | `page_location`, `page_title` (automatic) | Existing `gtag('config')` | Not duplicated |
| `scroll_depth` | `percent_scrolled` 25/50/75/90 | Once each per page view | ✔ |
| `cta_click` | `cta_name`, `cta_location` | Quote and project CTAs (header, hero, services, why, final, sticky) | ✔ |
| `quote_form_start` | `form_name` | First focus on the form | ✔ |
| `quote_form_submit` | `form_name`, `lead_type` (project type slug) | **Only after EmailJS confirms success** | ✔ fires once |
| `quote_form_error` | `form_name`, `error_type` (`validation`, `too_fast`, `submission_failed`, `submission_timeout`), `error_fields` (field names only) | Validation or delivery failure | ✔ |
| `form_field_abandon` | `field_name`, `form_name` | On page hide, for fields the visitor typed in but left invalid or empty; deduplicated; beacon transport | ✔ |
| `phone_click` / `whatsapp_click` / `email_click` | `click_location` | Every tel:, wa.me and mailto: link | ✔ |
| `faq_interaction` | `faq_question`, `action` (open/close) | FAQ toggle | ✔ |
| `map_interaction` | `interaction_type` (`load_map`, `open_google_maps`) | Map facade and external link | ✔ |

**Duplicate-conversion fix:** the old form fired `enquiry_submit`, `generate_lead` and `quote_request` on every submit. This page now fires only `quote_form_submit`, and QA confirmed none of the legacy events fire.

## 12. Conversion tracking configuration

- **Primary conversion:** `quote_form_submit`.
- **Secondary conversions:** `phone_click` and `whatsapp_click`.
- No Google Ads conversion ID or label was invented; the code only uses the existing `AW-18385196479` config. The manual steps to finish this are in §19.

## 13. UTM attribution implementation

`lib/analytics/attribution.js` runs on every page view.

**What it captures:** `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`, `utm_id`, `gclid`, `gbraid` and `wbraid`, plus the landing path, a referrer (external only, origin + path, query string removed) and a timestamp. Values are capped at 150 characters and sanitised.

**First touch:** `wm_attr_first`. It is written once and never overwritten.

**Last touch:** `wm_attr_last`. It is replaced whenever a visit carries campaign parameters, and kept otherwise.

**Storage depends on consent:**
- Before any consent decision, or after rejection: sessionStorage only (current tab, never persistent).
- After an analytics or ads opt-in: promoted to localStorage (cross-visit).
- On withdrawal: removed from localStorage.

**Sent with the lead only:**
- An attribution block is appended to the EmailJS/Sheets `message`.
- Separate params are also sent: `utm_*`, `gclid`, `first_utm_*` and `landing_page`.
- Nothing is sent to GA4. GA4 reads UTMs and gclid from the URL natively.

**QA:** first touch (google/cpc/gclid) kept after a later facebook visit; last touch updated to facebook; both appeared correctly in the intercepted lead payload.

## 14. Consent Mode implementation

**Defaults** (`app/layout.jsx`, `beforeInteractive`, runs before gtag.js loads and before `config`):
- `ad_storage`, `ad_user_data`, `ad_personalization` and `analytics_storage` are **denied** for the EEA, Iceland, Liechtenstein, Norway, the UK and Switzerland, with `wait_for_update: 500`.
- They are **granted** elsewhere, which preserves the site's existing measurement.
- `ads_data_redaction` is true when ads consent is denied.

**Persistence:** a stored choice (localStorage `wm_consent_v1`, versioned) is re-applied via `consent update` in the same early script on every page and every visit.

**Updates:**
- The banner offers Accept all / Reject all / Customise (Analytics and Advertising toggles).
- Each choice sends `gtag('consent','update', …)` and fires a `wm:consent-changed` event.

**Withdrawal:**
- The footer "Cookie preferences" button reopens the banner with the current toggles.
- Rejecting clears `_ga*`, `_gid`, `_gat` and `_gcl_*` cookies and persistent attribution.

**Map:** Google Maps loads only after the visitor clicks "Load map", with a notice that loading it shares data with Google.

**QA (all pass):**
- Banner shown on first visit.
- Default queued before config.
- Reject stores the choice and sends denied.
- Reopen works; Accept sends granted.
- Reload re-applies the choice with no banner.

## 15. Quote form functionality

**Fields:**
- Required: Name (2–80 characters), Phone (Indian 10-digit, optional +91 or 0 prefix), Project Type (MS Gate, MS Railing, MS Staircase, MS Shed, MS Gazebo, Industrial Fabrication, Other) and Location (2–120 characters).
- Optional: Description (up to 1000 characters).

**Validation and accessibility:**
- Validation runs on blur, then live after a field has been touched.
- Errors appear inline with an icon and are linked through `aria-describedby` and `aria-invalid`.
- An error summary appears when more than one field is invalid.
- Focus moves to the first invalid field.
- Every field has a `<label>`.

**Loading state:** a spinner with "Sending your enquiry…", `aria-busy`, and the button marked `aria-disabled`.

**Duplicate prevention:** a ref-based submit lock (a triple-click sent exactly one EmailJS and one Sheets request in QA). On success the form is replaced by a confirmation panel, which prevents resubmission.

**Spam protection:** a hidden honeypot field, and a 2.5-second minimum fill time. If the minimum isn't met, a friendly retry message appears; leads are never dropped silently.

**Success:** focus moves to "Thank you. Your enquiry has been sent.", with call and WhatsApp follow-ups.

**Failure (including a 20-second timeout):** an alert shows the phone number. The entered data is kept, `quote_form_error` fires, and no conversion is recorded.

**Destination:** unchanged from the existing page. No API endpoints were invented, and the Next.js page makes no backend calls.

| Step | Detail |
|---|---|
| EmailJS | service `service_d3cmn09`, template `template_896zkcf`, public key as before (public browser identifiers, not secrets). **Success is decided by EmailJS.** |
| Google Apps Script | Same URL, sent with `mode:"no-cors"` alongside EmailJS. The browser cannot read its result, which is why it can't confirm success. |
| Payload | The original keys (`user_name`, `user_email`, `user_phone`, `user_category`, `message`) plus the location and attribution fields. Location, description and attribution are also written into `message`, so they appear even if the template ignores the new keys. |

**Not tested live:** no real enquiry was submitted, because it would send a real lead to the business. All QA used intercepted mock responses. See §19 for the one-time live test.

**Known dependencies:**
- `user_email` is now sent empty because the requested form has no email field. If the EmailJS template uses `{{user_email}}` as Reply-To, confirm that it handles an empty value.
- If EmailJS fails after Sheets has accepted the row, a retry can create a duplicate Sheets row. That's a limitation of the opaque no-cors Sheets call.

## 16. Build and lint results

| Check | Result |
|---|---|
| `npx eslint` on all new and changed files | **0 problems** |
| `npm run lint` (whole project) | Exit 1, **59 problems (12 errors, 47 warnings)**. Baseline before this work: 67 problems (15 errors, 52 warnings). The removed errors were the 3 `no-html-link-for-pages` errors in the old `FabricationServices.jsx`. None of the remaining problems are in files touched by this work, and unrelated files were not edited to silence them. |
| `npm run build` | **Exit 0.** 35 routes. `/metal-fabrication-ahmedabad` is still statically prerendered (○). |
| Typecheck / tests | No such scripts exist in `package.json` |
| SSR HTML checks (`next start` + curl) | Title, description, canonical, robots, OG, Twitter and viewport correct. 1 H1. 1 `<main>`. 0 `opacity:0`. No "Your Client Name". `#request-quote` and the legacy `#enquiry-form` anchors present. FAQ answers present in HTML. JSON-LD parses. |
| Other routes after the change | `/`, `/contact`, `/gazebo`, `/metal-staircase-ahmedabad`, `/services`, `/services/gates-railings`, `/gallery` and `/privacy-policy` all return 200. No `mf-root` markup on the homepage. |

## 17. Browser testing results

The tests drove headless Chrome through the DevTools Protocol against the production build. Interception rules made them safe:
- Google tag requests were stubbed (no test data reached GA4 or Ads).
- EmailJS and Apps Script requests were answered with mocks (no real leads were sent).

**Result: 43 of 43 checks passed.**
- **Responsive:** 0 px overflow at all eight widths. Sticky bar shown only below 768 px. Header CTA shown from 768 px. Fonts applied.
- **Visual review:** full-page screenshots at 390 px and 1280 px, and above-the-fold screenshots at every width, were reviewed. One defect was found and fixed: the form heading inherited white text inside the white card.
- **Consent:** 7 checks.
- **Attribution:** 5 checks.
- **CTA, phone and WhatsApp events:** 4 checks.
- **FAQ:** `aria-expanded`/`aria-controls` toggling and event firing.
- **Map facade:** 2 checks.
- **Scroll depth:** fired exactly at 25/50/75/90.
- **Form:** validation, error focus, phone rule, failure path, success path, single request on triple-click, existing EmailJS IDs, payload contents, attribution, a single conversion, no legacy events, no PII, abandonment deduplication.
- **Accessibility basics:** all images have alt text, all fields labelled, a single H1, no heading-level skips, reduced motion respected.
- **Lazy images:** all images load after scrolling.
- **Console:** no errors apart from the deliberately mocked EmailJS 500.

**Not done:**
- **Lighthouse:** the `npx lighthouse` run was blocked by this environment's permission policy, so no scores are reported. Run it yourself, either:
  - `npx lighthouse http://localhost:3000/metal-fabrication-ahmedabad --view` after `npm run build && npm start`, or
  - PageSpeed Insights once the page is deployed.
- **Real devices:** no real iOS Safari or Android device testing; Firefox and Safari were not tested.
- **Screen readers:** no NVDA or VoiceOver pass.

## 18. Remaining issues

1. **Primary domain is unconfirmed.** The canonical, OG URLs and sitemap entry use `https://www.` because the apex currently 307-redirects to www. A 307 is temporary, and the rest of the site uses apex canonicals. **Please confirm www as the primary domain before relying on this.** If the apex is chosen instead, change `SITE_URL` in `content.js` and the one sitemap line, and make the apex stop redirecting (ideally with a 301 from www → apex).
2. **The consent regional default is a business/legal decision.** Default "granted" outside the EEA, UK and CH keeps current measurement. Consider India's DPDP Act and decide whether to default to denied everywhere: change the second `consent default` block in `app/layout.jsx`.
3. **The consent banner exists only on this landing page.** EEA, UK and CH visitors on other pages get the denied default but cannot opt in there. Rolling the banner out site-wide is outside this task's scope.
4. **No verified testimonials.** The section is implemented but hidden. Add entries (quote, name, optional context, with the customer's permission) to `TESTIMONIALS` in `content.js` and it renders automatically.
5. **Out-of-scope placeholder.** `components/Gazebo/Testimonials.jsx:29` still shows "Your Client Name" with Unsplash stock photos on the gazebo page. Not modified, per scope.
6. **Unverified business details:**
   - Street address: not shown or marked up.
   - Working days: only hours are shown, with no `openingHours` in schema.
   - The 14 locality chips come from the previous page; confirm they're accurate.
7. **Shared performance costs:** global Quill CSS and the `LayoutWrapper` client bundle (see §8).
8. **Existing lint errors in other files:** 12 errors (see §16).
9. **Hero copy:** the H1 differs from the suggested wording (§1); revert it if preferred.
10. **Live checks still to do:**
    - The Rich Results Test and Search Console URL Inspection need the deployed URL.
    - The local Next image optimizer showed one transient hang during long QA runs. Not reproducible after a restart, but worth watching on Vercel.

## 19. Manual configuration still required

1. **Confirm the domain** (see §18.1).
2. **EmailJS template** (dashboard → `template_896zkcf`):
   - (a) Confirm that an empty `{{user_email}}` doesn't break Reply-To.
   - (b) Optionally add `{{user_location}}`, `{{utm_source}}`, `{{utm_medium}}`, `{{utm_campaign}}` and `{{gclid}}`. They already appear inside `{{message}}`.
3. **Google Apps Script:** optionally map the new keys to columns: `user_location`, `project_description`, `landing_page`, `utm_*`, `gclid` and `first_utm_*`.
4. **One live test submission** (needs the business's approval): submit the deployed form once with the description "TEST – please ignore", then check that:
   - the email arrives,
   - the Sheets row is added,
   - GA4 DebugView shows `quote_form_submit`.
5. **GA4** (Admin → Events):
   - Mark `quote_form_submit` as a **key event**.
   - Optionally mark `phone_click` and `whatsapp_click` as well.
   - Register custom dimensions for `cta_location`, `click_location`, `lead_type`, `form_name`, `error_type`, `field_name`, `percent_scrolled`, `faq_question`, `interaction_type` and `page_type`.
   - Consider turning off Enhanced Measurement's built-in scroll event to avoid confusion with `scroll_depth`.
   - If the old `generate_lead`, `quote_request` or `enquiry_submit` events are marked as key events, note that this page no longer sends them. Other pages still do.
6. **Google Ads:**
   - Either import the GA4 key event `quote_form_submit` as the **primary** conversion (and phone/WhatsApp as secondary), **or**
   - create an Ads conversion action and send the label. If you send the label, add `gtag('event','conversion',{send_to:'AW-18385196479/<LABEL>'})` next to the `quote_form_submit` call in `QuoteForm.jsx`.
   - No label exists in the codebase, and none was invented.
   - Check Ads → Tools → Consent mode diagnostics after deployment.
7. **Privacy Policy:** make sure it describes Google Analytics/Ads cookies, Consent Mode, first-party attribution storage, and the enquiry processors (EmailJS, Google Sheets). The page was not edited (out of scope).
8. **After deployment:**
   - Submit the sitemap in Search Console and inspect the page URL.
   - Run the Rich Results Test and Lighthouse/PageSpeed.

## 20. Confirmation that unrelated pages were not modified

- **No changes** to the homepage, Metal Staircase landing page, Gazebo page, service pages, gallery, contact, enquiry, blog, admin, Privacy Policy, Terms or any other page component.
- **No changes** to the backend, environment variables, `package.json` or the lockfile. No new dependencies; `sharp` was already in `node_modules` via Next.js.
- **Shared files touched**, each a backward-compatible addition:
  - `app/layout.jsx`: consent defaults.
  - `app/sitemap.xml/route.js`: one entry, with all existing entries unchanged.
- **Pre-existing uncommitted changes preserved:** `app/page.tsx` (frontend) and `server.js` (backend), as `git status` confirms.
- **Original images intact:** all of them, including `public/Banner/*` and `public/welldone_metalworks_logo.png`. New assets live only in `public/landing/metal-fabrication-ahmedabad/`.
- **Git:** nothing was committed, pushed, stashed or reset.
- **Routes after the build:** the other routes still build and return 200 (§16).


---

## 21. Visual redesign revision (blue-and-white, Tailwind)

### 21.1 Why the previous visual design was replaced

The first implementation used its own charcoal (#111827), steel-grey and amber (#D69E36) palette in a separate `landing.css`. That palette didn't match the rest of the Welldone Metalworks site, whose brand colours are defined in `app/globals.css`. You asked for the page to use only the existing global palette, styled with Tailwind utilities, in a premium blue-and-white corporate direction. All functionality was kept. Only presentation changed.

### 21.2 Approved colour system (from `app/globals.css`, not modified)

Only the existing `--wm-*` tokens are used: `bg-wm-*`, `text-wm-*` and `border-wm-*` utilities through the existing `@theme inline`. Shadows, radii and the container width go through Tailwind's CSS-variable syntax, such as `shadow-(--wm-shadow-md)`, `rounded-(--wm-radius-lg)` and `max-w-(--wm-container)`. Form error and success states use the existing `--wm-danger` and `--wm-success` variables.

No amber, orange, yellow, gold, green, charcoal or new colours remain. A grep of the landing files confirms it; the WhatsApp buttons are now blue/white instead of green.

Measured WCAG 2.1 contrast decided which token carries which job:

| Use | Pair | Ratio |
|---|---|---|
| All blue buttons (white text) | white on `wm-primary-dark` #0b6fa8 | 5.45 ✔ |
| Small blue text: eyebrows, links, step numbers | `wm-primary-dark` on white / `surface-blue` | 5.45 / 5.10 ✔ |
| Headings | `wm-heading` #12324a on white / `surface-blue` | 13.28 / 12.43 ✔ |
| Body text on light-blue sections | `wm-body` #475569 on `surface-blue` | 7.09 ✔ |
| Muted text (white or `surface-soft` only) | `wm-muted` #64748b | 4.76 / 4.61 ✔ |
| Text on navy (final CTA, footer) | white / white 80% / `wm-primary-light` on `wm-navy` | 13.28 / 9.06 / 5.01 ✔ |
| Form input borders (non-text UI) | `wm-muted` at 80% on white | 3.25 ✔ (≥3:1) |
| **Not used for text** | white on `wm-primary` #1687c5 | 3.96 ✘ for normal text, so `wm-primary` appears only in decoration (timeline circles and connectors, eyebrow rules) |

### 21.3 Tailwind implementation

- `components/MetalFabricationAhmedabad/landing.css` is **deleted**. There is no landing-page stylesheet and no new global CSS, and `globals.css` is untouched.
- All page styling is Tailwind v4 utilities with responsive variants (`sm:`, `md:`, `lg:`, `xl:`), `hover:`, `focus-visible:`, `group-hover:`, `aria-disabled:` and `motion-reduce:`.
- **Shared class strings** live in the new `components/MetalFabricationAhmedabad/ui.js`, so buttons, focus rings and headings are defined once: `CONTAINER`, `SECTION_Y`, `FOCUS`, `BTN_PRIMARY`, `BTN_OUTLINE`, `BTN_ON_DARK_*`, `EYEBROW`, `H2`, `LEAD` and `TEXT_LINK`.
- **Container:** `mx-auto max-w-(--wm-container) px-5 sm:px-6 lg:px-8`, mirroring the global `.wm-container`.
- **Safe-area insets:** `pb-[calc(…+env(safe-area-inset-bottom))]` on the sticky bar and the page wrapper.
- **Anchor offset:** `[&_[id]]:scroll-mt-24` on the page wrapper.
- **Reduced motion:** `motion-reduce:transition-none`, `motion-reduce:animate-none` and `motion-reduce:group-hover:scale-100`.
- **Fonts:** the route-scoped Manrope (headings) and Inter (body) via `next/font` are kept. The site has no working font setup: `globals.css` maps `--font-sans` to Geist variables that are never loaded, and `body` falls back to Arial. Remove the two font imports in `page.jsx` to return to Arial.
- No new dependencies, no framer-motion, no inline `style` attributes.

### 21.4 Updated component designs

| Section | New design |
|---|---|
| Header | White, sticky, light-blue bottom border. In-page navigation (Services / Projects / Process / FAQ) from `lg`. Phone link with an icon chip. Blue "Get a Free Quote" button from `md`; on mobile the sticky bar provides the quote CTA. |
| Hero | Subtle `surface-soft` → white background. Pill eyebrow. Large navy H1 with the second line in `primary-dark`. Blue primary CTA and outlined secondary CTA. Location line and check points. Real MS sliding-gate photo with an offset light-blue block and a "Recent work" caption card. Two columns on desktop, stacked on mobile. |
| Credibility | Full-width `surface-blue` band with light-blue dividers and outline icons. 5 verified items, no numbers. |
| Services | Editorial layout: split header (heading / intro). 3-column grid of real photos (4:3), each with a numbered index, category tag and rule, navy title, description and "Learn more". Whole-card link, gentle image zoom on hover. |
| Why Choose | `surface-soft` split layout with a **new** real workshop photo (fabricator welding MS frames; cropped so a vehicle number plate is out of frame). Navy caption, 2×2 benefits with light-blue icon tiles, application chips, CTA. |
| Project showcase | Editorial grid: featured image spanning 2 columns × 2 rows, plus 5 at 4:3. Minimal white caption cards (category plus title). Gallery button in the header row. |
| Process | Horizontal timeline on `lg` (blue-bordered numbered circles joined by light-blue connectors). Vertical timeline with a left connector below `lg`. |
| Service area | Two columns: navy city pills, light-blue locality chips, note. Map facade on a light-blue panel, with "Open in Google Maps". |
| Testimonials | Same conditional rendering (still hidden: no verified testimonials). Restyled white cards for when entries are added. |
| FAQ | Two columns: sticky intro with a quote link on the left, accordion on the right. White items, light-blue borders, navy questions, blue plus/minus icons in light-blue circles. Same ARIA and keyboard behaviour. |
| Quote | `surface-blue` section. Left: heading, phone, WhatsApp, email, office hours and verified location (Ahmedabad, Gujarat · serving Ahmedabad & Gandhinagar), plus "What happens next". Right: white form card with clear labels, 48 px inputs, a blue submit button, and brand-token error and success states. |
| Final CTA | Navy band, white text. White solid "Request a Free Quote" button with outlined Call and WhatsApp buttons. |
| Footer | Navy, white/80 links, cookie preferences button. |
| Sticky mobile CTA | White bar: outlined Call and WhatsApp, blue "Free Quote". Safe-area padding. |
| Consent banner | White card, brand buttons (blue Accept, outlined Customise/Reject). Same logic. |

### 21.5 Files changed in this revision

- **New:**
  - `components/MetalFabricationAhmedabad/ui.js`
  - `public/landing/metal-fabrication-ahmedabad/why-ms-workshop-welding.webp` (730×912, 115 KB, from `public/GalleryImage/ms-welding-process-07.jpg`; original untouched)
- **Deleted:** `components/MetalFabricationAhmedabad/landing.css`
- **Restyled (markup and classes only):** `LandingHeader`, `LandingHero`, `BusinessSnapshot`, `FabricationServices`, `WhyChooseWelldone`, `ProjectShowcase`, `FabricationProcess`, `AhmedabadServiceArea`, `MapFacade`, `Testimonials`, `FAQ`, `QuoteSection`, `FinalCTA`, `LandingFooter`, `StickyMobileCTA`, `ConsentBanner`, `CookiePreferencesButton` (now accepts `className`).
- **`QuoteForm.jsx`:** only the render JSX changed. State, validation, spam checks, the submit lock, the EmailJS/Sheets calls, the attribution payload and all tracking calls are unchanged.
- **`content.js`:** added `IMAGES.why` and a display `tag` per service. No business facts changed.
- **`page.jsx`:** removed the `landing.css` import, moved root styling to Tailwind, and changed `themeColor` to brand navy #12324a. Metadata, canonical and structured-data wiring are unchanged.
- **Not touched in this revision:** `app/globals.css`, `app/layout.jsx`, `app/sitemap.xml/route.js`, `lib/*`, `LandingJsonLd.jsx`, `LandingAnalytics.jsx`, `TrackedLink.jsx`, every other page, the backend and environment variables.

### 21.6 Responsive improvements

Headless Chrome measured **0 px horizontal overflow** at 360, 390, 430, 768, 1024, 1280, 1440 and 1920 px, with no elements extending past the viewport. Full-page screenshots were reviewed at 390, 768 and 1280 px, and above-the-fold screenshots at every width.

| Breakpoint | Behaviour |
|---|---|
| Mobile | Hero CTAs stack full width. The vertical process timeline is used. The sticky bar is shown, and the header quote button is hidden. |
| `md` | The header quote button appears and the sticky bar is hidden. |
| `lg` | Two-column hero, Why, area, FAQ and quote layouts. Horizontal timeline. In-page navigation. |

H1 sizes: 34 px (mobile) → 48 px (`sm`) → 56 px (`lg`).

Two defects were found during review and fixed:
1. The header quote button showed on mobile, because `hidden` conflicted with the button's `inline-flex`. It now sits in a `hidden md:block` wrapper.
2. The final CTA buttons wrapped onto two rows at 1280 px. The grid columns and `lg:flex-nowrap` were adjusted.

### 21.7 Build and lint results

| Check | Result |
|---|---|
| `npx eslint` on all landing files, `lib/analytics`, `lib/consent`, `app/layout.jsx` and `app/sitemap.xml` | 0 problems |
| `npm run lint` (whole project) | 59 problems (12 errors, 47 warnings), identical to before this revision. None in landing files. |
| `npm run build` | Exit 0. `/metal-fabrication-ahmedabad` is still statically prerendered (○). |
| Generated CSS | Contains the token-based utilities (`max-width:var(--wm-container)`, `--wm-shadow-lg`, safe-area calc, `motion-reduce`) and **no `.mf-*` rules** |

### 21.8 Browser test results

The same headless-Chrome suite ran against the production build. Selectors were updated from the removed `mf-*` classes to ids, ARIA attributes and roles. Google tags were stubbed and EmailJS/Sheets were mocked, so no real enquiries or analytics hits were sent.

**Result: 44 of 44 checks passed.** That's the previous 43 plus a new lazy-image check at 1280 px: all 18 images load at both 390 and 1280 px. The only console error is the deliberately mocked EmailJS 500 used in the failure-path test.

**Lighthouse** was not run: the tool download is blocked in this environment, and no scores are claimed. It's still listed in §19.

### 21.9 Confirmation: form, SEO and tracking intact

Verified after the revision:

- **Server-rendered HTML:**
  - Title "Metal Fabrication Ahmedabad | Welldone Metalworks", canonical `https://www.welldone-metalworks.in/metal-fabrication-ahmedabad` and the OG image are unchanged.
  - One H1, one `<main>`.
  - One JSON-LD script containing LocalBusiness, WebPage, Service, BreadcrumbList and FAQPage.
  - The `#request-quote`, `#enquiry-form`, `#services`, `#projects`, `#process` and `#faq` anchors are present.
- **Quote form (mocked):**
  - Validation, inline errors and focus management work.
  - On failure, an alert shows with the phone fallback and the data is kept.
  - On success, the confirmation panel replaces the form.
  - A triple-click sends exactly one EmailJS and one Sheets request, using the existing service and template IDs.
  - The payload includes location plus first- and last-touch attribution.
- **Analytics:**
  - `quote_form_submit` fires once, only after success.
  - `quote_form_start`, `quote_form_error` and `form_field_abandon` (deduplicated) fire correctly.
  - So do `cta_click`, `phone_click`, `whatsapp_click`, `faq_interaction`, `map_interaction` and `scroll_depth` (25/50/75/90).
  - No legacy duplicate events, no PII in the dataLayer.
- **Consent Mode v2:** defaults before config, Reject/Accept updates, reopen via "Cookie preferences", persistence across reloads.
- **Mobile sticky CTA:** visible only below 768 px; tracked clicks work.
- **Sitemap:** the entry is unchanged (file not touched in this revision).

There is still no GTM container in the codebase (see §11). Tracking runs through the existing gtag.js, as before.
