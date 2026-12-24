/* NUVEX Site · Homepage parallax engine
   Dependency-free. Transforms only (translate3d); one rAF loop; respects reduced motion,
   tab visibility and viewport intersection. Works on the hero sunset scene and the photo
   stack in the method section, and leaves the static layout intact when JS is off. */
(() => {
  'use strict';
  const scenes = [...document.querySelectorAll('[data-nv-parallax]')];
  if (!scenes.length) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const sizeScale = (scene) => clamp((scene.clientWidth || 0) / 520, 0.55, 1.15);

  const waitForSize = (states) => {
    const tick = () => {
      let pending = false;
      for (const st of states) {
        if (!st.visible || document.hidden || reduce.matches) continue;
        st.x += (st.tx - st.x) * 0.08;
        st.y += (st.ty - st.y) * 0.08;
        st.apply();
        if (Math.abs(st.tx - st.x) > 0.002 || Math.abs(st.ty - st.y) > 0.002) pending = true;
      }
      raf = pending ? requestAnimationFrame(tick) : 0;
    };
    return tick;
  };

  const states = scenes.map((scene) => {
    const layers = [...scene.querySelectorAll('[data-parallax-layer]')].map((el) => ({
      el,
      depth: Number(el.dataset.depth) || 0.5,
      scroll: Number(el.dataset.scroll) || 0
    }));
    const st = {
      scene,
      layers,
      mode: scene.dataset.nvParallax || 'pass',
      x: 0, y: 0, tx: 0, ty: 0,
      visible: true,
      apply: null
    };
    st.apply = () => {
      const rect = scene.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      let p = 0;
      if (st.mode === 'hero') {
        const top = rect.top + window.scrollY;
        const height = Math.max(1, rect.height);
        const start = Math.max(0, top - vh * 0.35);
        const span = Math.max(240, height * 0.85);
        p = clamp((window.scrollY - start) / span, 0, 1);
      } else {
        p = ((vh - rect.top) / (vh + Math.max(1, rect.height)) - 0.5) * 2;
      }
      const s = sizeScale(scene);
      for (const layer of st.layers) {
        const tx = (-st.x * 11 * layer.depth * s).toFixed(2);
        const ty = (st.y * 8 * layer.depth * s + p * layer.scroll * s).toFixed(2);
        layer.el.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      }
    };
    if (finePointer) {
      scene.addEventListener('pointermove', (event) => {
        if (event.pointerType === 'touch' || reduce.matches) return;
        const rect = scene.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        st.tx = clamp(((event.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
        st.ty = clamp(((event.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);
        kick();
      }, { passive: true });
      scene.addEventListener('pointerleave', () => { st.tx = 0; st.ty = 0; kick(); });
    }
    return st;
  });

  let raf = 0;
  const tick = waitForSize(states);
  const kick = () => { if (!raf && !reduce.matches) raf = requestAnimationFrame(tick); };

  const reset = (st) => {
    st.x = st.tx = st.y = st.ty = 0;
    for (const layer of st.layers) layer.el.style.transform = '';
  };

  const sync = () => {
    const off = reduce.matches;
    if (off) {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    }
    for (const st of states) {
      st.scene.classList.toggle('is-parallax-live', !off);
      if (off) reset(st);
      else st.apply();
    }
    if (!off) kick();
  };

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const st = states.find((item) => item.scene === entry.target);
        if (!st) continue;
        st.visible = entry.isIntersecting;
        if (entry.isIntersecting) kick();
      }
    }, { threshold: 0.04 });
    for (const st of states) observer.observe(st.scene);
  }

  window.addEventListener('scroll', kick, { passive: true });
  window.addEventListener('resize', kick, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
  reduce.addEventListener?.('change', sync);
  sync();
})();
