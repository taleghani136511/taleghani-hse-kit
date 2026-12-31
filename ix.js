(() => {
  const header = document.querySelector('.ix-header');
  const onScroll = () => header?.classList.toggle('is-scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, {passive: true}); onScroll();

  const burger = document.querySelector('.ix-burger');
  const nav = document.getElementById('ix-nav');
  const setOpen = open => { burger?.setAttribute('aria-expanded', String(open)); burger?.setAttribute('aria-label', open ? 'بستن فهرست' : 'باز کردن فهرست'); nav?.classList.toggle('open', open); };
  burger?.addEventListener('click', () => setOpen(burger.getAttribute('aria-expanded') !== 'true'));
  nav?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const items = document.querySelectorAll('.ix-card,.ix-step,.ix-split-media,.ix-split>div,.ix-ai,.ix-head,.ix-contact,.ix-badge');
  if (!reduce && 'IntersectionObserver' in window) {
    items.forEach((el, i) => { el.classList.add('ix-reveal'); el.style.transitionDelay = `${(i % 3) * 70}ms`; });
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), {threshold: .12});
    items.forEach(el => io.observe(el));
  }
})();
