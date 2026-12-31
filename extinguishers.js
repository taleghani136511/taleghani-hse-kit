// Fire-extinguisher catalogue: type tabs, brand chips, square cards with size + brand pickers.
(() => {
  const grid = document.getElementById('extGrid');
  if (!grid) return;
  const tabs = document.getElementById('extTabs'), brandRow = document.getElementById('extBrands'), countEl = document.getElementById('extCount');
  const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const st = { type: '', brand: '' };
  let data;

  const svg = it => {
    if (it.auto) return `<svg class="ext-shape" viewBox="0 0 200 200" aria-hidden="true"><rect x="40" y="14" width="120" height="8" rx="4" fill="#cfd6dd"/><rect x="94" y="20" width="12" height="40" fill="#9aa5b1"/><circle cx="100" cy="118" r="62" fill="${it.body}"/><circle cx="100" cy="118" r="62" fill="url(#eg)"/><rect x="38" y="112" width="124" height="16" fill="${it.band}"/><circle cx="100" cy="186" r="8" fill="#9aa5b1"/>${defs}</svg>`;
    const wide = it.wheels;
    const bx = wide ? 62 : 72, bw = wide ? 76 : 56, by = wide ? 46 : 52, bh = wide ? 118 : 130;
    return `<svg class="ext-shape" viewBox="0 0 200 200" aria-hidden="true">${defs}
      ${wide ? `<path d="M48 40v130h18" stroke="#3a4450" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="58" cy="176" r="16" fill="#1d1d1f"/><circle cx="58" cy="176" r="6" fill="#9aa5b1"/>` : ''}
      <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="${bw / 2.4}" fill="${it.body}"/><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="${bw / 2.4}" fill="url(#eg)"/>
      <rect x="${bx}" y="${by + 26}" width="${bw}" height="16" fill="${it.band}"/>
      <rect x="${bx + 8}" y="${by + 54}" width="${bw - 16}" height="${bh - 78}" rx="6" fill="#fff" opacity=".92"/>
      <rect x="${bx + 14}" y="${by + 64}" width="${bw - 28}" height="5" rx="2.5" fill="#c9d1d9"/><rect x="${bx + 14}" y="${by + 76}" width="${bw - 38}" height="5" rx="2.5" fill="#c9d1d9"/>
      <rect x="92" y="${by - 16}" width="16" height="18" rx="3" fill="#2b3138"/><path d="M90 ${by - 14}h-18" stroke="#2b3138" stroke-width="5" stroke-linecap="round"/><circle cx="104" cy="${by - 20}" r="6" fill="#e9b949"/>
      <path d="M108 ${by - 8}c34 4 40 40 ${wide ? 40 : 30} ${it.horn ? 70 : 110}" stroke="#1d1d1f" stroke-width="5" fill="none" stroke-linecap="round"/>
      ${it.horn ? `<path d="M${wide ? 150 : 140} ${by + 60}l-10 34h20z" fill="#1d1d1f"/>` : ''}
      <ellipse cx="100" cy="${by + bh + 6}" rx="${bw / 1.4}" ry="5" fill="#000" opacity=".08"/></svg>`;
  };
  const defs = '<defs><linearGradient id="eg" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset=".4" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient></defs>';

  const card = it => `<article class="ext-card" data-id="${it.id}">
    <div class="ext-photo">${svg(it)}<img src="${esc(it.img)}" alt="${esc(it.name)}" loading="lazy" width="1200" height="1200" onerror="this.remove()"><span class="ext-classes">${it.classes.map(c => `<i>${c}</i>`).join('')}</span></div>
    <div class="ext-body"><h3>${esc(it.name)}</h3><p>${esc(it.use)}</p>
      <div class="ext-sizes" role="group" aria-label="ظرفیت">${it.sizes.map(s => `<button type="button" data-size="${s}" aria-pressed="${s === (it.defaultSize ?? it.sizes[Math.min(1, it.sizes.length - 1)])}">${fa(s)}<small>${it.unit}</small></button>`).join('')}</div>
      <div class="ext-foot"><label class="ext-brand"><span class="ix-sr">برند</span><select>${['هر برند', ...data.brands].map(b => `<option${b === st.brand ? ' selected' : ''}>${b}</option>`).join('')}</select></label><a class="ext-cta" target="_blank" rel="noopener noreferrer" href="#">استعلام</a></div>
    </div></article>`;

  const link = el => {
    const it = data.items.find(x => x.id === el.dataset.id);
    const size = el.querySelector('[aria-pressed=true]')?.dataset.size;
    const brand = el.querySelector('select').value;
    el.querySelector('.ext-cta').href = `https://wa.me/989127744102?text=${encodeURIComponent(`سلام، استعلام ${it.name} ${fa(size)} ${it.unit}${brand !== 'هر برند' ? '، برند ' + brand : ''}`)}`;
  };
  const render = () => {
    const list = data.items.filter(i => !st.type || i.type === st.type);
    grid.innerHTML = list.map(card).join('');
    grid.querySelectorAll('.ext-card').forEach(link);
    if (countEl) countEl.textContent = `${fa(list.length)} مدل`;
    tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.type === st.type)));
    brandRow.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.brand === st.brand)));
  };
  grid.addEventListener('click', e => {
    const b = e.target.closest('[data-size]'); if (!b) return;
    const c = b.closest('.ext-card'); c.querySelectorAll('[data-size]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); link(c);
  });
  grid.addEventListener('change', e => link(e.target.closest('.ext-card')));
  tabs.addEventListener('click', e => { const b = e.target.closest('[data-type]'); if (b) { st.type = b.dataset.type; render(); } });
  brandRow.addEventListener('click', e => { const b = e.target.closest('[data-brand]'); if (b) { st.brand = b.dataset.brand; render(); } });

  fetch('data/extinguishers.json').then(r => r.json()).then(d => {
    data = d;
    tabs.innerHTML = [{ key: '', label: 'همه' }, ...d.types].map(t => `<button type="button" data-type="${t.key}">${t.label}</button>`).join('');
    brandRow.innerHTML = '<span>برند:</span>' + ['', ...d.brands].map(b => `<button type="button" data-brand="${b}">${b || 'همه'}</button>`).join('');
    render();
    const pick = ids => ids.map(id => d.items.find(x => x.id === id));
    const fan = document.getElementById('h10Fan');
    if (fan) fan.innerHTML = pick(['co2', 'powder', 'wheeled-powder']).map((it, i) => `<div class="h10-card" style="--i:${i - 1}">${svg(it)}<b>${esc(it.name)}</b></div>`).join('');
    const strip = document.getElementById('extStrip');
    if (strip && window.nvxWall) {
      const firstOf = t => d.items.find(x => x.type === t.key);
      nvxWall(strip, d.types.map(t => ({ html: `<div class="tg-art">${svg(firstOf(t))}</div>`, label: t.label, href: `#t=${t.key}` })), { w: 230, h: 230, radius: 1000, step: 18 });
      strip.addEventListener('click', e => { const a = e.target.closest('a[href^="#t="]'); if (!a || e.defaultPrevented) return; e.preventDefault(); st.type = a.getAttribute('href').slice(3); render(); document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' }); });
    }
  });
})();
