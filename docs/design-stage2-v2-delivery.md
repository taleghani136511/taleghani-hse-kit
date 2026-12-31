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

## v3 addendum (pricing/about/projects)
- pricing.html uses a separate stylesheet set (styles.css/pricing.css, .site-header, px-* classes), so the ix-* v2 layer never reached it. design-motion.css now re-skins .px-hero/.px-plan/.px-card with the same brand gradient, orange best-plan ring and hover lift; plan content/prices/JS untouched.
- projects.html: 4 new cards (TBM Matrix, HSE Mind, HSE PRO, Hanif Iranian) with live-status chips. External links only where verified live: HSE PRO https://tandis-hse.vercel.app/hsepro.html (200), Hanif https://taleghani136511.github.io/hanif-iranian-construction-site/ (200), NUVEX HSE App https://nuvex-hse-app.taleghani136511.workers.dev (302 -> /login, live Worker). tbm-matrix and hse-mind are PRIVATE repos with no live deployment found (vercel/pages probes 404), so their cards link to contact/projects instead of a fake URL. No repo named *skeleton* exists under taleghani136511 (checked via GitHub API search).
- about.html: new "project ecosystem" strip (NUVEX HSE App, TBM Matrix, HSE Mind, HSE PRO, Hanif Iranian) before the closing CTA; dark-band card text contrast fixed (p rgb(51,71,95)).
- Tests: npm test all 5 PASS exit=0. Screenshots: stage2-v2-shots/after-pricing-v3.png, after-projects-v3.png, after-about-v3b.png.

## v4 addendum (NUVEX TANK card)
- projects.html: new card 09 "NUVEX TANK" (management of tank inventory & quality) with a real tank photograph (`images/gen/nuvex-tank.webp`, 1800x1202, 86 KB) — white steel storage tanks with exterior stairways, Kris Christiaens via Pexels (https://www.pexels.com/photo/white-oil-tanks-under-the-blue-sky-4793456/, free license; source page checked before use and recorded in IMAGE_SOURCES.md). Earlier candidates with Unsplash+ watermarks and dark/rusty tanks were rejected.
- Live link verified: https://nuvex-tank.taleghani136511.workers.dev returns 200 with title "NUVEX TANK" (Persian RTL app, manifest + icons). Chip: "نسخهٔ آنلاین روی Cloudflare". Private repo taleghani136511/nuvex-tank ("سامانه مدیریت موجودی و کیفیت مخازن").
- about.html: matching ecosystem card (icon ◉, --c:#1975bb) with the same live link.
- Tests: npm test all 5 PASS exit=0. Screenshots: stage2-v2-shots/after-tank-projects-v4.png, after-projects-tank-v4.png, after-tank-about-v4.png (real, local preview 4175).
- Permanent site (gh-pages) republished with this card; this delivery doc stays out of the publish tree.
