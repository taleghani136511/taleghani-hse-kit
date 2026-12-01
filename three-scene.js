import * as THREE from './libs/three.module.min.js';
import { GLTFLoader } from './libs/GLTFLoader.js';

const hero = document.querySelector('.hardhat-hero');
const canvas = document.getElementById('hardhat-canvas');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const loader = new GLTFLoader();
let renderer;
let camera;
let scene;
let model;
let animationFrame = 0;
let pointerX = 0;
let pointerY = 0;
let baseRotation = 0;
let initialized = false;

function makeStudioEnvironment() {
  // A small procedural studio preset keeps the static site self-contained.
  const environmentPreset = 'studio';
  const source = document.createElement('canvas');
  source.width = 512;
  source.height = 256;
  const context = source.getContext('2d');
  const gradient = context.createLinearGradient(0, 0, 512, 256);
  gradient.addColorStop(0, '#fff7d6');
  gradient.addColorStop(.35, '#ffd8c4');
  gradient.addColorStop(.7, '#f7b9d4');
  gradient.addColorStop(1, '#fff1c4');
  context.fillStyle = gradient;
  context.fillRect(0, 0, source.width, source.height);
  context.fillStyle = 'rgba(255,255,255,.8)';
  context.fillRect(45, 25, 82, 150);
  context.fillRect(225, 8, 74, 180);
  context.fillRect(405, 42, 62, 138);
  const texture = new THREE.CanvasTexture(source);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.userData.preset = environmentPreset;
  return texture;
}

function makeContactShadows() {
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 128;
  const context = shadowCanvas.getContext('2d');
  const shadow = context.createRadialGradient(128, 64, 8, 128, 64, 128);
  shadow.addColorStop(0, 'rgba(92, 42, 27, .38)');
  shadow.addColorStop(.55, 'rgba(92, 42, 27, .16)');
  shadow.addColorStop(1, 'rgba(92, 42, 27, 0)');
  context.fillStyle = shadow;
  context.fillRect(0, 0, 256, 128);
  const texture = new THREE.CanvasTexture(shadowCanvas);
  const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 1.55), material);
  plane.rotation.x = -Math.PI / 2;
  plane.position.y = -1.1;
  plane.position.z = .12;
  plane.name = 'ContactShadows';
  return plane;
}

function fitModel(object) {
  const bounds = new THREE.Box3().setFromObject(object);
  const center = bounds.getCenter(new THREE.Vector3());
  const size = bounds.getSize(new THREE.Vector3());
  const largest = Math.max(size.x, size.y, size.z) || 1;
  const scale = 2.45 / largest;
  object.scale.setScalar(scale);
  object.position.sub(center.multiplyScalar(scale));
  const fitted = new THREE.Box3().setFromObject(object);
  const fittedCenter = fitted.getCenter(new THREE.Vector3());
  object.position.x -= fittedCenter.x;
  object.position.y -= fittedCenter.y;
  object.position.z -= fittedCenter.z;
  object.position.y = -.08;
}

function setCanvasSize() {
  if (!renderer || !camera || !canvas) return;
  const bounds = canvas.getBoundingClientRect();
  const width = Math.max(1, Math.round(bounds.width));
  const height = Math.max(1, Math.round(bounds.height));
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

function render(time = 0) {
  if (!renderer || !scene || !camera || !model) return;
  if (!reducedMotion.matches) {
    baseRotation = window.scrollY * .00115;
    model.rotation.y = baseRotation + pointerX * .16;
    model.rotation.x = pointerY * .055;
    model.position.y = -.08 + Math.sin(time * .0012) * .025;
  }
  renderer.render(scene, camera);
  animationFrame = requestAnimationFrame(render);
}

function fallback(message = 'نمایش تصویری فعال است') {
  if (hero) {
    hero.classList.remove('is-loaded');
    const status = hero.querySelector('[data-hardhat-status]');
    if (status) status.textContent = message;
  }
  if (animationFrame) cancelAnimationFrame(animationFrame);
  if (renderer) renderer.dispose();
}

function init() {
  if (initialized || !hero || !canvas || !window.WebGLRenderingContext) {
    fallback('برای این دستگاه، تصویر ثابت نمایش داده می‌شود');
    return;
  }
  initialized = true;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    scene = new THREE.Scene();
    scene.environment = makeStudioEnvironment();
    camera = new THREE.PerspectiveCamera(31, 1, .1, 100);
    camera.position.set(0, .18, 4.35);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.AmbientLight(0xfff0cf, 1.7));
    const key = new THREE.DirectionalLight(0xffffff, 3.2);
    key.position.set(-3.5, 5, 4.5);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xffa78e, 2.2);
    rim.position.set(3.5, 2.5, -3);
    scene.add(rim);
    scene.add(makeContactShadows());

    loader.load('public/models/hardhat.glb', (gltf) => {
      model = gltf.scene;
      model.traverse((object) => {
        if (!object.isMesh) return;
        object.castShadow = true;
        object.receiveShadow = true;
        if (object.material) {
          object.material.envMapIntensity = 1.35;
          object.material.roughness = Math.max(object.material.roughness ?? .5, .28);
        }
      });
      fitModel(model);
      scene.add(model);
      hero.classList.add('is-loaded');
      const status = hero.querySelector('[data-hardhat-status]');
      if (status) status.textContent = 'مدل سه‌بعدی آماده است';
      setCanvasSize();
      render();
    }, undefined, () => fallback('مدل سه‌بعدی در دسترس نیست؛ تصویر ثابت نمایش داده می‌شود'));

    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      fallback('نمایش سه‌بعدی در این مرورگر فعال نیست');
    }, { once: true });
    window.addEventListener('resize', setCanvasSize, { passive: true });
    window.addEventListener('scroll', () => { if (!reducedMotion.matches) baseRotation = window.scrollY * .00115; }, { passive: true });
    hero.addEventListener('pointermove', (event) => {
      if (reducedMotion.matches) return;
      const bounds = hero.getBoundingClientRect();
      pointerX = (event.clientX - bounds.left) / bounds.width * 2 - 1;
      pointerY = (event.clientY - bounds.top) / bounds.height * 2 - 1;
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { pointerX = 0; pointerY = 0; }, { passive: true });
    reducedMotion.addEventListener?.('change', () => { if (model) model.rotation.x = 0; });
  } catch (error) {
    console.warn('Hard hat scene fallback:', error);
    fallback('نمایش تصویری فعال است');
  }
}

init();
