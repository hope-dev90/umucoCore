// Demo 1 — Kandt House. Ported from 3d-models/kandt-house/viewer/museum-viewer.js
// into a self-contained module: orbit + first-person walk with collision,
// animated doors, route planning through doorways, roof cut-away, hotspots.
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { THREE, createMarkers } from '../three/core';
import { createWalker } from '../three/walker';

const BASE = '/models/kandt-house';
const SUN_DIR = new THREE.Vector3(0.45, 0.72, 0.55).normalize();
const START = new THREE.Vector3(0, 0, 13.5);
const VIEWS = {
  front: [[0, 6, 36], [0, 2.5, 0]],
  aerial: [[26, 44, 34], [0, 0, 0]],
  verandah: [[7, 2.1, 11.5], [-3, 2.4, 4.5]],
};
const GARDEN_ZONES = ['garden', 'trees', 'flower_beds', 'garden_paths', 'boundary_wall'];

/** Map any picked node to a content key used by the API and challenges. */
function keyFor(o) {
  for (; o; o = o.parent) {
    const ud = o.userData || {};
    if (ud.kind === 'room') return o.name;
    if (ud.kind === 'exhibit') return ud.room || null;
    if (ud.kind === 'zone') {
      if (o.name === 'verandah') return 'verandah';
      if (GARDEN_ZONES.includes(o.name)) return 'garden';
      return 'building';
    }
    if (ud.kind === 'door') return null;
  }
  return null;
}

export async function createKandtHouse({ stage, onSelect, onProgress, onModeChange }) {
  const { scene, camera, renderer, quality: q } = stage;
  scene.background = new THREE.Color(0xcfdbe6);

  const sun = new THREE.DirectionalLight(0xfff1dc, 2.6);
  sun.position.copy(SUN_DIR).multiplyScalar(60);
  if (q.shadows) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(q.shadowMap, q.shadowMap);
    Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 5, far: 140 });
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.04;
  }
  scene.add(sun, sun.target);

  if (q.envMap) {
    new RGBELoader().load(`${BASE}/sky.hdr`, (hdr) => {
      if (stage.disposed) { hdr.dispose(); return; }
      hdr.mapping = THREE.EquirectangularReflectionMapping;
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromEquirectangular(hdr).texture;
      scene.background = hdr;
      scene.backgroundIntensity = 0.85;
      scene.environmentIntensity = 0.9;
      pmrem.dispose();
    });
  } else {
    scene.add(new THREE.HemisphereLight(0xdde8f2, 0x6b5a45, 1.4));
  }

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.minDistance = 2;
  controls.maxDistance = 120;
  const setView = (name) => {
    const [p, t] = VIEWS[name] ?? VIEWS.front;
    camera.position.set(...p);
    controls.target.set(...t);
    controls.update();
  };
  setView('front');

  // ── Load model ───────────────────────────────────────────────────────────
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  // Slow or dropping connections: retry once, then fall back to the lighter model.
  const progress = (e) => { if (e.total) onProgress?.(e.loaded / e.total); };
  const attempts = q.model === 'high' ? ['high', 'high', 'low'] : [q.model, q.model];
  let gltf;
  for (let i = 0; i < attempts.length; i++) {
    try {
      gltf = await loader.loadAsync(`${BASE}/kandt-house-${attempts[i]}.glb`, progress);
      break;
    } catch (err) {
      if (i === attempts.length - 1 || stage.disposed) throw err;
    }
  }
  if (stage.disposed) return { dispose() {} };

  const M = { rooms: [], doors: [], hotspots: [], pickables: [], boxes: null, collisionFloor: null, roof: null, mixer: null };
  const uTime = { value: 0 };
  const sway = (material) => {
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = uTime;
      shader.vertexShader = `uniform float uTime;\n${shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
          float ph = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.23;
        #else
          float ph = 0.0;
        #endif
        float k = clamp((position.y - 1.5) / 6.0, 0.0, 1.0) + clamp(position.y * 1.5, 0.0, 0.25);
        transformed.x += sin(uTime * 1.3 + ph + position.y * 0.6) * 0.045 * k;
        transformed.z += cos(uTime * 1.1 + ph * 1.3 + position.x * 0.5) * 0.03 * k;`)}`;
    };
    material.customProgramCacheKey = () => 'sway';
  };

  const root = gltf.scene;
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  root.traverse((o) => {
    const ud = o.userData || {};
    if (o.name.startsWith('collision_') || ud.kind === 'collision') {
      if (o.isMesh) {
        o.visible = false;
        o.material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
        if (o.name === 'collision_walls') M.boxes = ud.boxes;
        if (o.name === 'collision_floor') M.collisionFloor = o;
      }
      return;
    }
    if (o.isMesh) {
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      o.castShadow = q.shadows && !mats.some((m) => m.transparent);
      o.receiveShadow = q.shadows;
      for (const m of mats) {
        if (m.map) m.map.anisotropy = Math.min(maxAniso, q.pixelRatio > 1 ? 8 : 2);
        if ((m.name === 'foliage' || m.name === 'flowers') && q.vegetation >= 0.7) sway(m);
      }
      // Thin out grass and flowers on low-end devices.
      if (o.isInstancedMesh && q.vegetation < 1 && /grass|flowers/.test(o.name + (o.parent?.name || ''))) {
        o.count = Math.max(1, Math.floor(o.count * q.vegetation));
      }
      if (o.name !== 'garden_ground') M.pickables.push(o);
    }
    if (o.isLight) { o.distance = 9; o.decay = 2; }
    if (ud.kind === 'room') M.rooms.push({ id: o.name, title: ud.title, b: ud.bounds, node: o });
    if (ud.kind === 'door') {
      M.doors.push({
        name: o.name, from: ud.from_room, to: ud.to_room,
        c: new THREE.Vector3(...ud.center), n: new THREE.Vector3(...(ud.normal || [0, 0, 1])),
        clipOpen: ud.clip_open, clipClose: ud.clip_close, open: false,
      });
    }
    if (ud.kind === 'hotspot') M.hotspots.push({ node: o, type: ud.hotspot, title: ud.title, room: ud.room, door: ud.door });
  });
  M.roof = root.getObjectByName('roof');
  const ground = root.getObjectByName('garden_ground');
  if (ground) ground.castShadow = false;
  scene.add(root);
  root.updateMatrixWorld(true);

  M.mixer = new THREE.AnimationMixer(root);
  for (const d of M.doors) {
    const co = gltf.animations.find((a) => a.name === d.clipOpen);
    const cc = gltf.animations.find((a) => a.name === d.clipClose);
    if (!co || !cc) continue;
    d.aOpen = M.mixer.clipAction(co);
    d.aClose = M.mixer.clipAction(cc);
    for (const a of [d.aOpen, d.aClose]) { a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; }
  }
  const house = new THREE.Box3().setFromObject(root.getObjectByName('house_exterior'));
  const verandahBox = new THREE.Box3().setFromObject(root.getObjectByName('verandah'));

  // ── Walking ──────────────────────────────────────────────────────────────
  const down = new THREE.Vector3(0, -1, 0);
  const ray = new THREE.Raycaster();
  const tmp = new THREE.Vector3();
  const floorAt = (x, z, fromY) => {
    if (!M.collisionFloor) return 0;
    ray.set(tmp.set(x, fromY, z), down);
    ray.far = 30;
    const h = ray.intersectObject(M.collisionFloor, false)[0];
    return h ? h.point.y : null;
  };
  const walker = createWalker(stage, { boxes: M.boxes, floorAt });

  const openDoor = (d) => { if (d.open || !d.aOpen) return; d.aClose.stop(); d.aOpen.reset().play(); d.open = true; };
  const closeDoor = (d) => { if (!d.open || !d.aClose) return; d.aOpen.stop(); d.aClose.reset().play(); d.open = false; };
  const autoDoors = () => {
    const p = walker.player.pos;
    const ahead = walker.travelPoints;
    for (const d of M.doors) {
      const dist = Math.hypot(p.x - d.c.x, p.z - d.c.z);
      const onRoute = ahead.some((pt) => Math.hypot(pt.x - d.c.x, pt.z - d.c.z) < 1.6);
      if (dist < 2.3 || (onRoute && dist < 4)) openDoor(d);
      else if (dist > 5 && d.open) closeDoor(d);
    }
  };

  const roomAt = (x, z) => {
    for (const r of M.rooms) if (x >= r.b[0] - 0.05 && x <= r.b[2] + 0.05 && z >= r.b[1] - 0.05 && z <= r.b[3] + 0.05) return r.id;
    return 'outside';
  };
  const outdoorDetour = (a, b) => {
    const fx = house.max.x + 0.4;
    const fz0 = house.min.z - 0.3;
    const fz1 = verandahBox.max.z + 0.3;
    let crosses = false;
    for (let t = 0; t <= 1 && !crosses; t += 0.02) {
      const x = a.x + (b.x - a.x) * t;
      const z = a.z + (b.z - a.z) * t;
      crosses = Math.abs(x) < fx && z > fz0 && z < fz1;
    }
    if (!crosses) return [];
    const X = house.max.x + 2.4;
    const Z0 = house.min.z - 1.6;
    const Z1 = verandahBox.max.z + 2.3;
    const zc = (house.min.z + verandahBox.max.z) / 2;
    const sx = Math.sign(a.x + b.x) || 1;
    const za = a.z < zc ? Z0 : Z1;
    const zb = b.z < zc ? Z0 : Z1;
    const pts = [new THREE.Vector3(sx * X, 0, za)];
    if (za !== zb) pts.push(new THREE.Vector3(sx * X, 0, zb));
    return pts;
  };
  const plan = (start, target) => {
    const sRoom = roomAt(start.x, start.z);
    const tRoom = roomAt(target.x, target.z);
    const prev = new Map([[sRoom, null]]);
    const queue = [sRoom];
    while (queue.length) {
      const r = queue.shift();
      if (r === tRoom) break;
      const nb = M.doors.filter((d) => d.from === r || d.to === r).sort((a, b) => a.c.distanceToSquared(start) - b.c.distanceToSquared(start));
      for (const d of nb) {
        const o = d.from === r ? d.to : d.from;
        if (!prev.has(o)) { prev.set(o, { d, from: r }); queue.push(o); }
      }
    }
    const steps = [];
    for (let r = tRoom; prev.get(r); r = prev.get(r).from) steps.unshift(prev.get(r));
    const pts = [];
    let cur = start.clone();
    for (const { d, from } of steps) {
      const toward = d.from === from ? 1 : -1;
      const off = (side) => (side === 'outside' ? 1.8 : 0.9);
      const a = d.c.clone().addScaledVector(d.n, -toward * off(from));
      const b = d.c.clone().addScaledVector(d.n, toward * off(from === d.from ? d.to : d.from));
      const frontPath = new THREE.Vector3(d.c.x, 0, verandahBox.max.z + 2.0);
      if (from === 'outside') {
        const via = d.name === 'entrance_door' ? frontPath : a;
        pts.push(...outdoorDetour(cur, via));
        if (d.name === 'entrance_door') pts.push(frontPath);
      }
      pts.push(a, d.c.clone(), b);
      cur = b;
      if (from !== 'outside' && (d.from === 'outside' || d.to === 'outside') && d.name === 'entrance_door') { pts.push(frontPath); cur = frontPath; }
    }
    if (tRoom === 'outside') pts.push(...outdoorDetour(cur, target));
    pts.push(target.clone());
    return pts;
  };

  // ── Modes ────────────────────────────────────────────────────────────────
  let mode = 'orbit';
  let tween = null;
  const setMode = (m) => {
    mode = m;
    controls.enabled = m === 'orbit';
    walker.enable(m === 'walk');
    if (m === 'walk' && !walker.travelling && !tween) walker.place(START, 0);
    if (m === 'orbit') { tween = null; setView('front'); }
    onModeChange?.(m);
  };

  // ── Hotspots ─────────────────────────────────────────────────────────────
  const markers = createMarkers(stage);
  const HOT_COLORS = { room: 0xffc35a, door: 0x6fd3ff, outdoor: 0x8ee07a };
  const hotspotKey = (h) => {
    if (h.type === 'room') return h.room;
    if (h.type === 'outdoor') return h.node.name === 'hotspot_verandah' ? 'verandah' : 'garden';
    return null;
  };
  for (const h of M.hotspots) {
    const p = new THREE.Vector3();
    h.node.getWorldPosition(p);
    h.pos = p.clone();
    p.y += h.type === 'door' ? 1.25 : 1.0;
    h.key = hotspotKey(h);
    const s = markers.add(h.node.name, p, HOT_COLORS[h.type] ?? 0xffffff);
    s.userData.hotspot = h;
  }

  const select = (key, label) => {
    if (!key) return;
    const room = M.rooms.find((r) => r.id === key);
    markers.select(M.hotspots.find((h) => h.key === key)?.node.name);
    onSelect?.({ key, label: label || room?.title || key });
  };

  const goToHotspot = (h) => {
    const target = h.pos.clone();
    const begin = () => {
      walker.travelTo(plan(walker.player.pos, target), () => select(h.key, h.title));
    };
    if (mode === 'orbit') {
      const start = h.room === 'outside' && h.type === 'outdoor' ? target.clone() : START.clone();
      const fromPos = camera.position.clone();
      const fromQ = camera.quaternion.clone();
      walker.place(start, 0);
      mode = 'walk';
      controls.enabled = false;
      onModeChange?.('walk');
      const toQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(walker.player.pitch, walker.player.yaw, 0, 'YXZ'));
      const toPos = walker.player.pos.clone().add(new THREE.Vector3(0, 1.65, 0));
      tween = { t: 0, dur: 1.4, fromPos, fromQ, toPos, toQ, then: () => { walker.enable(true); begin(); } };
    } else {
      begin();
    }
    if (h.key) select(h.key, h.title);
  };

  // ── Picking ──────────────────────────────────────────────────────────────
  const isVisible = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  const hotspotAt = (x, y) => {
    const hits = stage.raycast(x, y, markers.group.children, false);
    if (!hits.length) return null;
    const solid = stage.raycast(x, y, M.pickables.filter((o) => isVisible(o)), false)[0];
    return !solid || hits[0].distance < solid.distance + 0.3 ? hits[0].object.userData.hotspot : null;
  };
  const down2 = { x: 0, y: 0 };
  stage.on(stage.canvas, 'pointerdown', (e) => { down2.x = e.clientX; down2.y = e.clientY; });
  stage.on(stage.canvas, 'click', (e) => {
    if (Math.hypot(e.clientX - down2.x, e.clientY - down2.y) > 6) return;
    const h = hotspotAt(e.clientX, e.clientY);
    if (h) { goToHotspot(h); return; }
    const hit = stage.raycast(e.clientX, e.clientY, M.pickables, false).find((x) => isVisible(x.object) && !x.object.material?.transparent);
    const key = hit ? keyFor(hit.object) : null;
    if (key) select(key);
  });
  stage.on(stage.canvas, 'pointermove', (e) => {
    if (e.buttons || e.pointerType !== 'mouse') return;
    stage.canvas.style.cursor = hotspotAt(e.clientX, e.clientY) ? 'pointer' : '';
  });

  // ── Loop ─────────────────────────────────────────────────────────────────
  const offFrame = stage.onFrame((dt) => {
    uTime.value += dt;
    if (tween) {
      tween.t += dt / tween.dur;
      const k = tween.t >= 1 ? 1 : 0.5 - 0.5 * Math.cos(Math.PI * tween.t);
      camera.position.lerpVectors(tween.fromPos, tween.toPos, k);
      camera.quaternion.slerpQuaternions(tween.fromQ, tween.toQ, k);
      if (tween.t >= 1) { const then = tween.then; tween = null; then?.(); }
    } else if (mode === 'walk') {
      walker.update(dt);
      autoDoors();
    } else {
      controls.update();
    }
    M.mixer.update(dt);
  });

  if (import.meta.env?.DEV) window.__kandtDebug = { camera, controls, renderer, scene, markers };   // dev-only, for checking views
  onProgress?.(1);
  onSelect?.({ key: 'building', auto: true });

  return {
    modes: ['orbit', 'walk'],
    get mode() { return mode; },
    setMode,
    hotspots: M.hotspots.filter((h) => h.key && h.type !== 'door').map((h) => ({ key: h.key, label: h.title, name: h.node.name })),
    goTo(name) { const h = M.hotspots.find((x) => x.node.name === name || x.key === name); if (h) goToHotspot(h); },
    reset() {
      walker.stop(); tween = null;
      M.doors.forEach(closeDoor);
      if (M.roof && !M.roof.visible) M.roof.visible = true;
      if (mode === 'walk') walker.place(START, 0); else setView('front');
    },
    toggleRoof() { if (!M.roof) return true; M.roof.visible = !M.roof.visible; return M.roof.visible; },
    setView,
    views: Object.keys(VIEWS),
    setJoystick: (x, y) => walker.setJoystick(x, y),
    roomAt: () => roomAt(walker.player.pos.x, walker.player.pos.z),
    dispose() { offFrame(); markers.dispose(); controls.dispose(); M.mixer.stopAllAction(); if (import.meta.env?.DEV) delete window.__kandtDebug; },
  };
}
