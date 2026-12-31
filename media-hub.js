'use strict';
(() => {
  // Open a targeted lesson or article disclosure when arriving via an anchor.
  const openHashTarget = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    const target = document.getElementById(id);
    if (target && target.tagName === 'DETAILS') target.open = true;
  };
  openHashTarget();
  window.addEventListener('hashchange', openHashTarget);

  // News category filters. The filter bar stays hidden without JavaScript,
  // so every note remains readable when scripts are unavailable.
  const filterBar = document.querySelector('[data-mh-filters]');
  const grid = document.querySelector('[data-mh-grid]');
  if (!filterBar || !grid) return;
  const buttons = [...filterBar.querySelectorAll('[data-mh-filter]')];
  const articles = [...grid.querySelectorAll('[data-mh-category]')];
  const count = document.querySelector('[data-mh-count]');
  const total = articles.length;
  if (!buttons.length || !total) return;

  const apply = filter => {
    let visible = 0;
    articles.forEach(article => {
      const show = filter === 'all' || article.dataset.mhCategory === filter;
      article.hidden = !show;
      if (show) visible += 1;
    });
    buttons.forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.mhFilter === filter));
    });
    if (count) {
      count.textContent = filter === 'all'
        ? `${total.toLocaleString('fa-IR')} یادداشت تخصصی`
        : `نمایش ${visible.toLocaleString('fa-IR')} از ${total.toLocaleString('fa-IR')} یادداشت`;
    }
  };

  filterBar.hidden = false;
  buttons.forEach(button => {
    button.addEventListener('click', () => apply(button.dataset.mhFilter || 'all'));
  });
  const active = buttons.find(button => button.getAttribute('aria-pressed') === 'true');
  apply(active?.dataset.mhFilter || 'all');
})();
