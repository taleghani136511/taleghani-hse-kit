# Taleghani HSE Kit — Stage 2 delivery (design branch)

## What changed (presentation only)

- New shared motion layer: `design-motion.css` (3,892 B) + `design-motion.js`
  (3,941 B), zero dependencies, wired into all 22 pages with external tags
  only (`<link>` before `</head>`, `<script defer>` before `</body>`).
- Motion set, built from the reference imagery the user sent (deep cinematic
  scroll + glassmorphism product card):
  - Spring press on buttons/cards (GPU transform only).
  - Glass depth: `backdrop-filter` blur/saturate + multi-layer shadow on
    photo/tile cards, hover lift.
  - 3D Tilt up to 8° on product/photo/rail cards — desktop fine-pointer
    only, off on touch/mobile (verified: 28 tilt cards on `products.html`,
    hover sets `--dm-tx/--dm-ty`).
  - Stagger reveal with `IntersectionObserver` + SVG stroke-draw accent.
  - Gentle scroll-depth parallax (`data-dm-depth`, rAF-throttled).
- Promo video (HyperFrames, Persian, local Vazirmatn): source in
  `videos/taleghani-hse-kit-promo/`; MP4 kept out of git (see `.gitignore`):
  12.0 s, 1.3 MB, silent, 1280×720.
- `.gitignore`: promo build artifacts excluded (source kept).

## What did NOT change

Login, database, API (`server.js`), leads storage, RBAC/RLS, PWA, real
content, routes/URLs, fonts, color tokens, and all tests. No test was
removed or weakened. No merge, no deploy, no new keys or subscriptions.

## Verification

- `npm test` — all 5 suites PASS, exit 0 (camera, homepage-polish, leads,
  seo, media-hub).
- HyperFrames `check` passed (0 errors; 2 minor line-readability warnings
  on the promo captions, WCAG AA text checks 22/22 pass).
- Independent Preview (port 4175): HTTP 200 from inside and outside.
- Before/after screenshots are real captures from the running site
  (desktop + mobile, home/products/services/contact, plus a hover shot
  proving tilt transforms are applied).

## Size & rollback

- Added bytes: 7,833 B (CSS + JS) + one `<link>`/`<script>` tag per page.
- Remove motion: delete the two `design-motion.*` tags from each page, or
  set `<html data-motion="off">`, or delete the two files. Nothing else
  depends on them.

## Open item carried over from Stage 1

Inner TBM/JSA form fields («ثبت اطلاعات» tabs) still need their own
presentation pass, plus the JSA header readability fix — to be done after
Stage 2 approval, under the same rules (appearance only, tests green).
