import fs from 'node:fs';
import path from 'node:path';
import { Vector3 } from 'three';
import { planRoute, roomAt } from '../tourNavigation';

// Build the planner's site description from the real model's glTF JSON
// (rooms, doors and hotspots are stored as node extras).
function loadSite() {
  const buf = fs.readFileSync(path.resolve(__dirname, '../../../assets/models/kandt-house/museum.glb'));
  const jsonLen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
  const nodes = gltf.nodes;
  const rooms = [], doors = [], hotspots = {};
  for (const n of nodes) {
    const e = n.extras || {};
    if (e.kind === 'room') rooms.push({ id: n.name, b: e.bounds });
    if (e.kind === 'door') doors.push({ name: n.name, from: e.from_room, to: e.to_room, c: new Vector3(...e.center), n: new Vector3(...e.normal) });
    if (e.kind === 'hotspot') hotspots[n.name] = new Vector3(...(n.translation || [0, 0, 0]));
  }
  const boxOf = (name) => {
    const mesh = gltf.meshes[nodes.find((n) => n.name === name).mesh];
    const min = { x: Infinity, z: Infinity }, max = { x: -Infinity, z: -Infinity };
    for (const p of mesh.primitives) {
      const a = gltf.accessors[p.attributes.POSITION];
      min.x = Math.min(min.x, a.min[0]); min.z = Math.min(min.z, a.min[2]);
      max.x = Math.max(max.x, a.max[0]); max.z = Math.max(max.z, a.max[2]);
    }
    return { min, max };
  };
  return { rooms, doors, hotspots, house: boxOf('house_exterior'), verandah: boxOf('verandah') };
}

const site = loadSite();
const center = (r) => [(r.b[0] + r.b[2]) / 2, (r.b[1] + r.b[3]) / 2];

describe('Kandt tour navigation', () => {
  it('finds the six rooms and nine doors in the model', () => {
    expect(site.rooms).toHaveLength(6);
    expect(site.doors).toHaveLength(9);
    expect(site.doors.map((d) => d.name)).toContain('entrance_door');
  });

  it('roomAt maps room centres to rooms and the garden to outside', () => {
    for (const r of site.rooms) expect(roomAt(site.rooms, ...center(r))).toBe(r.id);
    expect(roomAt(site.rooms, 0, 13.5)).toBe('outside');
  });

  it('reaches every room from the front garden through the entrance door', () => {
    const start = new Vector3(0, 0, 13.5);
    const entrance = site.doors.find((d) => d.name === 'entrance_door');
    for (const r of site.rooms) {
      const target = new Vector3(center(r)[0], 0.6, center(r)[1]);
      const pts = planRoute(site, start, target);
      expect(pts[pts.length - 1].distanceTo(target)).toBeLessThan(1e-6);
      expect(pts.some((p) => p.distanceTo(entrance.c) < 1e-6)).toBe(true);
      // the room only ever changes at a doorway
      for (let i = 1; i < pts.length; i++) {
        const a = roomAt(site.rooms, pts[i - 1].x, pts[i - 1].z), b = roomAt(site.rooms, pts[i].x, pts[i].z);
        if (a !== b) {
          const nearDoor = site.doors.some((d) => Math.hypot(d.c.x - pts[i].x, d.c.z - pts[i].z) < 1.0 || Math.hypot(d.c.x - pts[i - 1].x, d.c.z - pts[i - 1].z) < 1.0);
          expect(nearDoor).toBe(true);
        }
      }
    }
  });

  it('goes round the house, not through it, between the back garden and the gate', () => {
    const pts = planRoute(site, site.hotspots.hotspot_back_garden, site.hotspots.hotspot_garden_gate);
    for (let i = 1; i < pts.length; i++) {
      for (let t = 0; t <= 1; t += 0.05) {
        const x = pts[i - 1].x + (pts[i].x - pts[i - 1].x) * t, z = pts[i - 1].z + (pts[i].z - pts[i - 1].z) * t;
        const insideHouse = x > site.house.min.x && x < site.house.max.x && z > site.house.min.z && z < site.verandah.max.z;
        expect(insideHouse).toBe(false);
      }
    }
  });
});
