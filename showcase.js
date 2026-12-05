// NUVEX showcase sections (vanilla re-implementations of the 21st.dev references):
// - nvxWall: curved 3D wall/strip (Work Wall Hero / Tilted Grid Hero): auto-drift, drag with inertia.
// - Kit hero (Forge Hardware Hero): pick a project, its tools lift off the board.
window.nvxWall = (host, items, opt = {}) => {
  if (!host || !items.length) return;
  const o = Object.assign({ radius: 1000, step: 15, speed: 0.035, w: 220, h: 280 }, opt);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  host.classList.add('nvx-wall');
  host.style.setProperty('--w', o.w + 'px'); host.style.setProperty('--h', o.h + 'px');
  const ring = document.createElement('div'); ring.className = 'nvx-ring';
  const n = Math.max(items.length, Math.ceil(360 / o.step));
  const els = [];
  for (let i = 0; i < n; i++) {
    const it = items[i % items.length];
    const a = document.createElement(it.href ? 'a' : 'div');
    a.className = 'nvx-tile'; if (it.href) a.href = it.href;
    a.innerHTML = (it.html || `<img src="${it.img}" alt="" loading="lazy">`) + (it.label ? `<span>${it.label}</span>` : '');
    a.draggable = false; ring.append(a); els.push(a);
  }
  host.append(ring);
  const step = 360 / n; let ang = 0, vel = 0, drag = false, lastX = 0, moved = 0;
  const shift = o.radius - 140;
  const frame = () => {
    if (!drag) { ang += reduce ? 0 : vel + o.speed; vel *= 0.94; }
    ring.style.transform = `translateZ(${shift}px) rotateY(${ang}deg)`;
    els.forEach((el, i) => {
      let d = ((i * step + ang) % 360 + 540) % 360 - 180;
      const vis = Math.abs(d) < 78;
      el.style.transform = `rotateY(${-i * step}deg) translateZ(${-o.radius}px)`;
      el.style.opacity = vis ? String(Math.min(1, (78 - Math.abs(d)) / 18)) : '0';
      el.style.visibility = vis ? 'visible' : 'hidden';
    });
    requestAnimationFrame(frame);
  };
  host.addEventListener('pointerdown', e => { drag = true; moved = 0; lastX = e.clientX; host.setPointerCapture(e.pointerId); });
  host.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx); vel = dx * 0.08; ang += vel; });
  const up = () => { drag = false; };
  host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up);
  host.addEventListener('click', e => { if (moved > 6) e.preventDefault(); }, true);
  // only animate while visible
  let started = false;
  new IntersectionObserver(es => { if (es[0].isIntersecting && !started) { started = true; requestAnimationFrame(frame); } }).observe(host);
};

(() => {
  // Kit hero
  const kit = document.getElementById('fxKit');
  if (kit) {
    const tiles = [...document.querySelectorAll('#fxBoard [data-kit]')];
    const out = document.getElementById('fxKitOut');
    const pick = btn => {
      kit.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      const set = btn.dataset.items.split(',');
      tiles.forEach(t => { const on = set.includes(t.dataset.kit); t.classList.toggle('is-up', on); t.classList.toggle('is-dim', !on); });
      if (out) { out.querySelector('b').textContent = btn.textContent; out.querySelector('span').textContent = `${set.length.toLocaleString('fa-IR')} تجهیز کلیدی`; out.querySelector('a').href = `https://wa.me/989127744102?text=${encodeURIComponent('سلام، کیت ' + btn.textContent + ' را می‌خواهم.')}`; }
    };
    kit.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(b); });
    pick(kit.querySelector('button'));
  }
  document.addEventListener('click', e => { const c = e.target.closest('.rc-card[data-cat]'); if (c && window.nvxCatalog?.go) { window.nvxCatalog.go(c.dataset.cat); } });
  // Product wall
  const wall = document.getElementById('nvxWorkWall');
  if (wall) {
    const P = (img, label, cat) => ({ img, label, href: `#cat=${encodeURIComponent(cat)}` });
    nvxWall(wall, [
      P('images/catalog/helmet-yellow.webp', 'کلاه ایمنی', 'حفاظت سر'), P('images/nuvex-concept/02_safety_boot.jpg', 'کفش ایمنی', 'کفش ایمنی'),
      P('images/nuvex-concept/03_safety_gloves.jpg', 'دستکش', 'حفاظت دست'), P('images/nuvex-concept/04_safety_goggles.jpg', 'عینک ایمنی', 'حفاظت چشم و صورت'),
      P('images/catalog/helmet-blue.webp', 'کلاه آبی', 'حفاظت سر'), P('images/nuvex-concept/05_respirator.jpg', 'ماسک تنفسی', 'ایمنی کارگاهی'),
      P('images/nuvex-concept/06_fall_arrest_harness.jpg', 'هارنس', 'کار در ارتفاع'), { img: 'images/nuvex-concept/07_fire_extinguisher.jpg', label: 'کپسول‌ها', href: 'extinguishers.html' },
      P('images/catalog/helmet-red.webp', 'کلاه قرمز', 'حفاظت سر'), P('images/nuvex-concept/09_first_aid_case.jpg', 'کمک‌های اولیه', 'کمک‌های اولیه'),
      P('images/nuvex-concept/11_portable_gas_detector.jpg', 'گازسنج', 'ایمنی کارگاهی'), P('images/catalog/helmet-green.webp', 'کلاه سبز', 'حفاظت سر')
    ], { w: 200, h: 260, radius: 1100 });
    // clicking a tile with #cat jumps the catalog
    wall.addEventListener('click', e => { const a = e.target.closest('a[href^="#cat="]'); if (!a || e.defaultPrevented) return; e.preventDefault(); const cat = decodeURIComponent(a.getAttribute('href').slice(5)); window.nvxCatalog?.go?.(cat); document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' }); });
  }
})();
