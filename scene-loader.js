'use strict';
(() => {
  const loadScene = () => import('./three-scene.js').catch(() => {
    document.querySelector('.hardhat-hero')?.classList.remove('is-loaded');
  });
  if ('requestIdleCallback' in window) requestIdleCallback(loadScene, { timeout: 1200 });
  else window.setTimeout(loadScene, 80);
})();
