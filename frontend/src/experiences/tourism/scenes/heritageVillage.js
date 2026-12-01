// Demo 2 — the King's Palace, Nyanza (Rukari): the reconstructed royal residence.
// Built procedurally (no external assets) from 2020s photographs of the
// reconstruction (Wikimedia Commons: "King's Palace Museum 2022-1",
// "Rwanda Nyanza Mwami Palace", "Nyanza 06/07"). What the photos show and the
// model follows: a very large dome thatched in layered horizontal courses with a
// thin spike on top, a skirt of upright reed bundles round the base, a tall
// arched doorway under a thatched hood with a pole in the middle, a raised red
// threshold with a white rim, a tall woven reed fence on bare reddish earth,
// smaller thatched huts behind, and inside: slender poles, woven reed screens
// with black-and-white patterns, and floor mats.
// Sizes are read off photographs, not measured; positions of the smaller huts,
// the granary and the objects are illustrative.
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { THREE, createMarkers } from '../three/core';
import { createWalker } from '../three/walker';

// Guided route: hotspot keys in visiting order (texts come from the API).
// Outside first, then into the royal hut.
export const VILLAGE_TOUR = ['village', 'urugo', 'gathering', 'ingoma', 'imigongo', 'igisoro', 'ikigega', 'inzu', 'agaseke', 'inanga'];

function canvasTexture(w, h, draw, repeat = [1, 1]) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  t.anisotropy = 4;
  return t;
}

// Seeded random so the palace looks the same on every visit.
function rng(seed = 7) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

// Grass thatch: dense vertical strands, golden-tan with grey weathered tips.
const thatchTexture = (repeat) => canvasTexture(512, 256, (g, w, h) => {
  g.fillStyle = '#8f7146'; g.fillRect(0, 0, w, h);
  const r = rng(3);
  for (let i = 0; i < 5200; i++) {
    const x = r() * w; const y = r() * h * 1.1 - 20; const len = 30 + r() * 70;
    const v = r();
    const c = v < 0.18 ? [120, 112, 98] : v < 0.6 ? [176, 140, 86] : [150, 115, 66];
    g.strokeStyle = `rgba(${c[0] + r() * 30},${c[1] + r() * 24},${c[2] + r() * 18},${0.45 + r() * 0.5})`;
    g.lineWidth = 0.8 + r() * 1.6;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y + len); g.stroke();
  }
  const grad = g.createLinearGradient(0, 0, 0, h);   // darker under each course lip
  grad.addColorStop(0, 'rgba(40,28,14,0.0)'); grad.addColorStop(0.75, 'rgba(40,28,14,0.0)'); grad.addColorStop(1, 'rgba(40,28,14,0.45)');
  g.fillStyle = grad; g.fillRect(0, 0, w, h);
}, repeat);

// Inside of the dome: bent poles converging on the top, with binding rings.
const ribsTexture = () => canvasTexture(512, 512, (g, w, h) => {
  g.fillStyle = '#5b432a'; g.fillRect(0, 0, w, h);
  const r = rng(9);
  for (let i = 0; i < 1800; i++) {
    g.fillStyle = `rgba(${120 + r() * 50},${90 + r() * 40},${50 + r() * 30},0.35)`;
    g.fillRect(r() * w, r() * h, 1 + r() * 2, 6 + r() * 16);
  }
  for (let x = 6; x < w; x += 32) { g.fillStyle = 'rgba(196,160,108,0.9)'; g.fillRect(x, 0, 7, h); g.fillStyle = 'rgba(40,26,12,0.6)'; g.fillRect(x + 7, 0, 2, h); }
  for (let y = 20; y < h; y += 46) { g.fillStyle = 'rgba(70,48,24,0.85)'; g.fillRect(0, y, w, 5); }
}, [14, 3]);

// Tall reed fence: upright reeds tied with dark horizontal bindings.
const fenceTexture = () => canvasTexture(256, 256, (g, w, h) => {
  g.fillStyle = '#9b7b4d'; g.fillRect(0, 0, w, h);
  const r = rng(13);
  for (let x = 0; x < w; x += 3 + r() * 2) {
    const s = 130 + r() * 60;
    g.fillStyle = `rgb(${s + 20},${s - 5},${s - 60})`;
    g.fillRect(x, 0, 2 + r() * 1.5, h);
    g.fillStyle = 'rgba(50,34,18,0.45)'; g.fillRect(x + 2, 0, 1, h);
  }
  for (const y of [0.28, 0.55, 0.82]) {
    g.fillStyle = '#3d2a17'; g.fillRect(0, y * h - 4, w, 8);
    g.fillStyle = 'rgba(210,180,130,0.35)';
    for (let x = 0; x < w; x += 10) g.fillRect(x, y * h - 4, 4, 8);
  }
  // ragged top
  g.fillStyle = 'rgba(0,0,0,0)';
}, [60, 1]);

// Woven reed screen with black and white geometric bands (photos of the interior).
const screenTexture = () => canvasTexture(512, 512, (g, w, h) => {
  g.fillStyle = '#c08a4c'; g.fillRect(0, 0, w, h);
  const r = rng(17);
  for (let x = 0; x < w; x += 4) { g.fillStyle = `rgba(${150 + r() * 50},${100 + r() * 30},${50 + r() * 20},0.6)`; g.fillRect(x, 0, 3, h); }
  const band = (y0, bh, k) => {
    g.fillStyle = '#1d1712'; g.fillRect(0, y0, w, bh);
    const s = bh;
    for (let x = 0; x < w; x += s) {
      g.fillStyle = '#efe7d8';
      g.beginPath();
      if (k % 2) { g.moveTo(x, y0 + bh); g.lineTo(x + s / 2, y0 + 4); g.lineTo(x + s, y0 + bh); }
      else { g.moveTo(x + s / 2, y0 + 3); g.lineTo(x + s - 3, y0 + bh / 2); g.lineTo(x + s / 2, y0 + bh - 3); g.lineTo(x + 3, y0 + bh / 2); }
      g.closePath(); g.fill();
      if (!(k % 2)) { g.fillStyle = '#1d1712'; g.beginPath(); g.arc(x + s / 2, y0 + bh / 2, s * 0.12, 0, Math.PI * 2); g.fill(); }
    }
  };
  band(60, 44, 0); band(170, 34, 1); band(300, 44, 0); band(410, 34, 1);
  for (let y = 0; y < h; y += 8) { g.fillStyle = 'rgba(60,36,16,0.12)'; g.fillRect(0, y, w, 2); }
}, [6, 1]);

const matTexture = () => canvasTexture(256, 256, (g, w, h) => {
  g.fillStyle = '#b98e55'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) {
    g.fillStyle = (x / 8 + y / 8) % 2 ? 'rgba(120,84,44,0.45)' : 'rgba(230,200,150,0.3)';
    g.fillRect(x, y, 8, 8);
  }
  g.fillStyle = '#6b2f1c'; g.fillRect(0, 24, w, 10); g.fillRect(0, h - 34, w, 10);
}, [2, 2]);

const earthTexture = (repeat) => canvasTexture(256, 256, (g, w, h) => {
  g.fillStyle = '#a7714a'; g.fillRect(0, 0, w, h);
  const r = rng(5);
  for (let i = 0; i < 3200; i++) {
    g.fillStyle = `rgba(${130 + r() * 70},${80 + r() * 50},${50 + r() * 30},0.4)`;
    g.beginPath(); g.arc(r() * w, r() * h, r() * 2.4, 0, Math.PI * 2); g.fill();
  }
}, repeat);

const grassTexture = () => canvasTexture(256, 256, (g, w, h) => {
  g.fillStyle = '#6f8a3e'; g.fillRect(0, 0, w, h);
  const r = rng(11);
  for (let i = 0; i < 3000; i++) {
    g.fillStyle = `rgba(${60 + r() * 60},${100 + r() * 60},${30 + r() * 30},0.5)`;
    g.fillRect(r() * w, r() * h, 2, 2 + r() * 4);
  }
}, [30, 30]);

const imigongoTexture = () => canvasTexture(512, 512, (g, w, h) => {
  g.fillStyle = '#1f1a17'; g.fillRect(0, 0, w, h);
  const s = 64;
  for (let row = 0; row < h / s; row++) {
    for (let col = 0; col < w / s; col++) {
      const x = col * s; const y = row * s;
      g.fillStyle = (row + col) % 2 ? '#efe6d6' : '#b5502f';
      g.beginPath();
      if ((row + col) % 2) { g.moveTo(x, y + s); g.lineTo(x + s / 2, y); g.lineTo(x + s, y + s); }
      else { g.moveTo(x, y); g.lineTo(x + s / 2, y + s); g.lineTo(x + s, y); }
      g.closePath(); g.fill();
      g.strokeStyle = '#1f1a17'; g.lineWidth = 8; g.stroke();
    }
  }
});

const igisoroTexture = () => canvasTexture(512, 256, (g, w, h) => {
  g.fillStyle = '#7a4a2a'; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 8; c++) {
      const x = 32 + c * 64; const y = 32 + r * 64;
      g.fillStyle = '#3e2414'; g.beginPath(); g.arc(x, y, 22, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#d9cfb8';
      for (let k = 0; k < 2; k++) { g.beginPath(); g.arc(x - 6 + k * 12, y + (k ? 4 : -3), 6, 0, Math.PI * 2); g.fill(); }
    }
  }
});

// An arch outline (two legs and a half circle) as a flat band between two widths.
function archBand(inHalf, outHalf, legH) {
  const s = new THREE.Shape();
  s.moveTo(-outHalf, 0);
  s.lineTo(-outHalf, legH);
  s.absarc(0, legH, outHalf, Math.PI, 0, true);
  s.lineTo(outHalf, 0);
  s.lineTo(inHalf, 0);
  s.lineTo(inHalf, legH);
  s.absarc(0, legH, inHalf, 0, Math.PI, false);
  s.lineTo(-inHalf, 0);
  s.closePath();
  return s;
}

export async function createHeritageVillage({ stage, onSelect, onProgress, onModeChange }) {
  const { scene, camera, renderer, quality: q } = stage;
  const sky = 0xc4d6e3;
  scene.background = new THREE.Color(sky);
  scene.fog = new THREE.Fog(sky, 45, 130);

  scene.add(new THREE.HemisphereLight(0xe8eff5, 0x7a5a3a, 1.2));
  const sun = new THREE.DirectionalLight(0xfff0d8, 2.5);
  sun.position.set(20, 32, 16);
  if (q.shadows) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(q.shadowMap, q.shadowMap);
    Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 100 });
    sun.shadow.bias = -0.0005;
  }
  scene.add(sun);

  const boxes = [];
  const pickables = [];
  const stations = new Map(); // key -> { marker, stand }
  const tag = (obj, key) => { obj.traverse((o) => { if (key) o.userData.hotspotKey = key; if (o.isMesh) { if (key) pickables.push(o); o.castShadow = q.shadows; o.receiveShadow = q.shadows; } }); return obj; };
  const addBox = (cx, cz, hx, hz, h = 3) => boxes.push(cx - hx, 0, cz - hz, cx + hx, h, cz + hz);
  const V = (x, z) => new THREE.Vector3(x, 0, z);
  const seg = q.vegetation < 0.5 ? 36 : 64;

  const mats = {
    thatch: new THREE.MeshStandardMaterial({ map: thatchTexture([26, 1]), roughness: 1, side: THREE.DoubleSide }),
    thatchSmall: new THREE.MeshStandardMaterial({ map: thatchTexture([12, 1]), roughness: 1, side: THREE.DoubleSide }),
    hood: new THREE.MeshStandardMaterial({ map: thatchTexture([0.9, 0.6]), roughness: 1 }),
    ribs: new THREE.MeshStandardMaterial({ map: ribsTexture(), roughness: 1, side: THREE.BackSide }),
    reedBundle: new THREE.MeshStandardMaterial({ color: 0xa7824f, roughness: 1 }),
    fence: new THREE.MeshStandardMaterial({ map: fenceTexture(), roughness: 1, side: THREE.DoubleSide }),
    screen: new THREE.MeshStandardMaterial({ map: screenTexture(), roughness: 0.95, side: THREE.DoubleSide }),
    mat: new THREE.MeshStandardMaterial({ map: matTexture(), roughness: 1 }),
    pole: new THREE.MeshStandardMaterial({ color: 0xc9a77a, roughness: 0.85 }),
    wood: new THREE.MeshStandardMaterial({ color: 0x6b4a2e, roughness: 0.9 }),
    darkWood: new THREE.MeshStandardMaterial({ color: 0x3e2a1a, roughness: 0.85 }),
    red: new THREE.MeshStandardMaterial({ color: 0x9c3a24, roughness: 0.9 }),
    white: new THREE.MeshStandardMaterial({ color: 0xece6da, roughness: 0.85 }),
    earth: new THREE.MeshStandardMaterial({ map: earthTexture([14, 14]), roughness: 1 }),
    earthIn: new THREE.MeshStandardMaterial({ map: earthTexture([4, 4]), roughness: 1, color: 0xb58a6a }),
    skin: new THREE.MeshStandardMaterial({ color: 0xd8c3a0, roughness: 0.8 }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x4b7330, roughness: 0.9, side: THREE.DoubleSide }),
    canopy: new THREE.MeshStandardMaterial({ color: 0x3f6428, roughness: 0.95, flatShading: true }),
    bark: new THREE.MeshStandardMaterial({ color: 0x6d5a48, roughness: 1 }),
    gourd: new THREE.MeshStandardMaterial({ color: 0xd9c08a, roughness: 0.7 }),
  };

  // ── Ground: grass outside, bare reddish earth inside the fence ───────────
  const FENCE_R = 19;
  const ground = new THREE.Mesh(new THREE.CircleGeometry(130, 48), new THREE.MeshStandardMaterial({ map: grassTexture(), roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = q.shadows;
  scene.add(ground);
  const yard = new THREE.Mesh(new THREE.CircleGeometry(FENCE_R + 0.2, seg), mats.earth);
  yard.rotation.x = -Math.PI / 2;
  yard.position.y = 0.01;
  yard.receiveShadow = q.shadows;
  scene.add(yard);
  // earth path from the gate out to the visitors' approach
  const path = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 12), mats.earth);
  path.rotation.x = -Math.PI / 2;
  path.position.set(0, 0.012, FENCE_R + 5);
  scene.add(path);

  // rolling hills on the horizon
  const hillMat = new THREE.MeshStandardMaterial({ color: 0x5f7a3a, roughness: 1, flatShading: true });
  const r0 = rng(21);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const hill = new THREE.Mesh(new THREE.SphereGeometry(16 + r0() * 12, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), hillMat);
    hill.scale.y = 0.32 + r0() * 0.3;
    hill.position.set(Math.cos(a) * (82 + r0() * 18), -1, Math.sin(a) * (82 + r0() * 18));
    scene.add(hill);
  }

  // ── Thatched dome builder ────────────────────────────────────────────────
  // Profile radius at height y: wide near the ground, rounding into the top.
  const domeR = (R, H, y) => R * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, y / H), 2.4)), 0.5);
  const buildDome = ({ R, H, courses, doorHalf, doorTop, skirtH, material, skirtCount, finial }) => {
    const g = new THREE.Group();
    const y0 = skirtH * 0.75;
    // Layered horizontal courses: each one flares out into a lip over the course below.
    for (let i = 0; i < courses; i++) {
      const a = y0 + ((H - y0) * i) / courses;
      const b = y0 + ((H - y0) * (i + 1)) / courses;
      const ra = domeR(R, H, a); const rb = domeR(R, H, b);
      const lip = 0.18 + 0.16 * (1 - i / courses);
      const pts = [
        new THREE.Vector2(ra + 0.03, a + 0.3),
        new THREE.Vector2(ra + lip, a - 0.08),
        new THREE.Vector2(ra + lip * 0.55, a + 0.05),
        new THREE.Vector2(i === courses - 1 ? 0.02 : rb + 0.08, i === courses - 1 ? H + 0.15 : b + 0.14),
      ];
      let phiStart = 0; let phiLen = Math.PI * 2;
      if (doorHalf && a < doorTop - 0.2) {
        const gap = Math.asin(Math.min(0.98, (doorHalf + 0.12) / Math.max(ra, doorHalf + 0.2)));
        phiStart = gap; phiLen = Math.PI * 2 - gap * 2;
      }
      g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, seg, phiStart, phiLen), material));
    }
    // Skirt of upright reed bundles around the base.
    if (skirtCount) {
      const bundle = new THREE.CylinderGeometry(0.07, 0.11, skirtH, 5);
      bundle.translate(0, skirtH / 2, 0);
      const im = new THREE.InstancedMesh(bundle, mats.reedBundle, skirtCount);
      const m = new THREE.Matrix4(); const qt = new THREE.Quaternion(); const e = new THREE.Euler();
      const rr = rng(Math.round(R * 100));
      let n = 0;
      const gap = doorHalf ? Math.asin(Math.min(0.98, (doorHalf + 0.35) / R)) : 0;
      for (let i = 0; i < skirtCount; i++) {
        const phi = (i / skirtCount) * Math.PI * 2;
        if (doorHalf && (phi < gap || phi > Math.PI * 2 - gap)) continue;
        const r = R + 0.02 + rr() * 0.08;
        e.set((rr() - 0.5) * 0.08, 0, -0.08 - rr() * 0.06);   // lean outward a little
        qt.setFromEuler(e);
        const yq = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), phi);
        qt.premultiply(yq);
        m.compose(new THREE.Vector3(Math.sin(phi) * r, 0, Math.cos(phi) * r), qt, new THREE.Vector3(1, 0.9 + rr() * 0.25, 1));
        im.setMatrixAt(n++, m);
      }
      im.count = n;
      g.add(im);
    }
    // Thin spike on the top.
    if (finial) {
      const knob = new THREE.Mesh(new THREE.SphereGeometry(finial * 0.18, 10, 8), mats.thatch);
      knob.scale.y = 0.7;
      knob.position.y = H + 0.1;
      const spike = new THREE.Mesh(new THREE.CylinderGeometry(0.02, finial * 0.035, finial, 6), mats.darkWood);
      spike.position.y = H + finial / 2;
      g.add(knob, spike);
    }
    return g;
  };

  // Thatched hood over an arched doorway, facing +z. Returns the group and its front z.
  const buildHood = ({ inHalf, outHalf, legH, depth }) => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.ExtrudeGeometry(archBand(inHalf, outHalf + 0.12, legH), { depth, bevelEnabled: false, curveSegments: 18 }), mats.hood);
    g.add(body);
    // a thick thatch brim at the front, like the hood in the photos
    const brim = new THREE.Mesh(new THREE.ExtrudeGeometry(archBand(inHalf + 0.05, outHalf + 0.32, legH), { depth: 0.55, bevelEnabled: false, curveSegments: 18 }), mats.hood);
    brim.position.z = depth - 0.55;
    g.add(brim);
    // reddish edging round the opening
    const edge = new THREE.Mesh(new THREE.ExtrudeGeometry(archBand(inHalf - 0.02, inHalf + 0.1, legH), { depth: 0.05, bevelEnabled: false, curveSegments: 18 }), mats.red);
    edge.position.z = depth;
    g.add(edge);
    return g;
  };

  // ── The royal hut ────────────────────────────────────────────────────────
  const HX = 0; const HZ = -3;
  const R = 6.2; const H = 9.0;
  const DOOR_HALF = 0.95; const DOOR_LEG = 2.15; const DOOR_TOP = DOOR_LEG + DOOR_HALF;
  const hut = new THREE.Group();
  hut.add(buildDome({ R, H, courses: 15, doorHalf: 1.4, doorTop: DOOR_TOP + 0.5, skirtH: 1.45, material: mats.thatch, skirtCount: q.vegetation < 0.5 ? 150 : 260, finial: 2.4 }));
  const HOOD_Z0 = R - 1.3; const HOOD_DEPTH = 2.4;
  const hood = buildHood({ inHalf: DOOR_HALF, outHalf: 1.45, legH: DOOR_LEG, depth: HOOD_DEPTH });
  hood.position.z = HOOD_Z0;
  hut.add(hood);
  const HOOD_END = HOOD_Z0 + HOOD_DEPTH;
  // pole standing in the middle of the doorway
  const doorPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, DOOR_TOP, 8), mats.pole);
  doorPole.position.set(0, DOOR_TOP / 2, HOOD_END - 0.35);
  hut.add(doorPole);

  // Inside: a dome lining of bent poles, a floor, slender roof poles, screens, mats.
  const lining = (yA, yB, gapHalf) => {
    const pts = [];
    for (let i = 0; i <= 14; i++) { const y = yA + ((yB - yA) * i) / 14; pts.push(new THREE.Vector2(Math.max(0.03, domeR(R, H, y) - 0.32), y)); }
    const gap = gapHalf ? Math.asin(gapHalf / (R - 0.32)) : 0;
    return new THREE.Mesh(new THREE.LatheGeometry(pts, seg, gap, Math.PI * 2 - gap * 2), mats.ribs);
  };
  hut.add(lining(0, DOOR_TOP, DOOR_HALF + 0.05), lining(DOOR_TOP, H - 0.25, 0));
  const floor = new THREE.Mesh(new THREE.CircleGeometry(R - 0.25, seg), mats.earthIn);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.02;
  hut.add(floor);
  const innerTop = (r) => {   // height of the lining above radius r
    let lo = 0; let hi = H;
    for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (domeR(R, H, mid) - 0.32 > r) lo = mid; else hi = mid; }
    return lo;
  };
  const poles = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + Math.PI / 10;
    const r = 2.3;
    const ph = innerTop(r);
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.085, ph, 7), mats.pole);
    p.position.set(Math.sin(a) * r, ph / 2, Math.cos(a) * r);
    hut.add(p);
    poles.push([Math.sin(a) * r, Math.cos(a) * r]);
  }
  // Woven screens closing off the back of the hut, with an opening in the middle.
  const SCREEN_R = 3.5; const SCREEN_H = 2.4;
  const screenArcs = [[Math.PI - 1.35, 1.05], [Math.PI + 0.3, 1.05]];
  for (const [start, len] of screenArcs) {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(SCREEN_R, SCREEN_R, SCREEN_H, 28, 1, true, start, len), mats.screen);
    s.position.y = SCREEN_H / 2;
    hut.add(s);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(SCREEN_R, 0.04, 4, 28, len), mats.pole);
    rim.rotation.x = Math.PI / 2;
    const rimGroup = new THREE.Group();
    rimGroup.add(rim);
    rimGroup.rotation.y = start + len - Math.PI / 2;
    rimGroup.position.y = SCREEN_H;
    hut.add(rimGroup);
  }
  // low bed behind the screens
  const bed = new THREE.Group();
  const bedBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.42, 1.3), mats.wood);
  bedBase.position.y = 0.21;
  const bedMat = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.06, 1.2), mats.mat);
  bedMat.position.y = 0.45;
  bed.add(bedBase, bedMat);
  bed.position.set(0, 0, -4.7);
  hut.add(bed);
  // floor mats in the front part of the hut
  for (const [x, z, rot, w, d] of [[-2.6, 1.4, 0.5, 2.0, 1.4], [2.6, 1.6, -0.5, 2.0, 1.4], [0, 0.2, 0, 2.4, 1.6]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mats.mat);
    m.rotation.set(-Math.PI / 2, 0, rot);
    m.position.set(x, 0.03, z);
    hut.add(m);
  }
  hut.position.set(HX, 0, HZ);
  scene.add(tag(hut, 'inzu'));
  const lamp = new THREE.PointLight(0xffd6a0, 22, 12, 2);
  lamp.position.set(HX, 3.0, HZ - 0.5);
  scene.add(lamp);

  // Raised semicircular threshold in front of the door: red top, white rim, white bowl.
  const TH_R = 1.7; const TH_H = 0.24; const TH_Z = HZ + HOOD_END;
  const threshold = new THREE.Group();
  const rimMesh = new THREE.Mesh(new THREE.CylinderGeometry(TH_R, TH_R + 0.04, TH_H - 0.02, 40, 1, false, -Math.PI / 2, Math.PI), mats.white);
  rimMesh.position.y = (TH_H - 0.02) / 2;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(TH_R - 0.14, TH_R - 0.14, 0.03, 40, 1, false, -Math.PI / 2, Math.PI), mats.red);
  top.position.y = TH_H - 0.01;
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mats.white);
  bowl.rotation.x = Math.PI;
  bowl.position.set(1.05, TH_H + 0.2, 0.55);
  const face = new THREE.Mesh(new THREE.BoxGeometry(TH_R * 2, TH_H - 0.02, 0.04), mats.white);
  face.position.set(0, (TH_H - 0.02) / 2, 0.02);
  threshold.add(rimMesh, top, bowl, face);
  threshold.position.set(HX, 0, TH_Z);
  scene.add(tag(threshold, 'inzu'));

  // Hut collision: a ring round the wall, open at the door, plus the hood sides.
  {
    const n = 64; const rr = R - 0.45;
    const gap = Math.asin((DOOR_HALF + 0.4) / rr);
    for (let i = 0; i < n; i++) {
      const phi = (i / n) * Math.PI * 2;
      if (phi < gap || phi > Math.PI * 2 - gap) continue;
      addBox(HX + Math.sin(phi) * rr, HZ + Math.cos(phi) * rr, 0.32, 0.32, 4);
    }
    for (const s of [-1, 1]) addBox(HX + s * (DOOR_HALF + 0.22), HZ + HOOD_Z0 + HOOD_DEPTH / 2 - 0.3, 0.2, HOOD_DEPTH / 2 + 0.3, 3);
    addBox(HX, HZ + HOOD_END - 0.35, 0.08, 0.08, 3);                            // door pole
    for (const [x, z] of poles) addBox(HX + x, HZ + z, 0.1, 0.1, 4);
    for (const [start, len] of screenArcs) {
      for (let k = 0; k <= 8; k++) {
        const a = start + (len * k) / 8;
        addBox(HX + Math.sin(a) * SCREEN_R, HZ + Math.cos(a) * SCREEN_R, 0.18, 0.18, 2.5);
      }
    }
    addBox(HX, HZ - 4.7, 1.3, 0.65, 0.6);
  }
  const DOOR_X = HX + 0.5;   // walk past the door pole on its right
  stations.set('inzu', { marker: new THREE.Vector3(HX, H + 3.0, HZ), stand: V(HX + 0.6, TH_Z + 4.2) });

  // ── Urugo: tall woven reed fence round the compound ──────────────────────
  const GATE = 0.12;  // half-angle of the gate gap at +z
  const fenceH = 2.7;
  const fence = new THREE.Group();
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(FENCE_R, FENCE_R, fenceH, 160, 1, true, GATE, Math.PI * 2 - GATE * 2), mats.fence);
  wall.position.y = fenceH / 2;
  fence.add(wall);
  // ragged reed tops
  const tufts = q.vegetation < 0.5 ? 160 : 320;
  const tuftGeo = new THREE.ConeGeometry(0.09, 0.45, 4);
  const tim = new THREE.InstancedMesh(tuftGeo, mats.reedBundle, tufts);
  const rt = rng(41); const mm = new THREE.Matrix4(); let tn = 0;
  for (let i = 0; i < tufts; i++) {
    const phi = GATE + (i / tufts) * (Math.PI * 2 - GATE * 2);
    mm.makeTranslation(Math.sin(phi) * FENCE_R, fenceH + 0.1 + rt() * 0.15, Math.cos(phi) * FENCE_R);
    tim.setMatrixAt(tn++, mm);
  }
  tim.count = tn;
  fence.add(tim);
  // gate posts
  for (const s of [-1, 1]) {
    const phi = s * GATE;
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, fenceH + 0.7, 8), mats.darkWood);
    p.position.set(Math.sin(phi) * FENCE_R, (fenceH + 0.7) / 2, Math.cos(phi) * FENCE_R);
    fence.add(p);
  }
  scene.add(tag(fence, 'urugo'));
  for (let i = 0; i < 90; i++) {
    const phi = (i / 90) * Math.PI * 2;
    if (phi < GATE + 0.03 || phi > Math.PI * 2 - GATE - 0.03) continue;
    addBox(Math.sin(phi) * FENCE_R, Math.cos(phi) * FENCE_R, 0.7, 0.7, 2.8);
  }
  stations.set('urugo', { marker: new THREE.Vector3(0, fenceH + 1.2, FENCE_R), stand: V(-1.2, FENCE_R + 3.2) });
  stations.set('village', { marker: new THREE.Vector3(0, 4.2, FENCE_R + 7), stand: V(0, FENCE_R + 9) });

  // ── Smaller thatched huts behind the royal hut ───────────────────────────
  const smallHut = (x, z, s, rot) => {
    const g = new THREE.Group();
    const r = 2.6 * s; const h = 3.6 * s;
    g.add(buildDome({ R: r, H: h, courses: 7, doorHalf: 0.6 * s, doorTop: 1.9 * s, skirtH: 0.9 * s, material: mats.thatchSmall, skirtCount: q.vegetation < 0.5 ? 60 : 110, finial: 1.0 * s }));
    const hd = buildHood({ inHalf: 0.5 * s, outHalf: 0.8 * s, legH: 1.1 * s, depth: 1.1 * s });
    hd.position.z = r - 0.6 * s;
    const inside = new THREE.Mesh(new THREE.CylinderGeometry(r - 0.25, r - 0.25, 2.2 * s, 20, 1, true), new THREE.MeshStandardMaterial({ color: 0x1a120b, roughness: 1, side: THREE.BackSide }));
    inside.position.y = 1.1 * s;
    g.add(hd, inside);
    g.position.set(x, 0, z);
    g.rotation.y = rot;
    scene.add(tag(g, 'inzu'));
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; addBox(x + Math.sin(a) * r * 0.85, z + Math.cos(a) * r * 0.85, r * 0.3, r * 0.3, 3); }
    addBox(x, z, r * 0.6, r * 0.6, 3);
  };
  smallHut(-9.5, -10.5, 1.0, 0.55);
  smallHut(4.2, -13.6, 0.85, -0.25);

  // ── Ikigega: raised granary ──────────────────────────────────────────────
  const granary = new THREE.Group();
  for (const [x, z] of [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.9, 6), mats.wood);
    leg.position.set(x, 0.45, z);
    granary.add(leg);
  }
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.85, 1.7, 20, 1, false), mats.fence);
  body.position.y = 1.75;
  granary.add(body);
  for (let k = 0; k < 3; k++) {
    const cap = new THREE.Mesh(new THREE.ConeGeometry(1.45 - k * 0.32, 0.75, 20, 1, true), mats.thatchSmall);
    cap.position.y = 2.85 + k * 0.42;
    granary.add(cap);
  }
  granary.position.set(10.5, 0, -6.5);
  scene.add(tag(granary, 'ikigega'));
  addBox(10.5, -6.5, 1.1, 1.1, 3);
  stations.set('ikigega', { marker: new THREE.Vector3(10.5, 4.8, -6.5), stand: V(8.6, -3.6) });

  // ── Gathering area: the open court in front, with a shade tree ───────────
  const gathering = new THREE.Group();
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.6, 4.2, 10), mats.bark);
  trunk.position.y = 2.1;
  tree.add(trunk);
  for (const [x, y, z, s] of [[0, 5.2, 0, 3.2], [1.9, 4.7, 0.6, 2.3], [-1.8, 4.8, -0.5, 2.4], [0.4, 4.6, 1.9, 2.1], [-0.4, 4.9, -2.0, 2.2]]) {
    const c = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 1), mats.canopy);
    c.scale.y = 0.55;
    c.position.set(x, y, z);
    tree.add(c);
  }
  tree.position.set(-8.5, 0, 6.5);
  gathering.add(tree);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.3;
    const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.38, 10), mats.darkWood);
    stool.position.set(-8.5 + Math.cos(a) * 2.8, 0.19, 6.5 + Math.sin(a) * 2.8);
    gathering.add(stool);
  }
  scene.add(tag(gathering, 'gathering'));
  addBox(-8.5, 6.5, 0.55, 0.55, 4);
  stations.set('gathering', { marker: new THREE.Vector3(-8.5, 7.4, 6.5), stand: V(-4.4, 9.6) });

  // ── Objects (documented objects, illustrative models) ────────────────────
  const display = (key, x, z, stand, build, rotY = 0, inside = false) => {
    const g = new THREE.Group();
    const h = inside ? 0.35 : 0.8;
    const base = new THREE.Mesh(new THREE.BoxGeometry(inside ? 0.9 : 1.0, h, inside ? 0.9 : 1.0), mats.darkWood);
    base.position.y = h / 2;
    const mat = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8), mats.mat);
    mat.rotation.x = -Math.PI / 2;
    mat.position.y = 0.035;
    g.add(mat, base);
    const obj = build();
    obj.position.y = h;
    g.add(obj);
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    scene.add(tag(g, key));
    addBox(x, z, 0.55, 0.55, 1.2);
    stations.set(key, { marker: new THREE.Vector3(x, inside ? 1.9 : 2.5, z), stand });
  };

  display('agaseke', HX - 2.6, HZ + 1.5, V(HX - 0.9, HZ + 2.6), () => {
    const g = new THREE.Group();
    const pts = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      const y = t * 0.95;
      const r = t < 0.38 ? 0.12 + 0.18 * Math.sin((t / 0.38) * Math.PI * 0.5) : 0.3 * Math.pow(1 - (t - 0.38) / 0.62, 1.25);
      pts.push(new THREE.Vector2(Math.max(r, 0.01), y));
    }
    const stripe = canvasTexture(128, 128, (c, w, h) => {
      c.fillStyle = '#e8dcc0'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#2d2420';
      for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(i * 16, 80); c.lineTo(i * 16 + 8, 64); c.lineTo(i * 16 + 16, 80); c.fill(); }
      c.fillStyle = '#b5502f'; c.fillRect(0, 92, w, 6);
    });
    g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 24), new THREE.MeshStandardMaterial({ map: stripe, roughness: 0.9 })));
    return g;
  }, 0.5, true);

  display('inanga', HX + 2.6, HZ + 1.7, V(HX + 1.1, HZ + 2.8), () => {
    const g = new THREE.Group();
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mats.wood);
    bowl.scale.set(0.42, 0.25, 1.25);
    bowl.rotation.x = Math.PI;
    bowl.position.y = 0.02;
    const top = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 1.2), mats.darkWood);
    top.rotation.x = -Math.PI / 2;
    top.position.y = 0.03;
    g.add(bowl, top);
    const strMat = new THREE.LineBasicMaterial({ color: 0xf0e6d0 });
    for (let i = 0; i < 8; i++) {
      const x = -0.16 + i * 0.045;
      const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, 0.045, -0.58), new THREE.Vector3(x, 0.045, 0.58)]);
      g.add(new THREE.Line(geo, strMat));
    }
    g.rotation.y = 0.5;
    return g;
  }, -0.5, true);

  display('ingoma', -12.5, 1.5, V(-10.0, 3.4), () => {
    const g = new THREE.Group();
    for (const [x, z, s] of [[0, 0, 1], [0.42, 0.2, 0.75], [-0.38, 0.25, 0.65]]) {
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.28 * s, 0.17 * s, 0.75 * s, 16), mats.darkWood);
      drum.position.set(x, 0.38 * s, z);
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.29 * s, 0.29 * s, 0.03, 16), mats.skin);
      head.position.set(x, 0.76 * s, z);
      g.add(drum, head);
    }
    return g;
  }, 1.2);

  display('imigongo', 11.5, 4.5, V(9.0, 6.0), () => {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 0.08), new THREE.MeshStandardMaterial({ map: imigongoTexture(), roughness: 0.8 }));
    panel.position.y = 0.62;
    return panel;
  }, -1.1);

  display('igisoro', 5.5, 11.5, V(3.6, 13.2), () => {
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.1, 0.5), [
      mats.wood, mats.wood, new THREE.MeshStandardMaterial({ map: igisoroTexture(), roughness: 0.85 }), mats.wood, mats.wood, mats.wood,
    ]);
    board.position.y = 0.05;
    return board;
  }, -0.4);

  // ── Banana plants and trees outside the fence ────────────────────────────
  const bananaCount = Math.round(30 * q.vegetation);
  const r1 = rng(31);
  const leafGeo = new THREE.PlaneGeometry(0.6, 2.1, 1, 4);
  leafGeo.translate(0, 1.05, 0);
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x6f8a3c, roughness: 1 });
  for (let i = 0; i < bananaCount; i++) {
    const a = Math.PI * 0.62 + (i / bananaCount) * Math.PI * 1.25;   // behind and to the sides, clear of the approach
    const rr = FENCE_R + 3 + r1() * 7;
    const plant = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 2.4, 6), stemMat);
    stem.position.y = 1.2;
    plant.add(stem);
    for (let k = 0; k < 6; k++) {
      const leaf = new THREE.Mesh(leafGeo, mats.leaf);
      leaf.position.y = 2.2;
      leaf.rotation.set(-0.9 - r1() * 0.4, (k / 6) * Math.PI * 2, 0, 'YXZ');
      plant.add(leaf);
    }
    plant.position.set(Math.sin(a) * rr, 0, Math.cos(a) * rr);
    plant.scale.setScalar(0.85 + r1() * 0.5);
    plant.traverse((o) => { if (o.isMesh) o.castShadow = q.shadows; });
    scene.add(plant);
  }
  for (const [x, z, s] of [[-26, 14, 1.2], [27, 10, 1.0], [-30, -12, 1.3], [24, -24, 1.1], [-8, -32, 1.2], [14, 30, 0.9]]) {
    const t = tree.clone();
    t.position.set(x, 0, z);
    t.scale.setScalar(s);
    scene.add(tag(t, null));
  }

  onProgress?.(0.8);

  // ── Controls ─────────────────────────────────────────────────────────────
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI * 0.47;
  controls.minDistance = 4;
  controls.maxDistance = 70;
  const overview = () => { camera.position.set(17, 13, 32); controls.target.set(0, 3, -2); controls.update(); };
  overview();

  const walker = createWalker(stage, {
    boxes,
    floorAt: (x, z) => {
      if (Math.hypot(x, z) > 55) return null;
      const dz = z - TH_Z;
      return dz > -0.05 && Math.hypot(x - HX, dz) < TH_R ? TH_H : 0;
    },
  });
  const ENTRY = V(0, FENCE_R + 7);

  let mode = 'orbit';
  let tween = null;
  const setMode = (m) => {
    mode = m;
    controls.enabled = m === 'orbit';
    walker.enable(m === 'walk');
    if (m === 'walk' && !walker.travelling && !tween) walker.place(ENTRY, 0);
    if (m === 'orbit') { tween = null; overview(); }
    onModeChange?.(m);
  };

  // ── Hotspots ─────────────────────────────────────────────────────────────
  const markers = createMarkers(stage, 0xffc35a);
  for (const [key, s] of stations) markers.add(key, s.marker, key === 'village' ? 0x8ee07a : 0xffc35a);

  const select = (key) => { markers.select(key); onSelect?.({ key }); };

  // Path between two points that goes through the gate and the hut door, not through walls.
  const inFence = (p) => Math.hypot(p.x, p.z) < FENCE_R - 0.5;
  const inHut = (p) => Math.hypot(p.x - HX, p.z - HZ) < R - 0.5;
  const route = (from, to) => {
    const pts = [];
    const doorIn = V(DOOR_X, HZ + R - 2.2);
    const doorOut = V(DOOR_X, TH_Z + 2.4);
    let hutNow = inHut(from);
    if (hutNow && !inHut(to)) { pts.push(doorIn, doorOut); hutNow = false; }
    const fenceNow = inFence(from);
    if (fenceNow !== inFence(to)) {
      if (fenceNow) {
        pts.push(V(0, FENCE_R - 2.5), V(0, FENCE_R + 2.5));
      } else {
        // walk round the outside of the fence to the gate
        let a = Math.atan2(from.x, from.z);   // 0 = the gate
        const rr = FENCE_R + 2.8;
        const step = -0.35 * Math.sign(a);
        while (Math.abs(a) > 0.35) { pts.push(V(Math.sin(a) * rr, Math.cos(a) * rr)); a += step; }
        pts.push(V(0, FENCE_R + 2.5), V(0, FENCE_R - 2.5));
      }
    }
    if (inHut(to) && !hutNow) pts.push(doorOut, doorIn);
    pts.push(to.clone());
    return pts;
  };

  const goTo = (key) => {
    const s = stations.get(key);
    if (!s) return;
    select(key);
    const lookAt = s.marker.clone();
    if (inHut(s.stand)) lookAt.y = 0.9;
    const begin = () => {
      walker.travelTo(route(walker.player.pos, s.stand), () => {
        const d = lookAt.clone().sub(walker.player.pos);
        walker.player.yaw = Math.atan2(-d.x, -d.z);
      });
    };
    if (mode === 'orbit') {
      const fromPos = camera.position.clone();
      const fromQ = camera.quaternion.clone();
      walker.place(ENTRY, 0);
      mode = 'walk';
      controls.enabled = false;
      onModeChange?.('walk');
      const toQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.05, 0, 0, 'YXZ'));
      const toPos = ENTRY.clone().add(new THREE.Vector3(0, 1.65, 0));
      tween = { t: 0, dur: 1.2, fromPos, fromQ, toPos, toQ, then: () => { walker.enable(true); begin(); } };
    } else {
      begin();
    }
  };

  const down = { x: 0, y: 0 };
  stage.on(stage.canvas, 'pointerdown', (e) => { down.x = e.clientX; down.y = e.clientY; });
  stage.on(stage.canvas, 'click', (e) => {
    if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) return;
    const m = stage.raycast(e.clientX, e.clientY, markers.group.children, false)[0];
    if (m) { goTo(m.object.userData.hotspotKey); return; }
    const hit = stage.raycast(e.clientX, e.clientY, pickables, false)[0];
    if (hit?.object.userData.hotspotKey) select(hit.object.userData.hotspotKey);
  });
  stage.on(stage.canvas, 'pointermove', (e) => {
    if (e.buttons || e.pointerType !== 'mouse') return;
    const over = stage.raycast(e.clientX, e.clientY, [...markers.group.children, ...pickables], false)[0];
    stage.canvas.style.cursor = over?.object.userData.hotspotKey ? 'pointer' : '';
  });

  const offFrame = stage.onFrame((dt) => {
    if (tween) {
      tween.t += dt / tween.dur;
      const k = tween.t >= 1 ? 1 : 0.5 - 0.5 * Math.cos(Math.PI * tween.t);
      camera.position.lerpVectors(tween.fromPos, tween.toPos, k);
      camera.quaternion.slerpQuaternions(tween.fromQ, tween.toQ, k);
      if (tween.t >= 1) { const then = tween.then; tween = null; then?.(); }
    } else if (mode === 'walk') {
      walker.update(dt);
    } else {
      controls.update();
    }
  });

  if (import.meta.env?.DEV) window.__villageDebug = { camera, controls, walker, renderer, scene, stage };   // dev-only, for checking views
  onProgress?.(1);
  markers.select('village');
  onSelect?.({ key: 'village', auto: true });

  return {
    modes: ['orbit', 'walk'],
    get mode() { return mode; },
    setMode,
    tour: VILLAGE_TOUR,
    hotspots: VILLAGE_TOUR.map((key) => ({ key })),
    goTo,
    reset() { walker.stop(); tween = null; if (mode === 'walk') walker.place(ENTRY, 0); else overview(); },
    setJoystick: (x, y) => walker.setJoystick(x, y),
    dispose() { offFrame(); markers.dispose(); controls.dispose(); if (import.meta.env?.DEV) delete window.__villageDebug; },
  };
}
