// Kandt House Museum viewer: orbit mode, first-person walk mode with collision,
// door-aware hotspot navigation, mini floor plan. Runs fully offline (three.js r170
// is bundled in ./viewer). Used by preview.html.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

const EYE = 1.65, RADIUS = 0.28, STEP_UP = 0.42, WALK = 1.9, RUN = 3.6, TRAVEL = 2.1;
const SUN_DIR = new THREE.Vector3(0.45, 0.72, 0.55).normalize();   // matches scripts/make-sky.js
const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const coarse = matchMedia('(pointer: coarse)').matches;

// ---------------------------------------------------------------------------
// Renderer, scene, lighting
// ---------------------------------------------------------------------------
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.5 : 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
$('stage').appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xcfdbe6);
scene.environmentIntensity = 0.9;
const sun = new THREE.DirectionalLight(0xfff1dc, 2.6);
sun.position.copy(SUN_DIR).multiplyScalar(60);
sun.castShadow = true;
const sm = coarse ? 1024 : 2048;
sun.shadow.mapSize.set(sm, sm);
Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 5, far: 140 });
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.04;
sun.shadow.radius = 3;
scene.add(sun, sun.target);

new RGBELoader().load('viewer/env/sky.hdr', (hdr) => {
  hdr.mapping = THREE.EquirectangularReflectionMapping;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromEquirectangular(hdr).texture;
  scene.background = hdr;
  scene.backgroundIntensity = 0.85;
  pmrem.dispose();
});

const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.05, 400);

// Orbit controls — same settings and presets as the Phase 1 preview.
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI * 0.49;
controls.minDistance = 2;
controls.maxDistance = 120;
const VIEWS = {
  front:    [[0, 6, 36], [0, 2.5, 0]],
  side:     [[38, 7, -2], [0, 2.5, -2]],
  aerial:   [[26, 44, 34], [0, 0, 0]],
  verandah: [[7, 2.1, 11.5], [-3, 2.4, 4.5]],
};
function setView(name) {
  const [p, t] = VIEWS[name] ?? VIEWS.front;
  camera.position.set(...p);
  controls.target.set(...t);
  controls.update();
  document.querySelectorAll('[data-view]').forEach((b) => b.classList.toggle('on', b.dataset.view === name));
}

// ---------------------------------------------------------------------------
// Model
// ---------------------------------------------------------------------------
const M = { rooms: [], doors: [], hotspots: [], pickables: [], collisionWalls: null, collisionFloor: null, roof: null, mixer: null, foliage: [] };
const uTime = { value: 0 };

function addSway(material) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uTime;
    shader.vertexShader = 'uniform float uTime;\n' + shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        float ph = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.23;
      #else
        float ph = 0.0;
      #endif
      float k = clamp((position.y - 1.5) / 6.0, 0.0, 1.0) + clamp(position.y * 1.5, 0.0, 0.25);
      transformed.x += sin(uTime * 1.3 + ph + position.y * 0.6) * 0.045 * k;
      transformed.z += cos(uTime * 1.1 + ph * 1.3 + position.x * 0.5) * 0.03 * k;`);
  };
  material.customProgramCacheKey = () => 'sway';
}

const loader = new GLTFLoader();
loader.load(params.get('model') || 'assets/museum.glb', onLoad, (e) => {
  if (e.total) $('status').textContent = `Loading model… ${Math.round((e.loaded / e.total) * 100)}%`;
}, (err) => {
  $('status').textContent = 'Could not load assets/museum.glb. Run "npm run serve" and open http://localhost:8137/preview.html';
  console.error(err);
});

function onLoad(gltf) {
  const root = gltf.scene;
  let tris = 0;
  root.traverse((o) => {
    const ud = o.userData || {};
    if (o.name.startsWith('collision_') || ud.kind === 'collision') {
      if (o.isMesh) {
        o.visible = false;
        o.material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
        if (o.name === 'collision_walls') { M.collisionWalls = o; M.boxes = ud.boxes; }
        if (o.name === 'collision_floor') M.collisionFloor = o;
      }
      return;
    }
    if (o.isMesh) {
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      const transparent = mats.some((m) => m.transparent);
      o.castShadow = !transparent;
      o.receiveShadow = true;
      for (const m of mats) {
        if (m.map) m.map.anisotropy = renderer.capabilities.getMaxAnisotropy();
        if (m.name === 'foliage' || m.name === 'flowers') { addSway(m); M.foliage.push(m); }
      }
      const n = (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3;
      tris += o.isInstancedMesh ? n * o.count : n;
      if (o.name !== 'garden_ground') M.pickables.push(o);
    }
    if (o.isLight) { o.distance = 9; o.decay = 2; }
    if (ud.kind === 'room') M.rooms.push({ id: o.name, title: ud.title, desc: ud.description, b: ud.bounds, y: ud.floor_y, node: o });
    if (ud.kind === 'door') M.doors.push({ name: o.name, from: ud.from_room, to: ud.to_room, c: new THREE.Vector3(...ud.center), n: new THREE.Vector3(...(ud.normal || [0, 0, 1])), clipOpen: ud.clip_open, clipClose: ud.clip_close, open: false });
    if (ud.kind === 'hotspot') M.hotspots.push({ node: o, type: ud.hotspot, title: ud.title, room: ud.room, door: ud.door });
  });
  M.roof = root.getObjectByName('roof');
  root.getObjectByName('garden_ground').castShadow = false;
  scene.add(root);
  root.updateMatrixWorld(true);

  // door animation clips
  M.mixer = new THREE.AnimationMixer(root);
  for (const d of M.doors) {
    const co = gltf.animations.find((a) => a.name === d.clipOpen), cc = gltf.animations.find((a) => a.name === d.clipClose);
    if (!co || !cc) continue;
    d.aOpen = M.mixer.clipAction(co); d.aClose = M.mixer.clipAction(cc);
    for (const a of [d.aOpen, d.aClose]) { a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; }
  }

  // site extents for the mini map
  const hb = new THREE.Box3().setFromObject(root.getObjectByName('house_exterior'));
  const vb = new THREE.Box3().setFromObject(root.getObjectByName('verandah'));
  M.house = hb; M.verandahBox = vb;
  buildHotspots();
  $('status').remove();
  const size = performance.getEntriesByType('resource').find((r) => r.name.includes('museum.glb'))?.transferSize;
  M.stats = `${size ? (size / 1048576).toFixed(1) + ' MB · ' : ''}${Math.round(tris / 1000)}k triangles · ${M.rooms.length} rooms · ${M.doors.length} doors`;
  if (params.get('roof') === 'off') toggleRoof();
  setMode(params.get('mode') === 'walk' ? 'walk' : 'orbit', true);
  if (params.get('goto')) setTimeout(() => goTo(params.get('goto')), 300);
}

// ---------------------------------------------------------------------------
// Hotspots
// ---------------------------------------------------------------------------
function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.9)');
  gr.addColorStop(0.5, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const HOT_COLORS = { room: 0xffc35a, door: 0x6fd3ff, outdoor: 0x8ee07a };
const hotGroup = new THREE.Group();
scene.add(hotGroup);
function buildHotspots() {
  const tex = glowTexture();
  for (const h of M.hotspots) {
    const mat = new THREE.SpriteMaterial({ map: tex, color: HOT_COLORS[h.type] ?? 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    const s = new THREE.Sprite(mat);
    h.node.getWorldPosition(s.position);
    h.pos = s.position.clone();
    s.position.y += h.type === 'door' ? 1.25 : 1.0;
    s.userData.hotspot = h;
    s.renderOrder = 10;
    h.sprite = s;
    hotGroup.add(s);
  }
}

// ---------------------------------------------------------------------------
// Modes and walking
// ---------------------------------------------------------------------------
const player = { pos: new THREE.Vector3(0, 0, 14), yaw: 0, pitch: -0.05, vy: 0 };
let mode = 'orbit', travel = null, tween = null;
const keys = new Set();
const ray = new THREE.Raycaster();
const tmpV = new THREE.Vector3();

function setMode(m, instant = false) {
  mode = m;
  controls.enabled = m === 'orbit';
  document.body.dataset.mode = m;
  $('modeBtn').textContent = m === 'orbit' ? 'Walk' : 'Orbit';
  $('modeBtn').title = m === 'orbit' ? 'Switch to first-person walk mode' : 'Switch to orbit mode';
  if (m === 'walk') {
    if (!travel && !tween) placePlayer(new THREE.Vector3(0, 0, 13.5), 0);
  } else {
    travel = null; tween = null;
    if (!instant) setView('front');
    else setView(params.get('view') || 'front');
  }
}

function placePlayer(p, yaw) {
  player.pos.copy(p);
  player.pos.y = floorAt(p.x, p.z, p.y + 0.5) ?? 0;
  player.yaw = yaw; player.pitch = -0.05;
}

function floorAt(x, z, fromY) {
  if (!M.collisionFloor) return 0;
  ray.set(tmpV.set(x, fromY, z), new THREE.Vector3(0, -1, 0));
  ray.far = 30;
  const h = ray.intersectObject(M.collisionFloor, false)[0];
  return h ? h.point.y : null;
}

// Circle (player) vs axis-aligned boxes from collision_walls.extras.boxes, in the XZ plane,
// for boxes that overlap the body's height range. Exact and cheap enough for phones.
function resolveWalls(p) {
  const B = M.boxes;
  if (!B) return;
  const y0 = p.y + 0.15, y1 = p.y + 1.8;
  for (let iter = 0; iter < 3; iter++) {
    let moved = false;
    for (let i = 0; i < B.length; i += 6) {
      if (B[i + 4] < y0 || B[i + 1] > y1) continue;
      const cx = Math.min(Math.max(p.x, B[i]), B[i + 3]), cz = Math.min(Math.max(p.z, B[i + 2]), B[i + 5]);
      let dx = p.x - cx, dz = p.z - cz;
      const d2 = dx * dx + dz * dz;
      if (d2 >= RADIUS * RADIUS) continue;
      if (d2 > 1e-10) {
        const d = Math.sqrt(d2), push = RADIUS - d;
        p.x += (dx / d) * push; p.z += (dz / d) * push;
      } else {                                  // centre inside the box: leave by the nearest side
        const opts = [[p.x - B[i], -1, 0], [B[i + 3] - p.x, 1, 0], [p.z - B[i + 2], 0, -1], [B[i + 5] - p.z, 0, 1]].sort((a, b) => a[0] - b[0]);
        p.x += opts[0][1] * (opts[0][0] + RADIUS); p.z += opts[0][2] * (opts[0][0] + RADIUS);
      }
      moved = true;
    }
    if (!moved) break;
  }
}

function tryMove(dx, dz) {
  const next = player.pos.clone();
  next.x += dx; next.z += dz;
  resolveWalls(next);
  const fy = floorAt(next.x, next.z, player.pos.y + 2.0);   // highest walkable surface under the head
  if (fy === null) return;                     // off the world
  if (fy > player.pos.y + STEP_UP) return;     // a ledge (plinth, verandah edge): too high to step up
  player.pos.x = next.x; player.pos.z = next.z;
  player.targetY = fy;
}

function updateWalk(dt) {
  const f = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
  const r = new THREE.Vector3(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
  let mv = new THREE.Vector3();
  if (keys.has('KeyW') || keys.has('ArrowUp')) mv.add(f);
  if (keys.has('KeyS') || keys.has('ArrowDown')) mv.sub(f);
  if (keys.has('KeyD')) mv.add(r);
  if (keys.has('KeyA')) mv.sub(r);
  if (keys.has('ArrowLeft')) player.yaw += 1.8 * dt;
  if (keys.has('ArrowRight')) player.yaw -= 1.8 * dt;
  if (joy.active) { mv.addScaledVector(f, -joy.y); mv.addScaledVector(r, joy.x); }
  if (mv.lengthSq() > 0) {
    travel = null;
    if (mv.length() > 1) mv.normalize();
    const sp = (keys.has('ShiftLeft') || keys.has('ShiftRight')) ? RUN : WALK;
    const step = mv.multiplyScalar(sp * dt);
    const n = Math.ceil(step.length() / 0.12);    // sub-steps so we never tunnel through thin walls
    for (let i = 0; i < n; i++) tryMove(step.x / n, step.z / n);
  }
  if (travel) updateTravel(dt);
  // settle onto the floor (falls off ledges, eases up steps)
  const fy = floorAt(player.pos.x, player.pos.z, player.pos.y + STEP_UP);
  if (fy !== null) player.pos.y += (fy - player.pos.y) * Math.min(1, dt * (fy < player.pos.y ? 10 : 14));
  autoDoors();
  camera.position.set(player.pos.x, player.pos.y + EYE, player.pos.z);
  camera.rotation.set(player.pitch, player.yaw, 0, 'YXZ');
}

// ---------------------------------------------------------------------------
// Doors
// ---------------------------------------------------------------------------
function openDoor(d) {
  if (d.open || !d.aOpen) return;
  d.aClose.stop(); d.aOpen.reset().play(); d.open = true;
}
function closeDoor(d) {
  if (!d.open || !d.aClose) return;
  d.aOpen.stop(); d.aClose.reset().play(); d.open = false;
}
function autoDoors() {
  const p = player.pos, ahead = travel ? travel.points.slice(travel.i, travel.i + 3) : [];
  for (const d of M.doors) {
    const dist = Math.hypot(p.x - d.c.x, p.z - d.c.z);
    const onRoute = ahead.some((q) => Math.hypot(q.x - d.c.x, q.z - d.c.z) < 1.6);
    if (dist < 2.3 || (onRoute && dist < 4)) openDoor(d);
    else if (dist > 5 && d.open) closeDoor(d);
  }
}

// ---------------------------------------------------------------------------
// Route planning between rooms (through doorways)
// ---------------------------------------------------------------------------
function roomAt(x, z) {
  for (const r of M.rooms) if (x >= r.b[0] - 0.05 && x <= r.b[2] + 0.05 && z >= r.b[1] - 0.05 && z <= r.b[3] + 0.05) return r.id;
  return 'outside';
}
function outdoorDetour(a, b) {
  // keeps outdoor routes from cutting through the house: go round its sides
  const hb = M.house, vb = M.verandahBox;
  const fx = hb.max.x + 0.4, fz0 = hb.min.z - 0.3, fz1 = vb.max.z + 0.3;
  let crosses = false;
  for (let t = 0; t <= 1 && !crosses; t += 0.02) {
    const x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t;
    crosses = Math.abs(x) < fx && z > fz0 && z < fz1;
  }
  if (!crosses) return [];
  const X = hb.max.x + 2.4, Z0 = hb.min.z - 1.6, Z1 = vb.max.z + 2.3, zc = (hb.min.z + vb.max.z) / 2;
  const sx = Math.sign(a.x + b.x) || 1;
  const za = a.z < zc ? Z0 : Z1, zb = b.z < zc ? Z0 : Z1;
  const pts = [new THREE.Vector3(sx * X, 0, za)];
  if (za !== zb) pts.push(new THREE.Vector3(sx * X, 0, zb));
  return pts;
}
function plan(start, target) {
  const sRoom = roomAt(start.x, start.z), tRoom = roomAt(target.x, target.z);
  const prev = new Map([[sRoom, null]]);
  const queue = [sRoom];
  while (queue.length) {
    const r = queue.shift();
    if (r === tRoom) break;
    const nb = M.doors.filter((d) => d.from === r || d.to === r)
      .sort((a, b) => a.c.distanceToSquared(start) - b.c.distanceToSquared(start));
    for (const d of nb) {
      const o = d.from === r ? d.to : d.from;
      if (!prev.has(o)) { prev.set(o, { d, from: r }); queue.push(o); }
    }
  }
  const steps = [];
  for (let r = tRoom; prev.get(r); r = prev.get(r).from) steps.unshift(prev.get(r));
  const pts = [start.clone()];
  let cur = start.clone();
  for (const { d, from } of steps) {
    const toward = d.from === from ? 1 : -1;                // door normal points from -> to
    const off = (side) => (side === 'outside' ? 1.8 : 0.9);
    const a = d.c.clone().addScaledVector(d.n, -toward * off(from));
    const b = d.c.clone().addScaledVector(d.n, toward * off(from === d.from ? d.to : d.from));
    // the entrance is reached from the garden path and the front steps, between the flower beds
    const frontPath = new THREE.Vector3(d.c.x, 0, M.verandahBox.max.z + 2.0);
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
}

function goTo(hotspotName) {
  const h = typeof hotspotName === 'string' ? M.hotspots.find((x) => x.node.name === hotspotName) : hotspotName;
  if (!h) return;
  const target = h.pos.clone();
  const begin = () => {
    const pts = plan(player.pos, target);
    travel = { points: pts, i: 1, hotspot: h };
    showInfo(h.title, h.type === 'room' ? (M.rooms.find((r) => r.id === h.room)?.desc ?? '') : '');
  };
  if (mode === 'orbit') {
    // fly from the orbit camera down to the front garden, then walk the route
    const start = new THREE.Vector3(0, 0, 13.5);
    if (h.room === 'outside' && h.type === 'outdoor') start.copy(target);
    const fromPos = camera.position.clone(), fromQ = camera.quaternion.clone();
    placePlayer(start, 0);
    const toQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(player.pitch, player.yaw, 0, 'YXZ'));
    const toPos = player.pos.clone().add(new THREE.Vector3(0, EYE, 0));
    setMode('walk', true);
    tween = { t: 0, dur: 1.4, fromPos, fromQ, toPos, toQ, then: begin };
  } else begin();
}

function updateTravel(dt) {
  const t = travel;
  if (!t) return;
  let remaining = TRAVEL * dt;
  while (remaining > 0 && t.i < t.points.length) {
    const goal = t.points[t.i];
    const dx = goal.x - player.pos.x, dz = goal.z - player.pos.z, dist = Math.hypot(dx, dz);
    if (dist < 1e-3) { t.i++; continue; }
    const s = Math.min(dist, remaining);
    player.pos.x += (dx / dist) * s; player.pos.z += (dz / dist) * s;
    remaining -= s;
    if (s >= dist - 1e-6) t.i++;
    const want = Math.atan2(-dx, -dz);
    let dy = want - player.yaw;
    dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    player.yaw += dy * Math.min(1, dt * 4);
    player.pitch += (-0.05 - player.pitch) * Math.min(1, dt * 3);
  }
  if (t.i >= t.points.length) travel = null;
}

function updateTween(dt) {
  tween.t += dt / tween.dur;
  const k = tween.t >= 1 ? 1 : 0.5 - 0.5 * Math.cos(Math.PI * tween.t);
  camera.position.lerpVectors(tween.fromPos, tween.toPos, k);
  camera.quaternion.slerpQuaternions(tween.fromQ, tween.toQ, k);
  if (tween.t >= 1) { const then = tween.then; tween = null; then?.(); }
}

// ---------------------------------------------------------------------------
// Input
// ---------------------------------------------------------------------------
addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') return;
  keys.add(e.code);
  if (mode === 'walk' && e.code.startsWith('Arrow')) e.preventDefault();
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => keys.clear());

const look = { id: null, x: 0, y: 0, sx: 0, sy: 0 };
const el = renderer.domElement;
el.addEventListener('pointerdown', (e) => {
  look.sx = e.clientX; look.sy = e.clientY;
  if (mode === 'walk' && look.id === null) { look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY; }
});
el.addEventListener('pointermove', (e) => {
  if (mode === 'walk' && look.id === e.pointerId) {
    const k = e.pointerType === 'touch' ? 0.006 : 0.0042;
    player.yaw -= (e.clientX - look.x) * k;
    player.pitch = THREE.MathUtils.clamp(player.pitch - (e.clientY - look.y) * k, -1.2, 1.2);
    look.x = e.clientX; look.y = e.clientY;
    if (Math.hypot(e.clientX - look.sx, e.clientY - look.sy) > 6) travel = null;
  }
  if (!e.buttons && e.pointerType === 'mouse') hover(e);
});
const endLook = (e) => { if (look.id === e.pointerId) look.id = null; };
el.addEventListener('pointerup', endLook);
el.addEventListener('pointercancel', endLook);
el.addEventListener('click', (e) => {
  if (Math.hypot(e.clientX - look.sx, e.clientY - look.sy) > 6) return;
  pick(e.clientX, e.clientY);
});

// touch joystick
const joy = { active: false, x: 0, y: 0, id: null };
const pad = $('joystick'), knob = $('knob');
pad.addEventListener('pointerdown', (e) => { joy.id = e.pointerId; pad.setPointerCapture(e.pointerId); joy.active = true; moveJoy(e); e.preventDefault(); });
pad.addEventListener('pointermove', (e) => { if (e.pointerId === joy.id) moveJoy(e); });
const endJoy = (e) => { if (e.pointerId !== joy.id) return; joy.active = false; joy.x = joy.y = 0; joy.id = null; knob.style.transform = ''; };
pad.addEventListener('pointerup', endJoy);
pad.addEventListener('pointercancel', endJoy);
function moveJoy(e) {
  const r = pad.getBoundingClientRect(), R = r.width / 2;
  let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R;
  const l = Math.hypot(x, y);
  if (l > 1) { x /= l; y /= l; }
  joy.x = x; joy.y = y;
  knob.style.transform = `translate(${x * R * 0.6}px, ${y * R * 0.6}px)`;
}

const ptr = new THREE.Vector2();
function hotspotAt(cx, cy) {
  ptr.set((cx / innerWidth) * 2 - 1, -(cy / innerHeight) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  ray.far = Infinity;
  const hits = ray.intersectObjects(hotGroup.children, false);
  if (!hits.length) return null;
  // ignore markers hidden behind geometry
  const solid = ray.intersectObjects(M.pickables.filter((o) => o.visible && isVisible(o)), false)[0];
  return (!solid || hits[0].distance < solid.distance + 0.3) ? hits[0].object.userData.hotspot : null;
}
function isVisible(o) { for (; o; o = o.parent) if (!o.visible) return false; return true; }
function pick(cx, cy) {
  const h = hotspotAt(cx, cy);
  if (h) { goTo(h); return; }
  ptr.set((cx / innerWidth) * 2 - 1, -(cy / innerHeight) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  ray.far = Infinity;
  const hit = ray.intersectObjects(M.pickables, false).find((x) => isVisible(x.object) && !x.object.material?.transparent);
  let o = hit?.object;
  while (o && !['exhibit', 'room', 'zone', 'door'].includes(o.userData?.kind)) o = o.parent;
  if (!o) { hideInfo(); return; }
  showInfo(o.userData.title || o.name, o.userData.description || '', o.name);
}
function hover(e) {
  const h = hotspotAt(e.clientX, e.clientY);
  const tip = $('tip');
  if (h) { tip.textContent = h.title; tip.style.display = 'block'; tip.style.left = e.clientX + 12 + 'px'; tip.style.top = e.clientY + 12 + 'px'; el.style.cursor = 'pointer'; }
  else { tip.style.display = 'none'; el.style.cursor = ''; }
}
function showInfo(title, desc, node = '') {
  $('picked').innerHTML = `<b></b><p></p><code></code>`;
  $('picked').querySelector('b').textContent = title;
  $('picked').querySelector('p').textContent = desc;
  $('picked').querySelector('code').textContent = node;
  $('picked').hidden = false;
}
function hideInfo() { $('picked').hidden = true; }

// buttons
document.querySelectorAll('[data-view]').forEach((b) => b.onclick = () => { if (mode !== 'orbit') setMode('orbit', true); setView(b.dataset.view); });
$('modeBtn').onclick = () => setMode(mode === 'orbit' ? 'walk' : 'orbit');
$('resetBtn').onclick = () => {
  travel = null; tween = null; hideInfo();
  M.doors.forEach(closeDoor);
  if (M.roof && !M.roof.visible) toggleRoof();
  if (mode === 'walk') placePlayer(new THREE.Vector3(0, 0, 13.5), 0); else setView('front');
};
function toggleRoof() {
  M.roof.visible = !M.roof.visible;
  $('roofBtn').textContent = M.roof.visible ? 'Hide roof' : 'Show roof';
  $('roofBtn').classList.toggle('on', !M.roof.visible);
}
$('roofBtn').onclick = () => M.roof && toggleRoof();

// ---------------------------------------------------------------------------
// Mini floor plan
// ---------------------------------------------------------------------------
const map = $('minimap'), mctx = map.getContext('2d');
function drawMap() {
  if (!M.house) return;
  const dpr = Math.min(devicePixelRatio, 2), W = map.clientWidth, H = map.clientHeight;
  if (map.width !== W * dpr) { map.width = W * dpr; map.height = H * dpr; }
  const x0 = M.house.min.x - 2, x1 = M.house.max.x + 2, z0 = M.house.min.z - 2, z1 = M.verandahBox.max.z + 3;
  const s = Math.min(W / (x1 - x0), H / (z1 - z0));
  const ox = (W - (x1 - x0) * s) / 2, oz = (H - (z1 - z0) * s) / 2;
  const P = (x, z) => [ox + (x - x0) * s, oz + (z - z0) * s];
  mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  mctx.clearRect(0, 0, W, H);
  mctx.fillStyle = 'rgba(60,90,45,0.55)'; mctx.fillRect(0, 0, W, H);
  const rect = (b, fill, stroke) => { const [a, c] = [P(b[0], b[1]), P(b[2], b[3])]; mctx.fillStyle = fill; mctx.fillRect(a[0], a[1], c[0] - a[0], c[1] - a[1]); if (stroke) { mctx.strokeStyle = stroke; mctx.strokeRect(a[0], a[1], c[0] - a[0], c[1] - a[1]); } };
  rect([M.verandahBox.min.x, M.verandahBox.min.z, M.verandahBox.max.x, M.verandahBox.max.z], 'rgba(160,150,135,0.9)');
  rect([M.house.min.x, M.house.min.z, M.house.max.x, M.house.max.z], 'rgba(240,236,226,0.95)');
  const here = mode === 'walk' ? roomAt(player.pos.x, player.pos.z) : null;
  mctx.font = `600 ${Math.max(9, s * 0.9)}px system-ui`; mctx.textAlign = 'center'; mctx.textBaseline = 'middle';
  for (const r of M.rooms) {
    rect(r.b, r.id === here ? 'rgba(255,195,90,0.85)' : 'rgba(205,175,135,0.9)', 'rgba(80,60,40,0.6)');
    const [cx, cy] = P((r.b[0] + r.b[2]) / 2, (r.b[1] + r.b[3]) / 2);
    mctx.fillStyle = '#3b2a1c'; mctx.fillText(String(parseInt(r.id.split('_')[1], 10)), cx, cy);
  }
  mctx.fillStyle = '#6fd3ff';
  for (const d of M.doors) { const [x, y] = P(d.c.x, d.c.z); mctx.fillRect(x - 2, y - 2, 4, 4); }
  // viewer position + heading
  let px, pz, yaw;
  if (mode === 'walk') { px = player.pos.x; pz = player.pos.z; yaw = player.yaw; }
  else { px = controls.target.x; pz = controls.target.z; const d = controls.target.clone().sub(camera.position); yaw = Math.atan2(-d.x, -d.z); }
  const inside = px > x0 && px < x1 && pz > z0 && pz < z1;
  let [mx, my] = P(THREE.MathUtils.clamp(px, x0 + 0.5, x1 - 0.5), THREE.MathUtils.clamp(pz, z0 + 0.5, z1 - 0.5));
  mctx.save(); mctx.translate(mx, my); mctx.rotate(-yaw);
  mctx.fillStyle = 'rgba(255,255,255,0.35)';
  mctx.beginPath(); mctx.moveTo(0, 0); mctx.arc(0, 0, s * 3, -Math.PI / 2 - 0.5, -Math.PI / 2 + 0.5); mctx.closePath(); mctx.fill();
  mctx.fillStyle = inside ? '#e0412b' : '#ffffff'; mctx.strokeStyle = '#e0412b'; mctx.lineWidth = 2;
  mctx.beginPath(); mctx.moveTo(0, -7); mctx.lineTo(5, 5); mctx.lineTo(0, 2); mctx.lineTo(-5, 5); mctx.closePath(); mctx.fill(); mctx.stroke();
  mctx.restore();
}

// ---------------------------------------------------------------------------
// Loop
// ---------------------------------------------------------------------------
const clock = new THREE.Clock();
let fpsFrames = 0, fpsTime = 0, fps = 0;
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.1);
  uTime.value += dt;
  fpsFrames++; fpsTime += dt;
  if (fpsTime > 0.5) { fps = fpsFrames / fpsTime; fpsFrames = 0; fpsTime = 0; if (M.stats) $('stats').textContent = `${M.stats} · ${fps.toFixed(0)} fps`; }
  if (tween) updateTween(dt);
  else if (mode === 'walk') updateWalk(dt);
  else controls.update();
  M.mixer?.update(dt);
  const pulse = 1 + 0.12 * Math.sin(uTime.value * 3);
  for (const s of hotGroup.children) {
    const d = s.position.distanceTo(camera.position);
    s.scale.setScalar(THREE.MathUtils.clamp(d * 0.035, 0.22, 1.4) * pulse);
  }
  // keep the shadow camera around the viewer when walking far from the house
  renderer.render(scene, camera);
  drawMap();
});
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

// exposed for testing from the console / automation
window.museum = { goTo, setMode, setView, placePlayer, player, M, plan, step: (dt) => updateWalk(dt), openDoor, closeDoor, camera, get fps() { return fps; }, get mode() { return mode; }, get travel() { return travel; }, roomAt, keys };
