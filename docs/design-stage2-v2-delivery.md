# TALEGHANI.HSE — Stage 2 visual v2 delivery

Branch: design/taleghani-hse-kit (presentation only, no merge, no deploy to production here)
Permanent GitHub Pages site still serves the ac4a350 snapshot until republish is approved.

## What changed (visible at first glance)
- Home hero (#ix-blue-hero): cinematic depth orbs (orange/blue radial glows), re-enabled grid layer, stronger Vazirmatn title clamp(2rem,5.2vw,3.6rem) weight 900, lighter lede, glass pill eyebrow, slow light sweep on the copy block.
- Sub-page heroes (.fx-hero products, .ix-phero services): depth glow + balanced titles.
- Header: glass blur bar; logo morph on hover/focus (rotate/scale/radius/shadow), brand text turns brand blue.
- Coloured glass cards: 4px top accent bar + hover ring/glow derived from each card's own inline --c (already on .ix-ico); icon spring scale/rotate on hover. Card text stays on white glass, contrast unchanged.
- 3D Tilt v2: perspective tilt up to 8deg on product (.fx-tile/.ix-photo-card/.ix-rail-card/.rc-card) and service (.ix-card) cards, fine-pointer only, with moving specular highlight (--dm-mx/--dm-my) and translateZ body lift. Tilt enables after the stagger reveal ends so transforms never fight.
- Stagger reveal, spring press and scroll-depth parallax from v1 kept; parallax no longer applied to the cards themselves (tilt owns their transform).

## Preserved
Purchase/contact/content/links unchanged. No HTML edits, no inline scripts, stylesheet order untouched (design-motion stays last), no letter-spacing on Persian labels, Vazirmatn local. Mobile: tilt count 0. prefers-reduced-motion: tilt/reveal/sweep off (verified live). data-motion="off" kill switch kept.

## Tests
npm test — all 5 suites PASS, exit=0 (camera, homepage-polish, leads, seo, media-hub).

## Added size
design-motion.css + design-motion.js only (see commit diffstat). No new dependencies/fonts.

## Removal
Remove the design-motion.css link and design-motion.js script tags from the 22 pages, or set data-motion="off" on <html>.

## Before/after (real screenshots, local preview 4175)
stage2-v2-shots/: before-home-desktop/mobile, before-products-*, before-services-* vs after-home-desktop/mobile, after-products-desktop/hover, after-services-desktop/cards/cards-hover.
