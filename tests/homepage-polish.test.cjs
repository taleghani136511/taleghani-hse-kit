const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'nuvex-home-polish.css'), 'utf8');

// The polish layer loads after the hairline + hero layers on the homepage only.
const heroLink = html.indexOf('nuvex-creative-hero.css');
const polishLink = html.indexOf('nuvex-home-polish.css');
assert(heroLink > 0 && polishLink > heroLink, 'index.html must load nuvex-home-polish.css after the hero stylesheet');
for (const page of ['about.html', 'contact.html', 'products.html']) {
  const other = fs.readFileSync(path.join(root, page), 'utf8');
  assert(!other.includes('nuvex-home-polish.css'), `${page} must not load the homepage-only polish layer`);
}

// Main hero and narration guide are ordered so the hero is visible first.
const hero = html.indexOf('<section id="ix-blue-hero"');
const guide = html.indexOf('<section class="nuvex-page-guide"');
const trust = html.indexOf('<section class="ix-trust"');
assert(hero > 0 && guide > 0 && trust > 0, 'homepage sections must exist');
assert(hero < guide && guide < trust, 'homepage order must be hero, narration guide, then trust strip');
assert.equal((html.match(/<h1\b/g) || []).length, 1, 'homepage keeps exactly one H1');
assert(html.includes('id="hero-title"'), 'hero title anchor remains');

// The polish layer carries the verified accessibility and contrast fixes.
assert(css.includes('.ix-horizon { padding: 10px 20px; }'), 'slim welcome masthead');
assert(css.includes('.ix-btn-orange { color: #101b2d !important; }'), 'dark ink text on safety-orange buttons');
assert(css.includes('.ix-footer { background: #0b4f86;'), 'deeper blue footer surface');
assert(css.includes('min-height: 44px'), '44px minimum control height');
assert(css.includes('.ix-header .ix-cta-sm { display: none; }'), 'mobile header hides the desktop CTA');
assert(css.includes('.ix-badges { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));'), 'balanced mobile badge grid');
assert(!/\.ix-kick\s*\{[^}]*letter-spacing:\s*\.\d+em/m.test(css), 'Persian kicker labels keep zero letter-spacing');
assert(css.includes('@media (max-width: 600px)'), 'compact mobile masthead rules');

console.log('PASS: homepage polish layer order, hero-first section order and accessibility contracts.');
