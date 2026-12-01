// First-person walking: keyboard (WASD / arrows), drag-to-look, an on-screen
// joystick on touch screens, and "travel" along a path of points.
// Collision is circle-vs-AABB in the XZ plane (same approach as the original
// Kandt House viewer), with a floor height callback for steps and slopes.
import * as THREE from 'three';

export function createWalker(stage, {
  boxes = [],
  floorAt = () => 0,
  eye = 1.65,
  radius = 0.28,
  stepUp = 0.42,
  walkSpeed = 1.9,
  runSpeed = 3.6,
  travelSpeed = 2.1,
  onMove = null,
} = {}) {
  const { camera, canvas } = stage;
  const player = { pos: new THREE.Vector3(), yaw: 0, pitch: -0.05 };
  const keys = new Set();
  const joy = { x: 0, y: 0 };
  let travel = null;
  let enabled = false;

  const isTyping = (e) => ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName);
  stage.on(window, 'keydown', (e) => {
    if (!enabled || isTyping(e)) return;
    keys.add(e.code);
    if (e.code.startsWith('Arrow') && document.activeElement === canvas) e.preventDefault();
  });
  stage.on(window, 'keyup', (e) => keys.delete(e.code));
  stage.on(window, 'blur', () => keys.clear());

  const look = { id: null, x: 0, y: 0, sx: 0, sy: 0 };
  stage.on(canvas, 'pointerdown', (e) => {
    look.sx = e.clientX; look.sy = e.clientY;
    if (enabled && look.id === null) { look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY; }
  });
  stage.on(canvas, 'pointermove', (e) => {
    if (!enabled || look.id !== e.pointerId) return;
    const k = e.pointerType === 'touch' ? 0.006 : 0.0042;
    player.yaw -= (e.clientX - look.x) * k;
    player.pitch = THREE.MathUtils.clamp(player.pitch - (e.clientY - look.y) * k, -1.2, 1.2);
    look.x = e.clientX; look.y = e.clientY;
    if (Math.hypot(e.clientX - look.sx, e.clientY - look.sy) > 6) travel = null;
  });
  const endLook = (e) => { if (look.id === e.pointerId) look.id = null; };
  stage.on(canvas, 'pointerup', endLook);
  stage.on(canvas, 'pointercancel', endLook);

  const resolveWalls = (p) => {
    const B = boxes;
    if (!B || !B.length) return;
    const y0 = p.y + 0.15;
    const y1 = p.y + 1.8;
    for (let iter = 0; iter < 3; iter++) {
      let moved = false;
      for (let i = 0; i < B.length; i += 6) {
        if (B[i + 4] < y0 || B[i + 1] > y1) continue;
        const cx = Math.min(Math.max(p.x, B[i]), B[i + 3]);
        const cz = Math.min(Math.max(p.z, B[i + 2]), B[i + 5]);
        const dx = p.x - cx;
        const dz = p.z - cz;
        const d2 = dx * dx + dz * dz;
        if (d2 >= radius * radius) continue;
        if (d2 > 1e-10) {
          const d = Math.sqrt(d2);
          const push = radius - d;
          p.x += (dx / d) * push; p.z += (dz / d) * push;
        } else {
          const opts = [[p.x - B[i], -1, 0], [B[i + 3] - p.x, 1, 0], [p.z - B[i + 2], 0, -1], [B[i + 5] - p.z, 0, 1]].sort((a, b) => a[0] - b[0]);
          p.x += opts[0][1] * (opts[0][0] + radius); p.z += opts[0][2] * (opts[0][0] + radius);
        }
        moved = true;
      }
      if (!moved) break;
    }
  };

  const tryMove = (dx, dz) => {
    const next = player.pos.clone();
    next.x += dx; next.z += dz;
    resolveWalls(next);
    const fy = floorAt(next.x, next.z, player.pos.y + 2.0);
    if (fy === null || fy > player.pos.y + stepUp) return;
    player.pos.x = next.x; player.pos.z = next.z;
  };

  const updateTravel = (dt) => {
    const t = travel;
    let remaining = travelSpeed * dt;
    while (remaining > 0 && t.i < t.points.length) {
      const goal = t.points[t.i];
      const dx = goal.x - player.pos.x;
      const dz = goal.z - player.pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 1e-3) { t.i++; continue; }
      const s = Math.min(dist, remaining);
      player.pos.x += (dx / dist) * s; player.pos.z += (dz / dist) * s;
      remaining -= s;
      if (s >= dist - 1e-6) t.i++;
      let dy = Math.atan2(-dx, -dz) - player.yaw;
      dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      player.yaw += dy * Math.min(1, dt * 4);
      player.pitch += (-0.05 - player.pitch) * Math.min(1, dt * 3);
    }
    if (t.i >= t.points.length) { const done = t.done; travel = null; done?.(); }
  };

  const update = (dt) => {
    if (!enabled) return;
    const f = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
    const r = new THREE.Vector3(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
    const mv = new THREE.Vector3();
    if (keys.has('KeyW') || keys.has('ArrowUp')) mv.add(f);
    if (keys.has('KeyS') || keys.has('ArrowDown')) mv.sub(f);
    if (keys.has('KeyD')) mv.add(r);
    if (keys.has('KeyA')) mv.sub(r);
    if (keys.has('ArrowLeft') || keys.has('KeyQ')) player.yaw += 1.8 * dt;
    if (keys.has('ArrowRight') || keys.has('KeyE')) player.yaw -= 1.8 * dt;
    if (joy.x || joy.y) { mv.addScaledVector(f, -joy.y); mv.addScaledVector(r, joy.x); }
    if (mv.lengthSq() > 0) {
      travel = null;
      if (mv.length() > 1) mv.normalize();
      const sp = keys.has('ShiftLeft') || keys.has('ShiftRight') ? runSpeed : walkSpeed;
      const step = mv.multiplyScalar(sp * dt);
      const n = Math.ceil(step.length() / 0.12);
      for (let i = 0; i < n; i++) tryMove(step.x / n, step.z / n);
    }
    if (travel) updateTravel(dt);
    const fy = floorAt(player.pos.x, player.pos.z, player.pos.y + stepUp);
    if (fy !== null) player.pos.y += (fy - player.pos.y) * Math.min(1, dt * (fy < player.pos.y ? 10 : 14));
    camera.position.set(player.pos.x, player.pos.y + eye, player.pos.z);
    camera.rotation.set(player.pitch, player.yaw, 0, 'YXZ');
    onMove?.(player);
  };

  return {
    player,
    keys,
    update,
    get enabled() { return enabled; },
    get travelling() { return !!travel; },
    get travelPoints() { return travel ? travel.points.slice(travel.i, travel.i + 3) : []; },
    enable(v) { enabled = v; if (!v) { keys.clear(); travel = null; } },
    setJoystick(x, y) { joy.x = x; joy.y = y; },
    place(p, yaw = 0) {
      player.pos.copy(p);
      player.pos.y = floorAt(p.x, p.z, p.y + 0.5) ?? 0;
      player.yaw = yaw; player.pitch = -0.05;
    },
    travelTo(points, done) { travel = { points, i: 0, done }; },
    stop() { travel = null; },
    // True if the pointer moved enough since pointerdown to count as a drag.
    wasDrag(e) { return Math.hypot(e.clientX - look.sx, e.clientY - look.sy) > 6; },
  };
}
