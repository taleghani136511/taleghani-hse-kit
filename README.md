# TALEGHANI.HSE

A Persian, RTL HSE portal and safety-equipment catalogue. The production page is static and keeps its imagery, Vazirmatn font, GSAP/ScrollTrigger, and Three.js assets local.

## Run locally

```bash
npm start
```

Open `http://localhost:8787/`. The local Node server supports the enquiry endpoint; a static Pages deployment does not run `/api/leads`. The public form explains that limitation and directs visitors to WhatsApp.

## Delivery notes

- Product and article images are local WebP files in `images/`; each is under 200 KB.
- The procedural Three.js helmet is loaded only on desktop when reduced motion is not requested. Mobile and reduced-motion visitors receive the static fallback.
- `IMAGE_SOURCES.md` records image provenance. `BACKEND.md` describes the local API boundary.
