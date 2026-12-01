// Shared three.js stage for the Tourism scenes: renderer, camera, resize,
// render loop, FPS watch, picking and clean disposal.
import * as THREE from 'three';
import { QUALITY_SETTINGS } from './quality';

export { THREE };

export function createStage(container, level = 'medium', { background = 0xcfdbe6, fov = 55 } = {}) {
  const q = QUALITY_SETTINGS[level] || QUALITY_SETTINGS.medium;
  const renderer = new THREE.WebGLRenderer({ antialias: q.antialias, powerPreference: 'high-performance', alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, q.pixelRatio));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = q.shadows;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.className = 'scene-canvas';
  renderer.domElement.setAttribute('tabindex', '0');
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(background);
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.05, 500);

  const frameFns = new Set();
  const listeners = [];
  const clock = new THREE.Clock();
  const fps = { value: 60, frames: 0, time: 0, lowFor: 0, onLow: null };
  let disposed = false;

  const resize = () => {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  // Pause rendering when the tab is hidden to save battery.
  let paused = false;
  const onVis = () => { paused = document.hidden; clock.getDelta(); };
  document.addEventListener('visibilitychange', onVis);

  renderer.setAnimationLoop(() => {
    if (paused || disposed) return;
    const dt = Math.min(clock.getDelta(), 0.1);
    fps.frames++; fps.time += dt;
    if (fps.time >= 1) {
      fps.value = fps.frames / fps.time;
      fps.lowFor = fps.value < 20 ? fps.lowFor + fps.time : 0;
      fps.frames = 0; fps.time = 0;
      if (fps.lowFor >= 5 && fps.onLow) { const cb = fps.onLow; fps.onLow = null; cb(); }
    }
    for (const fn of frameFns) fn(dt);
    renderer.render(scene, camera);
  });

  const on = (target, type, fn, opts) => { target.addEventListener(type, fn, opts); listeners.push(() => target.removeEventListener(type, fn, opts)); };

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  /** Raycast from a client (x, y) against objects. */
  const raycast = (clientX, clientY, objects, recursive = true) => {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    raycaster.far = Infinity;
    return raycaster.intersectObjects(objects, recursive);
  };

  const dispose = () => {
    disposed = true;
    renderer.setAnimationLoop(null);
    ro.disconnect();
    document.removeEventListener('visibilitychange', onVis);
    listeners.forEach((off) => off());
    scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      for (const m of mats) {
        for (const k of Object.keys(m)) if (m[k] && m[k].isTexture) m[k].dispose();
        m.dispose();
      }
    });
    if (scene.environment) scene.environment.dispose?.();
    if (scene.background?.isTexture) scene.background.dispose();
    renderer.dispose();
    renderer.forceContextLoss?.();
    renderer.domElement.remove();
  };

  return {
    THREE, renderer, scene, camera, quality: q, level,
    canvas: renderer.domElement,
    onFrame: (fn) => { frameFns.add(fn); return () => frameFns.delete(fn); },
    on, raycast, resize, dispose, fps,
    get disposed() { return disposed; },
  };
}

/** Soft radial sprite texture used for hotspot markers. */
export function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.25, 'rgba(255,255,255,0.9)');
  gr.addColorStop(0.5, 'rgba(255,255,255,0.35)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Hotspot markers: pulsing sprites, scaled with distance. */
export function createMarkers(stage, color = 0xffc35a) {
  const group = new THREE.Group();
  const tex = glowTexture();
  stage.scene.add(group);
  let time = 0;
  const off = stage.onFrame((dt) => {
    time += dt;
    const pulse = 1 + 0.12 * Math.sin(time * 3);
    for (const s of group.children) {
      const d = s.position.distanceTo(stage.camera.position);
      const base = s.userData.selected ? 1.35 : 1;
      s.scale.setScalar(THREE.MathUtils.clamp(d * 0.035, 0.22, 1.4) * pulse * base);
    }
  });
  return {
    group,
    add(key, position, c = color) {
      const mat = new THREE.SpriteMaterial({ map: tex, color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
      const s = new THREE.Sprite(mat);
      s.position.copy(position);
      s.userData.hotspotKey = key;
      s.renderOrder = 10;
      group.add(s);
      return s;
    },
    select(key) { for (const s of group.children) s.userData.selected = s.userData.hotspotKey === key; },
    dispose() { off(); tex.dispose(); },
  };
}
