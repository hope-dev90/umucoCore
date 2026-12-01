// Demo 3 — Rwanda Geological & Mining Explorer.
// A SCHEMATIC cut-away block (not to scale): laterite soil over folded
// metasediments, a granite intrusion with pegmatite/quartz veins carrying
// tin–tantalum–tungsten minerals, a young volcanic (Virunga-style) area, and a
// small processing line. Specimens are loaded from the Mining catalogue API.
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { THREE, createMarkers } from '../three/core';

const W = 22; // block width (x)
const D = 12; // block depth (z)
const BOTTOM = -9;

// Specimens shown on the shelf; slugs match /api/mining/minerals and /rocks.
export const SPECIMENS = [
  { slug: 'cassiterite', kind: 'mineral', color: 0x3a2a22, shape: 'octa' },
  { slug: 'columbite-tantalite', kind: 'mineral', color: 0x1e1f24, shape: 'prism' },
  { slug: 'wolframite', kind: 'mineral', color: 0x2b2a28, shape: 'blade' },
  { slug: 'quartz', kind: 'mineral', color: 0xeae6df, shape: 'prism', transparent: true },
  { slug: 'granite', kind: 'rock', color: 0xc9b4a3, shape: 'rock' },
  { slug: 'basalt', kind: 'rock', color: 0x3d3d3f, shape: 'rock' },
];

const wave = (x, amp, freq, phase) => amp * Math.sin(x * freq + phase);

function bandShape(lower, upper, steps = 60) {
  const s = new THREE.Shape();
  for (let i = 0; i <= steps; i++) {
    const x = -W / 2 + (i / steps) * W;
    if (i === 0) s.moveTo(x, lower(x)); else s.lineTo(x, lower(x));
  }
  for (let i = steps; i >= 0; i--) {
    const x = -W / 2 + (i / steps) * W;
    s.lineTo(x, upper(x));
  }
  s.closePath();
  return s;
}

function extrude(shape, depth = D, z0 = -D / 2) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 24 });
  g.translate(0, 0, z0);
  return g;
}

function stripeTexture(base, line, horizontal = true) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = line; g.globalAlpha = 0.45; g.lineWidth = 2;
  for (let i = 0; i < 128; i += 9) {
    g.beginPath();
    if (horizontal) { g.moveTo(0, i); for (let x = 0; x <= 128; x += 8) g.lineTo(x, i + Math.sin(x * 0.12 + i) * 2); }
    else { g.moveTo(i, 0); g.lineTo(i + 6, 128); }
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(0.25, 0.25);
  return t;
}

function speckleTexture(base, dots) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 128, 128);
  let s = 17;
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 900; i++) {
    g.fillStyle = dots[Math.floor(r() * dots.length)];
    g.fillRect(r() * 128, r() * 128, 1 + r() * 2.5, 1 + r() * 2.5);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(0.3, 0.3);
  return t;
}

function specimenMesh(spec) {
  const mat = new THREE.MeshStandardMaterial({
    color: spec.color, roughness: spec.transparent ? 0.1 : 0.45, metalness: spec.kind === 'mineral' && !spec.transparent ? 0.35 : 0,
    transparent: !!spec.transparent, opacity: spec.transparent ? 0.75 : 1, flatShading: true,
  });
  let geo;
  if (spec.shape === 'octa') geo = new THREE.OctahedronGeometry(0.42, 0);
  else if (spec.shape === 'prism') { geo = new THREE.CylinderGeometry(0.22, 0.26, 0.9, 6); }
  else if (spec.shape === 'blade') { geo = new THREE.BoxGeometry(0.75, 0.55, 0.16); }
  else geo = new THREE.DodecahedronGeometry(0.42, 0);
  const m = new THREE.Mesh(geo, mat);
  if (spec.shape === 'prism') {
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.3, 6), mat);
    tip.position.y = 0.6;
    m.add(tip);
  }
  return m;
}

export async function createGeologicalExplorer({ stage, onSelect, onProgress, apiJson }) {
  const { scene, camera, renderer, quality: q } = stage;
  scene.background = new THREE.Color(0x1b1714);
  scene.fog = new THREE.Fog(0x1b1714, 50, 120);
  scene.add(new THREE.HemisphereLight(0xf2e8dc, 0x2b241f, 1.2));
  const key = new THREE.DirectionalLight(0xfff2e0, 2.2);
  key.position.set(12, 22, 16);
  if (q.shadows) {
    key.castShadow = true;
    key.shadow.mapSize.set(q.shadowMap, q.shadowMap);
    Object.assign(key.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 80 });
  }
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xb8c8ff, 0.6);
  rim.position.set(-14, 8, -12);
  scene.add(rim);

  const pickables = [];
  const layers = []; // { key, group, baseY, lift }
  const tagged = (mesh, k) => { mesh.userData.hotspotKey = k; mesh.castShadow = q.shadows; mesh.receiveShadow = q.shadows; pickables.push(mesh); return mesh; };

  // Boundaries (top → bottom). x runs west (−) to east (+).
  const surface = (x) => 1.2 + wave(x, 1.1, 0.42, 0.3) + wave(x, 0.5, 1.1, 1.7);
  const soilBase = (x) => surface(x) - 1.1 - wave(x, 0.2, 0.9, 0.4);
  const bandA = (x) => -1.6 + wave(x, 1.3, 0.38, 0.9);
  const bandB = (x) => -4.3 + wave(x, 1.5, 0.38, 1.3);

  const addLayer = (k, meshes, lift) => {
    const group = new THREE.Group();
    meshes.forEach((m) => group.add(tagged(m, k)));
    scene.add(group);
    layers.push({ key: k, group, lift });
    return group;
  };

  // Laterite soil
  addLayer('layer-soil', [new THREE.Mesh(extrude(bandShape(soilBase, surface)), new THREE.MeshStandardMaterial({ map: speckleTexture('#b0532f', ['#8f3f22', '#c86a40', '#6e3019']), roughness: 1 }))], 5.2);
  // Metasediments: quartzite / schist / phyllite bands, one teaching unit
  addLayer('layer-metasediments', [
    new THREE.Mesh(extrude(bandShape(bandA, soilBase)), new THREE.MeshStandardMaterial({ map: stripeTexture('#d9cbb5', '#a8977d'), roughness: 0.9 })),
    new THREE.Mesh(extrude(bandShape(bandB, bandA)), new THREE.MeshStandardMaterial({ map: stripeTexture('#7f6c60', '#4f4038'), roughness: 0.9 })),
    new THREE.Mesh(extrude(bandShape(() => BOTTOM, bandB)), new THREE.MeshStandardMaterial({ map: stripeTexture('#5b5552', '#3b3634'), roughness: 0.95 })),
  ], 3.2);

  // Granite intrusion (slightly wider in z so its faces sit in front)
  const graniteShape = new THREE.Shape();
  graniteShape.moveTo(-1.5, BOTTOM);
  graniteShape.bezierCurveTo(-1.8, -4, 0.5, -2.2, 3.2, -2.6);
  graniteShape.bezierCurveTo(6.2, -3.0, 7.2, -5.5, 7.6, BOTTOM);
  graniteShape.closePath();
  addLayer('layer-granite', [new THREE.Mesh(extrude(graniteShape, D + 0.04, -D / 2 - 0.02), new THREE.MeshStandardMaterial({ map: speckleTexture('#cdb8a8', ['#3b2f2a', '#f7f1e8', '#c98a73']), roughness: 0.85 }))], 1.2);

  // Pegmatite / quartz veins with dark ore crystals
  const veinMat = new THREE.MeshStandardMaterial({ color: 0xf1ece4, roughness: 0.6 });
  const oreMat = new THREE.MeshStandardMaterial({ color: 0x241d1a, roughness: 0.35, metalness: 0.4, flatShading: true });
  const veinMeshes = [];
  for (const [x0, x1, y1, w] of [[1.0, -0.6, 0.0, 0.35], [4.2, 5.4, -0.2, 0.3], [2.6, 3.0, 0.4, 0.22]]) {
    const s = new THREE.Shape();
    // veins root inside the granite and rise into the older rocks above it
    s.moveTo(x0 - w, -3.8); s.lineTo(x1 - w * 0.6, y1); s.lineTo(x1 + w * 0.6, y1); s.lineTo(x0 + w, -3.8); s.closePath();
    veinMeshes.push(new THREE.Mesh(extrude(s, D + 0.08, -D / 2 - 0.04), veinMat));
    for (let k = 0; k < 4; k++) {
      const t = (k + 0.5) / 4;
      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.17, 0), oreMat);
      crystal.position.set(x0 + (x1 - x0) * t, -3.2 + (y1 + 3.2) * t, D / 2 + 0.08);
      crystal.rotation.set(k, k * 0.7, 0);
      veinMeshes.push(crystal);
    }
  }
  addLayer('pegmatite', veinMeshes, 2.2);

  // Young volcanic area to the west: basalt flows and scoria cones
  const basaltShape = bandShape((x) => (x < -4 ? surface(x) - 0.2 - Math.max(0, (-4 - x) * 0.25) : surface(x)), (x) => (x < -4 ? surface(x) + 0.5 + Math.max(0, (-4 - x) * 0.12) : surface(x)));
  const basaltMat = new THREE.MeshStandardMaterial({ color: 0x343437, roughness: 0.95, flatShading: true });
  const cones = [];
  for (const [x, z, s] of [[-8.6, -2.5, 1.2], [-7.0, 2.8, 0.85]]) {
    const c = new THREE.Mesh(new THREE.ConeGeometry(1.6 * s, 2.2 * s, 9, 1, true), new THREE.MeshStandardMaterial({ color: 0x5a3328, roughness: 1, flatShading: true }));
    c.position.set(x, surface(x) + 0.5 + 1.0 * s, z);
    cones.push(c);
  }
  // slightly deeper than the block so its faces sit in front of the soil (no z-fighting)
  addLayer('basalt', [new THREE.Mesh(extrude(basaltShape, D + 0.12, -D / 2 - 0.06), basaltMat), ...cones], 6.4);

  // Grassy top surface
  const topGeo = new THREE.PlaneGeometry(W, D, 80, 20);
  topGeo.rotateX(-Math.PI / 2);
  const pos = topGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, surface(pos.getX(i)) + 0.02);
  topGeo.computeVertexNormals();
  const top = new THREE.Mesh(topGeo, new THREE.MeshStandardMaterial({ color: 0x6f8a3a, roughness: 1 }));
  scene.add(tagged(top, 'layer-soil'));
  layers[0].group.add(top);

  // Plinth under the block
  const base = new THREE.Mesh(new THREE.BoxGeometry(W + 1.2, 0.6, D + 1.2), new THREE.MeshStandardMaterial({ color: 0x2c2622, roughness: 1 }));
  base.position.y = BOTTOM - 0.3;
  base.receiveShadow = q.shadows;
  scene.add(base);

  // ── Processing line (east side) ──────────────────────────────────────────
  const proc = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0x8a8f94, roughness: 0.5, metalness: 0.6 });
  const crusher = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 1.4), metal);
  crusher.position.set(0, 0.7, 0);
  const hopper = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.3, 0.9, 4, 1, true), metal);
  hopper.position.set(0, 1.85, 0); hopper.rotation.y = Math.PI / 4;
  const table = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 1.3), new THREE.MeshStandardMaterial({ color: 0x9a7b52, roughness: 0.8 }));
  table.position.set(2.4, 0.75, 0); table.rotation.z = -0.12;
  const pile = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.5, 10), oreMat);
  pile.position.set(4.3, 0.25, 0);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.8, 0.5, 10), new THREE.MeshStandardMaterial({ color: 0xc9b9a0, roughness: 1 }));
  tail.position.set(4.0, 0.25, 1.6);
  [crusher, hopper, table, pile, tail].forEach((m) => proc.add(tagged(m, 'processing')));
  proc.position.set(W / 2 + 3.5, BOTTOM, 3);
  scene.add(proc);

  // ── Specimen shelf (front) ───────────────────────────────────────────────
  const shelf = new THREE.Group();
  const specimens = [];
  SPECIMENS.forEach((spec, i) => {
    const x = -W / 2 + 2 + i * ((W - 4) / (SPECIMENS.length - 1));
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 1.0, 16), new THREE.MeshStandardMaterial({ color: 0xe9e0d2, roughness: 0.9 }));
    ped.position.set(x, BOTTOM + 0.5, D / 2 + 3.2);
    const m = specimenMesh(spec);
    m.position.set(x, BOTTOM + 1.55, D / 2 + 3.2);
    const k = `${spec.kind}:${spec.slug}`;
    m.traverse((o) => { if (o.isMesh) tagged(o, k); });
    tagged(ped, k);
    shelf.add(ped, m);
    specimens.push({ ...spec, mesh: m, key: k });
  });
  scene.add(shelf);

  onProgress?.(0.7);

  // Catalogue data for the specimens (public mining API).
  const catalogue = {};
  try {
    const [minerals, rocks] = await Promise.all([apiJson('/api/mining/minerals'), apiJson('/api/mining/rocks')]);
    const list = (d) => d.items || d.minerals || d.rocks || d.data || (Array.isArray(d) ? d : []);
    for (const m of list(minerals)) catalogue[`mineral:${m.slug}`] = { ...m, kind: 'mineral' };
    for (const r of list(rocks)) catalogue[`rock:${r.slug}`] = { ...r, kind: 'rock' };
  } catch { /* the scene still works without catalogue data */ }

  // ── Controls & interaction ───────────────────────────────────────────────
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.minDistance = 8;
  controls.maxDistance = 55;
  controls.maxPolarAngle = Math.PI * 0.62;
  const home = () => { camera.position.set(10, 6, 30); controls.target.set(0, -3, 2); controls.update(); };
  home();

  const markers = createMarkers(stage, 0xffc35a);
  const markerPos = {
    'layer-soil': [6, surface(6) + 1.2, D / 2],
    'layer-metasediments': [-2, -1.5, D / 2 + 0.4],
    'layer-granite': [3, -5.5, D / 2 + 0.4],
    pegmatite: [1.2, -1.2, D / 2 + 0.5],
    basalt: [-8.4, surface(-8.4) + 3.6, -2.5],
    processing: [W / 2 + 5.5, BOTTOM + 2.6, 3],
  };
  for (const [k, p] of Object.entries(markerPos)) markers.add(k, new THREE.Vector3(...p));

  let exploded = false;
  let explodeT = 0;
  let spin = 0;
  let selectedKey = null;

  const select = (k) => {
    selectedKey = k;
    markers.select(k);
    const data = catalogue[k] || null;
    onSelect?.({ key: k, specimen: data, isSpecimen: k.includes(':') });
  };

  const focus = (k) => {
    const p = markerPos[k];
    const spec = specimens.find((s) => s.key === k);
    const target = p ? new THREE.Vector3(...p) : spec ? spec.mesh.position.clone() : null;
    if (target) {
      focusTween = { t: 0, fromT: controls.target.clone(), toT: target, fromP: camera.position.clone(), toP: target.clone().add(new THREE.Vector3(4, 3, 12)) };
    }
    select(k);
  };
  let focusTween = null;

  const down = { x: 0, y: 0 };
  stage.on(stage.canvas, 'pointerdown', (e) => { down.x = e.clientX; down.y = e.clientY; });
  stage.on(stage.canvas, 'click', (e) => {
    if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) return;
    const m = stage.raycast(e.clientX, e.clientY, markers.group.children, false)[0];
    if (m) { focus(m.object.userData.hotspotKey); return; }
    const hit = stage.raycast(e.clientX, e.clientY, pickables, false)[0];
    if (hit?.object.userData.hotspotKey) select(hit.object.userData.hotspotKey);
  });
  stage.on(stage.canvas, 'pointermove', (e) => {
    if (e.buttons || e.pointerType !== 'mouse') return;
    const over = stage.raycast(e.clientX, e.clientY, [...markers.group.children, ...pickables], false)[0];
    stage.canvas.style.cursor = over?.object.userData.hotspotKey ? 'pointer' : '';
  });

  const offFrame = stage.onFrame((dt) => {
    explodeT += ((exploded ? 1 : 0) - explodeT) * Math.min(1, dt * 4);
    for (const l of layers) l.group.position.y = l.lift * explodeT;
    spin += dt * 0.6;
    for (const s of specimens) s.mesh.rotation.y = spin + (s.key === selectedKey ? spin : 0);
    if (focusTween) {
      focusTween.t = Math.min(1, focusTween.t + dt / 1.1);
      const k = 0.5 - 0.5 * Math.cos(Math.PI * focusTween.t);
      controls.target.lerpVectors(focusTween.fromT, focusTween.toT, k);
      camera.position.lerpVectors(focusTween.fromP, focusTween.toP, k);
      if (focusTween.t >= 1) focusTween = null;
    }
    controls.update();
  });

  onProgress?.(1);
  onSelect?.({ key: 'overview', auto: true });

  return {
    modes: ['orbit'],
    mode: 'orbit',
    setMode() {},
    hotspots: [...Object.keys(markerPos), ...specimens.map((s) => s.key)].map((k) => ({ key: k })),
    goTo: focus,
    reset() { exploded = false; focusTween = null; home(); select('overview'); },
    toggleExplode() { exploded = !exploded; return exploded; },
    catalogue,
    specimens: specimens.map((s) => ({ key: s.key, slug: s.slug, kind: s.kind })),
    setJoystick() {},
    dispose() { offFrame(); markers.dispose(); controls.dispose(); },
  };
}
