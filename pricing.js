(() => {
  // Team size: highlight the fitting plan
  const sizeBtns = [...document.querySelectorAll('.px-size button')];
  const plans = Object.fromEntries([...document.querySelectorAll('.px-plan')].map(p => [p.dataset.plan, p]));
  const fit = { s: 'free', m: 'pro', l: 'ent' };
  const applySize = size => {
    sizeBtns.forEach(b => b.setAttribute('aria-checked', String(b.dataset.size === size)));
    Object.values(plans).forEach(p => p.classList.remove('is-focus', 'is-dim'));
    if (size === 'l') plans.free?.classList.add('is-dim');
    plans[fit[size]]?.classList.add('is-focus');
  };
  sizeBtns.forEach(b => b.addEventListener('click', () => applySize(b.dataset.size)));

  // Billing toggle: small price flip
  document.querySelectorAll('input[name=billing]').forEach(r => r.addEventListener('change', () => {
    const b = r.closest('.px-opt').querySelector('b');
    b.classList.remove('px-price-flip'); void b.offsetWidth; b.classList.add('px-price-flip');
  }));

  // Reveal on scroll
  const items = document.querySelectorAll('.px-plan,.px-card,.px-ind,.px-ai,.px-table-wrap,.px-faq details,.px-site-card,.px-h2');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    items.forEach((el, i) => { el.classList.add('px-reveal'); el.style.transitionDelay = `${(i % 3) * 80}ms`; });
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: .12 });
    items.forEach(el => io.observe(el));
  }
})();
