'use strict';
(() => {
  const media = window.matchMedia('(min-width: 721px) and (prefers-reduced-motion: no-preference)');
  let loaded = false;
  const loadScene = () => {
    if (!media.matches || loaded) return;
    loaded = true;
    import('./three-scene.js').catch(() => document.body.classList.add('scene-disabled'));
  };
  loadScene();
  media.addEventListener?.('change', loadScene);
})();
