// Catalog sidebar: category counts, sub-categories, search, breadcrumb, shareable #cat= hash.
// Works with app.js (which renders #productGrid and owns the #filters buttons).
(() => {
  const filters = document.getElementById('filters');
  if (!filters) return;
  const state = window.nvxCatalog = { sub: '', query: '', keepSub: false, onRender: null };
  const crumb = document.getElementById('nvxCrumb');
  const count = document.getElementById('nvxCount');
  const chips = document.getElementById('nvxSubChips');
  const search = document.getElementById('nvxSearch');
  const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
  let subsByCat = {};
  const activeCat = () => filters.querySelector('[aria-pressed="true"]')?.dataset.filter || 'همه';

  const paint = () => {
    const cat = activeCat();
    filters.querySelectorAll('.nvx-subs').forEach(ul => { ul.hidden = ul.dataset.cat !== cat; });
    filters.querySelectorAll('[data-sub]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sub === state.sub && b.dataset.cat === cat)));
    if (crumb) crumb.textContent = cat === 'همه' ? ' › همهٔ تجهیزات' : ` › ${cat}${state.sub ? ' › ' + state.sub : ''}`;
    if (chips) {
      const subs = subsByCat[cat] || [];
      chips.innerHTML = subs.length > 1 ? [['', 'همه'], ...subs.map(s => [s, s])].map(([v, l]) => `<button type="button" data-chip="${v}" aria-pressed="${v === state.sub}">${l}</button>`).join('') : '';
    }
    try { history.replaceState(null, '', cat === 'همه' ? location.pathname : `#cat=${encodeURIComponent(cat)}${state.sub ? '&sub=' + encodeURIComponent(state.sub) : ''}`); } catch {}
  };
  state.onRender = n => { if (count) count.textContent = `${fa(n)} محصول`; requestAnimationFrame(paint); };

  // Category click resets the sub-category, unless we triggered it ourselves.
  filters.addEventListener('click', e => {
    const sub = e.target.closest('[data-sub]');
    if (sub) { e.preventDefault(); e.stopPropagation(); selectSub(sub.dataset.cat, sub.dataset.sub); return; }
    if (e.target.closest('[data-filter]') && !state.keepSub) state.sub = '';
  }, true);
  const rerender = cat => { state.keepSub = true; filters.querySelector(`[data-filter="${CSS.escape(cat)}"]`)?.click(); state.keepSub = false; };
  const selectSub = (cat, sub) => { state.sub = state.sub === sub && activeCat() === cat ? '' : sub; rerender(cat); };
  chips?.addEventListener('click', e => { const c = e.target.closest('[data-chip]'); if (c) { state.sub = c.dataset.chip; rerender(activeCat()); } });
  let t; search?.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { state.query = search.value; if (state.query.trim()) { state.sub = ''; rerender('همه'); } else rerender(activeCat()); }, 160); });

  fetch('data/products.json').then(r => r.json()).then(products => {
    const counts = {};
    products.forEach(p => { counts[p.cat] = (counts[p.cat] || 0) + 1; (subsByCat[p.cat] ||= []).includes(p.sub) || subsByCat[p.cat].push(p.sub); });
    filters.querySelectorAll('[data-filter]').forEach(btn => {
      const cat = btn.dataset.filter;
      btn.insertAdjacentHTML('beforeend', `<small>${fa(cat === 'همه' ? products.length : counts[cat] || 0)}</small>`);
      const subs = subsByCat[cat] || [];
      if (subs.length > 1) btn.insertAdjacentHTML('afterend', `<ul class="nvx-subs" data-cat="${cat}" hidden>${subs.map(s => `<li><button type="button" data-cat="${cat}" data-sub="${s}" aria-pressed="false">${s}</button></li>`).join('')}</ul>`);
    });
    const h = new URLSearchParams(location.hash.slice(1));
    const cat = h.get('cat');
    if (cat) { state.sub = h.get('sub') || ''; setTimeout(() => rerender(cat), 300); }
    paint();
  }).catch(() => {});
})();
