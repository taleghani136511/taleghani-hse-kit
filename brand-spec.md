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

## Reference basis and attribution

- Instagram Reel 1: [Daux4c-oOIE](https://www.instagram.com/reel/Daux4c-oOIE/?gwpx=MWM1OHc2N2k3eGF4eA==). Observed pattern: presenter alongside a product/interface walkthrough with Persian subtitles; no source media is reused.
- Instagram Reel 2: [DgAqhGGDBws](https://www.instagram.com/reel/DgAqhGGDBws/?gwpx=MW55ZHlpc3A3Znd5cQ==). Observed pattern: an expiry-tracking clinic dashboard. Its caption identifies data as simulated; do not reproduce its patient, dates, amounts, or operational records.
- Instagram Reel 3: [DgdHVLmujGV](https://www.instagram.com/reel/DgdHVLmujGV/?jplx=anBnazFjb2xhaTcz). Observed as a website-effects tutorial with a “sunset scroll” example; only some frames were accessible, so no unseen animation details are asserted.
- Instagram carousel 4: [DgKiOfZCNj3](https://www.instagram.com/p/DgKiOfZCNj3/?img_index=6&dmpr=MXR4ZzFtMHRwNm52NA==). A numbered 06/11 CSS slide was visible; its caption mentions diagonal-curtain/staggered effects, but that animation was not directly observed.
- Instagram Reel 5: [DaDRFEezrOP](https://www.instagram.com/reel/DaDRFEezrOP/?dmpr=dDhvYjhkcWsxODJs). The video was inaccessible; only title/metadata about “Top 3 UI Libraries to create Premium Animated Websites” was available. Do not infer unseen visuals.
- Instagram Reel 6: [DgC6ruhT2NZ](https://www.instagram.com/reel/DgC6ruhT2NZ/?lqvp=ZjgzaWhhcm5obnZx). The visible preview and caption indicate a glassmorphism sidebar with smooth transitions and collapsible navigation; the user clarified “21st.dev.”
- Official component reference: [21st.dev Glass Sidebar by deepraj21](https://21st.dev/@deepraj21/components/glass-sidebar.md); source: [glass-sidebar.tsx](https://raw.githubusercontent.com/deepraj21/opaline/main/registry/opaline/ui/opaline/glass-sidebar.tsx). The cited component is MIT-licensed. This site reproduces the relevant interaction pattern (frosted floating sidebar, moving active highlight, grouped navigation, collapsible state) in its existing vanilla HTML/CSS/JavaScript stack; it does not import or copy the React/Tailwind component or its dependencies.

**Adaptation note:** The Digital HSE panel and Academy carousel are illustrative site-native demos. They use no live organization, patient, expiry, or incident data; do not imply authentication or operational capability; and do not reuse Instagram media. Confirmed visual cues are separated above from unavailable or caption-only evidence.
