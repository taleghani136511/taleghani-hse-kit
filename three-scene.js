import * as THREE from './libs/three.module.min.js';

const desktopMotion = window.matchMedia('(min-width: 721px) and (prefers-reduced-motion: no-preference)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const root = document.body;
const wrap = document.getElementById('sceneWrap');
const canvas = document.getElementById('helmetCanvas');
const targets = new Map([...document.querySelectorAll('[data-scene-target]')].map(node => [node.dataset.sceneTarget, node]));
let renderer = null;
let camera = null;
let scene = null;
let rig = null;
let shader = null;
let activeStage = null;
let positionFrame = 0;
const cleanup = [];

function disposeScene() {
  scene?.traverse(object => {
    object.geometry?.dispose();
    if (!object.material) return;
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    materials.forEach(material => {
      Object.values(material).forEach(value => { if (value?.isTexture) value.dispose(); });
      material.dispose();
    });
  });
  scene?.environment?.dispose();
}

function useFallback() {
  activeStage = null;
  root.classList.remove('webgl-ready', 'scene-active');
  root.classList.add('scene-disabled');
  if (positionFrame) cancelAnimationFrame(positionFrame);
  positionFrame = 0;
  cleanup.splice(0).forEach(remove => remove());
  delete window.hseScene;
  if (renderer) {
    renderer.setAnimationLoop(null);
    disposeScene();
    renderer.dispose();
    renderer = null;
  }
  camera = null;
  scene = null;
  rig = null;
  shader = null;
  if (wrap) wrap.style.opacity = '0';
}

function makeEnvironment() {
  const paint = document.createElement('canvas');
  paint.width = 512;
  paint.height = 256;
  const context = paint.getContext('2d');
  const gradient = context.createLinearGradient(0, 0, 0, 256);
  gradient.addColorStop(0, '#fffaf0');
  gradient.addColorStop(.42, '#dde9ff');
  gradient.addColorStop(.67, '#55566d');
  gradient.addColorStop(1, '#fff4d2');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 512, 256);
  context.fillStyle = '#fff';
  context.fillRect(40, 30, 70, 120);
  context.fillRect(215, 15, 82, 148);
  context.fillRect(395, 55, 66, 100);
  const texture = new THREE.CanvasTexture(paint);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makeHelmet(material) {
  const helmet = new THREE.Group();
  const profile = [
    new THREE.Vector2(.91, -.03), new THREE.Vector2(1.00, .015), new THREE.Vector2(.94, .09),
    new THREE.Vector2(.82, .29), new THREE.Vector2(.67, .48), new THREE.Vector2(.45, .66),
    new THREE.Vector2(.22, .78), new THREE.Vector2(0, .81)
  ];
  const shell = new THREE.Mesh(new THREE.LatheGeometry(profile, 64), material);
  helmet.add(shell);
  const brim = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), material);
  brim.scale.set(1.08, .075, .47);
  brim.position.set(0, -.01, .48);
  helmet.add(brim);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(.91, .045, 10, 64), material);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = .015;
  helmet.add(rim);
  const ventMaterial = new THREE.MeshStandardMaterial({color:0x6a4a13, roughness:.58, metalness:.05});
  const spineMaterial = new THREE.MeshPhysicalMaterial({color:0xffec86, roughness:.22, clearcoat:.9});
  const spine = new THREE.Mesh(new THREE.BoxGeometry(.065, .045, .76), spineMaterial);
  spine.position.set(0, .58, 0);
  spine.rotation.x = .12;
  helmet.add(spine);
  for (const side of [-1, 1]) {
    const vent = new THREE.Mesh(new THREE.BoxGeometry(.15, .028, .25), ventMaterial);
    vent.position.set(side * .59, .32, -.08);
    vent.rotation.y = side * .18;
    helmet.add(vent);
  }
  helmet.scale.setScalar(.95);
  return helmet;
}

function init() {
  if (!desktopMotion.matches || reducedMotion.matches || !wrap || !canvas || renderer) {
    if (!desktopMotion.matches || reducedMotion.matches) useFallback();
    return;
  }
  try {
    renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true, powerPreference:'high-performance'});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    scene = new THREE.Scene();
    scene.environment = makeEnvironment();
    camera = new THREE.PerspectiveCamera(35, 1, .1, 50);
    camera.position.set(0, .12, 5.2);
    camera.lookAt(0, .12, 0);
    scene.add(new THREE.HemisphereLight(0xfff6dc, 0x524c68, 2));
    const key = new THREE.DirectionalLight(0xffffff, 3.2);
    key.position.set(-3, 5, 5);
    scene.add(key);
    const fill = new THREE.PointLight(0x9bded2, 45, 14);
    fill.position.set(3, 1.5, 3);
    scene.add(fill);

    const helmetMaterial = new THREE.MeshPhysicalMaterial({color:0xffce21, roughness:.2, metalness:.04, clearcoat:1, clearcoatRoughness:.12, envMapIntensity:1.9});
    rig = new THREE.Group();
    const helmet = makeHelmet(helmetMaterial);
    helmet.rotation.set(-.06, -.16, .03);
    helmet.position.y = -.06;
    rig.add(helmet);
    scene.add(rig);

    const uniforms = {
      uTime:{value:0},
      uA:{value:new THREE.Color(0x7457ed)},
      uB:{value:new THREE.Color(0xff6a24)},
      uC:{value:new THREE.Color(0x22b8a7)}
    };
    const backgroundMaterial = new THREE.ShaderMaterial({
      transparent:true,
      depthWrite:false,
      uniforms,
      vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader:`
        varying vec2 vUv;
        uniform float uTime;
        uniform vec3 uA;
        uniform vec3 uB;
        uniform vec3 uC;
        void main() {
          float wave = sin(vUv.x * 3.2 + uTime * .22) * .5 + .5;
          float tide = sin(vUv.y * 3.0 - vUv.x * 2.2 + uTime * .18) * .5 + .5;
          vec3 color = mix(uA, uB, smoothstep(.2, .82, wave));
          color = mix(color, uC, smoothstep(.46, .98, tide) * .42);
          float edge = smoothstep(0.0, .24, vUv.x) * smoothstep(0.0, .22, vUv.y) * smoothstep(0.0, .22, 1.0 - vUv.y);
          gl_FragColor = vec4(color, .19 * edge);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `
    });
    shader = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), backgroundMaterial);
    shader.position.z = -2.1;
    scene.add(shader);

    function resize() {
      if (!renderer || !camera) return;
      const bounds = wrap.getBoundingClientRect();
      const width = Math.max(1, Math.round(bounds.width));
      const height = Math.max(1, Math.round(bounds.height));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }
    function place() {
      positionFrame = 0;
      if (!activeStage || !wrap.isConnected) {
        wrap.style.opacity = '0';
        return;
      }
      const target = targets.get(activeStage);
      if (!target) return;
      const bounds = target.getBoundingClientRect();
      const width = Math.max(1, bounds.width);
      const height = Math.max(1, bounds.height);
      const x = Math.max(8, Math.min(window.innerWidth - width - 8, bounds.left));
      const y = Math.max(78, Math.min(window.innerHeight - height - 20, bounds.top));
      wrap.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
      wrap.style.width = `${Math.round(width)}px`;
      wrap.style.height = `${Math.round(height)}px`;
      wrap.style.opacity = bounds.bottom > 80 && bounds.top < window.innerHeight - 30 ? '1' : '0';
      resize();
    }
    function requestPlace() {
      if (!positionFrame) positionFrame = requestAnimationFrame(place);
    }
    function draw(time = 0) {
      if (!renderer || document.hidden || !activeStage) return;
      if (shader) shader.material.uniforms.uTime.value = time * .001;
      if (rig) rig.rotation.y += .0011;
      renderer.render(scene, camera);
    }
    function syncLoop() {
      if (renderer) renderer.setAnimationLoop(activeStage && !document.hidden ? draw : null);
    }
    function onVisibilityChange() {
      syncLoop();
      if (activeStage && !document.hidden) requestPlace();
    }
    function onContextLost(event) {
      event.preventDefault();
      useFallback();
    }
    function onStage(stage) {
      activeStage = stage || null;
      root.classList.toggle('scene-active', Boolean(activeStage));
      if (activeStage && shader) {
        const palette = {
          hero:[0x7457ed, 0xff6a24, 0x22b8a7],
          services:[0x22b8a7, 0xffce21, 0x7457ed],
          'daily-news':[0xff6a24, 0x7457ed, 0x22b8a7],
          products:[0xffce21, 0x22b8a7, 0xff6a24]
        }[activeStage] || [0x7457ed, 0xff6a24, 0x22b8a7];
        shader.material.uniforms.uA.value.setHex(palette[0]);
        shader.material.uniforms.uB.value.setHex(palette[1]);
        shader.material.uniforms.uC.value.setHex(palette[2]);
      }
      syncLoop();
      requestPlace();
    }

    window.addEventListener('scroll', requestPlace, {passive:true});
    window.addEventListener('resize', requestPlace, {passive:true});
    document.addEventListener('visibilitychange', onVisibilityChange);
    canvas.addEventListener('webglcontextlost', onContextLost, {once:true});
    cleanup.push(
      () => window.removeEventListener('scroll', requestPlace),
      () => window.removeEventListener('resize', requestPlace),
      () => document.removeEventListener('visibilitychange', onVisibilityChange),
      () => canvas.removeEventListener('webglcontextlost', onContextLost)
    );

    root.classList.add('webgl-ready');
    root.classList.remove('scene-disabled');
    window.hseScene = {rig, camera, renderer, setStage:onStage};
    window.dispatchEvent(new CustomEvent('hse:scene-ready'));
    onStage('hero');
  } catch (error) {
    console.warn('3D scene unavailable; using the local static fallback.', error);
    useFallback();
  }
}

desktopMotion.addEventListener?.('change', event => event.matches ? init() : useFallback());
reducedMotion.addEventListener?.('change', event => event.matches ? useFallback() : init());
init();
