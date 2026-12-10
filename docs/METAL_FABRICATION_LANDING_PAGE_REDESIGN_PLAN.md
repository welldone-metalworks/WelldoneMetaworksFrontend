# `/metal-fabrication-ahmedabad` — Landing Page Redesign Plan

**Status:** Proposal for review. **Nothing in this plan has been implemented.**
**Companion document:** `docs/METAL_FABRICATION_FRONTEND_AUDIT.md` (issue IDs `MF-xxx` refer to its §17 table)
**Business facts source:** `BUSINESS_STRATEGY.md`: MS only, site measurement and installation, Ahmedabad + Gandhinagar, phone +91 96499 57698, email info@welldonemetalworks.com, office hours 9 AM – 7 PM, Instagram `welldone_metalworks_`.

### Decisions needed from the business before build

| # | Decision | Why it matters |
|---|---|---|
| D1 | Primary domain: `www.welldone-metalworks.in` (current live primary) or the apex | Canonicals, sitemap, schema `@id`s |
| D2 | Where leads should go: backend `/api/contact/send-enquiry`, EmailJS + Google Sheet (current), or both | Single lead pipeline |
| D3 | Street address/postal code, working days, Google Business Profile URL | Local schema, NAP block, map |
| D4 | Which existing testimonials may appear here, and with what attribution (first name + area?) | Social proof |
| D5 | 6–8 real project photos with a one-line factual description each | Project showcase |
| D6 | Pergolas, grills and architectural metalwork: confirm they are in scope (listed in BUSINESS_STRATEGY.md, absent from the audit brief) | Services grid and form options |
| D7 | Consent approach (banner plus Consent Mode v2 defaults) | Analytics/Ads compliance |
| D8 | Response-time promise (e.g. "we reply within one working day"), only if the business commits to it | Form reassurance copy |

---

## A. Current vs Proposed Structure

### Current order (13 sections, verified from `page.jsx`)

| # | Section | Main job | Problem |
|---|---|---|---|
| 1 | LandingHero | Value proposition | CTA leaves page; no WhatsApp |
| 2 | BusinessSnapshot | 4 facts | Duplicates hero facts |
| 3 | FabricationServices | 9 services | All link to `/services`; no images |
| 4 | WhyMSFabrication | 6 approach points | Generic, repeats facts |
| 5 | FabricationProcess | 6 steps | Good; contrast/size issues |
| 6 | ApplicationsSection | 6 application areas | Overlaps services; no action |
| 7 | MeasurementInstallation | Measurement/installation | Repeats; 12.5 MB image |
| 8 | ProjectShowcase | 3 "projects" | Generic; reused banners; ~33 MB |
| 9 | AhmedabadServiceArea | Areas | No map/NAP; meta copy |
| 10 | Testimonials | Social proof | Renders nothing |
| 11 | FAQ | Objections | Good content; a11y gaps |
| 12 | QuoteSection | **Primary conversion** | Too late on the page; long; fragile pipeline |
| 13 | FinalCTA | Contact options | Duplicates facts; CTA leaves page |

### Proposed order (10 sections + persistent elements)

| # | Proposed section | Built from | Job in the funnel |
|---|---|---|---|
| — | **LandingHeader** (new, minimal) | new | Logo, phone, WhatsApp, "Get a Quote" (anchor). No full nav, to keep focus |
| 1 | **Hero + Trust strip** | LandingHero + BusinessSnapshot | Answer "who, what, where" in 5 s; three CTAs (Quote anchor · Call · WhatsApp); trust strip: MS fabrication · Site measurement · Installation · Ahmedabad & Gandhinagar |
| 2 | **Services** | FabricationServices + ApplicationsSection tags | "Do they make what I need?" Cards with real photos linking to the specific service/landing pages |
| 3 | **Recent work** | ProjectShowcase (redesigned) | Proof: 6–8 real, categorised projects |
| 4 | **Why Welldone** | WhyMSFabrication + MeasurementInstallation | 3–4 verifiable differentiators (MS specialist, measured on site, fabricated to size, installed by the same team), each said once |
| 5 | **Process** | FabricationProcess | Reduce uncertainty: 6 steps + "What to send us" + CTA |
| 6 | **Quote form** (`#enquiry-form`) | QuoteSection (redesigned) | **Primary conversion**, about 55–60 % down the page instead of ~85 % |
| 7 | **Testimonials** | Testimonials (with verified data) | Social proof directly after the form ask (moves to before the form if only the hero CTA is used — A/B candidate) |
| 8 | **Service area + map** | AhmedabadServiceArea + MapEmbed | Local relevance, NAP, Gandhinagar treated equally |
| 9 | **FAQ** | FAQ (improved) | Handle objections (cost factors, timelines, MS-only, finishes) |
| 10 | **Final CTA** | FinalCTA (simplified) | Last ask: Quote anchor · Call · WhatsApp |
| — | **LandingFooter** (new) | new | NAP, hours, Instagram, Privacy, Terms |
| — | **StickyMobileCTA** (new) | new | Call · WhatsApp · Quote, visible < 768 px after the hero scrolls out |

---

## B. Component Strategy

| Existing component | Decision | Reason |
|---|---|---|
| `LandingHero` | **REDESIGN** | Keep the H1 keyword ("Custom Metal Fabrication in Ahmedabad", adding "MS" or "Mild Steel" in H1 or subheading). Change primary CTA to `#enquiry-form`, add WhatsApp CTA, use `next/image` `priority` for hero photo, remove decorative frames/badge, render as server component with `TrackedLink` islands (MF-013, MF-026) |
| `BusinessSnapshot` | **MERGE** → hero trust strip | Repeats hero facts; misuses four `<h2>` (MF-036) |
| `FabricationServices` | **IMPROVE** | Keep data and copy. Each card links to its real page (`/services/gates-railings`, `/services/sheds-canopies`, `/gazebo`, `/metal-staircase-ahmedabad`, `/services/custom-metal-fabrication`, etc.); add a real thumbnail; `next/link`; server component (MF-045) |
| `WhyMSFabrication` | **MERGE** → `WhyWelldone` | Generic, repetitive, fake affordances (MF-037) |
| `FabricationProcess` | **IMPROVE** (keep structure) | Good content. Server component, `<ol>`, contrast ≥ 4.5:1, text ≥ 12 px, CTA at end (MF-029) |
| `ApplicationsSection` | **MERGE** (as "Used for" tags in Services) / otherwise **REMOVE** | Overlaps services; no conversion role |
| `MeasurementInstallation` | **MERGE** → `WhyWelldone` + "What to send us" box near form | Repeats facts; 12.5 MB image (MF-003) |
| `ProjectShowcase` | **REDESIGN** | Real categorised projects, optimised images, factual captions, links to service pages / gallery (MF-046) |
| `AhmedabadServiceArea` | **IMPROVE** | Keep locality list; add lazy map (`MapEmbed` or click-to-load), NAP block, Gandhinagar parity; remove SEO meta copy; server component (MF-047, MF-066) |
| `Testimonials` | **IMPROVE** | Already safe (renders nothing without data). Pass verified items; drop hard-coded 5 stars unless the rating is real; no Review schema (MF-044) |
| `FAQ` | **IMPROVE** | Keep 8 questions; add cost-factors/timeline/finish/drawings questions answered without invented policies; accessible accordion; `faq_toggle` event (MF-031) |
| `QuoteSection` | **REDESIGN** | Extract shared `LeadForm`; shorter field set; server submission; honeypot; attribution; `aria-live`; no opacity-0 SSR; one `generate_lead` (MF-004, MF-015, MF-016, MF-028, MF-032) |
| `FinalCTA` | **IMPROVE** | Keep three channels and tracking; Quote → anchor; remove repeated facts and decorative "01"; contrast fixes |
| `LandingHeader` | **CREATE NEW** | Landing pages currently have no header: no phone or logo link at the top |
| `LandingFooter` | **CREATE NEW** | Privacy/terms link and NAP missing on a PII-collecting page (MF-054) |
| `StickyMobileCTA` | **CREATE NEW** | FloatingContact is hidden on landing pages (MF-014) |
| `TrackedLink` | **CREATE NEW** | Replaces 5 copies of `trackEvent`; lets sections stay server components |
| `LeadForm` + `submitLead` | **CREATE NEW** | One form and pipeline for landing, `/enquiry`, staircase (fixes MF-001 too) |
| `JsonLd` + `lib/seo/jsonld.js` | **CREATE NEW** | Landing structured data without duplicating LocalBusiness (MF-012, MF-022) |
| `lib/site-config.js` | **CREATE NEW** | Canonical NAP/hours/areas/social (MF-011, MF-051) |
| `lib/analytics/*`, `lib/attribution.js` | **CREATE NEW** | Event taxonomy and lead attribution (§D) |
| `ui/Button`, `ui/Section`, `ui/SectionHeader`, `ui/Card` | **CREATE NEW** | Consistent design system; reusable by other pages later |

`page.jsx` itself: **IMPROVE**. Same path, same metadata intent; remove nested `<main>` and stray comment; add JSON-LD and full OG/Twitter.

---

## C. Proposed Design System

### C.1 Colour tokens

Contrast values computed against WCAG 2.1 (AA: 4.5:1 normal text, 3:1 large text and UI components).

| Token | Value | Usage | Key contrast |
|---|---|---|---|
| `--color-ink` (charcoal) | `#111827` | Headings, body on light; dark sections | on white 17.7; on `#F4F6F8` 16.4 |
| `--color-steel-navy` | `#25364A` | Secondary dark surfaces, header/footer, dark buttons | white on it 12.3 |
| `--color-steel` | `#64748B` | Muted text **on white only**, icons, borders-strong | on white 4.76 ✓; on `#F4F6F8` 4.39 ✗ |
| `--color-text-muted` | `#475569` | Muted text on `#F4F6F8` and white | 6.99 / 7.58 |
| `--color-text-on-dark` | `#CBD5E1` | Secondary text on charcoal/navy | 11.95 / 8.29 |
| `--color-amber` | `#D69E36` | Accent fills: primary CTA background, highlights, rules | **charcoal text on amber 7.44 ✓; white text on amber 2.39 ✗ (never use)** |
| `--color-amber-hover` | `#C18A2C` | CTA hover (keep charcoal text) | charcoal on it 5.86 |
| `--color-amber-text` | `#8A5A12` | Amber-coloured *text* on light backgrounds (eyebrows, links) | on white 5.91 |
| `--color-surface` | `#FFFFFF` | Cards, default sections | — |
| `--color-surface-alt` | `#F4F6F8` | Alternating sections, inputs | — |
| `--color-border` | `#E2E8F0` | Card/input borders (decorative) | — |
| `--color-border-strong` | `#94A3B8` | Input borders (UI component ≥3:1 vs white: ≈2.6, so pair with a label + focus ring) | — |
| `--color-focus` | `#D69E36` 3 px ring + 2 px white offset | Focus-visible | visible on light and dark |
| `--color-success` / `--color-error` | `#15803D` / `#B91C1C` | Form states | on white 5.0 / 6.5 |
| WhatsApp | `#25D366` (icon/fill only, charcoal or white icon) | WhatsApp buttons | brand usage only |

**Rules:** amber is an accent, never a text colour on white (use `amber-text`); white text never sits on amber; maximum one amber CTA per viewport, with secondary actions as navy/outline.

### C.2 Typography

Load with `next/font/google` (self-hosted, `display: swap`, CSS variables `--font-heading`, `--font-body`).

| Role | Font / weight | Mobile → Desktop | Line-height | Tracking |
|---|---|---|---|---|
| Display / H1 | Manrope 800 | 34 → 56 px (`clamp(2.125rem, 1.4rem + 3vw, 3.5rem)`) | 1.08 | -0.02em |
| H2 | Manrope 700 | 28 → 40 px | 1.15 | -0.015em |
| H3 | Manrope 700 | 20 → 22 px | 1.3 | -0.01em |
| H4 / card title | Manrope 700 | 17 → 18 px | 1.35 | 0 |
| Body L (lead) | Inter 400 | 17 → 19 px | 1.6 | 0 |
| Body | Inter 400 | 16 px | 1.65 | 0 |
| Small | Inter 500 | 14 px | 1.5 | 0 |
| Eyebrow / label | Inter 600, uppercase | 12–13 px (**minimum 12**) | 1.2 | 0.08em |
| Button | Inter 600 | 15–16 px | 1 | 0.01em |
| Caption | Inter 400 | 13 px | 1.45 | 0 |

No text smaller than 12 px. No uppercase body copy. Maximum reading width 68–72 characters (`max-w-prose`).

### C.3 Spacing

4 px base scale: `4, 8, 12, 16, 24, 32, 48, 64, 80, 96, 128`.

| Use | Mobile | Desktop |
|---|---|---|
| Section padding (vertical) | 64 px | 96 px (hero/CTA 112 px) |
| Section header → content | 32 px | 48 px |
| Card padding | 20–24 px | 28–32 px |
| Grid gap | 16 px | 24–32 px |
| Stack (heading → text) | 12–16 px | 16–20 px |

One rhythm for all sections. This replaces the current mix of `py-10/14` and `py-20/28`.

### C.4 Containers

| Token | Width | Use |
|---|---|---|
| `container` | 1240 px max, padding 20 / 24 / 32 px | Default sections |
| `container-narrow` | 800 px | FAQ, form intro, text |
| `container-wide` | 1440 px | Project gallery / full-bleed media rows |

### C.5 Buttons (one `Button` component)

| Variant | Style | Use |
|---|---|---|
| `primary` | Amber fill, charcoal text, 8 px radius, 52 px min-height (48 on small) | "Get a Free Quote" (one per viewport) |
| `secondary` | Steel-navy fill, white text | Call |
| `whatsapp` | `#25D366`-tinted outline or fill with icon, charcoal/white text with ≥4.5:1 | WhatsApp |
| `outline` | 1.5 px charcoal border (on light) / white border (on dark) | Tertiary links ("View all projects") |
| `link` | `amber-text` underline-on-hover | Inline |

States: hover darkens 6–8 %; `focus-visible` amber ring; `disabled` 60 % opacity; loading spinner with `aria-busy`. No translate/scale on hover (respects reduced motion by default). All rendered as `<a>` / `<Link>` for navigation and `<button>` for actions.

### C.6 Cards

- Radius **8 px** (12 px for media cards). This replaces 20–30 px "bubbly" radii.
- 1 px `--color-border`; shadow only on hover for linked cards (`0 8px 24px rgb(17 24 39 / 0.08)`).
- Only cards that are links show hover affordances; informational cards are flat.
- Service card: image (4:3) → title → one-line description → "View service →".
- Project card: image (4:3 or 3:2) → category label → factual caption.

### C.7 Image guidelines

| Placement | Ratio | Source max width | `sizes` | Loading |
|---|---|---|---|---|
| Hero | 4:5 (mobile) / 5:4 (desktop) | 1600 px | `(min-width:1024px) 45vw, 100vw` | `priority` |
| Service card | 4:3 | 800 px | `(min-width:1024px) 30vw, (min-width:640px) 45vw, 100vw` | lazy |
| Project card | 3:2 | 1200 px | same as above | lazy |
| OG image | 1200×630 | — | — | — |

- Re-encode sources: ≤ 2400 px long edge, WebP/AVIF quality ~75–80. Target ≤ 400 KB per source file (currently up to 12.5 MB).
- Only real Welldone project photos. No stock imagery presented as completed work (AGENTS.md §28).
- Alt text: factual ("MS sliding gate with vertical bar pattern, residential entrance"); location only if verified.
- Descriptive filenames for new assets (`ms-sliding-gate-residential.webp`). Existing URLs stay in place (no renaming of indexed images) until redirects are considered.

### C.8 Animation principles

- CSS transitions only (150–250 ms, `ease-out`) for hover/focus. No framer-motion on the landing page. This removes SSR `opacity:0` and hydration-dependent visibility (MF-028).
- Optional subtle reveal (`opacity`/`translateY 8px`) via CSS + IntersectionObserver, **content visible by default without JS**, and disabled under `prefers-reduced-motion: reduce`.
- No constant motion (pulses, glows), no parallax, no scroll-jacking.
- Global `@media (prefers-reduced-motion: reduce)`: disable smooth scroll, transitions shortened to near 0.

### C.9 Responsive behaviour

| Breakpoint | Width | Layout notes |
|---|---|---|
| base | 360–639 | Single column; hero text first, image after CTAs (shorter, 4:5); sticky CTA bar; services 1 col; projects horizontal scroll-snap or 1 col; form single column immediately after its heading (image panel removed on mobile) |
| `sm` | ≥ 640 | Services/projects 2 col |
| `md` | ≥ 768 | Hide sticky bar; header shows phone number text |
| `lg` | ≥ 1024 | Hero 2 col (text 55 % / image 45 %); services 3 col; form 2 col (info + form) |
| `xl` | ≥ 1280 | Max container 1240 px; generous whitespace |
| 1920 | — | Content capped; dark sections full-bleed |

QA must check **360, 390, 430, 768, 1024, 1280, 1440, 1920 px** in a real browser for overflow, wrapping, tap targets (≥ 44 px) and sticky-bar overlap with the form submit button.

### C.10 Iconography
- Single set: **lucide-react**, 1.75 px stroke, 20/24 px. Replace `react-icons` `FaWhatsapp` with one inline WhatsApp SVG component.
- Icons are support, not decoration: maximum one icon per card, no icon tiles on every line.

---

## D. Conversion Strategy

### D.1 Conversion goals

| Goal | Definition | GA4 event (proposed) | Ads conversion? |
|---|---|---|---|
| **Primary** | Quote form successfully delivered (server confirms) | `generate_lead` (`form_name: metal_fabrication_quote`, `lead_source: form`) | Yes — primary |
| Secondary | Phone tap | `click_phone` (`cta_location`) | Yes — secondary (or observation) |
| Secondary | WhatsApp tap | `click_whatsapp` (`cta_location`) | Yes — secondary |
| Micro | Quote CTA click (anchor) | `cta_click` (`cta_type: quote`, `cta_location`, `cta_label`) | No |
| Micro | Form start / error / abandon | `form_start`, `form_error` (`field_name`, `error_type`), `form_abandon` (`last_field`) | No |
| Micro | Email tap | `click_email` | No |
| Engagement | Service card / project / FAQ / map / scroll | `service_cta_click`, `project_click`, `faq_toggle`, `map_open`, `scroll_depth` (25/50/75/90) | No |

**Rules:** never reuse a conversion event name for a click; never send field values or PII; fire `generate_lead` only after a 2xx from the submission endpoint; deduplicate with a submission id so a retry cannot double-count. Existing parameter names (`page_type`, `cta_location`, `service`) are kept for continuity in reports. `enquiry_submit` and `quote_request` should be retired only after GA4 key-event and Ads conversion settings are reviewed (record the change date as an annotation).

### D.2 CTA placement

| Location | CTAs |
|---|---|
| LandingHeader | Phone (icon + number on ≥ md) · WhatsApp icon · **Get a Quote** |
| Hero | **Get a Free Quote** (→ `#enquiry-form`) · Call · WhatsApp |
| After Services | Text link "Not sure which option fits? Send us your requirement →" |
| After Recent work | "Get a quote for similar work →" |
| After Process | **Get a Free Quote** |
| Form section | Form + Call/WhatsApp alternatives beside it |
| Final CTA | Quote · Call · WhatsApp |
| Mobile sticky bar (< 768 px) | Call · WhatsApp · Quote (hidden while form is in view to avoid overlap) |

### D.3 Quote form improvements

| Current | Proposed |
|---|---|
| 5 required fields incl. email and long textarea | **Required:** Name, Phone, Service needed, Area/locality. **Optional:** Email, Approx. size/details, photo/drawing upload (phase 2, only if storage is approved) |
| No location field | Area field (free text with suggestions: Ahmedabad localities, Gandhinagar) |
| Native validation only | Inline, field-level errors (`aria-invalid`, `aria-describedby`), Indian mobile pattern hint, `maxLength` |
| EmailJS → no-cors Sheets from browser | Server Action/Route Handler → chosen destination(s) (D2) with retry and idempotency; secrets server-side |
| No spam protection | Honeypot field + time-to-submit check + basic rate limit |
| No attribution | Hidden: `utm_source/medium/campaign/term/content`, `gclid`, landing page, referrer, first-touch timestamp (stored in `sessionStorage`) |
| Status not announced | `role="status"` success / `role="alert"` error; focus moves to message |
| Success = generic text | Success state with next step ("We will call you on the number provided"; add a response-time promise only if D8 is confirmed) plus WhatsApp follow-up button |
| No privacy notice | One line under submit: "We use these details only to respond to your enquiry. Privacy Policy" |
| Form ~85 % down page | Form at section 6; hero CTA anchors to it |

### D.4 Trust signals (verifiable only)

- MS fabrication specialist, stated once plainly (keep the honest SS/aluminium exclusion in FAQ and form notice).
- Site measurement and installation by the business (BUSINESS_STRATEGY §2.2).
- Real project photos with factual captions.
- Verified testimonials (D4) with first name + area; link to Google reviews if a GBP exists (D3).
- Visible NAP, office hours (9 AM – 7 PM) and a map.
- Instagram link (verified profile).
- **Do not add:** years in business, project counts, ratings, certifications, warranties or completion times unless the business verifies them (AGENTS.md §12).

### D.5 Lead attribution

1. GA4 session attribution works automatically with UTMs/auto-tagging (verify Google Ads auto-tagging is on).
2. Each lead stores its first-touch source/medium/campaign/gclid and landing page in the email/sheet/backend record, so leads can be reconciled with campaigns offline.
3. Optional (phase 2): Google Ads enhanced conversions for leads or offline conversion import using `gclid`, only after the consent approach (D7) is settled.

---

## E. SEO Preservation Plan

| Asset | Preservation approach |
|---|---|
| **URL** | `/metal-fabrication-ahmedabad` unchanged. Moving the page into an `app/(website)/(landing)/` route group does not change the URL. No redirects needed |
| **Canonical** | Keep self-referencing canonical; change host to the primary domain decided in D1 (currently live primary is `www`). Set via shared `metadataBase` |
| **Title / description** | Keep primary keyword order "Metal Fabrication Ahmedabad". Shorten title to ≤ 60 chars, e.g. "Metal Fabrication in Ahmedabad \| Custom MS Work \| Welldone" (final copy for approval). Keep description themes (MS, gates, railings, sheds, gazebos, measurement, installation, Ahmedabad & Gandhinagar) within ~155 chars |
| **Search intent** | Commercial/local "metal fabrication Ahmedabad" intent stays. Differentiate from homepage copy (homepage = company overview; landing = "get a quote for custom MS fabrication") to reduce cannibalisation. Keep existing topical terms (MS gates, railings, sheds, canopies, gazebos, pergolas*, staircases, grills, measurement, installation, locality names) |
| **H1** | Keep "Custom Metal Fabrication in Ahmedabad" wording (add "MS"/"Mild Steel" in H1 or immediately after) |
| **Content depth** | Do not reduce meaningful text: process, FAQ, service descriptions and localities stay; only duplicated sentences are removed. Target ≥ the current amount of unique, visible copy |
| **Internal links** | Add (not remove): service cards → specific service pages; projects → service pages/gallery; area section → contact. Ask for the homepage, `/services` and relevant service pages to link to this page (currently they do not). Add the page to `sitemap.xml` |
| **Existing metadata** | Preserve OG title/description intent; add `og:image` (1200×630), `og:site_name`, `og:locale en_IN`, Twitter `summary_large_image` |
| **Structured data** | Page currently has none, so nothing to break. Add `WebPage` + `Service` (provider → sitewide LocalBusiness `@id`) + `BreadcrumbList`. Optional `FAQPage` mirroring visible FAQ text exactly. No Review/AggregateRating |
| **Image SEO** | Keep existing `/Banner/*.webp` URLs available (other pages use them). Add new optimised project images with descriptive filenames and factual alt text; serve via `next/image` |
| **Robots** | Keep indexable; no `noindex` |
| **Tracking continuity** | Keep `page_type: local_landing` and existing param names so pre/post reports are comparable; annotate GA4 on launch date |
| **Verification after launch** | Search Console URL inspection + "Request indexing"; Rich Results Test; monitor impressions/clicks/position for the target queries for 4–8 weeks versus a pre-launch baseline exported before release |

*Pergolas pending D6.

---

## F. Implementation Roadmap

Each phase ends with `npm run lint`, `npm run build`, and the phase's QA checklist. Work happens on `website-redevelopment` in small, logical commits, after approval of each phase (AGENTS.md §35-38).

| Phase | Deliverables | Depends on | Priority | Size |
|---|---|---|---|---|
| **0. Hotfixes** (outside redesign) | Fix staircase form (MF-001); close admin self-registration (MF-002); remove "Your Client Name" (MF-024); disable fake testimonial form (MF-025) | Business OK on lead destination (temporary: reuse current EmailJS path) | P0 | S |
| **1. Measurement baseline** | `lib/analytics` (track + event constants + PII guard); separate `cta_click` from `generate_lead` (MF-004); audit GA4 key events/Ads conversions; export 4-week baseline (sessions, leads, calls, WhatsApp, CVR) for the landing page | GA4/Ads admin access | P0 | S |
| **2. Foundations** | `lib/site-config.js`; `metadataBase` from env; www canonicals; generated `app/sitemap.js` (adds landing pages and blog, removes 404 sub-service URLs or builds them); robots `/admin` disallow; fix OG/logo paths (MF-005–011) | D1, D3 | P1 | M |
| **3. Assets** | Re-encode banners and selected gallery photos; OG image 1200×630; select 6–8 project photos with captions | D5 | P0/P1 | S–M |
| **4. Design system** | Tokens (§C.1), `next/font` Manrope/Inter, `ui/Button`, `Section`, `SectionHeader`, `Card`, focus styles, reduced-motion rules; scoped so existing pages are unaffected until migrated | Palette/type approval | P1 | M |
| **5. Landing shell** | `(landing)` route group layout; `LandingHeader`, `LandingFooter`, `StickyMobileCTA`; single `<main>`; gazebo/staircase pages move into the group with unchanged URLs | 2, 4 | P1 | M |
| **6. Lead pipeline** | `LeadForm` + server `submitLead` (destination per D2), honeypot, rate limit, attribution capture, `aria-live`, events (`form_start`, `form_error`, `generate_lead`, `form_abandon`); reuse on `/enquiry` and staircase | 1, 2, D2, D7 | P1 | M |
| **7. Landing sections** | Hero + trust strip, Services (linked + images), Recent work, Why Welldone, Process, Quote, Testimonials, Area + map, FAQ, Final CTA, all server components except tracked links/form/accordion | 3–6, D4–D6 | P1 | L |
| **8. SEO layer** | Sitewide LocalBusiness/Organization/WebSite graph in root layout; landing `WebPage`/`Service`/`BreadcrumbList`; full OG/Twitter; remove duplicate Home.jsx/gazebo schema (MF-012, MF-022, MF-023, MF-027) | 2 | P1 | S |
| **9. QA** | Lighthouse mobile/desktop (record LCP/CLS/INP/TBT), real-browser checks at 360–1920 px, keyboard and screen-reader pass, GA4 DebugView for every event, form end-to-end (success, failure, spam), Rich Results Test, broken-link crawl | 7, 8 | Required | M |
| **10. Launch & monitor** | Deploy; Search Console inspection; GA4 annotation; compare against baseline after 2 and 4 weeks; iterate (A/B ideas: hero form vs anchor, testimonial position) | 9 | — | ongoing |
| **11. Propagate** | Apply design system, analytics, site-config and a11y fixes to Navbar/Footer/FloatingContact and other pages; remove unused files/deps; lint to zero errors | 4, 1 | P2/P3 | L |

**Critical path:** Decisions D1/D2/D5 → Phases 1–3 → 4–6 → 7–8 → 9.
**Can start immediately without decisions:** Phase 0 (except lead destination), Phase 1 code (not GA4 admin changes), image re-encoding, design-token draft.

---

*No redesign work will begin until this plan and the audit are reviewed and approved.*
