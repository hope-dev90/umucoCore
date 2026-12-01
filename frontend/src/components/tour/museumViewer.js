// Kandt House 3D tour engine: orbit mode, first-person walk mode with collision,
// door-aware hotspot navigation and a mini floor plan. Framework-free; the React
// shell (KandtTour.jsx) drives it through the public methods and callbacks.
// Ported from 3d-models/kandt-house/viewer/museum-viewer.js (Phase 1B preview).
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { planRoute, roomAt } from './tourNavigation';

const EYE = 1.65, RADIUS = 0.28, STEP_UP = 0.42, WALK = 1.9, RUN = 3.6, TRAVEL = 2.1;
const SUN_DIR = new THREE.Vector3(0.45, 0.72, 0.55).normalize();   // matches the generated sky
const START = new THREE.Vector3(0, 0, 13.5);                        // front garden, facing the house

// Orbit presets — identical to the Phase 1 / 1B preview.
export const VIEWS = {
  front: [[0, 6, 36], [0, 2.5, 0]],
  side: [[38, 7, -2], [0, 2.5, -2]],
  aerial: [[26, 44, 34], [0, 0, 0]],
  verandah: [[7, 2.1, 11.5], [-3, 2.4, 4.5]],
};

export function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

export class MuseumViewer {
  /**
   * @param {HTMLElement} container element the canvas fills
   * @param {object} opts { modelUrl, skyUrl, label, reducedMotion, coarsePointer,
   *   onProgress(0..1), onLoad({rooms, hotspots}), onError(err), onModeChange(mode),
   *   onInfo({title, description, node}|null), onRoofChange(visible), onHover({title,x,y}|null) }
   */
  constructor(container, opts) {
    this.container = container;
    this.o = opts;
    this.mode = 'orbit';
    this.travel = null;
    this.tween = null;
    this.keys = new Set();
    this.joy = { x: 0, y: 0, active: false };
    this.player = { pos: START.clone(), yaw: 0, pitch: -0.05 };
    this.M = { rooms: [], doors: [], hotspots: [], pickables: [], boxes: null, collisionFloor: null, roof: null, mixer: null };
    this.uTime = { value: 0 };
    this.disposed = false;
    this.ray = new THREE.Raycaster();
    this.tmp = new THREE.Vector3();
    this._listeners = [];

    const r = (this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }));
    r.setPixelRatio(Math.min(window.devicePixelRatio, opts.coarsePointer ? 1.5 : 2));
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.domElement.className = 'tour-canvas';
    r.domElement.setAttribute('tabindex', '0');
    r.domElement.setAttribute('role', 'application');
    if (opts.label) r.domElement.setAttribute('aria-label', opts.label);
    container.appendChild(r.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xcfdbe6);
    this.scene.environmentIntensity = 0.9;
    const sun = (this.sun = new THREE.DirectionalLight(0xfff1dc, 2.6));
    sun.position.copy(SUN_DIR).multiplyScalar(60);
    sun.castShadow = true;
    const sm = opts.coarsePointer ? 1024 : 2048;
    sun.shadow.mapSize.set(sm, sm);
    Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 5, far: 140 });
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.04;
    sun.shadow.radius = 3;
    this.scene.add(sun, sun.target);

    this.camera = new THREE.PerspectiveCamera(50, 1, 0.05, 400);
    // Orbit controls — same settings as the preview.
    const c = (this.controls = new OrbitControls(this.camera, r.domElement));
    c.enableDamping = true;
    c.maxPolarAngle = Math.PI * 0.49;
    c.minDistance = 2;
    c.maxDistance = 120;
    c.listenToKeyEvents(r.domElement);          // arrow keys pan while the canvas has focus
    this.setView('front');

    this.hotGroup = new THREE.Group();
    this.scene.add(this.hotGroup);

    this._bindInput();
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.resize();
    this.clock = new THREE.Clock();
    r.setAnimationLoop(() => this._frame());
    this._load();
  }

  // ---------------------------------------------------------------------------
  // Loading
  // ---------------------------------------------------------------------------
  _load() {
    new RGBELoader().load(this.o.skyUrl, (hdr) => {
      if (this.disposed) { hdr.dispose(); return; }
      hdr.mapping = THREE.EquirectangularReflectionMapping;
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      this.envMap = pmrem.fromEquirectangular(hdr).texture;
      this.scene.environment = this.envMap;
      this.scene.background = hdr;
      this.scene.backgroundIntensity = 0.85;
      this.hdr = hdr;
      pmrem.dispose();
    }, undefined, () => { /* sky is optional: keep the flat background */ });

    // The model is meshopt-compressed (see 3d-models/kandt-house/scripts/web-export.js).
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(this.o.modelUrl, (gltf) => {
      if (this.disposed) return;
      try { this._onModel(gltf); } catch (err) { this.o.onError?.(err); }
    }, (e) => {
      if (e.total) this.o.onProgress?.(e.loaded / e.total);
    }, (err) => this.o.onError?.(err));
  }

  _onModel(gltf) {
    const root = (this.root = gltf.scene);
    const M = this.M;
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
        o.castShadow = !mats.some((m) => m.transparent);
        o.receiveShadow = true;
        for (const m of mats) {
          if (m.map) m.map.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
          if (!this.o.reducedMotion && (m.name === 'foliage' || m.name === 'flowers')) this._addSway(m);
        }
        if (o.name !== 'garden_ground') M.pickables.push(o);
      }
      if (o.isLight) { o.distance = 9; o.decay = 2; }
      if (ud.kind === 'room') M.rooms.push({ id: o.name, title: ud.title, description: ud.description, b: ud.bounds });
      if (ud.kind === 'door') {
        M.doors.push({
          name: o.name, from: ud.from_room, to: ud.to_room, c: new THREE.Vector3(...ud.center),
          n: new THREE.Vector3(...(ud.normal || [0, 0, 1])), clipOpen: ud.clip_open, clipClose: ud.clip_close, open: false,
        });
      }
      if (ud.kind === 'hotspot') M.hotspots.push({ id: o.name, node: o, type: ud.hotspot, title: ud.title, room: ud.room });
    });
    M.roof = root.getObjectByName('roof');
    const ground = root.getObjectByName('garden_ground');
    if (ground) ground.castShadow = false;
    this.scene.add(root);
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
    M.house = new THREE.Box3().setFromObject(root.getObjectByName('house_exterior'));
    M.verandah = new THREE.Box3().setFromObject(root.getObjectByName('verandah'));
    this.site = { rooms: M.rooms, doors: M.doors, house: M.house, verandah: M.verandah };
    this._buildHotspots();
    this.loaded = true;
    this.o.onLoad?.({
      rooms: M.rooms.map(({ id, title, description }) => ({ id, title, description })),
      hotspots: M.hotspots.map(({ id, type, title, room }) => ({ id, type, title, room })),
    });
  }

  _addSway(material) {
    const uTime = this.uTime;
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

  _buildHotspots() {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 64;
    const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.9)');
    gr.addColorStop(0.5, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    this.glowTex = new THREE.CanvasTexture(cv);
    this.glowTex.colorSpace = THREE.SRGBColorSpace;
    const colors = { room: 0xffc35a, door: 0x6fd3ff, outdoor: 0x8ee07a };
    for (const h of this.M.hotspots) {
      const mat = new THREE.SpriteMaterial({ map: this.glowTex, color: colors[h.type] ?? 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
      const s = new THREE.Sprite(mat);
      h.node.getWorldPosition(s.position);
      h.pos = s.position.clone();
      s.position.y += h.type === 'door' ? 1.25 : 1.0;
      s.userData.hotspot = h;
      s.renderOrder = 10;
      this.hotGroup.add(s);
    }
  }

  // ---------------------------------------------------------------------------
  // Public API
  // ---------------------------------------------------------------------------
  setView(name) {
    const [p, t] = VIEWS[name] ?? VIEWS.front;
    this.camera.position.set(...p);
    this.controls.target.set(...t);
    this.controls.update();
  }

  setMode(mode) {
    if (this.mode === mode) return;
    this.mode = mode;
    this.controls.enabled = mode === 'orbit';
    this.travel = null;
    this.tween = null;
    if (mode === 'walk') this.placePlayer(START, 0);
    else this.setView('front');
    this.o.onModeChange?.(mode);
  }

  reset() {
    this.travel = null;
    this.tween = null;
    this.M.doors.forEach((d) => this._closeDoor(d));
    if (this.M.roof && !this.M.roof.visible) this.toggleRoof();
    if (this.mode === 'walk') this.placePlayer(START, 0); else this.setView('front');
    this.o.onInfo?.(null);
  }

  toggleRoof() {
    if (!this.M.roof) return;
    this.M.roof.visible = !this.M.roof.visible;
    this.o.onRoofChange?.(this.M.roof.visible);
  }

  setJoystick(x, y, active) { this.joy = { x, y, active }; }
  keyDown(code) { this.keys.add(code); }
  keyUp(code) { this.keys.delete(code); }
  clearKeys() { this.keys.clear(); }

  placePlayer(p, yaw) {
    this.player.pos.copy(p);
    this.player.pos.y = this._floorAt(p.x, p.z, p.y + 0.5) ?? 0;
    this.player.yaw = yaw;
    this.player.pitch = -0.05;
  }

  /** Walk (or, in orbit mode, fly then walk) to a hotspot id. */
  goTo(id) {
    const h = this.M.hotspots.find((x) => x.id === id);
    if (!h) return;
    const target = h.pos.clone();
    const begin = () => {
      const pts = planRoute(this.site, this.player.pos, target);
      const room = this.M.rooms.find((r) => r.id === h.room);
      this.o.onInfo?.({ title: h.title, description: h.type === 'room' ? room?.description || '' : '', node: h.id });
      if (this.o.reducedMotion) {
        // no animated travel: open the doors on the route and jump straight there
        for (const d of this.M.doors) if (pts.some((q) => Math.hypot(q.x - d.c.x, q.z - d.c.z) < 1.6)) this._openDoor(d, true);
        const last = pts[pts.length - 1], prev = pts[pts.length - 2] || this.player.pos;
        this.placePlayer(last, Math.atan2(-(last.x - prev.x), -(last.z - prev.z)) || this.player.yaw);
        return;
      }
      this.travel = { points: pts, i: 1 };
    };
    if (this.mode === 'orbit') {
      const start = h.type === 'outdoor' ? target.clone() : START.clone();
      const fromPos = this.camera.position.clone(), fromQ = this.camera.quaternion.clone();
      this.placePlayer(start, 0);
      this.mode = 'walk';
      this.controls.enabled = false;
      this.o.onModeChange?.('walk');
      const toQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(this.player.pitch, this.player.yaw, 0, 'YXZ'));
      const toPos = this.player.pos.clone().add(new THREE.Vector3(0, EYE, 0));
      this.tween = { t: 0, dur: this.o.reducedMotion ? 0.001 : 1.4, fromPos, fromQ, toPos, toQ, then: begin };
    } else begin();
  }

  /** Data for the floor plan: rooms, doors, viewer position/heading, current room. */
  mapState() {
    const M = this.M;
    if (!M.house) return null;
    let px, pz, yaw;
    if (this.mode === 'walk') { px = this.player.pos.x; pz = this.player.pos.z; yaw = this.player.yaw; }
    else {
      px = this.controls.target.x; pz = this.controls.target.z;
      const d = this.controls.target.clone().sub(this.camera.position);
      yaw = Math.atan2(-d.x, -d.z);
    }
    return {
      house: M.house, verandah: M.verandah, rooms: M.rooms, doors: M.doors, px, pz, yaw,
      here: this.mode === 'walk' ? roomAt(M.rooms, px, pz) : null,
    };
  }

  resize() {
    const w = this.container.clientWidth || 1, h = this.container.clientHeight || 1;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  dispose() {
    this.disposed = true;
    this.renderer.setAnimationLoop(null);
    this.resizeObserver.disconnect();
    for (const [el, ev, fn, o] of this._listeners) el.removeEventListener(ev, fn, o);
    this.controls.dispose();
    this.M.mixer?.stopAllAction();
    this.scene.traverse((o) => {
      o.geometry?.dispose?.();
      const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      for (const m of mats) {
        for (const v of Object.values(m)) if (v && v.isTexture) v.dispose();
        m.dispose();
      }
    });
    this.glowTex?.dispose();
    this.envMap?.dispose();
    this.hdr?.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss?.();
    this.renderer.domElement.remove();
  }

  // ---------------------------------------------------------------------------
  // Walking
  // ---------------------------------------------------------------------------
  _floorAt(x, z, fromY) {
    if (!this.M.collisionFloor) return 0;
    this.ray.set(this.tmp.set(x, fromY, z), new THREE.Vector3(0, -1, 0));
    this.ray.far = 30;
    const h = this.ray.intersectObject(this.M.collisionFloor, false)[0];
    return h ? h.point.y : null;
  }

  // Circle (player) vs the axis-aligned obstacle boxes from collision_walls.extras.boxes.
  _resolveWalls(p) {
    const B = this.M.boxes;
    if (!B) return;
    const y0 = p.y + 0.15, y1 = p.y + 1.8;
    for (let iter = 0; iter < 3; iter++) {
      let moved = false;
      for (let i = 0; i < B.length; i += 6) {
        if (B[i + 4] < y0 || B[i + 1] > y1) continue;
        const cx = Math.min(Math.max(p.x, B[i]), B[i + 3]), cz = Math.min(Math.max(p.z, B[i + 2]), B[i + 5]);
        const dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
        if (d2 >= RADIUS * RADIUS) continue;
        if (d2 > 1e-10) {
          const d = Math.sqrt(d2), push = RADIUS - d;
          p.x += (dx / d) * push; p.z += (dz / d) * push;
        } else {
          const opts = [[p.x - B[i], -1, 0], [B[i + 3] - p.x, 1, 0], [p.z - B[i + 2], 0, -1], [B[i + 5] - p.z, 0, 1]].sort((a, b) => a[0] - b[0]);
          p.x += opts[0][1] * (opts[0][0] + RADIUS); p.z += opts[0][2] * (opts[0][0] + RADIUS);
        }
        moved = true;
      }
      if (!moved) break;
    }
  }

  _tryMove(dx, dz) {
    const next = this.player.pos.clone();
    next.x += dx; next.z += dz;
    this._resolveWalls(next);
    const fy = this._floorAt(next.x, next.z, this.player.pos.y + 2.0);   // highest walkable surface under the head
    if (fy === null) return;                                            // off the world
    if (fy > this.player.pos.y + STEP_UP) return;                       // ledge: too high to step up
    this.player.pos.x = next.x; this.player.pos.z = next.z;
  }

  /** One walk-mode simulation step (also used by tests/automation). */
  step(dt) {
    const pl = this.player, k = this.keys;
    const f = new THREE.Vector3(-Math.sin(pl.yaw), 0, -Math.cos(pl.yaw));
    const r = new THREE.Vector3(Math.cos(pl.yaw), 0, -Math.sin(pl.yaw));
    const mv = new THREE.Vector3();
    if (k.has('KeyW') || k.has('ArrowUp')) mv.add(f);
    if (k.has('KeyS') || k.has('ArrowDown')) mv.sub(f);
    if (k.has('KeyD')) mv.add(r);
    if (k.has('KeyA')) mv.sub(r);
    if (k.has('ArrowLeft')) pl.yaw += 1.8 * dt;
    if (k.has('ArrowRight')) pl.yaw -= 1.8 * dt;
    if (this.joy.active) { mv.addScaledVector(f, -this.joy.y); mv.addScaledVector(r, this.joy.x); }
    if (mv.lengthSq() > 0) {
      this.travel = null;
      if (mv.length() > 1) mv.normalize();
      const sp = (k.has('ShiftLeft') || k.has('ShiftRight')) ? RUN : WALK;
      mv.multiplyScalar(sp * dt);
      const n = Math.ceil(mv.length() / 0.12);   // sub-steps so we never tunnel through thin walls
      for (let i = 0; i < n; i++) this._tryMove(mv.x / n, mv.z / n);
    }
    if (this.travel) this._updateTravel(dt);
    const fy = this._floorAt(pl.pos.x, pl.pos.z, pl.pos.y + STEP_UP);
    if (fy !== null) pl.pos.y += (fy - pl.pos.y) * Math.min(1, dt * (fy < pl.pos.y ? 10 : 14));
    this._autoDoors();
    this.camera.position.set(pl.pos.x, pl.pos.y + EYE, pl.pos.z);
    this.camera.rotation.set(pl.pitch, pl.yaw, 0, 'YXZ');
  }

  _updateTravel(dt) {
    const t = this.travel, pl = this.player;
    let remaining = TRAVEL * dt;
    while (remaining > 0 && t.i < t.points.length) {
      const goal = t.points[t.i];
      const dx = goal.x - pl.pos.x, dz = goal.z - pl.pos.z, dist = Math.hypot(dx, dz);
      if (dist < 1e-3) { t.i++; continue; }
      const s = Math.min(dist, remaining);
      pl.pos.x += (dx / dist) * s; pl.pos.z += (dz / dist) * s;
      remaining -= s;
      if (s >= dist - 1e-6) t.i++;
      let dy = Math.atan2(-dx, -dz) - pl.yaw;
      dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      pl.yaw += dy * Math.min(1, dt * 4);
      pl.pitch += (-0.05 - pl.pitch) * Math.min(1, dt * 3);
    }
    if (t.i >= t.points.length) this.travel = null;
  }

  _updateTween(dt) {
    const tw = this.tween;
    tw.t += dt / tw.dur;
    const k = tw.t >= 1 ? 1 : 0.5 - 0.5 * Math.cos(Math.PI * tw.t);
    this.camera.position.lerpVectors(tw.fromPos, tw.toPos, k);
    this.camera.quaternion.slerpQuaternions(tw.fromQ, tw.toQ, k);
    if (tw.t >= 1) { this.tween = null; tw.then?.(); }
  }

  // ---------------------------------------------------------------------------
  // Doors
  // ---------------------------------------------------------------------------
  _openDoor(d, instant = false) {
    if (d.open || !d.aOpen) return;
    d.aClose.stop();
    d.aOpen.reset().play();
    if (instant) d.aOpen.time = d.aOpen.getClip().duration;
    d.open = true;
  }

  _closeDoor(d) {
    if (!d.open || !d.aClose) return;
    d.aOpen.stop();
    d.aClose.reset().play();
    d.open = false;
  }

  _autoDoors() {
    const p = this.player.pos, ahead = this.travel ? this.travel.points.slice(this.travel.i, this.travel.i + 3) : [];
    for (const d of this.M.doors) {
      const dist = Math.hypot(p.x - d.c.x, p.z - d.c.z);
      const onRoute = ahead.some((q) => Math.hypot(q.x - d.c.x, q.z - d.c.z) < 1.6);
      if (dist < 2.3 || (onRoute && dist < 4)) this._openDoor(d, this.o.reducedMotion);
      else if (dist > 5 && d.open) this._closeDoor(d);
    }
  }

  // ---------------------------------------------------------------------------
  // Input
  // ---------------------------------------------------------------------------
  _on(el, ev, fn, o) { el.addEventListener(ev, fn, o); this._listeners.push([el, ev, fn, o]); }

  _bindInput() {
    const el = this.renderer.domElement;
    const look = { id: null, x: 0, y: 0, sx: 0, sy: 0 };
    this._on(el, 'pointerdown', (e) => {
      look.sx = e.clientX; look.sy = e.clientY;
      if (this.mode === 'walk' && look.id === null) { look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY; }
    });
    this._on(el, 'pointermove', (e) => {
      if (this.mode === 'walk' && look.id === e.pointerId) {
        const k = e.pointerType === 'touch' ? 0.006 : 0.0042;
        this.player.yaw -= (e.clientX - look.x) * k;
        this.player.pitch = THREE.MathUtils.clamp(this.player.pitch - (e.clientY - look.y) * k, -1.2, 1.2);
        look.x = e.clientX; look.y = e.clientY;
        if (Math.hypot(e.clientX - look.sx, e.clientY - look.sy) > 6) this.travel = null;
      }
      if (!e.buttons && e.pointerType === 'mouse') this._hover(e);
    });
    const end = (e) => { if (look.id === e.pointerId) look.id = null; };
    this._on(el, 'pointerup', end);
    this._on(el, 'pointercancel', end);
    this._on(el, 'click', (e) => {
      if (Math.hypot(e.clientX - look.sx, e.clientY - look.sy) > 6) return;
      this._pick(e.clientX, e.clientY);
    });
  }

  _ndc(cx, cy) {
    const r = this.renderer.domElement.getBoundingClientRect();
    return new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  }

  _visible(o) { for (; o; o = o.parent) if (!o.visible) return false; return true; }

  _hotspotAt(cx, cy) {
    this.ray.setFromCamera(this._ndc(cx, cy), this.camera);
    this.ray.far = Infinity;
    const hits = this.ray.intersectObjects(this.hotGroup.children, false);
    if (!hits.length) return null;
    const solid = this.ray.intersectObjects(this.M.pickables.filter((o) => this._visible(o)), false)[0];
    return (!solid || hits[0].distance < solid.distance + 0.3) ? hits[0].object.userData.hotspot : null;
  }

  _pick(cx, cy) {
    if (!this.loaded) return;
    const h = this._hotspotAt(cx, cy);
    if (h) { this.goTo(h.id); return; }
    this.ray.setFromCamera(this._ndc(cx, cy), this.camera);
    const hit = this.ray.intersectObjects(this.M.pickables, false).find((x) => this._visible(x.object) && !x.object.material?.transparent);
    let o = hit?.object;
    while (o && !['exhibit', 'room', 'zone', 'door'].includes(o.userData?.kind)) o = o.parent;
    this.o.onInfo?.(o ? { title: o.userData.title || o.name, description: o.userData.description || '', node: o.name } : null);
  }

  _hover(e) {
    if (!this.loaded) return;
    const h = this._hotspotAt(e.clientX, e.clientY);
    this.renderer.domElement.style.cursor = h ? 'pointer' : '';
    this.o.onHover?.(h ? { title: h.title, x: e.clientX, y: e.clientY } : null);
  }

  // ---------------------------------------------------------------------------
  // Frame
  // ---------------------------------------------------------------------------
  _frame() {
    const dt = Math.min(this.clock.getDelta(), 0.1);
    this.uTime.value += dt;
    if (this.tween) this._updateTween(dt);
    else if (this.mode === 'walk') this.step(dt);
    else this.controls.update();
    this.M.mixer?.update(dt);
    const pulse = this.o.reducedMotion ? 1 : 1 + 0.12 * Math.sin(this.uTime.value * 3);
    for (const s of this.hotGroup.children) {
      const d = s.position.distanceTo(this.camera.position);
      s.scale.setScalar(THREE.MathUtils.clamp(d * 0.035, 0.22, 1.4) * pulse);
    }
    this.renderer.render(this.scene, this.camera);
    this.o.onFrame?.(dt);
  }
}
