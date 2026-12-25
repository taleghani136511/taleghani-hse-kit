/* Homepage photo parallax: scroll moves the camera down; no zoom. */
(() => {
  'use strict';
  const box = document.getElementById('nv-photo-parallax');
  if (!box) return;
  const stage = box.querySelector('.nv-photo-stage');
  const header = document.querySelector('.ix-header');
  const layer = (name) => box.querySelector(`[data-pp="${name}"]`);
  const sky = layer('sky'), brand = layer('brand'), city = layer('city'), front = layer('front');
  const steps = [...box.querySelectorAll('.nv-photo-steps li')];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const move = (el, y) => el.setAttribute('transform', `translate(0 ${y.toFixed(2)})`);
  let current = 0, raf = 0;

  const draw = (p) => {
    const c = p * 344;
    move(sky, -c * .85); move(brand, 520 + p * 520 - c);
    move(city, -c + (c - 172) * .1); move(front, -c);
  };

  const frame = () => {
    const top = header ? header.offsetHeight : 0;
    box.style.setProperty('--top', `${top}px`);
    const all = clamp((top - box.getBoundingClientRect().top) / Math.max(1, box.offsetHeight - stage.offsetHeight));
    const target = clamp(all / .6);
    current += (target - current) * .12;
    draw(current);
    steps.forEach((li, i) => li.classList.toggle('on', all > .64 + i * .12));
    raf = Math.abs(target - current) > .001 ? requestAnimationFrame(frame) : 0;
  };
  const kick = () => { if (!raf && !reduce.matches) raf = requestAnimationFrame(frame); };

  const sync = () => {
    box.classList.toggle('is-still', reduce.matches);
    if (reduce.matches) {
      if (raf) cancelAnimationFrame(raf);
      raf = 0; current = 0; draw(0);
      steps.forEach((li) => li.classList.add('on'));
    } else kick();
  };

  window.addEventListener('scroll', kick, { passive: true });
  window.addEventListener('resize', kick, { passive: true });
  reduce.addEventListener?.('change', sync);
  draw(0);
  sync();
})();
