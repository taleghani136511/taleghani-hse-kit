// Store header: category tabs + mega menu, sub/brand chips, search, breadcrumb, shareable hash.
// Works with app.js (renders #productGrid, owns #filters buttons).
window.nvxHelmetSvg = '<svg class="nvx-shape" viewBox="0 0 200 150" aria-hidden="true"><defs><linearGradient id="hg" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset=".45" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient></defs><path d="M36 104C36 52 64 30 100 30s64 22 64 74Z" fill="var(--c)"/><path d="M36 104C36 52 64 30 100 30s64 22 64 74Z" fill="url(#hg)"/><path d="M92 31h16v73H92z" fill="#000" opacity=".07"/><path d="M14 106c30-8 142-8 172 0 4 1 4 10-2 12-36 6-132 6-168 0-6-2-6-11-2-12Z" fill="var(--c)"/><path d="M14 106c30-8 142-8 172 0 4 1 4 10-2 12-36 6-132 6-168 0-6-2-6-11-2-12Z" fill="#000" opacity=".12"/><ellipse cx="100" cy="132" rx="78" ry="6" fill="#000" opacity=".08"/></svg>';
(() => {
  const filters = document.getElementById('filters');
  if (!filters) return;
  const state = window.nvxCatalog = { sub: '', brand: '', query: '', keepSub: false, onRender: null };
  const $ = id => document.getElementById(id);
  const crumb = $('nvxCrumb'), count = $('nvxCount'), chips = $('nvxSubChips'), brandChips = $('nvxBrands'), search = $('nvxSearch'), mega = $('nvxMega'), bar = $('nvxCatbar');
  const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
  let all = [], subsByCat = {};
  const activeCat = () => filters.querySelector('[aria-pressed="true"]')?.dataset.filter || 'همه';
  const inCat = cat => all.filter(p => cat === 'همه' || p.cat === cat);
  const chipRow = (items, cur, attr) => items.length > 1 ? [['', 'همه'], ...items.map(s => [s, s])].map(([v, l]) => `<button type="button" ${attr}="${v}" aria-pressed="${v === cur}">${l}</button>`).join('') : '';

  const paint = () => {
    const cat = activeCat();
    if (crumb) crumb.textContent = cat === 'همه' ? ' › همهٔ تجهیزات' : ` › ${cat}${state.sub ? ' › ' + state.sub : ''}${state.brand ? ' › ' + state.brand : ''}`;
    if (chips) chips.innerHTML = chipRow(subsByCat[cat] || [], state.sub, 'data-chip');
    if (brandChips) {
      const brands = [...new Set(inCat(cat).filter(p => !state.sub || p.sub === state.sub).map(p => p.brand).filter(Boolean))];
      brandChips.innerHTML = brands.length > 1 ? `<span>برند:</span>${chipRow(brands, state.brand, 'data-brand')}` : '';
    }
    try { history.replaceState(null, '', cat === 'همه' ? location.pathname : `#cat=${encodeURIComponent(cat)}${state.sub ? '&sub=' + encodeURIComponent(state.sub) : ''}${state.brand ? '&brand=' + encodeURIComponent(state.brand) : ''}`); } catch {}
  };
  state.onRender = n => { if (count) count.textContent = `${fa(n)} محصول`; requestAnimationFrame(paint); };

  filters.addEventListener('click', e => { if (e.target.closest('[data-filter]') && !state.keepSub) { state.sub = ''; state.brand = ''; } }, true);
  const rerender = cat => { state.keepSub = true; filters.querySelector(`[data-filter="${CSS.escape(cat)}"]`)?.click(); state.keepSub = false; };
  const go = state.go = (cat, sub = '', brand = '') => { state.sub = sub; state.brand = brand; rerender(cat); closeMega(); };
  chips?.addEventListener('click', e => { const c = e.target.closest('[data-chip]'); if (c) { state.sub = c.dataset.chip; state.brand = ''; rerender(activeCat()); } });
  brandChips?.addEventListener('click', e => { const c = e.target.closest('[data-brand]'); if (c) { state.brand = c.dataset.brand; rerender(activeCat()); } });
  let t; search?.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { state.query = search.value; if (state.query.trim()) go('همه'); else rerender(activeCat()); }, 160); });

  // Mega menu (desktop hover / keyboard focus)
  let hideT;
  const closeMega = () => { if (mega) { mega.hidden = true; filters.querySelectorAll('.is-open').forEach(b => b.classList.remove('is-open')); } };
  const openMega = btn => {
    if (!mega || !matchMedia('(min-width:761px)').matches) return;
    const cat = btn.dataset.filter; const subs = subsByCat[cat] || [];
    if (cat === 'همه' || !subs.length) return closeMega();
    clearTimeout(hideT);
    filters.querySelectorAll('.is-open').forEach(b => b.classList.remove('is-open')); btn.classList.add('is-open');
    const items = inCat(cat);
    const brands = [...new Set(items.map(p => p.brand).filter(Boolean))];
    mega.innerHTML = `<div class="nvx-mega-col"><b>${cat}</b>${subs.map(s => `<button type="button" data-go-sub="${s}" data-cat="${cat}">${s}<small>${fa(items.filter(p => p.sub === s).length)}</small></button>`).join('')}<button type="button" class="nvx-mega-all" data-go-sub="" data-cat="${cat}">مشاهدهٔ همه ←</button></div>${brands.length > 1 ? `<div class="nvx-mega-col"><b>برندها</b>${brands.map(b => `<button type="button" data-go-brand="${b}" data-cat="${cat}">${b}</button>`).join('')}</div>` : ''}${cat === 'آتش‌نشانی' ? '<a class="nvx-mega-promo" href="extinguishers.html"><b>کپسول‌های آتش‌نشانی</b><span>پودری، آبی، CO2، بیوورسال، فوم و چرخ‌دار در وزن‌های مختلف</span><em>ورود به صفحهٔ کپسول‌ها ←</em></a>' : ''}`;
    mega.hidden = false;
  };
  filters.addEventListener('pointerenter', e => { if (e.pointerType === 'touch') return; const b = e.target.closest?.('[data-filter]'); if (b) openMega(b); }, true);
  filters.addEventListener('focusin', e => { const b = e.target.closest('[data-filter]'); if (b) openMega(b); });
  bar?.addEventListener('pointerleave', () => { hideT = setTimeout(closeMega, 200); });
  bar?.addEventListener('pointerenter', () => clearTimeout(hideT));
  mega?.addEventListener('click', e => { const s = e.target.closest('[data-go-sub]'), b = e.target.closest('[data-go-brand]'); if (s) go(s.dataset.cat, s.dataset.goSub); else if (b) go(b.dataset.cat, '', b.dataset.goBrand); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMega(); });

  fetch('data/products.json').then(r => r.json()).then(products => {
    all = products;
    products.forEach(p => { (subsByCat[p.cat] ||= []).includes(p.sub) || subsByCat[p.cat].push(p.sub); });
    Object.keys(subsByCat).forEach(k => { if (subsByCat[k].length < 2) subsByCat[k] = []; });
    const h = new URLSearchParams(location.hash.slice(1));
    const cat = h.get('cat');
    if (cat) { state.sub = h.get('sub') || ''; state.brand = h.get('brand') || ''; setTimeout(() => rerender(cat), 300); }
    paint();
  }).catch(() => {});
})();
