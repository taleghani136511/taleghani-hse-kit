const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const polish = fs.readFileSync(path.join(root, 'nuvex-home-polish.css'), 'utf8');
const parallax = fs.readFileSync(path.join(root, 'nuvex-parallax-home.css'), 'utf8');

// Homepage-only layers load in order after the shared theme + hairline base.
const hairline = html.indexOf('nuvex-hairline.css');
const polishLink = html.indexOf('nuvex-home-polish.css');
const parallaxLink = html.indexOf('nuvex-parallax-home.css');
assert(hairline > 0 && polishLink > hairline && parallaxLink > polishLink, 'index.html must load polish then parallax stylesheets after the shared base');
for (const page of ['about.html', 'contact.html', 'products.html']) {
  const other = fs.readFileSync(path.join(root, page), 'utf8');
  assert(!other.includes('nuvex-home-polish.css'), `${page} must not load the homepage-only polish layer`);
  assert(!other.includes('nuvex-parallax-home.css'), `${page} must not load the homepage-only parallax layer`);
}

// The old 3D hero and the Hairline line-art diagram are retired from the homepage.
assert(!html.includes('nuvex-creative-hero'), 'old hard-hat hero assets must not load on the homepage');
assert(!html.includes('hairline-safety.svg'), 'line-art diagram must not remain on the homepage');
assert(!/<span aria-hidden="true" class="ix-ico"[^>]*>\s*<svg/.test(html), 'solution tiles must not use line icons');
assert.equal((html.match(/class="nv-index"/g) || []).length, 5, 'five numbered solution tiles');
assert(html.includes('nuvex-parallax-home.js'), 'homepage loads the local parallax engine');

// Hero-first order and one H1.
const hero = html.indexOf('<section id="ix-blue-hero"');
const guide = html.indexOf('<section class="nuvex-page-guide"');
const trust = html.indexOf('<section class="ix-trust"');
assert(hero > 0 && guide > 0 && trust > 0, 'homepage sections must exist');
assert(hero < guide && guide < trust, 'homepage order must be hero, narration guide, then trust strip');
assert.equal((html.match(/<h1\b/g) || []).length, 1, 'homepage keeps exactly one H1');
assert(html.includes('id="hero-title"'), 'hero title anchor remains');

// Multi-layer hero: slogan sits in the DOM before the completed city and the worker,
// and the CSS stack puts the slogan underneath the buildings.
const scene = html.indexOf('id="nv-parallax-hero"');
const slogan = html.indexOf('class="nv-scene-slogan"');
const city = html.indexOf('class="nv-scene-layer nv-scene-city"');
const worker = html.indexOf('class="nv-scene-layer nv-scene-worker"');
assert(scene > 0 && slogan > scene && slogan < city && city < worker, 'hero parallax layer order: sky/slogan, city, worker');
for (const src of ['assets/parallax-home/sky.svg', 'assets/parallax-home/city.svg', 'assets/parallax-home/worker.svg']) {
  assert(fs.existsSync(path.join(root, src)), `${src} must exist`);
  assert(html.includes(src), `${src} must be used in the homepage hero`);
}
assert(html.includes('NUVEX <b>HSE</b>'), 'brand lockup sits in the slogan layer');
assert(html.includes('ایمنی هوشمند،'), 'approved brand slogan sits in the slogan layer');
assert(/\.nv-scene-slogan\s*\{[^}]*z-index:\s*1\b/s.test(parallax), 'slogan layer must be below the city');
assert(/\.nv-scene-city\s*\{[^}]*z-index:\s*2\b/s.test(parallax), 'completed city layer must cover the slogan');
assert(/\.nv-scene-worker\s*\{[^}]*z-index:\s*3\b/s.test(parallax), 'worker/steel layer must sit in front of the city');
assert(html.includes('data-scroll="150"'), 'slogan has the downward scroll travel that hides it behind the buildings');
assert(!/<svg[^>]*assets\/parallax-home/.test(html), 'hero layers load as local SVG image files, not inline clutter');

// Method section uses real photo layers instead of line art.
assert(html.includes('id="nv-method-parallax"') && html.includes('data-nv-parallax="pass"'), 'method photo parallax scene exists');
assert(html.includes('images/gen/hse-meeting.webp') && html.includes('images/gen/height-work.webp') && html.includes('images/gen/office-dashboard.webp'), 'method layers use existing local photos');
assert(parallax.includes('.nv-method-front') && parallax.includes('.nv-method-chip'), 'method photo stack styles exist');
assert(parallax.includes('@media (prefers-reduced-motion: reduce)'), 'parallax layer ships a reduced-motion fallback');

// Polish layer contracts from the previous pass remain in place.
assert(polish.includes('.ix-horizon { padding: 10px 20px; }'), 'slim welcome masthead');
assert(polish.includes('.ix-btn-orange { color: #101b2d !important; }'), 'dark ink text on safety-orange buttons');
assert(polish.includes('.ix-footer { background: #0b4f86;'), 'deeper blue footer surface');
assert(polish.includes('min-height: 44px'), '44px minimum control height');
assert(polish.includes('.ix-header .ix-cta-sm { display: none; }'), 'mobile header hides the desktop CTA');
assert(polish.includes('.ix-badges { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));'), 'balanced mobile badge grid');
assert(!/\.ix-kick\s*\{[^}]*letter-spacing:\s*\.\d+em/m.test(polish), 'Persian kicker labels keep zero letter-spacing');

console.log('PASS: homepage parallax layers, hero-first order, no line-art icons and accessible-control contracts.');
