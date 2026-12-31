# Image sources for the current site

All runtime imagery is stored in `images/` as local WebP. No image URL is requested at runtime. The four store category tiles reuse the matching product image so the tile and the product listing stay visually consistent and semantically aligned.

## Editorial photographs

- `images/hero-construction.webp` — construction-site photograph from Alex Sherstnev, [individual Unsplash photo](https://unsplash.com/photos/a-crane-is-on-top-of-a-building-under-construction-zlPf73TMKDk). The local file was sourced from the image result for this photo after the direct Unsplash download redirect returned access denied. See the [Unsplash License](https://unsplash.com/license/).
- `images/article-height.webp` — distant rope-access workers, Vitaly Gorbachev, [Pexels photo](https://www.pexels.com/photo/construction-workers-painting-a-building-10959828/). No recognizable faces.
- `images/article-helmet.webp` — yellow safety helmet and gloves, Tito Zzzz, [Pexels photo](https://www.pexels.com/photo/yellow-construction-helmet-on-industrial-site-34965713/). No people.
- `images/article-smoke.webp` — ceiling-mounted smoke/fire detector, Caleb Oquendo, [Pexels photo](https://www.pexels.com/photo/ceiling-mounted-fire-alarm-system-in-building-39183052/). No people.
- `images/gen/nuvex-tank.webp` — large white steel oil storage tanks with exterior stairways under a blue sky (Antwerp, Belgium), Kris Christiaens, [Pexels photo](https://www.pexels.com/photo/white-oil-tanks-under-the-blue-sky-4793456/). No people. Used for the NUVEX TANK project card in `projects.html`.

The Pexels source pages label their photographs free under the [Pexels License](https://www.pexels.com/license/). These provenance links are documentation only; they are not embedded runtime requests.

## Product photographs

The six store-item stills were generated specifically for this site with the Manus image-generation tool, then compressed to local WebP. They use a shared light studio setup and contain no identifiable people. They are illustrative catalog images, not confirmation of a particular brand, model, certification, rating, or stock level; the page says product specifications require confirmation before purchase.

- `images/product-helmet.webp` — industrial safety helmet.
- `images/product-gloves.webp` — cut-resistant work gloves.
- `images/product-vest.webp` — high-visibility safety vest.
- `images/product-extinguisher.webp` — fire extinguisher.
- `images/product-smoke-detector.webp` — smoke detector.
- `images/product-first-aid.webp` — first-aid kit.

Each runtime image is WebP and below 200 KB. The generated PNG source files and unused prior staging files are intentionally excluded from the delivery ZIP.
