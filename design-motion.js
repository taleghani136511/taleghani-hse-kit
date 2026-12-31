/* TALEGHANI.HSE design-motion — presentation only, zero dependencies.
   Stagger reveal + desktop 3D tilt + gentle scroll-depth parallax.
   Respects prefers-reduced-motion (live) and data-motion="off". Never throws. */
(function () {
  'use strict';
  try {
    var root = document.documentElement;
    if (root.dataset.motion === 'off') return;
    var reducedMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
    var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    /* --- Stagger reveal --- */
    var sels = '.ix-cards,.ix-quote-card,.ix-photo-card,.ix-rail-card,.rc-card,.fx-tile,.product-grid,.ix-card,.nvcc-metric,.ix-step,.ix-badge,.ix-sec,.ix-head,.product-card,.card,.nvx-shop,.catalog-grid,.grid';
    var boxes = document.querySelectorAll(sels);
    var items = [];
    boxes.forEach(function (box) {
      var kids = box.querySelectorAll(':scope > *');
      if (kids.length < 2) kids = [box];
      kids.forEach(function (kid, i) {
        if (kid.hasAttribute('data-dm-item')) return;
        kid.setAttribute('data-dm-item', '');
        kid.style.setProperty('--dm-i', String(Math.min(i, 12)));
        items.push(kid);
      });
    });
    if (items.length && !reducedMQ.matches && 'IntersectionObserver' in window) {
      root.classList.add('dm-ready');
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('dm-in'); io.unobserve(e.target); } });
      }, { threshold: 0.1, rootMargin: '0px 0px -4% 0px' });
      items.forEach(function (el) { io.observe(el); });
      setTimeout(function () { items.forEach(function (el) { el.classList.add('dm-in'); }); }, 2600);
    }

    /* --- 3D tilt v2: product/photo/rail/service cards, fine pointers only.
       Tilt + moving specular highlight (--dm-mx/--dm-my). transform-style is
       set in CSS so the JS never fights the stagger reveal transition. --- */
    if (!reducedMQ.matches && finePointer) {
      var enableTilt = function (card) {
        if (card.hasAttribute('data-dm-tilt')) return;
        card.setAttribute('data-dm-tilt', '');
        var raf = 0;
        card.addEventListener('pointermove', function (ev) {
          if (ev.pointerType !== 'mouse') return;
          var r = card.getBoundingClientRect();
          if (!r.width || !r.height) return;
          var px = (ev.clientX - r.left) / r.width - 0.5;
          var py = (ev.clientY - r.top) / r.height - 0.5;
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(function () {
            card.style.setProperty('--dm-ty', (px * 8).toFixed(2) + 'deg');
            card.style.setProperty('--dm-tx', (-py * 8).toFixed(2) + 'deg');
            card.style.setProperty('--dm-mx', ((px + 0.5) * 100).toFixed(1) + '%');
            card.style.setProperty('--dm-my', ((py + 0.5) * 100).toFixed(1) + '%');
          });
        });
        card.addEventListener('pointerleave', function () {
          cancelAnimationFrame(raf);
          card.style.setProperty('--dm-tx', '0deg'); card.style.setProperty('--dm-ty', '0deg');
        });
      };
      var tiltSel = '.ix-photo-card,.fx-tile,.ix-rail-card,.rc-card,.product-card,.ix-card';
      document.querySelectorAll(tiltSel).forEach(function (card) {
        /* cards inside a stagger grid get tilt only after their reveal ends,
           so the reveal transition and the tilt transform never fight */
        var host = card.hasAttribute('data-dm-item') ? card : card.closest('[data-dm-item]');
        if (!host) { enableTilt(card); return; }
        if (host.classList.contains('dm-in')) { enableTilt(card); return; }
        var onEnd = function () { host.removeEventListener('transitionend', onEnd); enableTilt(card); };
        host.addEventListener('transitionend', onEnd);
        setTimeout(onEnd, 3200); /* safety: never leave a card without tilt */
      });
    }

    /* --- Scroll depth: hero/photo layers drift at different rates (rAF-throttled).
       Cards themselves are excluded in v2 (tilt owns their transform). --- */
    var layers = document.querySelectorAll('.ix-ph,.ppe-promo-art,.nv-method-layer,#ix-blue-hero');
    layers.forEach(function (el, i) { el.setAttribute('data-dm-depth', ''); el.style.setProperty('--dm-depth', String((i % 3) * 0.12 - 0.08)); });
    if (layers.length && !reducedMQ.matches) {
      var ticking = false;
      var update = function () {
        var y = window.scrollY || 0;
        layers.forEach(function (el) { el.style.setProperty('--dm-scroll', (-y * 0.06).toFixed(1) + 'px'); });
        ticking = false;
      };
      window.addEventListener('scroll', function () {
        if (!ticking) { ticking = true; requestAnimationFrame(update); }
      }, { passive: true });
      update();
    }

    /* Live reduced-motion change: reveal everything, drop tilt/depth */
    reducedMQ.addEventListener && reducedMQ.addEventListener('change', function (e) {
      if (e.matches) items.forEach(function (el) { el.classList.add('dm-in'); });
    });
  } catch (e) { /* motion must never break the site */ }
})();
