# TALEGHANI.HSE

A Persian right-to-left HSE portal and safety-equipment catalogue. The project combines a responsive static website with a small Node.js enquiry API.

**Live site:** [taleghani-hse-kit.pages.dev](https://taleghani-hse-kit.pages.dev/) · **Source:** [GitHub repository](https://github.com/taleghani136511/taleghani-hse-kit)

> The Pages deployment serves the static site only. The `POST /api/leads` endpoint runs in the local Node server and is not connected to the Pages deployment.

## What it includes

- Persian RTL pages for services, equipment, training, articles, digital products, projects, pricing, and contact.
- Searchable and filterable safety-equipment catalogue with local product data.
- A local Node.js service for validated enquiry submissions, with request-size limits and a honeypot check.
- Local imagery, Vazirmatn font, narration assets, and a procedural Three.js hero animation with reduced-motion and mobile fallbacks.
- A Node test for the responsive camera animation and lifecycle behavior.

## Run locally

Requires Node.js 18 or newer. No third-party package installation is needed.

```bash
git clone https://github.com/taleghani136511/taleghani-hse-kit.git
cd taleghani-hse-kit
npm start
```

Open [http://localhost:8787](http://localhost:8787). To use a different port, set `PORT` before starting the server:

```bash
PORT=3000 npm start
```

The health check is available at `/api/health`. Enquiry submissions are written to `data/leads.json`, which is intentionally excluded from Git. Use synthetic test data when trying the endpoint locally.

## Test

```bash
npm test
```

The suite runs the camera lifecycle test and integration checks for the local enquiry API. It covers validation, honeypot handling, malformed JSON, and successful storage using a temporary data file.

## Project map

| Path | Purpose |
| --- | --- |
| `index.html`, `products.html`, `services.html` | Main site and product/service pages |
| `app.js`, `styles.css` | Browser interactions and shared styles |
| `server.js` | Static-file server and local enquiry endpoint |
| `data/products.json` | Public product-catalog data |
| `tests/` | Automated behavior and API tests |
| `BACKEND.md`, `SECURITY.md` | API deployment boundary and security notes |
| `IMAGE_SOURCES.md` | Image provenance |

## Deployment boundary

The live Pages deployment is static. It does not run `server.js` or persist `/api/leads` submissions. To enable server-side submissions, deploy the Node service separately and configure the site and API to share an origin or use a reverse proxy. See [BACKEND.md](BACKEND.md) before enabling a production form.

The site also does not provide an authenticated admin area, online checkout, or live inventory. `admin.html` is an informational guide, not a protected dashboard. See [SECURITY.md](SECURITY.md) for the documented limits.

## Notes for reviewers

The project is intended as a product website and HSE catalogue, not as a production-ready SaaS. Product imagery may be illustrative; verify specifications with the relevant supplier. Automated coverage is focused on selected interactions and the local lead API, not every page or browser workflow.
