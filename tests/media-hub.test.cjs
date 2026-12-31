const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const exists = rel => fs.existsSync(path.join(root, rel));

const academy = read('academy.html');
const news = read('news.html');
const css = read('media-hub.css');
const js = read('media-hub.js');

// Both pages share the mission layer and drop the stale audio guide.
for (const [name, html] of [['academy.html', academy], ['news.html', news]]) {
  assert(html.includes('media-hub.css?v=20261224'), `${name} loads media-hub.css`);
  assert(html.includes('media-hub.js?v=20261224'), `${name} loads media-hub.js`);
  assert(html.includes('class="ix mh-page'), `${name} has the scoped mh-page body class`);
  assert(!html.includes('nuvex-page-guide'), `${name} must not show the old audio guide`);
  assert(!html.includes('nuvexPageNarration'), `${name} must not load stale narration audio`);
  assert(!html.includes('data-page-voice-toggle'), `${name} must not show a dead voice button`);
  assert.equal((html.match(/<h1\b/g) || []).length, 1, `${name} has exactly one H1`);
  assert(!/<script(?![^>]*\bsrc=)[^>]*>/i.test(html), `${name} has no inline scripts (CSP-safe)`);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length, `${name} ids must be unique`);
  for (const src of [...html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)].map(m => m[1])) {
    assert(exists(src), `${name} image exists: ${src}`);
  }
  for (const href of [...html.matchAll(/href="([^"]+)"/g)].map(m => m[1])) {
    if (/^(https?:|mailto:|tel:|#)/.test(href)) continue;
    const [rawFile] = href.split('#');
    const file = rawFile.split('?')[0];
    if (!file || file.startsWith('http')) continue;
    assert(exists(file), `${name} internal link exists: ${href}`);
  }
  const canonical = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
  assert(canonical, `${name} keeps canonical`);
  assert(html.includes('name="description"'), `${name} keeps meta description`);
}

// Academy: four learning paths, eight complete field lessons, FAQs and local tools.
assert.equal((academy.match(/class="mh-path"/g) || []).length, 4, 'four learning paths');
assert.equal((academy.match(/<details class="mh-lesson"/g) || []).length, 8, 'eight lessons');
for (const id of ['lesson-jsa', 'lesson-tbm', 'lesson-height', 'lesson-helmet', 'lesson-fire', 'lesson-evacuation', 'lesson-aid', 'lesson-heat']) {
  assert(academy.includes(`id="${id}"`), `academy lesson exists: ${id}`);
}
for (const href of ['jsa-guide.html', 'tbm-guide.html', 'forms.html', 'digital.html#downloads', 'ppe-builder.html', 'extinguishers.html', 'products.html']) {
  assert(academy.includes(`href="${href}"`), `academy links to ${href}`);
}
assert(academy.includes('چک‌لیست میدانی'), 'academy lessons include field checklists');
assert(academy.includes('جای ارزیابی تخصصی'), 'academy states educational limits');
assert(!academy.includes('unavoidable'), 'academy avoids leftover English copy');
assert.equal((academy.match(/class="mh-callout/g) || []).length, 8, 'each lesson carries one callout');
assert(academy.includes('id="faq"') && (academy.match(/<details><summary>/g) || []).length >= 4, 'academy FAQ has at least four items');

// News: seven notes, category filters, deliberate educational framing.
assert.equal((news.match(/class="mh-article(?: is-featured)?"/g) || []).length, 7, 'seven news notes');
assert.equal((news.match(/class="mh-article is-featured"/g) || []).length, 1, 'one featured note');
assert.equal((news.match(/<details class="mh-reader"/g) || []).length, 7, 'every news note has a full reader');
for (const category of ['field', 'equipment', 'fire', 'health', 'training']) {
  assert(news.includes(`data-mh-category="${category}"`), `news category present: ${category}`);
}
assert(news.includes('data-mh-filters role="group"') && news.includes('data-mh-filters role="group" aria-label="فیلتر موضوع یادداشت‌ها" hidden'), 'filter bar is hidden without JS');
for (const label of ['همه', 'ایمنی میدانی', 'تجهیزات', 'حریق', 'سلامت', 'آموزش']) {
  assert(news.includes(`>${label}</button>`), `news filter button: ${label}`);
}
assert(!news.includes('نمونهٔ ساختار محتوایی‌اند'), 'news no longer shows unfinished placeholder note');
assert(!news.includes('پیش از انتشار عمومی باید با منبع'), 'news no longer asks for pre-publication completion');
assert(news.includes('دربارهٔ این یادداشت‌ها') && news.includes('گزارش خبری لحظه‌ای'), 'news has transparent editorial note');
assert(news.includes('تاریخ انتشار همهٔ یادداشت‌های این نسخه ۳ دی ۱۴۰۵ است'), 'news states publication date honestly');

// Component and accessibility contracts.
for (const token of ['min-height: 44px', 'prefers-reduced-motion: reduce', 'body.mh-page [hidden]', '.mh-filter[aria-pressed="true"]', '.mh-lesson summary', '.mh-reader summary']) {
  assert(css.includes(token), `media-hub.css includes contract: ${token}`);
}
assert(js.includes("filterBar.hidden = false") && js.includes("article.hidden = !show") && js.includes("location.hash"), 'media-hub.js enables filters and hash-opened details');
assert(!/letter-spacing:\s*\.\d+em/m.test((css.match(/\.mh-[^{]*\{[^}]*\}/g) || []).join('\n')), 'Persian mh labels avoid destructive letter-spacing');

// Updated narrative references stay aligned with the new pages (no stale audio claims).
const narrationAcademy = JSON.parse(read('content/narration-academy.json'));
const narrationNews = JSON.parse(read('content/narration-news.json'));
assert(narrationAcademy.narration.includes('هشت درس'), 'academy narration matches eight lessons');
assert(narrationNews.narration.includes('هفت یادداشت'), 'news narration matches seven notes');
assert(narrationAcademy.notes.includes('صوتی قدیمی'), 'academy narration notes explain old audio removal');
assert(narrationNews.notes.includes('صوتی قدیمی'), 'news narration notes explain old audio removal');

console.log('PASS: NUVEX MEDIA AI academy and news hubs (structure, content, links, assets, filters, CSS contracts, narration sync).');
