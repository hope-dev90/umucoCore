// Route planning for the Kandt House tour: which room a point is in, and a
// walking route from one point to another that passes through doorways and
// goes round the house when outside. Pure functions (no DOM), unit tested.
import { Vector3 } from 'three';

/**
 * @param {Array<{id:string,b:number[]}>} rooms  room bounds [x0, z0, x1, z1]
 * @returns {string} room id, or 'outside'
 */
export function roomAt(rooms, x, z) {
  for (const r of rooms) {
    if (x >= r.b[0] - 0.05 && x <= r.b[2] + 0.05 && z >= r.b[1] - 0.05 && z <= r.b[3] + 0.05) return r.id;
  }
  return 'outside';
}

/**
 * Extra waypoints so an outdoor segment a→b goes round the house instead of
 * through it. `house` and `verandah` are boxes with min/max {x, z}.
 */
export function outdoorDetour(site, a, b) {
  const { house: hb, verandah: vb } = site;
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
  const pts = [new Vector3(sx * X, 0, za)];
  if (za !== zb) pts.push(new Vector3(sx * X, 0, zb));
  return pts;
}

/**
 * Walking route from `start` to `target` (Vector3, y ignored) through doors.
 * site = { rooms, doors: [{name, from, to, c: Vector3, n: Vector3 (from→to)}], house, verandah }
 * @returns {Vector3[]} waypoints including start and target
 */
export function planRoute(site, start, target) {
  const sRoom = roomAt(site.rooms, start.x, start.z);
  const tRoom = roomAt(site.rooms, target.x, target.z);
  // Dijkstra over rooms by walking distance (door centre to door centre, plus the
  // detour round the house for outdoor legs), so the shortest walk wins rather
  // than the fewest doors.
  const pathLen = (pts) => pts.reduce((s, p, i) => (i ? s + Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z) : 0), 0);
  const legCost = (room, a, b) => (room === 'outside' ? pathLen([a, ...outdoorDetour(site, a, b), b]) : Math.hypot(a.x - b.x, a.z - b.z));
  const dist = new Map([[sRoom, 0]]);
  const pos = new Map([[sRoom, start]]);
  const prev = new Map([[sRoom, null]]);
  const done = new Set();
  for (;;) {
    let r = null;
    for (const [k, v] of dist) if (!done.has(k) && (r === null || v < dist.get(r))) r = k;
    if (r === null || r === tRoom) break;
    done.add(r);
    for (const d of site.doors.filter((x) => x.from === r || x.to === r)) {
      const o = d.from === r ? d.to : d.from;
      const cost = dist.get(r) + legCost(r, pos.get(r), d.c);
      if (!done.has(o) && cost < (dist.get(o) ?? Infinity)) {
        dist.set(o, cost);
        pos.set(o, d.c);
        prev.set(o, { d, from: r });
      }
    }
  }
  const steps = [];
  for (let r = tRoom; prev.get(r); r = prev.get(r).from) steps.unshift(prev.get(r));
  const pts = [start.clone()];
  let cur = start.clone();
  for (const { d, from } of steps) {
    const toward = d.from === from ? 1 : -1;               // door normal points from -> to
    const off = (side) => (side === 'outside' ? 1.8 : 0.9);
    const other = from === d.from ? d.to : d.from;
    const a = d.c.clone().addScaledVector(d.n, -toward * off(from));
    const b = d.c.clone().addScaledVector(d.n, toward * off(other));
    // the entrance is reached from the garden path and the front steps, between the flower beds
    const frontPath = new Vector3(d.c.x, 0, site.verandah.max.z + 2.0);
    if (from === 'outside') {
      const via = d.name === 'entrance_door' ? frontPath : a;
      pts.push(...outdoorDetour(site, cur, via));
      if (d.name === 'entrance_door') pts.push(frontPath);
    }
    pts.push(a, d.c.clone(), b);
    cur = b;
    if (other === 'outside' && d.name === 'entrance_door') { pts.push(frontPath); cur = frontPath; }
  }
  if (tRoom === 'outside') pts.push(...outdoorDetour(site, cur, target));
  pts.push(target.clone());
  return pts;
}
