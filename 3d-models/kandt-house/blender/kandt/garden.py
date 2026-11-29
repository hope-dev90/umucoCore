"""Garden, vegetation (instanced), collision meshes and navigation hotspots."""
import math
import bpy
import numpy as np
from .geo import MeshBuilder, empty, set_extras, to_blender
from .config import GARDEN, TREES, SHRUBS, FLOWER_BEDS, VERANDAH, HOUSE, ROOMS
from .house import (X0, X1, Z0, Z1, IX0, IX1, IZ0, IZ1, FL, BASE, VZ1, STEPS_Z, CX, CZ, T, PT, HX,
                    ROOM_BOUNDS, TOP, CEIL)
from .interior import atlas_uv

PO = HOUSE['plinth_out']
GW, GD = GARDEN['size']
PATH_Y = 0.025


# ---------------------------------------------------------------------------
# Ground, paths, beds, wall
# ---------------------------------------------------------------------------

def _value_noise(x, z, seed, scale):
    """Smooth 2D value noise for vertex colour variation."""
    rng = np.random.default_rng(seed)
    g = rng.random((64, 64))
    fx, fz = x / scale, z / scale
    ix, iz = np.floor(fx).astype(int), np.floor(fz).astype(int)
    tx, tz = fx - ix, fz - iz
    tx, tz = tx * tx * (3 - 2 * tx), tz * tz * (3 - 2 * tz)
    a, b = g[ix % 64, iz % 64], g[(ix + 1) % 64, iz % 64]
    c, d = g[ix % 64, (iz + 1) % 64], g[(ix + 1) % 64, (iz + 1) % 64]
    return (a * (1 - tx) + b * tx) * (1 - tz) + (c * (1 - tx) + d * tx) * tz


def ground(ctx):
    step = 2.0
    nx, nz = int(GW / step), int(GD / step)
    verts = [(-GW / 2 + i * step, 0.0, -GD / 2 + j * step) for j in range(nz + 1) for i in range(nx + 1)]
    faces = []
    for j in range(nz):
        for i in range(nx):
            a = j * (nx + 1) + i
            faces.append([a, a + nx + 1, a + nx + 2, a + 1])       # CCW seen from above (+Y)
    mb = MeshBuilder(ctx.tiles)
    mb.mesh(verts, faces, 'grass', smooth=True)
    # skirt down the edges so the ground reads as a slab from low angles
    for (a, b) in (((-GW / 2, GD / 2), (GW / 2, GD / 2)), ((GW / 2, -GD / 2), (-GW / 2, -GD / 2)),
                   ((GW / 2, GD / 2), (GW / 2, -GD / 2)), ((-GW / 2, -GD / 2), (-GW / 2, GD / 2))):
        p = [(a[0], -0.4, a[1]), (b[0], -0.4, b[1]), (b[0], 0, b[1]), (a[0], 0, a[1])]
        n = np.cross(np.subtract(p[1], p[0]), (0, 1, 0))
        mb.poly(p, 'soil', outward=n)
    obj = mb.build('garden_ground', ctx.mats, parent=ctx.garden, collection=ctx.col)
    # vertex colour variation (multiplies the grass texture)
    me = obj.data
    ca = me.color_attributes.new('Col', 'BYTE_COLOR', 'CORNER')
    co = np.array([v.co[:] for v in me.vertices])
    gx, gz = co[:, 0], -co[:, 1]
    n1 = _value_noise(gx + 100, gz + 100, 5, 9.0)
    n2 = _value_noise(gx + 50, gz + 70, 6, 3.5)
    shade = 0.82 + 0.22 * n1 + 0.08 * n2
    dry = np.clip((n1 - 0.62) * 2.2, 0, 1)
    rgb = np.stack([shade * (1 + 0.18 * dry), shade * (1 + 0.05 * dry), shade * (1 - 0.15 * dry)], 1)
    rgb = np.clip(rgb, 0, 1) ** 2.2                      # stored linear
    loops_v = np.zeros(len(me.loops), np.int32)
    me.loops.foreach_get('vertex_index', loops_v)
    cols = np.concatenate([rgb[loops_v], np.ones((len(loops_v), 1))], 1).astype(np.float32)
    ca.data.foreach_set('color', cols.ravel())
    me.color_attributes.active_color = ca
    return obj


def paths(ctx):
    mb = MeshBuilder(ctx.tiles)
    a = GARDEN['apron']
    ax0, ax1, az0, az1 = X0 - PO, X1 + PO, Z0 - PO, VZ1
    y = PATH_Y
    mb.box(ax0 - a, 0, az1, ax1 + a, y, az1 + a, 'laterite', skip=('-y',))
    mb.box(ax0 - a, 0, az0 - a, ax1 + a, y, az0, 'laterite', skip=('-y',))
    mb.box(ax0 - a, 0, az0, ax0, y, az1, 'laterite', skip=('-y',))
    mb.box(ax1, 0, az0, ax1 + a, y, az1, 'laterite', skip=('-y',))
    pw = GARDEN['path_w']
    WXH, WZH = GARDEN['wall_half']
    mb.box(CX - pw / 2, 0, az1 + a, CX + pw / 2, y, WZH + 6, 'gravel', skip=('-y',))
    # stone kerbs along the main path
    for sx in (-1, 1):
        x = CX + sx * (pw / 2 + 0.05)
        mb.box(x - 0.05, 0, az1 + a, x + 0.05, 0.07, WZH - 0.3, 'stone', skip=('-y',))
    # path across the back garden from the back steps
    mb.box(CX - 1.0, 0, -WZH + 0.2, CX + 1.0, y, az0 - a, 'gravel', skip=('-y',))
    obj = mb.build('garden_paths', ctx.mats, parent=ctx.garden, collection=ctx.col)
    set_extras(obj, kind='zone', title='Garden paths', description='Laterite apron round the house and gravel paths.')
    return obj


def flower_beds(ctx):
    mb = MeshBuilder(ctx.tiles)
    for (x0, z0, x1, z1) in FLOWER_BEDS:
        mb.box(x0, 0, z0, x1, 0.14, z1, 'soil', skip=('-y',))
        k = 0.1
        mb.box(x0 - k, 0, z0 - k, x1 + k, 0.2, z0, 'stone', skip=('-y',))
        mb.box(x0 - k, 0, z1, x1 + k, 0.2, z1 + k, 'stone', skip=('-y',))
        mb.box(x0 - k, 0, z0, x0, 0.2, z1, 'stone', skip=('-y',))
        mb.box(x1, 0, z0, x1 + k, 0.2, z1, 'stone', skip=('-y',))
        ctx.collision_boxes.append((x0 - k, z0 - k, x1 + k, z1 + k, 0.35))
    obj = mb.build('flower_beds', ctx.mats, parent=ctx.garden, collection=ctx.col)
    set_extras(obj, kind='zone', title='Flower beds', description='Placeholder planting.')
    return obj


def boundary_wall(ctx):
    G = GARDEN
    mb = MeshBuilder(ctx.tiles)
    (wx, wz), t, h = G['wall_half'], G['wall_t'], G['wall_h']
    gh = G['gate_w'] / 2
    runs = [('x', -wz, -wx, wx), ('z', -wx, -wz, wz), ('z', wx, -wz, wz), ('x', wz, -wx, CX - gh - G['pillar']), ('x', wz, CX + gh + G['pillar'], wx)]

    def seg(axis, fixed, a0, a1, y0, y1, th, mat, skip=()):
        if axis == 'x':
            mb.box(a0, y0, fixed - th / 2, a1, y1, fixed + th / 2, mat, skip=skip)
        else:
            mb.box(fixed - th / 2, y0, a0, fixed + th / 2, y1, a1, mat, skip=skip)
        ctx.collision_walls.append((axis, fixed, a0, a1, th, y1)) if mat == 'plaster_wall' else None

    for axis, fixed, a0, a1 in runs:
        seg(axis, fixed, a0, a1, 0, 0.35, t + 0.08, 'stone', ('-y',))
        seg(axis, fixed, a0, a1, 0.35, h, t, 'plaster_wall', ('-y', '+y'))
        seg(axis, fixed, a0 - 0.04, a1 + 0.04, h, h + 0.08, t + 0.1, 'stone', ())
    ps = G['pillar'] / 2
    pillars = [(CX - gh - ps, wz), (CX + gh + ps, wz), (-wx, -wz), (wx, -wz), (-wx, wz), (wx, wz)]
    for x, z in pillars:
        mb.box(x - ps, 0, z - ps, x + ps, G['pillar_h'], z + ps, 'plaster_wall', skip=('-y',))
        mb.box(x - ps - 0.05, 0, z - ps - 0.05, x + ps + 0.05, 0.4, z + ps + 0.05, 'stone', skip=('-y',))
        mb.box(x - ps - 0.06, G['pillar_h'], z - ps - 0.06, x + ps + 0.06, G['pillar_h'] + 0.1, z + ps + 0.06, 'stone')
        mb.cylinder((x, G['pillar_h'] + 0.1, z), 0.16, 0.05, 0.22, 'stone', seg=8)
        ctx.collision_boxes.append((x - ps - 0.05, z - ps - 0.05, x + ps + 0.05, z + ps + 0.05, G['pillar_h']))
    obj = mb.build('boundary_wall', ctx.mats, parent=ctx.garden, collection=ctx.col)
    set_extras(obj, kind='zone', title='Boundary wall', description='Placeholder: low plastered garden wall with gate pillars.')
    return obj


# ---------------------------------------------------------------------------
# Vegetation
# ---------------------------------------------------------------------------

def _branch(mb, p0, d, length, r0, r1, seg=6):
    d = np.asarray(d, float) / np.linalg.norm(d)
    mb.cylinder(p0, r0, r1, length, 'bark', seg=seg, axis=d, caps=(False, False))
    return np.asarray(p0, float) + d * length


def _card_cluster(mb, c, size, cell, rng, n=3):
    """n leaf cards through a common centre at random orientations."""
    for _ in range(n):
        nrm = rng.normal(size=3)
        nrm[1] = abs(nrm[1]) * 0.6 + 0.3
        nrm /= np.linalg.norm(nrm)
        u = np.cross(nrm, (0, 1, 0))
        if np.linalg.norm(u) < 1e-3:
            u = np.array((1.0, 0, 0))
        u /= np.linalg.norm(u)
        v = np.cross(u, nrm)
        rot = rng.uniform(0, 2 * math.pi)
        u, v = u * math.cos(rot) + v * math.sin(rot), -u * math.sin(rot) + v * math.cos(rot)
        hs = size / 2
        q = [c - u * hs - v * hs, c + u * hs - v * hs, c + u * hs + v * hs, c - u * hs + v * hs]
        mb.poly(q, 'foliage', uvs=atlas_uv(cell))


def tree_meshes(ctx, species, seed):
    """Returns (trunk MeshBuilder, crown MeshBuilder) for a species, base at origin."""
    rng = np.random.default_rng(seed)
    trunk, crown = MeshBuilder(ctx.tiles), MeshBuilder(ctx.tiles)
    if species == 'broad':
        h, r = 3.2, 0.3
        lean = np.array((rng.normal(0, 0.08), 1, rng.normal(0, 0.08)))
        top = _branch(trunk, (0, -0.1, 0), lean, h + 0.1, r * 1.25, r * 0.75, seg=9)
        tips = []
        for k in range(6):
            a = k * 2 * math.pi / 6 + rng.uniform(-0.3, 0.3)
            el = rng.uniform(0.6, 1.0)
            d = np.array((math.cos(a), el, math.sin(a)))
            p1 = _branch(trunk, top - lean / np.linalg.norm(lean) * 0.2, d, rng.uniform(1.8, 2.6), r * 0.55, r * 0.28)
            for j in range(2):
                a2 = a + rng.uniform(-0.8, 0.8)
                d2 = np.array((math.cos(a2), rng.uniform(0.5, 1.3), math.sin(a2)))
                tips.append(_branch(trunk, p1, d2, rng.uniform(1.0, 1.6), r * 0.26, r * 0.1, seg=5))
            tips.append(p1)
        center = top + (0, 2.0, 0)
        radii = np.array((3.6, 2.5, 3.6))
        n_clusters = 75
    else:  # tall
        h, r = 5.5, 0.24
        top = _branch(trunk, (0, -0.1, 0), (rng.normal(0, 0.05), 1, rng.normal(0, 0.05)), h + 0.1, r * 1.2, r * 0.45, seg=8)
        tips = []
        for k in range(9):
            y = 2.6 + k * 0.45
            a = k * 2.4 + rng.uniform(-0.3, 0.3)
            d = np.array((math.cos(a), rng.uniform(0.4, 0.8), math.sin(a)))
            tips.append(_branch(trunk, (0, y, 0), d, rng.uniform(1.0, 1.8) * (1.2 - k / 12), r * 0.35, r * 0.12, seg=5))
        center = np.array((0, 5.3, 0))
        radii = np.array((2.2, 3.6, 2.2))
        n_clusters = 60
    # leaf clusters: around branch tips and filling the crown ellipsoid
    pts = list(tips)
    while len(pts) < n_clusters:
        p = rng.normal(size=3)
        p /= np.linalg.norm(p)
        p = center + p * radii * rng.uniform(0.55, 1.0) ** 0.5
        if p[1] > center[1] - radii[1] * 0.75:
            pts.append(p)
    for p in pts:
        outer = np.linalg.norm((p - center) / radii)
        cell = 1 if outer > 0.8 and p[1] > center[1] else 0
        _card_cluster(crown, np.asarray(p, float), rng.uniform(1.3, 1.9), cell, rng, n=3)
    return trunk, crown


def shrub_mesh(ctx, seed, radius=0.85):
    rng = np.random.default_rng(seed)
    mb = MeshBuilder(ctx.tiles)
    for _ in range(16):
        p = rng.normal(size=3)
        p[1] = abs(p[1])
        p /= np.linalg.norm(p)
        _card_cluster(mb, p * radius * np.array((1, 0.75, 1)) * rng.uniform(0.4, 0.9) + (0, 0.15, 0), rng.uniform(0.7, 1.0), 2, rng, n=2)
    return mb


def tuft_mesh(ctx, cell, material, h=0.4, w=0.45, n=3):
    mb = MeshBuilder(ctx.tiles)
    for k in range(n):
        a = k * math.pi / n
        d = np.array((math.cos(a), 0, math.sin(a))) * w / 2
        q = [-d, d, d + (0, h, 0), -d + (0, h, 0)]
        uv = atlas_uv(cell)
        mb.poly(q, material, uvs=uv)
    return mb


def _instances(ctx, group_name, mesh_obj_name, mb, placements, parent):
    """One mesh, many objects -> EXT_mesh_gpu_instancing on export. placements: (x, y, z, rot_deg, scale)."""
    proto = mb.build(mesh_obj_name, ctx.mats, collection=ctx.col)
    me = proto.data
    bpy.data.objects.remove(proto)
    grp = empty(group_name, parent=parent, collection=ctx.col)
    for i, (x, y, z, rot, s) in enumerate(placements):
        o = bpy.data.objects.new(f'{group_name}_{i:03d}', me)
        o.location = to_blender((x, y, z))
        o.rotation_euler = (0, 0, math.radians(rot))
        o.scale = (s, s, s)
        ctx.col.objects.link(o)
        o.parent = grp
        ctx.instanced.append(o)
    return grp


def vegetation(ctx):
    rng = np.random.default_rng(2024)
    trees = empty('trees', parent=ctx.garden, collection=ctx.col)
    set_extras(trees, kind='zone', title='Trees', description='Placeholder garden trees (species not identified).')
    for species, seed in (('broad', 1), ('tall', 2)):
        trunk, crown = tree_meshes(ctx, species, seed)
        pl = [(x, 0, z, rot, s) for (x, z, sp, s, rot) in TREES if sp == species]
        _instances(ctx, f'trees_{species}_trunks', f'tree_{species}_trunk', trunk, pl, trees)
        _instances(ctx, f'trees_{species}_crowns', f'tree_{species}_crown', crown, pl, trees)
        for (x, z, sp, s, rot) in TREES:
            if sp == species:
                ctx.collision_boxes.append((x - 0.35 * s, z - 0.35 * s, x + 0.35 * s, z + 0.35 * s, 3.0))
    shrubs = empty('shrubs', parent=ctx.garden, collection=ctx.col)
    for v in range(2):
        pl = [(x, 0, z, rng.uniform(0, 360), rng.uniform(0.8, 1.25)) for i, (x, z) in enumerate(SHRUBS) if i % 2 == v]
        _instances(ctx, f'shrubs_{v}', f'shrub_{v}', shrub_mesh(ctx, 10 + v), pl, shrubs)
        for (x, _, z, _, s) in pl:
            ctx.collision_boxes.append((x - 0.7 * s, z - 0.7 * s, x + 0.7 * s, z + 0.7 * s, 1.0))
    # grass tufts along the wall base, around trees and beside paths
    wx, wz = GARDEN['wall_half'][0] - 0.35, GARDEN['wall_half'][1] - 0.35
    pl = []
    for _ in range(170):
        side = rng.integers(4)
        if side < 2:
            x, z = rng.uniform(-wx, wx), (wz if side == 0 else -wz) + rng.normal(0, 0.12)
            if side == 0 and abs(x) < GARDEN['gate_w'] / 2 + 1:
                continue
        else:
            x, z = (wx if side == 2 else -wx) + rng.normal(0, 0.12), rng.uniform(-wz, wz)
        pl.append((x, 0, z, rng.uniform(0, 360), rng.uniform(0.7, 1.3)))
    for (tx, tz, sp, s, rot) in TREES:
        for _ in range(8):
            a, r = rng.uniform(0, 2 * math.pi), rng.uniform(0.5, 1.4)
            pl.append((tx + r * math.cos(a), 0, tz + r * math.sin(a), rng.uniform(0, 360), rng.uniform(0.7, 1.2)))
    for _ in range(60):
        sx = rng.choice((-1, 1))
        pl.append((CX + sx * (GARDEN['path_w'] / 2 + 0.25 + abs(rng.normal(0, 0.15))), 0, rng.uniform(VZ1 + 2.5, GARDEN['wall_half'][1] - 1), rng.uniform(0, 360), rng.uniform(0.6, 1.0)))
    _instances(ctx, 'grass_tufts', 'grass_tuft', tuft_mesh(ctx, 3, 'foliage'), pl, ctx.garden)
    # flowers in the beds
    flowers = empty('flowers', parent=ctx.garden, collection=ctx.col)
    for cell in range(4):
        pl = []
        for bi, (x0, z0, x1, z1) in enumerate(FLOWER_BEDS):
            n = int((x1 - x0) * (z1 - z0) * 1.6)
            for _ in range(n):
                if rng.integers(4) != (cell + bi) % 4 and rng.random() > 0.35:
                    continue
                pl.append((rng.uniform(x0 + 0.15, x1 - 0.15), 0.14, rng.uniform(z0 + 0.15, z1 - 0.15), rng.uniform(0, 360), rng.uniform(0.8, 1.2)))
        _instances(ctx, f'flowers_{cell}', f'flower_{cell}', tuft_mesh(ctx, cell, 'flowers', h=0.5, w=0.5, n=2), pl, flowers)


# ---------------------------------------------------------------------------
# Collision + hotspots
# ---------------------------------------------------------------------------

def collision(ctx, house):
    """Invisible simplified collision meshes:
    collision_walls  - vertical obstacles (walls with doorway gaps, posts, furniture, trees)
    collision_floor  - walkable surfaces (ground, verandah, steps, house floor)."""
    wb = MeshBuilder({})
    boxes = []
    _box = wb.box

    def box_rec(x0, y0, z0, x1, y1, z1, mat, **kw):
        boxes.extend([min(x0, x1), min(y0, y1), min(z0, z1), max(x0, x1), max(y0, y1), max(z0, z1)])
        _box(x0, y0, z0, x1, y1, z1, mat, **kw)
    wb.box = box_rec
    for wall in list(house['walls'].values()) + list(house['partitions'].values()):
        doors = sorted([o for o in wall.openings if o['kind'] != 'window'], key=lambda o: o['a0'])
        cur = wall.a0
        for o in doors + [dict(a0=wall.a1, a1=wall.a1)]:
            if o['a0'] - cur > 1e-3:
                if wall.axis == 'x':
                    wb.box(cur, 0, wall.fixed - wall.t / 2, o['a0'], TOP, wall.fixed + wall.t / 2, 'collision')
                else:
                    wb.box(wall.fixed - wall.t / 2, 0, cur, wall.fixed + wall.t / 2, TOP, o['a0'], 'collision')
            cur = o['a1']
    for axis, fixed, a0, a1, th, y1 in ctx.collision_walls:
        if axis == 'x':
            wb.box(a0, 0, fixed - th / 2, a1, y1, fixed + th / 2, 'collision')
        else:
            wb.box(fixed - th / 2, 0, a0, fixed + th / 2, y1, a1, 'collision')
    V = VERANDAH
    pz = VZ1 - 0.22
    for i in range(V['posts']):
        x = X0 + 0.15 + i * (HOUSE['width'] - 0.3) / (V['posts'] - 1)
        wb.box(x - 0.2, FL, pz - 0.2, x + 0.2, 3.0, pz + 0.2, 'collision')
    for (x0, z0, x1, z1, ytop) in ctx.collision_boxes:
        y0 = FL if (X0 < (x0 + x1) / 2 < X1 and Z0 < (z0 + z1) / 2 < Z1) else 0.0
        wb.box(x0, y0, z0, x1, max(ytop, y0 + 0.4), z1, 'collision')
    walls = wb.build('collision_walls', {}, parent=ctx.coll_grp, collection=ctx.col)

    fb = MeshBuilder({})
    up = np.array((0, 1.0, 0))
    def quad(x0, z0, x1, z1, y):
        fb.poly([(x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1)], 'collision', outward=up)
    quad(-GW / 2, -GD / 2, GW / 2, GD / 2, 0.0)
    quad(X0 - PO, Z0 - PO, X1 + PO, VZ1, FL)
    n = V['steps']
    for k in range(n):
        top = FL * (n - k) / (n + 1)
        quad(CX - V['step_width'] / 2, VZ1 + k * V['tread'], CX + V['step_width'] / 2, VZ1 + (k + 1) * V['tread'], top)
    for k in range(3):
        top = FL * (3 - k) / 4
        quad(CX - 1.0, Z0 - PO - (k + 1) * 0.34, CX + 1.0, Z0 - PO - k * 0.34, top)
    floor = fb.build('collision_floor', {}, parent=ctx.coll_grp, collection=ctx.col)
    for o in (walls, floor):
        o.hide_render = True
        set_extras(o, kind='collision')
    # the same obstacles as axis-aligned boxes [x0, y0, z0, x1, y1, z1, ...] for cheap collision tests
    set_extras(walls, boxes=[round(v, 3) for v in boxes])
    return walls, floor


def hotspots(ctx, house):
    grp = empty('hotspots', parent=ctx.root, collection=ctx.col)
    titles = {r[0]: r[1] for r in ROOMS}
    for rid, (x0, z0, x1, z1) in ROOM_BOUNDS.items():
        empty(f'hotspot_{rid}', parent=grp, location=((x0 + x1) / 2, FL, (z0 + z1) / 2), collection=ctx.col,
              kind='hotspot', hotspot='room', room=rid, title=titles[rid])
    for d in house['doors']:
        mid = (d['a0'] + d['a1']) / 2
        loc = (mid, FL, d['p']) if d['axis'] == 'x' else (d['p'], FL, mid)
        if d['name'] == 'entrance_door':
            loc = (mid, FL, Z1 - T / 2)
        if d['name'] == 'door_kandt_history_garden':
            loc = (mid, FL, Z0 + T / 2)
        empty(f'hotspot_{d["name"]}', parent=grp, location=loc, collection=ctx.col, kind='hotspot', hotspot='door',
              door=d['name'], from_room=d['frm'], to_room=d['to'], title=d['name'].replace('_', ' '))
    for name, loc, title in (('hotspot_verandah', (CX, FL, (Z1 + VZ1) / 2), 'Verandah'),
                             ('hotspot_front_garden', (CX, 0.0, STEPS_Z + 3.0), 'Front garden'),
                             ('hotspot_garden_gate', (CX, 0.0, GARDEN['wall_half'][1] - 1.5), 'Garden gate'),
                             ('hotspot_back_garden', (CX, 0.0, Z0 - PO - 3.0), 'Back garden')):
        empty(name, parent=grp, location=loc, collection=ctx.col, kind='hotspot', hotspot='outdoor', room='outside', title=title)
    return grp
