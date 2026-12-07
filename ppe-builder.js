(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const productsEl = $('#ppeProducts'), selectedEl = $('#ppeSelected'), stage = $('#ppeStage'), figure = $('#ppeFigure');
  if (!productsEl || !selectedEl || !stage) return;
  const slots = ['body','feet','vest','harness','belt','hands','chin','ears','eyes','face','head','handheld'];
  const slotLabels = {head:'کلاه',eyes:'چشم',face:'ماسک و شیلد',ears:'گوش',hands:'دست',body:'لباس',vest:'جلیقه',feet:'کفش',harness:'ارتفاع',belt:'ابزار',chin:'چانه‌بند',handheld:'ابزار دستی'};
  const categoryOrder = ['head','eyes','face','ears','hands','body','feet','harness','belt'];
  const selected = new Map();
  const colorMemory = new Map();
  let products = [], activeCategory = 'head', messageTimer;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const colorList = product => product.colors?.length ? product.colors : (product.variants || []).map((v, i) => ({...v, id:v.id || `${product.id}-${i}`, label:v.label || v.name || 'مدل پایه', hex:v.hex || v.color || '#c7d2dc', img:v.img || ''}));
  const firstColor = product => colorList(product)[0];
  const layerPath = color => `images/mannequin/layers/${encodeURIComponent(color.id)}.png`;
  const activeItem = slot => selected.get(slot);
  const say = text => {
    const live = $('[data-message]');
    if (!live) return;
    live.textContent = text;
    clearTimeout(messageTimer);
    messageTimer = setTimeout(() => { live.textContent = ''; }, 4800);
  };
  const hexToColorName = label => label ? `رنگ ${label}` : '';
  const isWeldingMask = item => item?.product?.slot === 'face' && /جوشکاری|برشکاری/i.test(`${item.product.name} ${item.product.sub}`);
  const isHelmetForHeight = item => item?.product?.id === 101;
  const isHelmetMountedEar = item => item?.product?.id === 113;

  function renderCategoryTabs() {
    $$('.ppe-tabs [data-slot]').forEach(tab => {
      const current = tab.dataset.slot;
      const on = current === activeCategory;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
    });
  }
  function getVisibleProducts() {
    if (activeCategory === 'head') return products.filter(p => p.slot === 'head' || p.slot === 'chin');
    if (activeCategory === 'body') return products.filter(p => p.slot === 'body' || p.slot === 'vest');
    if (activeCategory === 'belt') return products.filter(p => p.slot === 'belt' || p.slot === 'handheld');
    return products.filter(p => p.slot === activeCategory);
  }
  function renderProducts() {
    const list = getVisibleProducts();
    productsEl.innerHTML = list.length ? list.map(product => {
      const colors = colorList(product), current = activeItem(product.slot)?.product.id === product.id ? activeItem(product.slot).color : colorMemory.get(product.id) || colors[0];
      const pressed = activeItem(product.slot)?.product.id === product.id;
      const colorButtons = colors.length > 1 ? `<div class="ppe-product-side" aria-label="رنگ ${esc(product.name)}">${colors.map(c => `<button class="ppe-color" type="button" data-color="${esc(c.id)}" data-product="${product.id}" aria-label="${esc(product.name)}، ${hexToColorName(c.label)}" title="${esc(c.label)}" aria-pressed="${String(current.id === c.id)}" style="--swatch:${esc(c.hex || '#c7d2dc')}"></button>`).join('')}</div>` : '';
      const thumb = current.img || '';
      return `<article class="ppe-product" data-product-card="${product.id}" aria-pressed="${String(pressed)}"><div><button class="ppe-product-main" type="button" data-pick-product="${product.id}" data-color-id="${esc(current.id)}" aria-pressed="${String(pressed)}"><img class="ppe-thumb" src="${esc(thumb)}" alt="" loading="lazy"><span><span class="ppe-product-title">${esc(product.name)}</span><span class="ppe-product-brand">${esc(product.brand || product.sub || slotLabels[product.slot] || '')}</span></span></button>${colorButtons}</div><span class="ppe-product-state">${pressed ? 'روی مانکن' : ''}</span></article>`;
    }).join('') : '<p class="ppe-empty">برای این دسته محصولی در فهرست موجود نیست.</p>';
    $$('.ppe-thumb', productsEl).forEach(img => img.addEventListener('error', () => { img.hidden = true; }, {once:true}));
    renderCategoryTabs();
  }
  function setColor(product, id) { return colorList(product).find(c => c.id === id) || firstColor(product); }
  // Recolor the grey base clothing under the body layer so it does not peek out around the garment.
  let tintKey = '';
  function syncTint() {
    const base = $('[data-base]'); const body = $('[data-layer="body"]', figure);
    let cv = $('[data-tint]', figure);
    const on = base && base.naturalWidth && body && !body.hidden && body.naturalWidth && body.complete;
    if (!on) { if (cv) cv.hidden = true; if (base) base.style.visibility = ''; tintKey = ''; return; }
    if (cv && !cv.hidden && tintKey === body.src) return;
    const W = base.naturalWidth, H = base.naturalHeight;
    try {
      const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(base, 0, 0); const bd = x.getImageData(0, 0, W, H);
      const m = document.createElement('canvas'); m.width = W; m.height = H; const mx = m.getContext('2d', { willReadFrequently: true });
      for (const [dx, dy] of [[0,0],[-24,0],[24,0],[0,-20],[0,20],[-17,-14],[17,-14],[-17,14],[17,14]]) mx.drawImage(body, dx, dy, W, H);
      const md = mx.getImageData(0, 0, W, H).data;
      let r = 0, g = 0, b = 0, n = 0; const ld = md;
      for (let i = 0; i < ld.length; i += 4 * 37) if (ld[i + 3] > 240) { r += ld[i]; g += ld[i + 1]; b += ld[i + 2]; n++; }
      if (!n) return; r /= n; g /= n; b /= n;
      const d = bd.data;
      for (let p = 0, i = 0; p < W * H; p++, i += 4) {
        if (md[i + 3] < 40) continue;
        const row = (p / W) | 0; if (row > 1860 || row < 250) continue;
        const R = d[i], G = d[i + 1], B = d[i + 2], mx2 = Math.max(R, G, B), mn = Math.min(R, G, B), lum = (R + G + B) / 3;
        if (mx2 - mn < 28 && lum > 60 && lum < 205) { const k = lum / 115; d[i] = Math.min(255, r * k); d[i + 1] = Math.min(255, g * k); d[i + 2] = Math.min(255, b * k); }
      }
      x.putImageData(bd, 0, 0);
      if (!cv) { cv = document.createElement('canvas'); cv.className = 'ppe-base ppe-base-tint'; cv.setAttribute('data-tint', ''); cv.setAttribute('aria-hidden', 'true'); base.after(cv); }
      cv.width = W; cv.height = H; cv.getContext('2d').drawImage(c, 0, 0); cv.hidden = false; base.style.visibility = 'hidden'; tintKey = body.src;
    } catch (e) { if (cv) cv.hidden = true; base.style.visibility = ''; }
  }
  function refreshStage() {
    const base = $('[data-base]');
    const placeholder = $('[data-base-placeholder]');
    const baseExists = base?.dataset.ready === 'true';
    if (placeholder) placeholder.hidden = baseExists;
    if (base) base.hidden = !baseExists;
    stage.classList.toggle('has-assets', baseExists);
    for (const slot of slots) {
      const layer = $(`[data-layer="${slot}"]`, figure);
      const item = selected.get(slot);
      if (!item || !layer) { if (layer) { layer.hidden = true; layer.removeAttribute('src'); } continue; }
      const src = layerPath(item.color);
      if (layer.dataset.variant !== item.color.id) {
        layer.hidden = false;
        layer.dataset.variant = item.color.id;
        layer.alt = `${item.product.name}، ${item.color.label}`;
        layer.onload = () => { layer.classList.remove('ppe-layer-failed'); delete layer.dataset.failed; layer.hidden = false; syncTint(); };
        layer.onerror = () => { layer.hidden = true; layer.classList.add('ppe-layer-failed'); layer.dataset.failed = 'true'; say(`لایهٔ تصویری «${item.product.name}» آماده نیست؛ انتخاب در سبد نگه داشته شد.`); };
        layer.src = src;
        layer.classList.remove('ppe-layer-failed');
        delete layer.dataset.failed;
      } else if (layer.dataset.failed === 'true') {
        layer.hidden = true;
      } else if (layer.complete && layer.naturalWidth) layer.hidden = false;
    }
    syncTint();
    const words = [...selected.values()].map(item => `${item.color.label} ${item.product.name}`);
    if (base) base.alt = words.length ? `کارگر با ${words.join('، ')}` : 'کارگر با لباس پایه، بدون تجهیزات';
  }
  function renderBasket() {
    const entries = [...selected.entries()];
    selectedEl.innerHTML = entries.length ? entries.map(([slot, item]) => `<div class="ppe-basket-item" data-basket-slot="${slot}"><img class="ppe-basket-thumb" src="${esc(item.color.img || '')}" alt="" loading="lazy"><span class="ppe-basket-copy"><b>${esc(item.product.name)}</b><small>${esc(item.color.label)} · ${esc(slotLabels[slot] || slot)}</small></span><button class="ppe-remove" type="button" data-remove-slot="${slot}" aria-label="برداشتن ${esc(item.product.name)}">×</button></div>`).join('') : '<div class="ppe-empty">هنوز تجهیزی انتخاب نشده است.<br>از دسته‌ها یک مورد انتخاب کنید.</div>';
    $$('.ppe-basket-thumb', selectedEl).forEach(img => img.addEventListener('error', () => { img.hidden = true; }, {once:true}));
    const lines = entries.map(([, item]) => `${item.product.name} (${item.color.label})`);
    const text = lines.length ? `سلام، برای استعلام این ست تجهیزات پیام می‌دهم:\n${lines.map((line, i) => `${i + 1}. ${line}`).join('\n')}` : 'سلام، برای استعلام یک ست تجهیزات ایمنی پیام می‌دهم.';
    $('[data-quote]').href = `https://wa.me/989127744102?text=${encodeURIComponent(text)}`;
    const params = new URLSearchParams();
    for (const [slot, item] of selected) params.set(slot, item.color.id);
    const bg = stage.dataset.bg || 'plain';
    if (bg !== 'plain') params.set('bg', bg);
    const next = `${location.pathname}${params.size ? '?' + params.toString() : ''}${location.hash}`;
    try { history.replaceState(null, '', next); } catch {}
    renderProducts();
    refreshStage();
  }
  function selectProduct(product, color, userAction = true) {
    if (!product || !color) return;
    colorMemory.set(product.id, color);
    const slot = product.slot;
    if (isHelmetMountedEar({product}) && !selected.has('head')) {
      if (userAction) say('گوشی کلاهخور فقط با انتخاب یک کلاه روی مانکن قرار می‌گیرد.');
      return;
    }
    if (isWeldingMask({product})) {
      const removed = [];
      if (selected.has('eyes')) { removed.push('عینک/حفاظ چشم'); selected.delete('eyes'); }
      if (selected.get('face')?.product.id === 107) { removed.push('شیلد صورت'); selected.delete('face'); }
      if (removed.length && userAction) say(`برای ماسک جوشکاری، ${removed.join(' و ')} برداشته شد.`);
    } else if (slot === 'eyes' && isWeldingMask(selected.get('face'))) {
      selected.delete('face');
      if (userAction) say('با انتخاب عینک، ماسک جوشکاری از ست برداشته شد.');
    } else if (product.id === 107 && isWeldingMask(selected.get('face'))) {
      selected.delete('face');
      if (userAction) say('ماسک جوشکاری با شیلد صورت جایگزین شد.');
    }
    const prior = selected.get(slot);
    const togglingOff = prior?.product.id === product.id && prior.color.id === color.id;
    if (togglingOff) selected.delete(slot);
    else selected.set(slot, {product, color});
    if (slot === 'head' && togglingOff && isHelmetMountedEar(selected.get('ears'))) {
      selected.delete('ears');
      if (userAction) say('با برداشتن کلاه، گوشی کلاهخور هم از ست برداشته شد.');
    }
    renderBasket();
  }
  function findColorFromToken(slot, token) {
    let color = products.flatMap(product => colorList(product).map(c => ({product, color:c}))).find(item => item.color.id === token && item.product.slot === slot);
    if (color) return color;
    const alias = {
      'helmet-yellow':['1','yellow'], 'helmet-white':['1','white'], 'coverall-orange':['121','c2'], 'coverall-navy':['121','c1'], 'coverall-gray':['121','c3'], 'vest-yellow':['124','c1'], 'vest-orange':['124','c2']
    }[token];
    if (alias) {
      const product = products.find(p => String(p.id) === alias[0]);
      const variant = product && colorList(product).find(c => c.id === `${alias[0]}-${alias[1]}`);
      if (product && variant && product.slot === slot) return {product, color:variant};
    }
    return null;
  }
  function applyQuery() {
    const params = new URLSearchParams(location.search);
    for (const slot of slots) {
      const token = params.get(slot);
      if (!token) continue;
      const match = findColorFromToken(slot, token);
      if (match) selected.set(slot, match);
    }
    if (isHelmetMountedEar(selected.get('ears')) && !selected.has('head')) selected.delete('ears');
    const bg = params.get('bg');
    if (bg && ['plain','workshop','scaffold'].includes(bg)) setBackground(bg, false);
    renderBasket();
  }
  function preset(name) {
    selected.clear();
    const choose = (productId, colorId) => {
      const product = products.find(p => p.id === productId);
      const color = product && setColor(product, colorId);
      if (product && color) { selected.set(product.slot, {product, color}); colorMemory.set(product.id, color); }
    };
    const presets = {
      argon: [[141,'141-white'],[109,'109-welding-tig'],[118,'118-base'],[123,'123-base'],[130,'130-base']],
      electrode: [[141,'141-yellow'],[108,'108-welding-electrode'],[117,'117-base'],[123,'123-base'],[130,'130-base']],
      cutting: [[141,'141-orange'],[111,'111-welding-cutting'],[117,'117-base'],[123,'123-base'],[130,'130-base']],
      height: [[101,'101-white'],[131,'131-base'],[121,'121-c1'],[124,'124-c1'],[125,'125-base']],
      engineer: [[1,'1-white'],[103,'103-base'],[122,'122-base'],[124,'124-c2'],[126,'126-base']],
      general: [[1,'1-yellow'],[115,'115-base'],[121,'121-c2'],[128,'128-base']]
    };
    (presets[name] || []).forEach(([id, colorId]) => choose(id, colorId));
    if (name === 'height') setBackground('scaffold', false);
    renderBasket();
    say('ست آماده انتخاب شد؛ اقلام را بر اساس ارزیابی ریسک بازبینی کنید.');
  }
  function setBackground(name, notify = true) {
    stage.dataset.bg = name;
    $$('.ppe-backgrounds [data-bg]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.bg === name)));
    const image = $('[data-bg-image]');
    if (name === 'plain') { image.hidden = true; image.removeAttribute('src'); }
    else {
      image.hidden = false;
      image.onerror = () => { image.hidden = true; say('فایل این پس‌زمینه هنوز موجود نیست؛ پس‌زمینهٔ ساده نمایش داده می‌شود.'); stage.dataset.bg = 'plain'; };
      image.src = `images/mannequin/bg-${name}.webp`;
    }
    if (notify) renderBasket();
  }
  function drawImage(img, ctx, canvas) {
    return new Promise((resolve, reject) => {
      if (img.complete && img.naturalWidth) { ctx.drawImage(img, 0, 0, canvas.width, canvas.height); resolve(); return; }
      img.addEventListener('load', () => { ctx.drawImage(img, 0, 0, canvas.width, canvas.height); resolve(); }, {once:true});
      img.addEventListener('error', () => reject(new Error('تصویر بارگذاری نشد')), {once:true});
    });
  }
  async function saveImage() {
    const canvas = document.createElement('canvas'); canvas.width = 1200; canvas.height = 2000;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f3f6f8'; ctx.fillRect(0,0,canvas.width,canvas.height);
    try {
      if (stage.dataset.bg !== 'plain' && $('[data-bg-image]').naturalWidth) await drawImage($('[data-bg-image]'), ctx, canvas);
      const base = $('[data-base]');
      if (!base?.naturalWidth) throw new Error('تصویر پایهٔ مانکن آماده نیست.');
      const tint = $('[data-tint]'); await drawImage(tint && !tint.hidden ? tint : base, ctx, canvas);
      for (const slot of slots) {
        const layer = $(`[data-layer="${slot}"]`, figure);
        if (layer && !layer.hidden && layer.naturalWidth) await drawImage(layer, ctx, canvas);
      }
      const a = document.createElement('a'); a.download = 'nuvex-ppe-set.png'; a.href = canvas.toDataURL('image/png'); a.click();
      say('تصویر ست شما ذخیره شد.');
    } catch (error) { say(error.message || 'تصویر مانکن یا یکی از لایه‌ها هنوز آماده نیست.'); }
  }

  $('[data-base]')?.addEventListener('load', event => { event.currentTarget.dataset.ready = 'true'; refreshStage(); });
  $('[data-base]')?.addEventListener('error', () => { const base = $('[data-base]'); if (base) base.dataset.ready = 'false'; refreshStage(); });
  if ($('[data-base]')?.complete && $('[data-base]').naturalWidth) $('[data-base]').dataset.ready = 'true';
  $('.ppe-tabs')?.addEventListener('click', event => { const tab = event.target.closest('[data-slot]'); if (tab) { activeCategory = tab.dataset.slot; renderProducts(); } });
  $('.ppe-tabs')?.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    const tabs = $$('.ppe-tabs [data-slot]'), index = tabs.indexOf(event.target.closest('[data-slot]'));
    if (index < 0) return;
    event.preventDefault(); activeCategory = tabs[(index + (event.key === 'ArrowLeft' ? 1 : tabs.length - 1)) % tabs.length].dataset.slot; renderProducts(); $(`.ppe-tabs [data-slot="${activeCategory}"]`)?.focus();
  });
  productsEl.addEventListener('click', event => {
    const colorButton = event.target.closest('[data-color]');
    if (colorButton) {
      const product = products.find(p => p.id === Number(colorButton.dataset.product));
      if (!product) return;
      const color = setColor(product, colorButton.dataset.color);
      colorMemory.set(product.id, color);
      const picked = activeItem(product.slot);
      if (picked?.product.id === product.id) selectProduct(product, color);
      else { renderProducts(); say(`رنگ «${color.label}» انتخاب شد؛ برای پوشاندن روی مانکن، کارت محصول را بزنید.`); }
      return;
    }
    const pick = event.target.closest('[data-pick-product]');
    if (pick) {
      const product = products.find(p => p.id === Number(pick.dataset.pickProduct));
      if (!product) return;
      const current = activeItem(product.slot)?.product.id === product.id ? activeItem(product.slot).color : setColor(product, pick.dataset.colorId);
      selectProduct(product, current);
    }
  });
  selectedEl.addEventListener('click', event => { const remove = event.target.closest('[data-remove-slot]'); if (remove) { selected.delete(remove.dataset.removeSlot); renderBasket(); } });
  $('[data-clear]')?.addEventListener('click', () => { selected.clear(); setBackground('plain', false); renderBasket(); say('همهٔ تجهیزات برداشته شدند.'); });
  $('[data-reset-view]')?.addEventListener('click', () => { stage.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'}); });
  $('[data-save]')?.addEventListener('click', saveImage);
  $('[data-share]')?.addEventListener('click', async () => { try { await navigator.clipboard.writeText(location.href); say('لینک همین ست کپی شد.'); } catch { say('کپی خودکار ممکن نشد؛ نشانی صفحه را از نوار مرورگر کپی کنید.'); } });
  $('[data-preset]')?.parentElement?.addEventListener('click', event => { const button = event.target.closest('[data-preset]'); if (button) preset(button.dataset.preset); });
  $('.ppe-backgrounds')?.addEventListener('click', event => { const button = event.target.closest('[data-bg]'); if (button) setBackground(button.dataset.bg); });
  fetch('data/products.json').then(response => { if (!response.ok) throw new Error('فهرست محصولات در دسترس نیست'); return response.json(); }).then(data => { products = data.filter(product => product.slot && product.slot !== 'none' && colorList(product).length); applyQuery(); renderProducts(); }).catch(error => { productsEl.innerHTML = `<p class="ppe-empty">${esc(error.message)}</p>`; });
})();
