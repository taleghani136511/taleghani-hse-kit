# TALEGHANI.HSE — Brand Spec

## Project and audience

- Site: `https://taleghani-hse-kit.pages.dev/`
- Product: Persian RTL portal for workplace HSE services, education, safety equipment and digital tools.
- Primary audience: HSE professionals, organizations and site visitors seeking equipment, training or a project enquiry.

## Existing brand assets

- Wordmark/mark: `favicon.svg` (the current T+ brand mark, used in the site header and footer).
- Typeface: `fonts/Vazirmatn-Variable.woff2` (already loaded locally; use for Persian UI).
- Existing photographic assets: `images/hero-construction.webp`, `images/article-height.webp`, `images/article-helmet.webp`, `images/article-smoke.webp`.
- Existing catalog assets: `images/product-helmet.webp`, `images/product-gloves.webp`, `images/product-vest.webp`, `images/product-extinguisher.webp`, `images/product-smoke-detector.webp`, `images/product-first-aid.webp`.
- Existing web UI reference: current structure and styles in `index.html` and `styles.css`; avoid introducing duplicate or fabricated product imagery.

## Design tokens (from `styles.css`)

- Ink: `#20222b`
- Paper: `#fffdf9`
- Orange: `#ff6a24` (accent text may use `#a94112` for contrast)
- Yellow: `#ffd02f`
- Teal: `#22b8a7`
- Violet: `#7457ed`
- Line: `#e7e4df`
- Soft surface: `#f4f2ed`
- Layout: centered, max 1240px; mobile-first responsive breakpoints at 1050px and 720px.
- Motion: existing local GSAP/ScrollTrigger; respect `prefers-reduced-motion` and keep essential content available without animation.

## Brand and content guardrails

- Keep Persian text right-to-left and the layout mobile-first.
- Keep Digital HSE, Academy, Daily News and Store content distinct.
- Treat the new HSE dashboard as an illustrative UI preview only; no actual organization data, real-time status, login, or submission is implied.
- Keep the existing brand logo, page navigation, contact form fields/submission behavior, product data and accessibility semantics intact unless separately authorized.
