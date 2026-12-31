const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const base = 'https://taleghani-hse-kit.pages.dev/';
const publicPages = [
  'index.html',
  'about.html',
  'academy.html',
  'contact.html',
  'digital.html',
  'extinguishers.html',
  'forms.html',
  'jsa-guide.html',
  'news.html',
  'pricing.html',
  'products.html',
  'projects.html',
  'services.html',
  'tbm-guide.html'
];

function metaContent(html, targetName) {
  const tags = html.match(/<meta\b[^>]*>/gi) || [];
  for (const tag of tags) {
    const name = tag.match(/\bname="([^"]+)"/i)?.[1];
    const content = tag.match(/\bcontent="([^"]*)"/i)?.[1];
    if (name?.toLowerCase() === targetName.toLowerCase()) return content;
  }
  return undefined;
}

const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
const expectedUrls = publicPages.map(page => page === 'index.html' ? base : `${base}${page}`);
assert.deepEqual(urls, expectedUrls, 'Sitemap must list each intended public page once, in the expected order');

for (const page of publicPages) {
  const html = fs.readFileSync(path.join(root, page), 'utf8');
  const canonical = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"\s*\/?\s*>/i);
  const description = metaContent(html, 'description');
  assert(canonical, `${page} must include a canonical URL`);
  assert.equal(canonical[1], page === 'index.html' ? base : `${base}${page}`);
  assert(description && description.trim().length >= 40, `${page} must include a meaningful meta description`);
  assert(!/noindex/i.test(metaContent(html, 'robots') || ''), `${page} is listed in the sitemap and must not be noindex`);
}

const adminUrl = `${base}admin.html`;
assert(!urls.includes(adminUrl), 'Informational admin page must stay out of the sitemap');
const robots = fs.readFileSync(path.join(root, 'robots.txt'), 'utf8');
assert.match(robots, /^Disallow:\s*\/admin\.html\s*$/m, 'robots.txt must continue to disallow the admin page');
const ppeBuilder = fs.readFileSync(path.join(root, 'ppe-builder.html'), 'utf8');
assert.match(metaContent(ppeBuilder, 'robots') || '', /noindex\s*,\s*nofollow/i, 'PPE builder keeps its explicit noindex policy');
assert(!urls.includes(`${base}ppe-builder.html`), 'Noindex PPE builder must not be listed in the sitemap');

console.log(`PASS: canonical URLs, descriptions, and sitemap coverage for ${publicPages.length} public pages.`);
