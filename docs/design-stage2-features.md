# Taleghani HSE Kit — Stage 2: feature & route inventory (preserved)

Branch: `design/taleghani-hse-kit` — presentation/motion layer only.
No login, database, API, RBAC/RLS, PWA, tests or real content were changed.
No test was removed or weakened. No merge, no deploy, no new keys/subscriptions.

## Pages (22 HTML files, all preserved, same URLs)

`index.html` (home), `products.html` (equipment catalog), `services.html`,
`contact.html`, `about.html`, `academy.html`, `news.html`, `forms.html`,
`digital.html`, `pricing.html`, `projects.html`, `contractor-level.html`,
`extinguishers.html`, `ims-plan.html`, `jsa.html`, `jsa-guide.html`,
`tbm.html`, `tbm-guide.html`, `warehouse-checklist.html`, `ppe-builder.html`,
`ppe-form.html`, `admin.html`.

## Backend / data (untouched)

- `server.js` — small leads backend (health check, honeypot, input
  validation, temporary lead storage). Not modified.
- `data/leads.json` — runtime data, git-ignored, not touched.
- Camera/homepage-parallax/leads/SEO/media-hub behavior and tests unchanged.

## Tests (all must stay green — verified)

`npm test` = `tests/camera.test.cjs` + `tests/homepage-polish.test.cjs` +
`tests/leads.test.cjs` + `tests/seo.test.cjs` + `tests/media-hub.test.cjs`.

Contracts respected by the motion wiring:

- `homepage-polish`: stylesheet load order in `index.html` (polish after
  parallax) and the Persian letter-spacing ban — motion CSS is appended
  last, after `nuvex-command-center.css`, without touching existing order.
- `media-hub`: no inline scripts — motion is wired only via external
  `<script defer src="design-motion.js">` tags.

## Real card/button classes targeted (no new markup)

Cards: `.ix-card`, `.ix-photo-card`, `.ix-rail-card`, `.rc-card`,
`.fx-tile`, `.ix-quote-card`, `.product-card`.
Buttons: `.ix-btn`, `.nvcc-btn` (plus generic `.btn/.button` press only).

## Design rules honored

Local Vazirmatn (`fonts/`), RTL, mobile, contrast ≥ 4.5 (no color-token
changes), `prefers-reduced-motion` (live listener + CSS), tilt/depth only
for `hover:hover` + `pointer:fine`, zero new dependencies, ~7.8 KB added.
