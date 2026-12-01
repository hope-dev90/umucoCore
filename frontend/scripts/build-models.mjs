// Generates the 3D specimen models used on mineral and rock pages.
//
//   node scripts/build-models.mjs        (from the frontend folder)
//
// Output: public/models/minerals/<slug>.glb and public/models/rocks/<slug>.glb
//
// Every model is a procedural ILLUSTRATION built from published crystal
// habits (crystal system, typical shape, colour and lustre). None of them is a
// scan of a real specimen. An admin can replace any of them from the dashboard
// with a scanned .glb by changing the record's model_url.
//
// Uses the copy of three.js that ships with @google/model-viewer.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { ConvexGeometry } from "three/examples/jsm/geometries/ConvexGeometry.js";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// GLTFExporter reads its output Blob through FileReader, which Node lacks.
globalThis.FileReader ??= class {
  readAsArrayBuffer(blob) { blob.arrayBuffer().then((b) => { this.result = b; this.onloadend?.(); }); }
  readAsDataURL(blob) {
    blob.arrayBuffer().then((b) => {
      this.result = `data:${blob.type || "application/octet-stream"};base64,${Buffer.from(b).toString("base64")}`;
      this.onloadend?.();
    });
  }
};

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "models");

// ---------------------------------------------------------------- randomness
const rng = (seed) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const hash3 = (x, y, z, s) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647) ^ Math.imul(s, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const smooth = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

// Value noise in [-1, 1].
function noise(x, y, z, s = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const u = smooth(x - xi), v = smooth(y - yi), w = smooth(z - zi);
  const c = (i, j, k) => hash3(xi + i, yi + j, zi + k, s);
  return lerp(
    lerp(lerp(c(0, 0, 0), c(1, 0, 0), u), lerp(c(0, 1, 0), c(1, 1, 0), u), v),
    lerp(lerp(c(0, 0, 1), c(1, 0, 1), u), lerp(c(0, 1, 1), c(1, 1, 1), u), v),
    w,
  ) * 2 - 1;
}
function fbm(x, y, z, s = 0, oct = 5) {
  let a = 0.5, f = 1, sum = 0, norm = 0;
  for (let i = 0; i < oct; i++) { sum += a * noise(x * f, y * f, z * f, s + i * 17); norm += a; a *= 0.5; f *= 2.03; }
  return sum / norm;
}
// Distance to the nearest random feature point (cellular / Worley noise).
function worley(x, y, z, s = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  let d = 9;
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) {
    const cx = xi + i, cy = yi + j, cz = zi + k;
    const px = cx + hash3(cx, cy, cz, s), py = cy + hash3(cx, cy, cz, s + 1), pz = cz + hash3(cx, cy, cz, s + 2);
    d = Math.min(d, Math.hypot(px - x, py - y, pz - z));
  }
  return d;
}

const col = (hex) => new THREE.Color(hex);
const mix = (a, b, t) => a.clone().lerp(b, Math.min(1, Math.max(0, t)));

// ---------------------------------------------------------------- materials
// Colours are given in sRGB; three converts them to linear for glTF.
const mat = (o) => new THREE.MeshPhysicalMaterial({ roughness: 0.5, metalness: 0, ...o, color: col(o.color ?? "#ffffff") });

// ---------------------------------------------------------------- geometry
/** Convex crystal from a cross-section polygon swept along +Y with optional pyramid tips. */
function crystal({ sides = 6, radii = null, r = 1, h = 2, top = 0, bottom = null, topRing = 0, flat = 1, jitter = 0.05, twist = 0, seed = 1 }) {
  const rand = rng(seed);
  const pts = [];
  const ring = (y, scale, rot = 0) => {
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * Math.PI * 2 + rot;
      const rr = (radii ? radii[i % radii.length] : r) * scale * (1 + (rand() - 0.5) * jitter);
      pts.push(new THREE.Vector3(Math.cos(a) * rr, y, Math.sin(a) * rr * flat));
    }
  };
  ring(0, 1);
  ring(h, 1, twist);
  if (top > 0) {
    if (topRing > 0) ring(h + top, topRing, twist);
    else pts.push(new THREE.Vector3((rand() - 0.5) * r * 0.15, h + top, (rand() - 0.5) * r * 0.15));
  }
  if (bottom != null && bottom > 0) pts.push(new THREE.Vector3(0, -bottom, 0));
  return new ConvexGeometry(pts);
}

/** Box with chamfered edges (tabular crystals). */
function tabular({ w = 1, h = 2, d = 0.4, bevel = 0.12, wedge = 0, seed = 1 }) {
  const rand = rng(seed);
  const pts = [];
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
    const x = (w / 2) * sx, y = (h / 2) * sy, z = (d / 2) * sz;
    const j = () => 1 + (rand() - 0.5) * 0.06;
    // Three points per corner give a chamfer on every edge.
    pts.push(new THREE.Vector3((x - sx * bevel) * j(), y * j(), z));
    pts.push(new THREE.Vector3(x * j(), (y - sy * bevel) * j(), z));
    pts.push(new THREE.Vector3(x * j(), y * j(), z - sz * Math.min(bevel, d / 3)));
  }
  if (wedge) pts.push(new THREE.Vector3(w * 0.15, h / 2 + wedge, 0));
  const g = new ConvexGeometry(pts);
  g.translate(0, h / 2, 0);
  return g;
}

/** Rhombohedron (calcite habit): a cube sheared along its body diagonal. */
function rhomb(size = 1, seed = 1) {
  const rand = rng(seed);
  const pts = [];
  for (const x of [0, 1]) for (const y of [0, 1]) for (const z of [0, 1]) pts.push(new THREE.Vector3(x, y, z));
  const m = new THREE.Matrix4().makeShear(0.35, 0.35, 0.35, 0.35, 0.35, 0.35);
  const g = new ConvexGeometry(pts.map((p) => p.applyMatrix4(m).multiplyScalar(size * (1 + (rand() - 0.5) * 0.04))));
  g.center();
  return g;
}

/**
 * Irregular lump (rocks, nuggets, matrix). shapeFn displaces along the normal,
 * colorFn paints vertex colours. Returns an indexed, smooth-shaded geometry.
 */
function lump({ detail = 4, scale = [1, 1, 1], amp = 0.25, freq = 1.4, seed = 1, shapeFn = null, colorFn = null, flatBottom = null }) {
  let g = new THREE.IcosahedronGeometry(1, detail);
  g.deleteAttribute("normal");
  g.deleteAttribute("uv");
  g = mergeVertices(g);
  const pos = g.attributes.position;
  const p = new THREE.Vector3();
  const colors = colorFn ? new Float32Array(pos.count * 3) : null;
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i);
    const n = p.clone().normalize();
    let d = 1 + amp * fbm(n.x * freq, n.y * freq, n.z * freq, seed);
    if (shapeFn) d += shapeFn(n, seed);
    p.copy(n).multiplyScalar(d);
    p.set(p.x * scale[0], p.y * scale[1], p.z * scale[2]);
    if (flatBottom != null && p.y < flatBottom) p.y = flatBottom + (p.y - flatBottom) * 0.05;
    pos.setXYZ(i, p.x, p.y, p.z);
    if (colorFn) {
      const c = colorFn(p, n, seed);
      colors.set([c.r, c.g, c.b], i * 3);
    }
  }
  if (colors) g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
}

// Linear-space vertex colour helper: rock palettes are sRGB hex strings.
const paint = (hex) => col(hex);

// ---------------------------------------------------------------- assembly
const mesh = (geo, material, { pos = [0, 0, 0], rot = [0, 0, 0], scale = 1 } = {}) => {
  const m = new THREE.Mesh(geo, material);
  m.position.set(...pos);
  m.rotation.set(...rot);
  m.scale.setScalar(scale);
  return m;
};

/** Places crystals on top of a squashed matrix lump of radius R and height H. */
function cluster(group, { R, H, count, make, seed, tilt = 0.5, sink = 0.15, spread = 0.7 }) {
  const rand = rng(seed);
  for (let i = 0; i < count; i++) {
    const a = rand() * Math.PI * 2;
    const rr = Math.sqrt(rand()) * R * spread;
    const x = Math.cos(a) * rr, z = Math.sin(a) * rr;
    const y = H * Math.sqrt(Math.max(0, 1 - (rr / R) ** 2)) * 0.85;
    const { geo, material, size } = make(i, rand);
    const m = mesh(geo, material, { pos: [x, y - sink * size, z], scale: 1 });
    // Lean outward from the centre, plus some randomness.
    const lean = tilt * (rr / R) + (rand() - 0.5) * tilt * 0.6;
    m.rotation.set(Math.sin(a) * lean, rand() * Math.PI * 2, -Math.cos(a) * lean, "YXZ");
    m.rotation.order = "YXZ";
    group.add(m);
  }
}

// Keeps colour noise coarser than the mesh so grains blend instead of aliasing.
const sstep = (e0, e1, x) => smooth(Math.min(1, Math.max(0, (x - e0) / (e1 - e0))));

function matrixBase({ seed, R = 2.0, H = 1.2, palette, grain = 9, amp = 0.2 }) {
  const [a, b, c] = palette.map(paint);
  const f = grain * 0.4;
  return lump({
    detail: 34, scale: [R, H, R * 0.85], amp, freq: 1.5, seed, flatBottom: -H * 0.3,
    colorFn: (p) => {
      const n = noise(p.x * f, p.y * f, p.z * f, seed + 5);
      const m = fbm(p.x * 1.6, p.y * 1.6, p.z * 1.6, seed + 9);
      return mix(mix(a, b, 0.5 + m), c, sstep(0.2, 0.45, n));
    },
  });
}

// ---------------------------------------------------------------- minerals
const MINERALS = {
  cassiterite(g) {
    const m = mat({ color: "#3a2116", roughness: 0.16, ior: 2.0, specularIntensity: 1, clearcoat: 0.6, clearcoatRoughness: 0.1 });
    g.add(mesh(matrixBase({ seed: 11, palette: ["#8b8378", "#b3aa9c", "#e8e2d6"] }), mat({ vertexColors: true, roughness: 0.9 })));
    cluster(g, {
      R: 2.0, H: 1.2, count: 9, seed: 12, tilt: 0.7, make: (i, rand) => {
        const s = 0.35 + rand() * 0.45;
        return { geo: crystal({ sides: 4, r: s, h: s * 0.7, top: s * 0.85, bottom: s * 0.85, jitter: 0.08, seed: 100 + i }), material: m, size: s };
      },
    });
  },
  "columbite-tantalite"(g) {
    const m = mat({ color: "#16120f", roughness: 0.28, metalness: 0.35 });
    g.add(mesh(matrixBase({ seed: 21, palette: ["#e9e4da", "#cfc6b6", "#9a9184"], grain: 5 }), mat({ vertexColors: true, roughness: 0.75 })));
    cluster(g, {
      R: 2.0, H: 1.2, count: 4, seed: 22, tilt: 0.5, sink: 0.35, make: (i, rand) => {
        const s = 0.6 + rand() * 0.5;
        return { geo: tabular({ w: s, h: s * 1.4, d: s * 0.45, bevel: s * 0.12, seed: 200 + i }), material: m, size: s * 1.4 };
      },
    });
  },
  wolframite(g) {
    const m = mat({ color: "#2b2a2d", roughness: 0.32, metalness: 0.45 });
    // Milky quartz vein.
    g.add(mesh(lump({ detail: 22, scale: [2.6, 0.9, 1.7], amp: 0.15, seed: 31, flatBottom: -0.3,
      colorFn: (p) => mix(paint("#f2efe9"), paint("#d8d2c8"), 0.5 + fbm(p.x * 3, p.y * 3, p.z * 3, 33)) }),
      mat({ vertexColors: true, roughness: 0.35, transmission: 0.15, thickness: 1 })));
    cluster(g, {
      R: 2.0, H: 1.2, count: 5, seed: 32, tilt: 0.35, sink: 0.3, make: (i, rand) => {
        const s = 1.5 + rand() * 0.9;
        return { geo: tabular({ w: s * 0.5, h: s * 1.5, d: s * 0.12, bevel: s * 0.04, wedge: s * 0.2, seed: 300 + i }), material: m, size: s * 1.5 };
      },
    });
  },
  gold(g) {
    const m = mat({ color: "#e8bd4f", metalness: 1, roughness: 0.28 });
    g.add(mesh(lump({ detail: 26, scale: [1.6, 0.9, 1.1], amp: 0.35, freq: 1.8, seed: 41,
      shapeFn: (n, s) => -0.12 * Math.max(0, 0.25 - worley(n.x * 3, n.y * 3, n.z * 3, s)) * 4 }), m));
    g.add(mesh(lump({ detail: 12, scale: [0.5, 0.35, 0.4], amp: 0.4, freq: 2, seed: 42 }), m, { pos: [1.9, -0.35, 0.6] }));
  },
  spodumene(g) {
    const m = mat({ color: "#dcbcc8", roughness: 0.3, transmission: 0.35, thickness: 0.8, ior: 1.66 });
    g.add(mesh(matrixBase({ seed: 51, palette: ["#efe9de", "#d9cfbe", "#8c877d"], grain: 6 }), mat({ vertexColors: true, roughness: 0.8 })));
    const laths = [[-0.3, 0.75, 0.2, 0.25, 0.3], [0.4, 0.8, -0.4, -0.2, 1.6], [0.1, 0.7, 0.7, 0.15, 2.7]];
    laths.forEach(([x, y, z, tilt, yaw], i) => {
      const geo = tabular({ w: 0.8, h: 3.2, d: 0.5, bevel: 0.14, seed: 500 + i });
      geo.translate(0, -1.7, 0);
      g.add(mesh(geo, m, { pos: [x, y, z], rot: [Math.PI / 2 - 0.12, yaw, tilt] }));
    });
  },
  beryl(g) {
    const m = mat({ color: "#93d2de", roughness: 0.06, transmission: 0.8, thickness: 1.5, ior: 1.58, attenuationColor: col("#5fb3c4"), attenuationDistance: 2.5 });
    g.add(mesh(matrixBase({ seed: 61, palette: ["#e6dfd2", "#bfb5a5", "#c9c3b5"], grain: 6 }), mat({ vertexColors: true, roughness: 0.8 })));
    g.add(mesh(crystal({ sides: 6, r: 0.62, h: 3.1, top: 0.12, topRing: 0.8, jitter: 0.02, seed: 62 }), m, { pos: [-0.2, 0.3, 0], rot: [0.12, 0.3, -0.18] }));
    g.add(mesh(crystal({ sides: 6, r: 0.3, h: 1.3, top: 0.06, topRing: 0.8, jitter: 0.02, seed: 63 }), m, { pos: [0.9, 0.45, 0.3], rot: [0.3, 0, 0.45] }));
  },
  tourmaline(g) {
    // Rounded-triangle cross-section: 9 sides, alternating radii.
    const m = mat({ color: "#121113", roughness: 0.14, clearcoat: 0.5, ior: 1.64 });
    g.add(mesh(matrixBase({ seed: 71, palette: ["#efebe3", "#c9c1b3", "#e1dbd0"], grain: 5 }), mat({ vertexColors: true, roughness: 0.6 })));
    cluster(g, {
      R: 2.0, H: 1.2, count: 6, seed: 72, tilt: 0.8, sink: 0.4, make: (i, rand) => {
        const s = 0.22 + rand() * 0.2;
        return { geo: crystal({ sides: 9, radii: [s, s * 0.86, s * 0.92], h: s * (7 + rand() * 4), top: s * 0.45, topRing: 0.45, jitter: 0.03, seed: 700 + i }), material: m, size: s * 6 };
      },
    });
  },
  amethyst(g) {
    const m = mat({ color: "#ffffff", vertexColors: true, roughness: 0.08, transmission: 0.55, thickness: 1, ior: 1.54 });
    g.add(mesh(matrixBase({ seed: 81, palette: ["#6f6a66", "#8d8781", "#bdb7ae"], grain: 8 }), mat({ vertexColors: true, roughness: 0.9 })));
    cluster(g, {
      R: 2.0, H: 1.2, count: 14, seed: 82, tilt: 0.8, sink: 0.25, spread: 0.85, make: (i, rand) => {
        const s = 0.28 + rand() * 0.3;
        const geo = crystal({ sides: 6, r: s, h: s * (0.8 + rand()), top: s * 1.1, jitter: 0.06, seed: 800 + i });
        // Pale at the base, deep purple at the tip.
        const pos = geo.attributes.position, box = (geo.computeBoundingBox(), geo.boundingBox);
        const c = new Float32Array(pos.count * 3);
        for (let k = 0; k < pos.count; k++) {
          const t = (pos.getY(k) - box.min.y) / (box.max.y - box.min.y);
          const cc = mix(paint("#d9c6e8"), paint("#5b1f86"), t ** 0.8);
          c.set([cc.r, cc.g, cc.b], k * 3);
        }
        geo.setAttribute("color", new THREE.BufferAttribute(c, 3));
        return { geo, material: m, size: s * 2 };
      },
    });
  },
  "corundum-sapphire"(g) {
    // Hexagonal barrel: 12 sides, tapering to both ends.
    const m = mat({ color: "#2f56b0", roughness: 0.12, transmission: 0.55, thickness: 1.2, ior: 1.77, attenuationColor: col("#1b3a8a"), attenuationDistance: 1.2 });
    const barrel = (s, seed) => {
      const rand = rng(seed), pts = [];
      for (const [y, k] of [[-1.3, 0.45], [-0.6, 0.95], [0, 1], [0.6, 0.95], [1.3, 0.45]]) {
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          pts.push(new THREE.Vector3(Math.cos(a) * k * s * (1 + (rand() - 0.5) * 0.04), y * s, Math.sin(a) * k * s));
        }
      }
      return new ConvexGeometry(pts);
    };
    g.add(mesh(barrel(1, 91), m, { rot: [0.2, 0.4, 1.1] }));
    g.add(mesh(barrel(0.5, 92), m, { pos: [1.5, -0.5, 0.7], rot: [1.2, 0.2, 0.3] }));
  },
  quartz(g) {
    const m = mat({ color: "#c9d1d6", roughness: 0.05, transmission: 0.85, thickness: 2.5, ior: 1.54, attenuationColor: col("#9fb0ba"), attenuationDistance: 1.6, specularIntensity: 0.6 });
    g.add(mesh(matrixBase({ seed: 101, palette: ["#b9b2a7", "#d8d2c7", "#9c958b"], grain: 9 }), mat({ vertexColors: true, roughness: 0.85 })));
    cluster(g, {
      R: 2.0, H: 1.2, count: 11, seed: 102, tilt: 0.7, sink: 0.25, make: (i, rand) => {
        const s = 0.25 + rand() * 0.35;
        return { geo: crystal({ sides: 6, r: s, h: s * (2 + rand() * 2.5), top: s * 1.15, jitter: 0.05, seed: 1000 + i }), material: m, size: s * 2 };
      },
    });
  },
  muscovite(g) {
    // A "book" of stacked pseudo-hexagonal sheets.
    const m = mat({ color: "#cfc4a8", roughness: 0.22, metalness: 0.25, clearcoat: 1, clearcoatRoughness: 0.15 });
    const edge = mat({ color: "#8f846b", roughness: 0.6 });
    const rand = rng(111);
    for (let i = 0; i < 14; i++) {
      const geo = crystal({ sides: 6, r: 1.6 + rand() * 0.15, h: 0.07, jitter: 0.12, seed: 1100 + i });
      g.add(mesh(geo, i % 4 === 0 ? edge : m, { pos: [(rand() - 0.5) * 0.12, i * 0.075, (rand() - 0.5) * 0.12], rot: [0, rand() * 0.15, 0] }));
    }
    // One sheet peeling off the top.
    g.add(mesh(crystal({ sides: 6, r: 1.5, h: 0.03, jitter: 0.1, seed: 1199 }), m, { pos: [0.3, 1.15, 0.1], rot: [0.12, 0.3, -0.18] }));
  },
  calcite(g) {
    const m = mat({ color: "#e3bf7e", roughness: 0.1, transmission: 0.45, thickness: 1.5, ior: 1.6, attenuationColor: col("#c8913f"), attenuationDistance: 1.5, specularIntensity: 0.6 });
    g.add(mesh(matrixBase({ seed: 121, palette: ["#d6ccb6", "#bfb39b", "#e9e1cf"], grain: 7 }), mat({ vertexColors: true, roughness: 0.9 })));
    cluster(g, {
      R: 2.0, H: 1.2, count: 6, seed: 122, tilt: 0.5, sink: 0.3, make: (i, rand) => {
        const s = 0.6 + rand() * 0.6;
        const geo = rhomb(s, 1200 + i);
        geo.translate(0, s * 0.4, 0);
        return { geo, material: m, size: s };
      },
    });
  },
  kaolinite(g) {
    g.add(mesh(lump({ detail: 24, scale: [1.8, 1.1, 1.4], amp: 0.3, freq: 1.5, seed: 131,
      shapeFn: (n, s) => 0.04 * noise(n.x * 18, n.y * 18, n.z * 18, s),
      colorFn: (p, n, s) => {
        const stain = fbm(p.x * 1.5, p.y * 1.5, p.z * 1.5, s + 3);
        return mix(paint("#f3efe7"), paint("#e2c59b"), stain > 0.25 ? (stain - 0.25) * 3 : 0);
      } }), mat({ vertexColors: true, roughness: 0.97 })));
  },
};

// ---------------------------------------------------------------- rocks
const ROCK_SHAPE = { detail: 40, scale: [1.9, 1.15, 1.45], amp: 0.28, freq: 1.3 };

const grains = (p, s, f) => noise(p.x * f, p.y * f, p.z * f, s);
const bands = (p, s, f, warp = 2.5) => Math.sin(p.y * f + fbm(p.x * 0.8, p.y * 0.8, p.z * 0.8, s) * warp);

const ROCKS = {
  granite: { mat: { roughness: 0.7 }, shape: { seed: 201 }, color: (p, n, s) => {
    const a = grains(p, s, 5), b = grains(p, s + 7, 5);
    const base = mix(paint("#8f8b87"), paint("#cfc8bd"), sstep(-0.25, 0.2, b));     // grey quartz to feldspar (S-type two-mica granite)
    const light = mix(base, paint("#e4ded4"), sstep(0.25, 0.5, a));              // plagioclase
    return mix(light, paint("#1f1c1a"), sstep(-0.45, -0.6, a));                  // biotite
  } },
  pegmatite: { mat: { roughness: 0.55 }, shape: { seed: 211, amp: 0.34 }, color: (p, n, s) => {
    const a = grains(p, s, 2.2), b = grains(p, s + 7, 2.2);
    if (a < -0.5) return paint("#cfc4a8");              // muscovite books
    if (a > 0.45) return paint("#f1ece2");              // albite
    if (b < -0.55) return paint("#141313");             // tourmaline
    return b > 0.1 ? paint("#ddd6ca") : paint("#a9a59f");
  } },
  basalt: { mat: { roughness: 0.85 }, shape: { seed: 221, shapeFn: (n, s) => -0.08 * Math.max(0, 0.2 - worley(n.x * 7, n.y * 7, n.z * 7, s)) * 5 },
    color: (p, n, s) => (worley(p.x * 3.8, p.y * 3.8, p.z * 3.8, s) < 0.2 ? paint("#121212") : mix(paint("#3b3c3e"), paint("#55565a"), 0.5 + grains(p, s, 6))) },
  scoria: { mat: { roughness: 0.95 }, shape: { seed: 231, amp: 0.35, shapeFn: (n, s) => -0.16 * Math.max(0, 0.32 - worley(n.x * 5, n.y * 5, n.z * 5, s)) * 3 },
    color: (p, n, s) => mix(paint("#1e1512"), paint("#7a3424"), 0.5 + fbm(p.x * 2.2, p.y * 2.2, p.z * 2.2, s) * 1.4) },
  quartzite: { mat: { roughness: 0.6 }, shape: { seed: 241, amp: 0.22 },
    color: (p, n, s) => mix(paint("#e9dfcf"), paint("#d6bcb0"), 0.5 + fbm(p.x * 1.6, p.y * 1.6, p.z * 1.6, s) + grains(p, s, 8) * 0.15) },
  "mica-schist": { mat: { roughness: 0.35, metalness: 0.2 }, shape: { seed: 251, scale: [2.1, 0.75, 1.5], amp: 0.2, shapeFn: (n, s) => 0.03 * Math.sin(n.y * 40 + fbm(n.x, n.y, n.z, s) * 6) },
    color: (p, n, s) => { const b = bands(p, s, 16); return b > 0.4 ? paint("#d3ccbb") : b < -0.5 ? paint("#4f4a44") : paint("#8f897d"); } },
  phyllite: { mat: { roughness: 0.4, metalness: 0.1 }, shape: { seed: 261, scale: [2.2, 0.55, 1.6], amp: 0.14, shapeFn: (n, s) => 0.02 * Math.sin(n.y * 60) },
    color: (p, n, s) => mix(paint("#3d413e"), paint("#62685f"), 0.5 + bands(p, s, 26, 1.5) * 0.5) },
  limestone: { mat: { roughness: 0.8 }, shape: { seed: 271, amp: 0.2 },
    color: (p, n, s) => (grains(p, s, 6) > 0.55 ? paint("#a69d8b") : mix(paint("#ddd3bd"), paint("#cbbfa4"), 0.5 + fbm(p.x * 2, p.y * 2, p.z * 2, s))) },
  peat: { mat: { roughness: 1 }, shape: { seed: 281, scale: [2.0, 1.0, 1.4], amp: 0.18, shapeFn: (n, s) => 0.05 * noise(n.x * 30, n.y * 3, n.z * 3, s) },
    color: (p, n, s) => mix(paint("#24180f"), paint("#5a4029"), 0.5 + noise(p.x * 9, p.y * 2.5, p.z * 2.5, s) * 0.8) },
  laterite: { mat: { roughness: 0.95 }, shape: { seed: 291, amp: 0.3, shapeFn: (n, s) => -0.06 * Math.max(0, 0.22 - worley(n.x * 6, n.y * 6, n.z * 6, s)) * 4 },
    color: (p, n, s) => {
      const m = fbm(p.x * 2.4, p.y * 2.4, p.z * 2.4, s);
      if (worley(p.x * 5, p.y * 5, p.z * 5, s + 4) < 0.16) return paint("#3a1d12"); // iron nodules
      return m > 0.2 ? paint("#c58c40") : mix(paint("#8e3f24"), paint("#a9542f"), 0.5 + m);
    } },
};

// ---------------------------------------------------------------- export
async function save(group, file) {
  // Normalise: largest dimension 0.12 m (a hand specimen), resting on y = 0.
  const box = new THREE.Box3().setFromObject(group);
  const size = box.getSize(new THREE.Vector3());
  const k = 0.12 / Math.max(size.x, size.y, size.z);
  const root = new THREE.Group();
  group.position.set(-(box.min.x + size.x / 2), -box.min.y, -(box.min.z + size.z / 2));
  root.add(group);
  root.scale.setScalar(k);
  const scene = new THREE.Scene();
  scene.add(root);
  const glb = await new GLTFExporter().parseAsync(scene, { binary: true });
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, Buffer.from(glb));
  return (glb.byteLength / 1024).toFixed(0);
}

for (const [slug, build] of Object.entries(MINERALS)) {
  const g = new THREE.Group();
  build(g);
  console.log(`minerals/${slug}.glb  ${await save(g, join(OUT, "minerals", `${slug}.glb`))} KB`);
}
for (const [slug, def] of Object.entries(ROCKS)) {
  const g = new THREE.Group();
  const geo = lump({ ...ROCK_SHAPE, ...def.shape, colorFn: def.color });
  g.add(new THREE.Mesh(geo, mat({ vertexColors: true, ...def.mat })));
  console.log(`rocks/${slug}.glb  ${await save(g, join(OUT, "rocks", `${slug}.glb`))} KB`);
}
