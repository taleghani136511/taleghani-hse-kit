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

## v4 addendum — REVERTED (NUVEX TANK was out of scope)
- A NUVEX TANK card (09) with a real tank photo was added to projects.html + about.html in commit ffd3c32, following an earlier user message («nuvex tank نبود و تصویرش هم باشه»). The owner then clarified NUVEX TANK is out of scope for this design work and instructed: no further pushes to gh-pages, Preview comes from design/taleghani-hse-kit, main untouched.
- Revert commit removes the card from projects.html and about.html, the `images/gen/nuvex-tank.webp` file, and its IMAGE_SOURCES.md line. The design branch therefore matches the v3 state (4b4b83d content) again, plus this note.
- Note: gh-pages already contains the ffd3c32 publish (78a72fb) from before this instruction; per the owner's "do not push to gh-pages again" rule it was NOT touched by the revert. The permanent GitHub Pages site will keep showing the TANK card until the owner decides otherwise.
- Tests after revert: npm test all 5 PASS exit=0. Preview verified locally: /projects.html and /about.html return 200 with zero "NUVEX TANK" markers.

## v5 addendum — shared header everywhere + TANK card restored (owner decision)
- Owner superseded the revert: the NUVEX TANK card must STAY in /projects (display only, no spring/tilt motion work on it). Restored card 09 with the same real tank photo (`images/gen/nuvex-tank.webp`, Kris Christiaens via Pexels, source in IMAGE_SOURCES.md), honest chip "در حال توسعه" (no readiness/price claims), and the button now goes to contact.html («گفت‌وگو دربارهٔ پروژه») — no external/dead links. Matching about.html ecosystem card restored the same way.
- Shared header component on all 21 public pages (admin.html excluded): one util bar + one glass header. pricing.html's separate dark `.site-header` was replaced by the shared `.ix-header.dm-header` (same util bar, same logo, same menu, same orange «شروع رایگان» CTA → NUVEX HSE App). pricing keeps its own px-* plan styles/content/prices untouched; only the header markup + an `ix` body class + ix.js burger script were added. Base header layout CSS lives in design-motion.css (loaded last everywhere) with the same values as intelex-theme.css, so pricing renders identically.
- Logo one line: «NUVEX Site». Main menu = 6 items (خانه، محصولات و تجهیزات، خدمات، آموزش و مطالب، قیمت‌ها، تماس) + «بیشتر ▾» dropdown (راهکار دیجیتال، پروژه‌ها، درباره ما، تجهیزات را بپوشان، کپسول‌های آتش‌نشانی، مطالب روز، کتابخانه فرم‌ها). No page/link removed; فوتر هم همه لینک‌ها را دارد. Active state: aria-current="page" (products group also highlights on ppe-builder/extinguishers; آموزش و مطالب on news).
- No word breaks: white-space:nowrap on brand/nav/CTA; verified single-line (header height 73px, nav flex) at 1366/1440/1920 on index/pricing/projects/contact. Below 900px: hamburger (verified at 800px: nav none → flex on burger click, aria-expanded true). Vazirmatn/RTL kept, focus outline kept, contrast ≥4.5 on header text.
- Tests: npm test all 5 PASS exit=0. Real screenshots: stage2-v2-shots/header-{index,pricing,projects,contact}-{1366,1440,1920}.png + header-projects-mobile800.png + after-tank-projects-v5.png.
- No merge, no gh-pages push (per owner instruction). main untouched. Removal: revert this commit on design/taleghani-hse-kit, or remove design-motion.css.

## v5.1 addendum — mobile header/menu fix (owner: «تو موبایل که قاطی باطی شد به هم ریخت»)
- Root causes found at 360/390px on index/pricing/projects/contact: (1) pricing's util bar wrapped to two rows (71px) because pricing does not load intelex-theme.css, so the ≤760px hide of the second util group never applied there; (2) the open mobile menu was 725px tall and ran past the viewport; (3) the «بیشتر» button collapsed to ~46px squeezed at the side; (4) on the home page, nuvex-home-polish.css forces `.ix-nav a{display:inline-flex}` so the dropdown items sat side-by-side in columns instead of one full-width column.
- Fix (design-motion.css, ≤900px block only — loaded last on every page): util bar single-row 38px on all pages (second group hidden on mobile, as in intelex-theme); open menu gets max-height calc(100dvh - 116px) with internal scroll + overscroll containment; «بیشتر» is now full-width like the other items; dropdown items are block full-width (stronger selector `.dm-header .ix-nav .dm-nav-drop a` neutralises the home-polish inline-flex) with a start border; active item readable in mobile (aria-current background); burger animates to X when open. No links/pages removed; desktop unchanged.
- Verified with real Chromium screenshots at 390 and 360 (closed + open) on index/pricing/projects/contact: util 38–39px everywhere, no horizontal overflow (scrollWidth == clientWidth), «بیشتر» full-width, dropdown one column, menu scrolls inside the viewport. Files: stage2-v2-shots/mobfix-{index,pricing,projects,contact}-{360,390}-{closed,open}.png.
- Tests: npm test all 5 PASS exit=0. Added size: design-motion.css only (+13/−4 lines in the mobile block). No merge, no gh-pages push; main untouched.
