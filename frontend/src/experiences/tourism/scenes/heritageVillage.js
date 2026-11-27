// Demo 2 — Rwanda Cultural Heritage Village.
// An ILLUSTRATIVE environment built procedurally (no external assets), inspired
// by documented Rwandan architecture (dome-shaped thatched houses such as the
// reconstruction at the King's Palace Museum, Nyanza) and objects held in
// Rwandan museums. It is not a model of a specific historical site.
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { THREE, createMarkers } from '../three/core';
import { createWalker } from '../three/walker';

// Guided route: hotspot keys in visiting order (texts come from the API).
export const VILLAGE_TOUR = ['village', 'urugo', 'inzu', 'ikigega', 'gathering', 'agaseke', 'ingoma', 'inanga', 'imigongo', 'igisoro'];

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

// Seeded random so the village looks the same on every visit.
function rng(seed = 7) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

const thatchTexture = () => canvasTexture(256, 256, (g, w, h) => {
  g.fillStyle = '#9c7a45'; g.fillRect(0, 0, w, h);
  const r = rng(3);
  for (let i = 0; i < 2200; i++) {
    const x = r() * w; const y = r() * h; const len = 10 + r() * 26;
    const shade = 90 + Math.floor(r() * 90);
    g.strokeStyle = `rgba(${shade + 60},${shade + 30},${shade - 30},${0.35 + r() * 0.5})`;
    g.lineWidth = 1 + r() * 1.4;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y + len); g.stroke();
  }
  // horizontal binding rings
  for (let y = 18; y < h; y += 64) { g.fillStyle = 'rgba(70,48,22,0.35)'; g.fillRect(0, y, w, 3); }
}, [6, 3]);

const groundTexture = () => canvasTexture(256, 256, (g, w, h) => {
  g.fillStyle = '#7d8f45'; g.fillRect(0, 0, w, h);
  const r = rng(11);
  for (let i = 0; i < 3000; i++) {
    g.fillStyle = `rgba(${60 + r() * 60},${100 + r() * 60},${30 + r() * 30},0.5)`;
    g.fillRect(r() * w, r() * h, 2, 2 + r() * 4);
  }
}, [24, 24]);

const earthTexture = () => canvasTexture(256, 256, (g, w, h) => {
  g.fillStyle = '#a5643c'; g.fillRect(0, 0, w, h);
  const r = rng(5);
  for (let i = 0; i < 2500; i++) {
    g.fillStyle = `rgba(${130 + r() * 60},${70 + r() * 40},${40 + r() * 20},0.45)`;
    g.beginPath(); g.arc(r() * w, r() * h, r() * 2.2, 0, Math.PI * 2); g.fill();
  }
}, [4, 4]);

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

export async function createHeritageVillage({ stage, onSelect, onProgress, onModeChange }) {
  const { scene, camera, renderer, quality: q } = stage;
  scene.background = new THREE.Color(0xbfd3df);
  scene.fog = new THREE.Fog(0xbfd3df, 40, 110);

  scene.add(new THREE.HemisphereLight(0xe6eef5, 0x6f5a3b, 1.25));
  const sun = new THREE.DirectionalLight(0xfff0d8, 2.4);
  sun.position.set(18, 30, 14);
  if (q.shadows) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(q.shadowMap, q.shadowMap);
    Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 90 });
    sun.shadow.bias = -0.0005;
  }
  scene.add(sun);

  const boxes = [];
  const pickables = [];
  const stations = new Map(); // key -> { position (marker), stand (walk-to point), group }
  const tag = (obj, key) => { obj.traverse((o) => { o.userData.hotspotKey = key; if (o.isMesh) { pickables.push(o); o.castShadow = q.shadows; o.receiveShadow = q.shadows; } }); return obj; };
  const addBox = (cx, cz, hx, hz, h = 3) => boxes.push(cx - hx, 0, cz - hz, cx + hx, h, cz + hz);
  const addCylinderCollider = (cx, cz, r, h = 4) => {
    // ring of small boxes approximating a cylinder
    const n = 10;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      addBox(cx + Math.cos(a) * r * 0.8, cz + Math.sin(a) * r * 0.8, r * 0.35, r * 0.35, h);
    }
    addBox(cx, cz, r * 0.7, r * 0.7, h);
  };

  const mats = {
    thatch: new THREE.MeshStandardMaterial({ map: thatchTexture(), roughness: 1 }),
    wood: new THREE.MeshStandardMaterial({ color: 0x6b4a2e, roughness: 0.9 }),
    darkWood: new THREE.MeshStandardMaterial({ color: 0x4a3020, roughness: 0.85 }),
    reed: new THREE.MeshStandardMaterial({ color: 0xb89a62, roughness: 1 }),
    earth: new THREE.MeshStandardMaterial({ map: earthTexture(), roughness: 1 }),
    skin: new THREE.MeshStandardMaterial({ color: 0xd8c3a0, roughness: 0.8 }),
    stone: new THREE.MeshStandardMaterial({ color: 0x77706a, roughness: 1 }),
    plinth: new THREE.MeshStandardMaterial({ color: 0xe9e0d2, roughness: 0.9 }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x4f7a2f, roughness: 0.9, side: THREE.DoubleSide }),
  };

  // ── Ground ───────────────────────────────────────────────────────────────
  const ground = new THREE.Mesh(new THREE.CircleGeometry(120, 48), new THREE.MeshStandardMaterial({ map: groundTexture(), roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = q.shadows;
  scene.add(ground);
  // rolling hills on the horizon (Rwanda: "land of a thousand hills")
  const hillMat = new THREE.MeshStandardMaterial({ color: 0x5f7a3a, roughness: 1, flatShading: true });
  const r0 = rng(21);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const hill = new THREE.Mesh(new THREE.SphereGeometry(14 + r0() * 10, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), hillMat);
    hill.scale.y = 0.35 + r0() * 0.3;
    hill.position.set(Math.cos(a) * (70 + r0() * 15), -1, Math.sin(a) * (70 + r0() * 15));
    scene.add(hill);
  }

  // ── Urugo: fenced homestead ──────────────────────────────────────────────
  const FENCE_R = 14;
  const fence = new THREE.Group();
  const postGeo = new THREE.CylinderGeometry(0.07, 0.09, 2.1, 5);
  const posts = q.vegetation < 0.5 ? 70 : 130;
  for (let i = 0; i < posts; i++) {
    const a = (i / posts) * Math.PI * 2;
    if (Math.abs(Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2))) < 0.13) continue; // entrance gap at +z
    const p = new THREE.Mesh(postGeo, mats.wood);
    p.position.set(Math.cos(a) * FENCE_R, 1.05, Math.sin(a) * FENCE_R);
    p.rotation.z = (r0() - 0.5) * 0.06;
    fence.add(p);
  }
  // woven bands between posts
  for (const y of [0.6, 1.4]) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(FENCE_R, 0.07, 4, 96, Math.PI * 2 - 0.26), mats.reed);
    band.rotation.x = Math.PI / 2;
    band.rotation.z = Math.PI / 2 + 0.13;
    band.position.y = y;
    fence.add(band);
  }
  scene.add(tag(fence, 'urugo'));
  // fence collision (skip the entrance)
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    if (Math.abs(Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2))) < 0.2) continue;
    addBox(Math.cos(a) * FENCE_R, Math.sin(a) * FENCE_R, 0.95, 0.95, 2.2);
  }
  stations.set('urugo', { marker: new THREE.Vector3(0, 2.6, FENCE_R), stand: new THREE.Vector3(0, 0, FENCE_R + 3) });
  stations.set('village', { marker: new THREE.Vector3(0, 3.5, FENCE_R + 6), stand: new THREE.Vector3(0, 0, FENCE_R + 8) });

  // ── Inzu: dome-shaped thatched house ─────────────────────────────────────
  const makeInzu = (scale = 1) => {
    const g = new THREE.Group();
    const R = 3.6 * scale;
    const H = 4.6 * scale;
    // beehive profile: steep sides curving into a rounded top
    const pts = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const y = t * H;
      const r = R * Math.pow(Math.cos(t * Math.PI * 0.5), 0.75) * (1 + 0.04 * Math.sin(t * Math.PI));
      pts.push(new THREE.Vector2(Math.max(r, 0.05), y));
    }
    const dome = new THREE.Mesh(new THREE.LatheGeometry(pts, q.vegetation < 0.5 ? 18 : 32), mats.thatch);
    g.add(dome);
    // finial at the top
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.16 * scale, 1.0 * scale, 6), mats.darkWood);
    fin.position.y = H + 0.4 * scale;
    g.add(fin);
    // entrance porch: a short thatched tunnel facing +z
    const porch = new THREE.Mesh(new THREE.CylinderGeometry(0.95 * scale, 1.05 * scale, 1.8 * scale, 14, 1, true, Math.PI, Math.PI), mats.thatch);
    porch.rotation.x = Math.PI / 2;
    porch.position.set(0, 0.95 * scale, R * 0.92);
    porch.scale.set(1, 1, 1.2);
    g.add(porch);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(1.1 * scale, 1.7 * scale), new THREE.MeshStandardMaterial({ color: 0x1b130d, roughness: 1 }));
    door.position.set(0, 0.85 * scale, R * 0.86);
    g.add(door);
    return { g, R, H };
  };
  const main = makeInzu(1.15);
  main.g.position.set(0, 0, -4);
  scene.add(tag(main.g, 'inzu'));
  addCylinderCollider(0, -4, main.R);
  stations.set('inzu', { marker: new THREE.Vector3(0, main.H + 1.2, -4), stand: new THREE.Vector3(0, 0, -4 + main.R + 3.2) });

  for (const [x, z, s, rot] of [[-8.2, 2.5, 0.75, 0.9], [8.4, 1.5, 0.7, -0.9]]) {
    const h = makeInzu(s);
    h.g.position.set(x, 0, z);
    h.g.rotation.y = rot;
    scene.add(tag(h.g, 'inzu'));
    addCylinderCollider(x, z, h.R);
  }

  // ── Ikigega: raised granary ──────────────────────────────────────────────
  const granary = new THREE.Group();
  for (const [x, z] of [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.9, 6), mats.wood);
    leg.position.set(x, 0.45, z);
    granary.add(leg);
  }
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.85, 1.7, 16), mats.reed);
  body.position.y = 1.75;
  granary.add(body);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(1.35, 1.3, 16), mats.thatch);
  cap.position.y = 3.2;
  granary.add(cap);
  granary.position.set(6.5, 0, -7.5);
  scene.add(tag(granary, 'ikigega'));
  addBox(6.5, -7.5, 1.1, 1.1, 3);
  stations.set('ikigega', { marker: new THREE.Vector3(6.5, 4.4, -7.5), stand: new THREE.Vector3(5.2, 0, -4.4) });

  // ── Gathering area ───────────────────────────────────────────────────────
  const gathering = new THREE.Group();
  const yard = new THREE.Mesh(new THREE.CircleGeometry(4.2, 32), mats.earth);
  yard.rotation.x = -Math.PI / 2;
  yard.position.y = 0.01;
  gathering.add(yard);
  const fireRing = new THREE.Group();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), mats.stone);
    st.position.set(Math.cos(a) * 0.55, 0.12, Math.sin(a) * 0.55);
    fireRing.add(st);
  }
  gathering.add(fireRing);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.3;
    const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.4, 10), mats.darkWood);
    stool.position.set(Math.cos(a) * 2.6, 0.2, Math.sin(a) * 2.6);
    gathering.add(stool);
  }
  gathering.position.set(0, 0, 6.2);
  scene.add(tag(gathering, 'gathering'));
  stations.set('gathering', { marker: new THREE.Vector3(0, 1.6, 6.2), stand: new THREE.Vector3(-3.6, 0, 9.4) });

  // ── Object displays (documented objects, illustrative models) ────────────
  const makePlinth = () => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 1.1), mats.plinth);
    p.position.y = 0.45;
    return p;
  };
  const display = (key, x, z, build, rotY = 0) => {
    const g = new THREE.Group();
    g.add(makePlinth());
    const obj = build();
    obj.position.y = 0.9;
    g.add(obj);
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    scene.add(tag(g, key));
    addBox(x, z, 0.6, 0.6, 1.2);
    const dir = new THREE.Vector3(-x, 0, -z).normalize();
    stations.set(key, { marker: new THREE.Vector3(x, 2.4, z), stand: new THREE.Vector3(x + dir.x * 2.2, 0, z + dir.z * 2.2) });
  };

  display('agaseke', -9.5, 8.2, () => {
    // basket with a tall pointed lid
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
  }, 0.6);

  display('ingoma', -11.6, 6.2, () => {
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

  display('inanga', 9.8, 7.8, () => {
    // trough zither: a long shallow carved bowl with strings
    const g = new THREE.Group();
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mats.wood);
    bowl.scale.set(0.42, 0.25, 1.25);
    bowl.position.y = 0.16;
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
  }, -0.6);

  display('imigongo', 11.8, 5.0, () => {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 0.08), new THREE.MeshStandardMaterial({ map: imigongoTexture(), roughness: 0.8 }));
    panel.position.y = 0.62;
    return panel;
  }, -1.25);

  display('igisoro', -4.2, 10.6, () => {
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.1, 0.5), [
      mats.wood, mats.wood, new THREE.MeshStandardMaterial({ map: igisoroTexture(), roughness: 0.85 }), mats.wood, mats.wood, mats.wood,
    ]);
    board.position.y = 0.05;
    return board;
  }, 0.3);

  // ── Banana plants outside the fence ──────────────────────────────────────
  const bananaCount = Math.round(26 * q.vegetation);
  const r1 = rng(31);
  const leafGeo = new THREE.PlaneGeometry(0.6, 2.1, 1, 4);
  leafGeo.translate(0, 1.05, 0);
  for (let i = 0; i < bananaCount; i++) {
    const a = -Math.PI * 0.15 + (i / bananaCount) * Math.PI * 1.3 + Math.PI * 0.95;
    const rr = FENCE_R + 3 + r1() * 6;
    const plant = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 2.4, 6), new THREE.MeshStandardMaterial({ color: 0x6f8a3c, roughness: 1 }));
    stem.position.y = 1.2;
    plant.add(stem);
    for (let k = 0; k < 6; k++) {
      const leaf = new THREE.Mesh(leafGeo, mats.leaf);
      leaf.position.y = 2.2;
      leaf.rotation.set(-0.9 - r1() * 0.4, (k / 6) * Math.PI * 2, 0, 'YXZ');
      plant.add(leaf);
    }
    plant.position.set(Math.cos(a) * rr, 0, Math.sin(a) * rr);
    plant.scale.setScalar(0.85 + r1() * 0.5);
    plant.traverse((o) => { if (o.isMesh) o.castShadow = q.shadows; });
    scene.add(plant);
  }

  onProgress?.(0.8);

  // ── Controls ─────────────────────────────────────────────────────────────
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI * 0.47;
  controls.minDistance = 4;
  controls.maxDistance = 60;
  const overview = () => { camera.position.set(14, 15, 30); controls.target.set(0, 1.5, 0); controls.update(); };
  overview();

  const walker = createWalker(stage, {
    boxes,
    floorAt: (x, z) => (Math.hypot(x, z) < 45 ? 0 : null),
  });
  const ENTRY = new THREE.Vector3(0, 0, FENCE_R + 6);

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

  const goTo = (key) => {
    const s = stations.get(key);
    if (!s) return;
    select(key);
    const lookAt = s.marker.clone();
    const begin = () => {
      // walk around the fence to the entrance if the target is inside and we are outside
      const inside = (p) => Math.hypot(p.x, p.z) < FENCE_R - 0.5;
      const pts = [];
      const from = walker.player.pos;
      if (inside(s.stand) !== inside(from)) {
        if (!inside(from) && Math.abs(Math.atan2(from.x, from.z)) > 0.4) {
          const a = Math.atan2(from.z, from.x);
          pts.push(new THREE.Vector3(Math.cos(a) * (FENCE_R + 2.5), 0, Math.sin(a) * (FENCE_R + 2.5)));
        }
        pts.push(new THREE.Vector3(0, 0, FENCE_R + 2), new THREE.Vector3(0, 0, FENCE_R - 2));
      }
      pts.push(s.stand.clone());
      walker.travelTo(pts, () => {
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
    dispose() { offFrame(); markers.dispose(); controls.dispose(); },
  };
}
