import * as THREE from './libs/three.module.min.js';
import { GLTFLoader } from './libs/GLTFLoader.js';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const desktop = window.matchMedia('(min-width: 701px)');
const loader = new GLTFLoader();
const prefersStatic = () => reducedMotion.matches || !desktop.matches || !window.WebGLRenderingContext;

const COLORS = {
  paper: 0xfffdf9,
  warm: 0xfff2cf,
  peach: 0xffd2bb,
  mint: 0xd9f3ed,
  shadow: 'rgba(39, 36, 53, .28)'
};

function makeEnvironment() {
  const source = document.createElement('canvas');
  source.width = 512;
  source.height = 256;
  const context = source.getContext('2d');
  const gradient = context.createLinearGradient(0, 0, 512, 256);
  gradient.addColorStop(0, '#fff8d7');
  gradient.addColorStop(.38, '#ffd8bd');
  gradient.addColorStop(.72, '#d6f0eb');
  gradient.addColorStop(1, '#f0e8ff');
  context.fillStyle = gradient;
  context.fillRect(0, 0, source.width, source.height);
  context.fillStyle = 'rgba(255,255,255,.74)';
  context.fillRect(42, 24, 86, 150);
  context.fillRect(225, 8, 76, 180);
  context.fillRect(405, 42, 64, 138);
  const texture = new THREE.CanvasTexture(source);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makeSoftShadow(size = 2.8) {
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 128;
  const context = shadowCanvas.getContext('2d');
  const shadow = context.createRadialGradient(128, 64, 6, 128, 64, 128);
  shadow.addColorStop(0, COLORS.shadow);
  shadow.addColorStop(.55, 'rgba(39, 36, 53, .12)');
  shadow.addColorStop(1, 'rgba(39, 36, 53, 0)');
  context.fillStyle = shadow;
  context.fillRect(0, 0, 256, 128);
  const texture = new THREE.CanvasTexture(shadowCanvas);
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size * .5),
    new THREE.MeshBasicMaterial({map: texture, transparent: true, depthWrite: false})
  );
  plane.rotation.x = -Math.PI / 2;
  plane.position.y = -1.08;
  plane.position.z = .12;
  return plane;
}

function prepareModel(object, targetSize = 2.45) {
  const bounds = new THREE.Box3().setFromObject(object);
  const center = bounds.getCenter(new THREE.Vector3());
  const size = bounds.getSize(new THREE.Vector3());
  const largest = Math.max(size.x, size.y, size.z) || 1;
  const scale = targetSize / largest;
  object.scale.setScalar(scale);
  object.position.sub(center.multiplyScalar(scale));
  const fitted = new THREE.Box3().setFromObject(object);
  const fittedCenter = fitted.getCenter(new THREE.Vector3());
  object.position.sub(fittedCenter);
  object.position.y = -.08;
  object.traverse((part) => {
    if (!part.isMesh) return;
    part.castShadow = true;
    part.receiveShadow = true;
    const materials = Array.isArray(part.material) ? part.material : [part.material];
    materials.forEach((material) => {
      if (!material) return;
      material.envMapIntensity = 1.2;
      if ('roughness' in material) material.roughness = Math.max(material.roughness ?? .5, .3);
    });
  });
  return object;
}

function setRendererSize(renderer, camera, canvas) {
  const bounds = canvas.getBoundingClientRect();
  const width = Math.max(1, Math.round(bounds.width));
  const height = Math.max(1, Math.round(bounds.height));
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

function configureRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  return renderer;
}

function configureScene() {
  const scene = new THREE.Scene();
  scene.environment = makeEnvironment();
  scene.background = new THREE.Color(COLORS.paper);
  scene.add(new THREE.HemisphereLight(0xfff4d9, 0xded8ed, 2.2));
  const key = new THREE.DirectionalLight(0xffffff, 3.2);
  key.position.set(-3.5, 5, 4.5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffa88c, 2.1);
  rim.position.set(3.5, 2.5, -3);
  scene.add(rim);
  return scene;
}

function setStatus(root, text) {
  root?.querySelector('[data-hardhat-status], [data-model-status]')?.replaceChildren(document.createTextNode(text));
}

function loadAsset(path, onReady, onError) {
  loader.load(path, (gltf) => onReady(gltf.scene), undefined, onError);
}

function startHero() {
  const hero = document.querySelector('.hardhat-hero');
  const canvas = document.getElementById('hardhat-canvas');
  if (!hero || !canvas || prefersStatic()) {
    setStatus(hero, 'تصویر ثابت برای این دستگاه فعال است');
    return null;
  }
  let renderer;
  let frame;
  const scene = configureScene();
  const camera = new THREE.PerspectiveCamera(31, 1, .1, 100);
  camera.position.set(0, .18, 4.35);
  camera.lookAt(0, 0, 0);
  scene.add(makeSoftShadow(3.1));
  const rig = new THREE.Group();
  scene.add(rig);
  let model;
  let pointerX = 0;
  let pointerY = 0;
  let baseRotation = 0;
  try {
    renderer = configureRenderer(canvas);
    setRendererSize(renderer, camera, canvas);
    loadAsset('public/models/hardhat.glb', (asset) => {
      model = prepareModel(asset, 2.45);
      rig.add(model);
      hero.classList.add('is-loaded');
      document.documentElement.classList.add('webgl-ready');
      setStatus(hero, 'مدل سه‌بعدی آماده است');
      window.dispatchEvent(new CustomEvent('hse:scene-ready'));
    }, () => setStatus(hero, 'مدل در دسترس نیست؛ تصویر ثابت نمایش داده می‌شود'));

    const render = (time = 0) => {
      if (model && !reducedMotion.matches) {
        model.rotation.y = baseRotation + pointerX * .16;
        model.rotation.x = pointerY * .055;
        model.position.y = -.08 + Math.sin(time * .0012) * .025;
      }
      renderer.render(scene, camera);
      frame = requestAnimationFrame(render);
    };
    render();
    const resize = () => setRendererSize(renderer, camera, canvas);
    const onScroll = () => { if (!reducedMotion.matches) baseRotation = window.scrollY * .00115; };
    const onPointerMove = (event) => {
      if (reducedMotion.matches) return;
      const bounds = hero.getBoundingClientRect();
      pointerX = (event.clientX - bounds.left) / bounds.width * 2 - 1;
      pointerY = (event.clientY - bounds.top) / bounds.height * 2 - 1;
    };
    window.addEventListener('resize', resize, {passive:true});
    window.addEventListener('scroll', onScroll, {passive:true});
    hero.addEventListener('pointermove', onPointerMove, {passive:true});
    hero.addEventListener('pointerleave', () => { pointerX = 0; pointerY = 0; }, {passive:true});
    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      cancelAnimationFrame(frame);
      renderer.dispose();
      setStatus(hero, 'نمایش سه‌بعدی در این مرورگر فعال نیست');
    }, {once:true});
    return {scene, camera, rig, renderer};
  } catch (error) {
    console.warn('Hero scene fallback:', error);
    setStatus(hero, 'تصویر ثابت فعال است');
    return null;
  }
}

function startProductScene(card) {
  const canvas = card.querySelector('[data-model-canvas]');
  const path = card.dataset.modelPath;
  if (!canvas || !path || prefersStatic()) return;
  const renderer = configureRenderer(canvas);
  const scene = configureScene();
  const camera = new THREE.PerspectiveCamera(32, 1, .1, 100);
  camera.position.set(0, .15, 4.2);
  camera.lookAt(0, 0, 0);
  scene.add(makeSoftShadow(2.7));
  const rig = new THREE.Group();
  scene.add(rig);
  setRendererSize(renderer, camera, canvas);
  let model;
  let frame;
  loadAsset(path, (asset) => {
    model = prepareModel(asset, Number(card.dataset.modelSize) || 2.25);
    rig.add(model);
    card.classList.add('is-loaded');
    setStatus(card, 'مدل GLB آماده است');
  }, () => setStatus(card, 'رندر سبک محصول فعال است'));
  const render = (time = 0) => {
    if (model && !reducedMotion.matches) model.rotation.y += .003;
    renderer.render(scene, camera);
    frame = requestAnimationFrame(render);
  };
  render();
  window.addEventListener('resize', () => setRendererSize(renderer, camera, canvas), {passive:true});
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    cancelAnimationFrame(frame);
    renderer.dispose();
    card.classList.remove('is-loaded');
    setStatus(card, 'رندر سبک محصول فعال است');
  }, {once:true});
}

const heroScene = startHero();
window.hseScene = heroScene ? {
  ...heroScene,
  setStage(stage) {
    document.body.dataset.sceneStage = stage || '';
  },
  triggersReady: false
} : null;

if (!prefersStatic()) {
  const productCards = [...document.querySelectorAll('[data-model-path]')];
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, instance) => {
      entries.filter((entry) => entry.isIntersecting).forEach((entry) => {
        startProductScene(entry.target);
        instance.unobserve(entry.target);
      });
    }, {rootMargin: '220px 0px'});
    productCards.forEach((card) => observer.observe(card));
  } else {
    productCards.forEach(startProductScene);
  }
}

reducedMotion.addEventListener?.('change', () => {
  if (reducedMotion.matches) document.documentElement.classList.remove('webgl-ready');
});
