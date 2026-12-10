/**
 * Shared Tailwind class strings for /metal-fabrication-ahmedabad.
 * Colours come only from the global Welldone tokens in app/globals.css
 * (bg-wm-*, text-wm-*, border-wm-*). Measured WCAG contrast:
 *   white on wm-primary-dark #0b6fa8 ........ 5.45  (all blue buttons)
 *   wm-primary-dark on white / surface-blue .. 5.45 / 5.10 (small blue text)
 *   wm-heading #12324a on white / surface-blue 13.28 / 12.43
 *   wm-body #475569 on surface-blue .......... 7.09
 *   wm-muted #64748b on white / surface-soft . 4.76 / 4.61 (not on surface-blue)
 *   white on wm-navy ......................... 13.28 · wm-primary-light on navy 5.01
 * wm-primary #1687c5 (3.96 with white) is used for large/decorative elements only.
 */

export const CONTAINER = "mx-auto w-full max-w-(--wm-container) px-5 sm:px-6 lg:px-8";

export const SECTION_Y = "py-16 sm:py-20 lg:py-24";

export const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-wm-primary-dark";

export const FOCUS_ON_DARK =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

const BTN_BASE =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-(--wm-radius-sm) px-6 py-3 text-[15px] font-bold leading-tight whitespace-nowrap transition-colors duration-200 motion-reduce:transition-none";

export const BTN_PRIMARY = `${BTN_BASE} ${FOCUS} bg-wm-primary-dark text-white hover:bg-wm-navy`;

export const BTN_OUTLINE = `${BTN_BASE} ${FOCUS} border border-wm-border-blue bg-white text-wm-heading hover:border-wm-primary hover:bg-wm-surface-blue`;

export const BTN_ON_DARK_SOLID = `${BTN_BASE} ${FOCUS_ON_DARK} bg-white text-wm-navy hover:bg-wm-surface-blue`;

export const BTN_ON_DARK_OUTLINE = `${BTN_BASE} ${FOCUS_ON_DARK} border border-white/50 text-white hover:border-white hover:bg-white/10`;

export const EYEBROW =
  "mb-4 inline-flex items-center gap-3 text-xs font-extrabold uppercase tracking-[0.2em] text-wm-primary-dark before:h-px before:w-8 before:bg-wm-primary";

export const EYEBROW_ON_DARK =
  "mb-4 inline-flex items-center gap-3 text-xs font-extrabold uppercase tracking-[0.2em] text-wm-primary-light before:h-px before:w-8 before:bg-wm-primary-light";

export const H2 =
  "text-[1.75rem] font-extrabold leading-[1.15] tracking-[-0.02em] text-wm-heading sm:text-4xl lg:text-[2.625rem]";

export const LEAD = "mt-5 max-w-2xl text-base leading-relaxed text-wm-body sm:text-lg";

export const TEXT_LINK = `${FOCUS} rounded-sm font-semibold text-wm-primary-dark underline-offset-4 hover:underline`;
