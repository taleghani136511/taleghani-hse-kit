/* NUVEX Site · Creative hero stage
   Loads the local Three.js build on idle and renders a restrained procedural
   hard-hat sculpture. The inline SVG behind the canvas stays as the fallback.
   No CDN, no remote fonts, no cookies, no tracking. */
const stage = document.getElementById('nv-hero-stage');
const canvas = document.getElementById('nv-hero-canvas');

if (stage && canvas) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  const init = (THREE) => {
    if (!window.WebGLRenderingContext) return;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch (error) {
      return; // Static SVG fallback remains visible.
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 60);
    camera.position.set(3.15, 2.05, 5.4);
    camera.lookAt(0, 0.15, 0);

    scene.add(new THREE.HemisphereLight(0xdbe9ff, 0x121a24, 1.0));
    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(4, 6, 4.5);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xffc466, 1.1);
    rim.position.set(-4.5, 2.4, -3.2);
    scene.add(rim);
    const fill = new THREE.DirectionalLight(0x7ea6d9, 0.55);
    fill.position.set(-2, 1, 4);
    scene.add(fill);

    const product = new THREE.Group();
    scene.add(product);

    const yellow = new THREE.MeshStandardMaterial({ color: 0xf2a900, roughness: 0.46, metalness: 0.08 });
    const yellowDark = new THREE.MeshStandardMaterial({ color: 0xd99700, roughness: 0.52, metalness: 0.08 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x162333, roughness: 0.55, metalness: 0.18 });
    const metal = new THREE.MeshStandardMaterial({ color: 0x8d9aab, roughness: 0.3, metalness: 0.75 });

    // Dome.
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1.12, 64, 34, 0, Math.PI * 2, 0, Math.PI / 2), yellow);
    dome.scale.set(1.06, 0.94, 1.13);
    product.add(dome);

    // Lower rim of the dome.
    const rimBand = new THREE.Mesh(new THREE.CylinderGeometry(1.19, 1.21, 0.12, 64), yellowDark);
    rimBand.position.y = 0.02;
    product.add(rimBand);

    // Wide brim.
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.54, 0.1, 64), yellow);
    brim.position.y = -0.08;
    brim.scale.set(1.08, 1, 1.18);
    product.add(brim);

    // Central ridge stripe.
    const ridge = new THREE.Mesh(new THREE.TorusGeometry(1.115, 0.058, 16, 64, Math.PI), dark);
    ridge.rotation.y = Math.PI / 2;
    ridge.scale.set(1, 0.94, 1.13);
    ridge.position.y = 0.01;
    product.add(ridge);

    // Front badge ring.
    const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.05, 48), dark);
    badge.rotation.x = Math.PI / 2;
    badge.position.set(0, 0.42, 1.21);
    product.add(badge);
    const badgeInner = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.06, 48), metal);
    badgeInner.rotation.x = Math.PI / 2;
    badgeInner.position.set(0, 0.42, 1.235);
    product.add(badgeInner);

    // Plinth.
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(2.05, 2.2, 0.16, 72),
      new THREE.MeshStandardMaterial({ color: 0x182838, roughness: 0.62, metalness: 0.25 })
    );
    plinth.position.y = -0.55;
    scene.add(plinth);

    product.position.y = 0.22;
    product.rotation.set(0.08, -0.35, 0);

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    let targetX = 0, targetY = 0, x = 0, y = 0, visible = true, raf = 0;
    const started = performance.now();

    const draw = (time) => {
      product.rotation.y = -0.35 + time * 0.14 + x * 0.24;
      product.rotation.x = 0.08 + y * 0.1;
      renderer.render(scene, camera);
    };

    const frame = () => {
      if (!visible || document.hidden) { raf = 0; return; }
      x += (targetX - x) * 0.06;
      y += (targetY - y) * 0.06;
      draw((performance.now() - started) / 1000);
      raf = requestAnimationFrame(frame);
    };

    const startLoop = () => {
      if (reduce.matches || raf || !visible || document.hidden) return;
      raf = requestAnimationFrame(frame);
    };
    const stopLoop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    stage.addEventListener('pointermove', (event) => {
      if (reduce.matches) return;
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetX = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2));
      targetY = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2));
    });
    stage.addEventListener('pointerleave', () => { targetX = 0; targetY = 0; });

    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage);
    else window.addEventListener('resize', resize);
    resize();

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) startLoop(); else stopLoop();
      }, { threshold: 0.05 }).observe(stage);
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopLoop();
      else if (visible) startLoop();
    });
    reduce.addEventListener?.('change', () => {
      if (reduce.matches) { stopLoop(); draw(0.4); }
      else startLoop();
    });

    // First static frame, then reveal the canvas over the SVG fallback.
    draw(reduce.matches ? 0.4 : 0);
    stage.classList.add('is-ready');
    if (!reduce.matches) startLoop();
  };

  const boot = () => {
    import('./libs/three.module.min.js').then(init).catch(() => {
      // Keep the static SVG fallback; never block the page.
    });
  };

  if ('requestIdleCallback' in window) window.requestIdleCallback(boot, { timeout: 1800 });
  else window.setTimeout(boot, 300);
}
