"""Museum interior: furniture, display cases, exhibit placeholders, lamps, lights.
Everything here is a deliberately simple PLACEHOLDER for the real exhibition."""
import math
import bpy
import numpy as np
from .geo import MeshBuilder, empty, set_extras, to_blender
from .house import FL, CEIL, ROOM_BOUNDS
from .config import ROOMS

# ---------------------------------------------------------------------------
# Placement helpers
# ---------------------------------------------------------------------------

def atlas_uv(cell, inset=0.004):
    u0, v0 = (cell % 2) * 0.5, 0.5 - (cell // 2) * 0.5
    return [(u0 + inset, v0 + inset), (u0 + 0.5 - inset, v0 + inset), (u0 + 0.5 - inset, v0 + 0.5 - inset), (u0 + inset, v0 + 0.5 - inset)]


def place(dst, src, x, z, rot=0.0, y=FL, collide=None):
    """Copy `src` (built around the origin, floor at y=0, front facing +Z) into `dst`,
    rotated by `rot` degrees about Y and moved to (x, y, z). Returns its footprint and
    optionally records it as a collision box in the list `collide`."""
    r = math.radians(rot)
    c, s = math.cos(r), math.sin(r)
    M = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
    off = np.array((x, y, z))
    base = len(dst.verts)
    pts = [M @ v + off for v in src.verts]
    dst.verts.extend(pts)
    for idx, mi, uvs, smooth in src.faces:
        dst.faces.append(([base + i for i in idx], dst._mat_index(src.mats[mi]), uvs, smooth))
    arr = np.array(pts)
    fp = (arr[:, 0].min(), arr[:, 2].min(), arr[:, 0].max(), arr[:, 2].max(), arr[:, 1].max())
    if collide is not None:
        collide.append(fp)
    return fp


def new():
    return MeshBuilder({})


# ---------------------------------------------------------------------------
# Furniture and exhibit pieces (local space: floor y=0, front +Z, centred)
# ---------------------------------------------------------------------------

def rocks(mb, x0, x1, z0, z1, y, n, seed, scale=0.07):
    rng = np.random.default_rng(seed)
    for i in range(n):
        s = scale * rng.uniform(0.6, 1.3)
        mb.rock((rng.uniform(x0, x1), y + s * 0.5, rng.uniform(z0, z1)), (s, s * 0.6, s * 0.8), 'stone' if i % 3 else 'laterite', seed + i)


def table_case(w=1.6, d=0.8, contents='rocks', seed=1):
    mb = new()
    leg = 0.06
    for sx in (-1, 1):
        for sz in (-1, 1):
            mb.box(sx * (w / 2 - 0.05) - leg / 2, 0, sz * (d / 2 - 0.05) - leg / 2, sx * (w / 2 - 0.05) + leg / 2, 0.2, sz * (d / 2 - 0.05) + leg / 2, 'timber')
    mb.box(-w / 2, 0.2, -d / 2, w / 2, 0.84, d / 2, 'timber')
    mb.box(-w / 2 - 0.02, 0.84, -d / 2 - 0.02, w / 2 + 0.02, 0.88, d / 2 + 0.02, 'timber')
    mb.box(-w / 2 + 0.04, 0.88, -d / 2 + 0.04, w / 2 - 0.04, 0.885, d / 2 - 0.04, 'fabric_green', skip=('-y',))
    mb.box(-w / 2 + 0.01, 0.88, -d / 2 + 0.01, w / 2 - 0.01, 1.2, d / 2 - 0.01, 'glass', skip=('-y',))
    for sx in (-1, 1):                       # metal corner posts
        for sz in (-1, 1):
            mb.box(sx * (w / 2 - 0.01) - 0.012, 0.88, sz * (d / 2 - 0.01) - 0.012, sx * (w / 2 - 0.01) + 0.012, 1.2, sz * (d / 2 - 0.01) + 0.012, 'metal_dark')
    if contents == 'rocks':
        rocks(mb, -w / 2 + 0.15, w / 2 - 0.15, -d / 2 + 0.12, d / 2 - 0.12, 0.885, 9, seed)
    elif contents == 'skulls':
        for i, xx in enumerate(np.linspace(-w / 2 + 0.25, w / 2 - 0.25, 4)):
            mb.ellipsoid((xx, 0.95, 0), (0.09, 0.065, 0.12), 'clay', seg=10, rings=6)
            mb.ellipsoid((xx, 0.93, 0.11), (0.05, 0.035, 0.07), 'clay', seg=8, rings=5)
    elif contents == 'seeds':
        for i, xx in enumerate(np.linspace(-w / 2 + 0.2, w / 2 - 0.2, 5)):
            mb.cylinder((xx, 0.885, -0.12), 0.07, 0.07, 0.04, 'paint_white', seg=12)
            mb.cylinder((xx, 0.885, 0.14), 0.05, 0.05, 0.08, 'glass', seg=10)
            rocks(mb, xx - 0.04, xx + 0.04, -0.16, -0.08, 0.925, 3, 30 + i, scale=0.02)
    return mb


def tall_case(w=1.0, d=0.6, h=2.1, contents='rocks', seed=2):
    mb = new()
    mb.box(-w / 2, 0, -d / 2, w / 2, 0.22, d / 2, 'timber')
    mb.box(-w / 2 + 0.01, 0.22, -d / 2 + 0.01, w / 2 - 0.01, h - 0.15, d / 2 - 0.01, 'glass', skip=('-y', '+y'))
    mb.box(-w / 2, 0.22, -d / 2, w / 2, h - 0.15, -d / 2 + 0.02, 'backdrop')     # back panel
    mb.box(-w / 2, h - 0.15, -d / 2, w / 2, h, d / 2, 'timber')
    for sx in (-1, 1):
        for sz in (-1, 1):
            mb.box(sx * (w / 2) - (0.03 if sx > 0 else 0), 0.22, sz * (d / 2) - (0.03 if sz > 0 else 0),
                   sx * (w / 2) + (0.03 if sx < 0 else 0), h - 0.15, sz * (d / 2) + (0.03 if sz < 0 else 0), 'timber')
    for k, ys in enumerate((0.75, 1.2, 1.62)):
        mb.box(-w / 2 + 0.03, ys, -d / 2 + 0.03, w / 2 - 0.03, ys + 0.012, d / 2 - 0.03, 'glass')
        if contents == 'rocks':
            rocks(mb, -w / 2 + 0.12, w / 2 - 0.12, -d / 2 + 0.1, d / 2 - 0.12, ys + 0.012, 4, seed + k * 10, scale=0.06)
        else:
            for j, xx in enumerate((-w / 4, w / 4)):
                bird(mb, xx, ys + 0.012, 0, 0.8 + 0.2 * ((j + k) % 2))
    return mb


def bird(mb, x, y, z, s=1.0):
    mb.cylinder((x, y, z), 0.04 * s, 0.035 * s, 0.03 * s, 'timber', seg=8)
    mb.cylinder((x, y + 0.03 * s, z), 0.006 * s, 0.006 * s, 0.08 * s, 'metal_dark', seg=6, caps=(False, False))
    mb.ellipsoid((x, y + 0.17 * s, z), (0.06 * s, 0.075 * s, 0.1 * s), 'clay', seg=10, rings=6)
    mb.ellipsoid((x, y + 0.26 * s, z + 0.07 * s), (0.04 * s, 0.04 * s, 0.04 * s), 'clay', seg=8, rings=5)
    mb.cylinder((x, y + 0.26 * s, z + 0.1 * s), 0.012 * s, 0.0, 0.05 * s, 'metal_dark', seg=6, axis=(0, 0, 1), caps=(True, False))
    mb.obox((x, y + 0.15 * s, z - 0.12 * s), (0.08 * s, 0.015 * s, 0.1 * s), ((1, 0, 0), (0, 1, 0.3), (0, -0.3, 1)), 'clay')


def quadruped(s=1.0):
    """Antelope-sized placeholder on its own base."""
    mb = new()
    mb.ellipsoid((0, 0.95 * s, 0), (0.25 * s, 0.24 * s, 0.55 * s), 'clay', seg=14, rings=8)
    mb.ellipsoid((0, 1.25 * s, 0.5 * s), (0.08 * s, 0.2 * s, 0.09 * s), 'clay', seg=10, rings=6)       # neck
    mb.ellipsoid((0, 1.45 * s, 0.62 * s), (0.08 * s, 0.09 * s, 0.17 * s), 'clay', seg=10, rings=6)     # head
    for sx in (-1, 1):
        mb.cylinder((sx * 0.05 * s, 1.5 * s, 0.56 * s), 0.018 * s, 0.004 * s, 0.32 * s, 'metal_dark', seg=6, axis=(sx * 0.25, 1, -0.5))  # horns
        mb.ellipsoid((sx * 0.09 * s, 1.52 * s, 0.55 * s), (0.02 * s, 0.05 * s, 0.015 * s), 'clay', seg=6, rings=4)
        for sz in (-1, 1):
            mb.cylinder((sx * 0.13 * s, 0, sz * 0.38 * s), 0.025 * s, 0.045 * s, 0.86 * s, 'clay', seg=8)
    mb.cylinder((0, 0.95 * s, -0.55 * s), 0.03 * s, 0.01 * s, 0.25 * s, 'clay', seg=6, axis=(0, -0.6, -1))   # tail
    return mb


def plinth(w, d, h):
    mb = new()
    mb.box(-w / 2, 0, -d / 2, w / 2, h, d / 2, 'paint_white')
    mb.box(-w / 2 - 0.02, 0, -d / 2 - 0.02, w / 2 + 0.02, 0.08, d / 2 + 0.02, 'timber', skip=('-y',))
    return mb


def wall_panel(w, h, cell, frame=True):
    """Exhibition panel hanging flat on a wall (back at z=0, facing +Z). Centre height 1.6 m."""
    mb = new()
    y0, y1 = 1.6 - h / 2, 1.6 + h / 2
    mb.box(-w / 2, y0, 0, w / 2, y1, 0.025, 'timber' if frame else 'paint_white', skip=('-z',))
    mb.poly([(-w / 2 + 0.03, y0 + 0.03, 0.0255), (w / 2 - 0.03, y0 + 0.03, 0.0255), (w / 2 - 0.03, y1 - 0.03, 0.0255), (-w / 2 + 0.03, y1 - 0.03, 0.0255)],
            'panel', uvs=atlas_uv(cell), outward=np.array((0, 0, 1.0)))
    return mb


def free_panel(w, h, cells):
    """Free-standing double-sided panel on two feet."""
    mb = new()
    mb.box(-w / 2, 0.35, -0.03, w / 2, 0.35 + h, 0.03, 'timber')
    for sgn, cell in ((1, cells[0]), (-1, cells[1])):
        z = sgn * 0.0305
        quad = [(-w / 2 + 0.04, 0.39, z), (w / 2 - 0.04, 0.39, z), (w / 2 - 0.04, 0.31 + h, z), (-w / 2 + 0.04, 0.31 + h, z)]
        uv = atlas_uv(cell)
        if sgn < 0:
            quad = [quad[1], quad[0], quad[3], quad[2]]
        mb.poly(quad, 'panel', uvs=uv)
    for sx in (-1, 1):
        mb.box(sx * (w / 2 - 0.1) - 0.04, 0, -0.25, sx * (w / 2 - 0.1) + 0.04, 0.35, 0.25, 'metal_dark')
    return mb


def bench(L=1.6):
    mb = new()
    mb.box(-L / 2, 0.38, -0.2, L / 2, 0.43, 0.2, 'timber')
    mb.box(-L / 2 + 0.03, 0.43, -0.18, L / 2 - 0.03, 0.48, 0.18, 'fabric_red')
    for sx in (-1, 1):
        mb.box(sx * (L / 2 - 0.12) - 0.04, 0, -0.17, sx * (L / 2 - 0.12) + 0.04, 0.38, 0.17, 'timber')
        mb.box(sx * (L / 2 - 0.12) - 0.04, 0.05, -0.17, sx * (L / 2 - 0.12) + 0.04, 0.1, 0.17, 'timber')
    mb.box(-L / 2 + 0.12, 0.08, -0.03, L / 2 - 0.12, 0.13, 0.03, 'timber')
    return mb


def rug(w, d):
    mb = new()
    mb.box(-w / 2, 0.0, -d / 2, w / 2, 0.009, d / 2, 'rug', skip=('-y', '+y'))
    mb.poly([(-w / 2, 0.009, d / 2), (w / 2, 0.009, d / 2), (w / 2, 0.009, -d / 2), (-w / 2, 0.009, -d / 2)], 'rug',
            uvs=[(0, 0), (1, 0), (1, 1), (0, 1)], outward=np.array((0, 1.0, 0)))
    return mb


def desk(w=1.3, d=0.65):
    mb = new()
    mb.box(-w / 2, 0.72, -d / 2, w / 2, 0.76, d / 2, 'timber')
    for sx in (-1, 1):
        mb.box(sx * w / 2 - (0.42 if sx > 0 else 0) * 1, 0, -d / 2 + 0.03, sx * w / 2 + (0.42 if sx < 0 else 0), 0.72, d / 2 - 0.03, 'timber')
    mb.box(-w / 2 + 0.43, 0.6, -d / 2 + 0.04, w / 2 - 0.43, 0.72, d / 2 - 0.05, 'timber')
    for k in range(3):
        y = 0.12 + k * 0.2
        for sx in (-1, 1):
            cx = sx * (w / 2 - 0.21)
            mb.box(cx - 0.17, y, d / 2 - 0.03, cx + 0.17, y + 0.16, d / 2 - 0.01, 'timber_door')
            mb.box(cx - 0.03, y + 0.07, d / 2 - 0.01, cx + 0.03, y + 0.09, d / 2 + 0.01, 'brass')
    # papers, inkwell, lamp
    mb.box(-0.25, 0.76, -0.1, 0.1, 0.765, 0.15, 'paint_white')
    mb.cylinder((0.3, 0.76, -0.15), 0.035, 0.03, 0.06, 'glass', seg=10)
    mb.cylinder((-0.45, 0.76, -0.18), 0.07, 0.05, 0.03, 'brass', seg=12)
    mb.cylinder((-0.45, 0.79, -0.18), 0.012, 0.012, 0.3, 'brass', seg=6, caps=(False, False))
    mb.cylinder((-0.45, 1.05, -0.18), 0.11, 0.05, 0.13, 'lamp_glow', seg=12)
    return mb


def chair():
    mb = new()
    mb.box(-0.22, 0.44, -0.22, 0.22, 0.48, 0.22, 'timber')
    for sx in (-1, 1):
        for sz in (-1, 1):
            mb.box(sx * 0.19 - 0.02, 0, sz * 0.19 - 0.02, sx * 0.19 + 0.02, 0.44, sz * 0.19 + 0.02, 'timber')
        mb.box(sx * 0.19 - 0.02, 0.48, -0.21, sx * 0.19 + 0.02, 0.95, -0.17, 'timber')
    for y in (0.62, 0.78, 0.92):
        mb.box(-0.19, y, -0.21, 0.19, y + 0.05, -0.18, 'timber')
    return mb


def map_table(w=1.2, d=0.8, cell=3):
    mb = new()
    mb.box(-w / 2, 0.78, -d / 2, w / 2, 0.82, d / 2, 'timber')
    for sx in (-1, 1):
        for sz in (-1, 1):
            mb.box(sx * (w / 2 - 0.06) - 0.03, 0, sz * (d / 2 - 0.06) - 0.03, sx * (w / 2 - 0.06) + 0.03, 0.78, sz * (d / 2 - 0.06) + 0.03, 'timber')
    mb.poly([(-w / 2 + 0.06, 0.821, d / 2 - 0.06), (w / 2 - 0.06, 0.821, d / 2 - 0.06), (w / 2 - 0.06, 0.821, -d / 2 + 0.06), (-w / 2 + 0.06, 0.821, -d / 2 + 0.06)],
            'panel', uvs=atlas_uv(cell), outward=np.array((0, 1.0, 0)))
    mb.box(-w / 2 + 0.04, 0.82, -d / 2 + 0.04, w / 2 - 0.04, 0.84, d / 2 - 0.04, 'glass', skip=('-y',))
    return mb


def reception_desk():
    mb = new()
    mb.box(-0.8, 0, -0.3, 0.8, 1.05, 0.3, 'timber')
    mb.box(-0.85, 1.05, -0.33, 0.85, 1.09, 0.36, 'timber_door')
    for x in (-0.55, 0, 0.55):
        mb.box(x - 0.2, 0.15, 0.3, x + 0.2, 0.9, 0.315, 'timber_door')
    mb.box(-0.5, 1.09, -0.15, -0.1, 1.11, 0.1, 'paint_white')
    mb.box(0.3, 1.09, -0.12, 0.5, 1.15, 0.05, 'metal_dark')
    return mb


def foliage_card(mb, center, w, h, cell, yaw):
    c = np.asarray(center, float)
    d = np.array((math.cos(yaw), 0, math.sin(yaw))) * w / 2
    up = np.array((0, h, 0))
    q = [c - d, c + d, c + d + up, c - d + up]
    mb.poly(q, 'foliage', uvs=atlas_uv(cell))


def potted_plant(h=1.0, seed=5):
    rng = np.random.default_rng(seed)
    mb = new()
    mb.cylinder((0, 0, 0), 0.16, 0.22, 0.38, 'laterite', seg=14, caps=(True, False))
    mb.cylinder((0, 0.36, 0), 0.2, 0.2, 0.0, 'soil', seg=14, caps=(False, True))
    for k in range(7):
        foliage_card(mb, (rng.normal(0, 0.04), 0.33, rng.normal(0, 0.04)), 0.55 * h, 0.75 * h, 2, k * math.pi / 7 + rng.uniform(0, 0.3))
    return mb


def diorama(w=2.0, d=0.9, h=1.4, scene='wetland', seed=7):
    rng = np.random.default_rng(seed)
    mb = new()
    base = 0.75
    mb.box(-w / 2, 0, -d / 2, w / 2, base, d / 2, 'timber')
    y0, y1 = base, base + h
    mb.box(-w / 2, y0, -d / 2, w / 2, y1, -d / 2 + 0.04, 'backdrop', skip=('-z',))
    mb.box(-w / 2, y0, -d / 2, -w / 2 + 0.05, y1, d / 2, 'timber')
    mb.box(w / 2 - 0.05, y0, -d / 2, w / 2, y1, d / 2, 'timber')
    mb.box(-w / 2, y1, -d / 2, w / 2, y1 + 0.12, d / 2, 'timber')
    mb.box(-w / 2 + 0.05, y0, d / 2 - 0.02, w / 2 - 0.05, y1, d / 2 - 0.01, 'glass')
    mb.box(-w / 2 + 0.05, y0, -d / 2 + 0.04, w / 2 - 0.05, y0 + 0.06, d / 2 - 0.02, 'soil' if scene == 'forest' else 'laterite', skip=('-y',))
    if scene == 'wetland':
        mb.box(-w / 2 + 0.3, y0 + 0.06, -0.1, w / 2 - 0.5, y0 + 0.065, d / 2 - 0.1, 'glass', skip=('-y',))   # water
        for k in range(10):
            foliage_card(mb, (rng.uniform(-w / 2 + 0.15, w / 2 - 0.15), y0 + 0.06, rng.uniform(-d / 2 + 0.1, -0.05)), 0.3, rng.uniform(0.4, 0.7), 3, rng.uniform(0, math.pi))
        bird(mb, 0.3, y0 + 0.06, 0.1, 1.6)
    else:
        for k in range(6):
            foliage_card(mb, (rng.uniform(-w / 2 + 0.2, w / 2 - 0.2), y0 + 0.06, rng.uniform(-d / 2 + 0.1, 0.1)), 0.6, rng.uniform(0.7, 1.15), rng.integers(0, 2), rng.uniform(0, math.pi))
        mb.ellipsoid((-0.2, y0 + 0.3, 0.15), (0.18, 0.22, 0.14), 'clay', seg=12, rings=7)     # primate-sized placeholder
        mb.ellipsoid((-0.2, y0 + 0.58, 0.18), (0.09, 0.09, 0.09), 'clay', seg=10, rings=6)
    rocks(mb, -w / 2 + 0.2, w / 2 - 0.2, 0.0, d / 2 - 0.15, y0 + 0.06, 5, seed + 40, scale=0.08)
    return mb


def pendant_lamp(drop=0.9):
    mb = new()
    mb.cylinder((0, -drop + 0.25, 0), 0.006, 0.006, drop - 0.25, 'metal_dark', seg=6, caps=(False, False))
    mb.cylinder((0, -drop, 0), 0.26, 0.06, 0.25, 'metal_dark', seg=16, caps=(False, True))
    mb.cylinder((0, -drop + 0.004, 0), 0.25, 0.055, 0.24, 'lamp_glow', seg=16, caps=(False, False))
    mb.faces[-16:] = [(f[0][::-1], f[1], f[2], f[3]) for f in mb.faces[-16:]]      # glow faces point inwards/down
    mb.ellipsoid((0, -drop + 0.07, 0), (0.06, 0.07, 0.06), 'lamp_glow', seg=10, rings=6)
    mb.cylinder((0, -0.02, 0), 0.07, 0.05, 0.02, 'metal_dark', seg=10, caps=(True, False))
    return mb


# ---------------------------------------------------------------------------
# Rooms
# ---------------------------------------------------------------------------

EXHIBITS = {
    # room: list of (exhibit node, title, description, builder, x, z, rot)
    'room_01_entrance_hall': [
        ('exhibit_welcome_panel', 'Welcome panel', 'Placeholder: introduction to the museum.', lambda: free_panel(1.2, 1.5, (0, 1)), -1.55, -1.25, 0),
    ],
    'room_02_geology': [
        ('exhibit_rock_case_1', 'Volcanic rocks', 'Placeholder: rocks from the Virunga volcanoes.', lambda: table_case(1.6, 0.8, 'rocks', 11), -4.9, 1.45, 0),
        ('exhibit_rock_case_2', 'Minerals and mining', 'Placeholder: minerals such as cassiterite and coltan.', lambda: table_case(1.6, 0.8, 'rocks', 23), -7.9, 1.45, 0),
        ('exhibit_mineral_tower', 'Mineral cabinet', 'Placeholder: tall cabinet of mineral specimens.', lambda: tall_case(1.0, 0.55, 2.1, 'rocks', 31), -9.2, -0.9, 90),
        ('exhibit_geology_panels', 'Geology panels', 'Placeholder: maps and text about the geology of Rwanda.', None, 0, 0, 0),
    ],
    'room_03_flora': [
        ('exhibit_seed_table', 'Seeds and crops', 'Placeholder: seeds and crops of Rwanda.', lambda: table_case(1.6, 0.8, 'seeds', 41), -6.1, -6.35, 0),
        ('exhibit_plant_display', 'Living plants', 'Placeholder: potted plants native to Rwanda.', None, 0, 0, 0),
        ('exhibit_herbarium_frames', 'Herbarium sheets', 'Placeholder: framed pressed plants.', None, 0, 0, 0),
    ],
    'room_04_fauna': [
        ('exhibit_antelope_placeholder', 'Antelope (placeholder)', 'Placeholder for a mounted antelope specimen.', None, 7.4, 1.75, 0),
        ('exhibit_bird_case', 'Birds of Rwanda', 'Placeholder: case of mounted birds.', lambda: tall_case(1.0, 0.55, 2.1, 'birds', 51), 9.2, -0.9, -90),
        ('exhibit_skull_case', 'Skulls and bones', 'Placeholder: comparative anatomy case.', lambda: table_case(1.4, 0.7, 'skulls', 61), 4.1, -1.25, 0),
        ('exhibit_fauna_panels', 'Wildlife panels', 'Placeholder: national parks and wildlife.', None, 0, 0, 0),
    ],
    'room_05_ecosystems': [
        ('exhibit_wetland_diorama', 'Wetland diorama', 'Placeholder: papyrus wetland habitat.', lambda: diorama(2.0, 0.9, 1.35, 'wetland', 71), 6.25, -6.55, 0),
        ('exhibit_forest_diorama', 'Montane forest diorama', 'Placeholder: montane forest habitat.', lambda: diorama(1.7, 0.85, 1.35, 'forest', 81), 9.08, -3.1, -90),
    ],
    'room_06_kandt_history': [
        ('exhibit_kandt_desk', 'Writing desk', 'Placeholder: a period desk evoking Kandt\'s work as a writer and naturalist.', None, 0, 0, 0),
        ('exhibit_kigali_map_table', 'Early Kigali map', 'Placeholder: map table about the founding of Kigali.', lambda: map_table(1.2, 0.8, 3), 1.45, -3.0, 0),
        ('exhibit_history_panels', 'History panels', 'Placeholder: timeline of the house and the city.', None, 0, 0, 0),
    ],
}


def _custom_exhibit(name, mb, col):
    """Exhibits made of several placed pieces."""
    if name == 'exhibit_geology_panels':
        z = ROOM_BOUNDS['room_02_geology'][1]
        for i, x in enumerate((-3.7, -4.9, -8.4)):
            place(mb, wall_panel(1.0, 1.25, i % 4), x, z, 0)
    elif name == 'exhibit_plant_display':
        for i, (x, z, s) in enumerate(((-3.25, -6.6, 1.1), (-3.9, -6.65, 0.85), (-3.25, -5.95, 0.75))):
            place(mb, potted_plant(s, 90 + i), x, z, 0, collide=col)
    elif name == 'exhibit_herbarium_frames':
        b = ROOM_BOUNDS['room_03_flora']
        for i, z in enumerate((-6.3, -3.05)):
            place(mb, wall_panel(0.7, 0.9, 2), b[0], z, 90)
        for i, x in enumerate((-3.9, -8.4)):
            place(mb, wall_panel(0.9, 1.1, 1 + i), x, b[3], 180)
    elif name == 'exhibit_antelope_placeholder':
        place(mb, plinth(0.9, 1.7, 0.3), 7.4, 1.75, 90, collide=col)
        place(mb, quadruped(1.0), 7.4, 1.75, 90, y=FL + 0.3)
    elif name == 'exhibit_fauna_panels':
        b = ROOM_BOUNDS['room_04_fauna']
        place(mb, wall_panel(1.0, 1.3, 2), 6.25, b[3], 180)
        place(mb, wall_panel(1.0, 1.3, 0), 8.4, b[1], 0)
    elif name == 'exhibit_kandt_desk':
        place(mb, desk(), -1.75, -3.0, 90, collide=col)
        place(mb, chair(), -1.05, -3.0, -90, collide=col)
    elif name == 'exhibit_history_panels':
        b = ROOM_BOUNDS['room_06_kandt_history']
        place(mb, wall_panel(1.1, 1.4, 2), b[0], -6.3, 90)
        place(mb, wall_panel(1.1, 1.4, 1), b[2], -6.3, -90)
        place(mb, wall_panel(0.8, 1.0, 3), b[0], -3.25, 90)


ROOM_DRESSING = {
    # room: list of (builder, x, z, rot, collides)
    'room_01_entrance_hall': [(lambda: reception_desk(), 1.6, -1.25, 180, True), (lambda: bench(1.2), -1.65, 2.6, 0, True),
                              (lambda: bench(1.2), 1.65, 2.6, 0, True), (lambda: rug(2.0, 2.8), 0, 0.6, 0, False),
                              (lambda: potted_plant(1.2, 3), -2.1, 1.95, 0, True), (lambda: potted_plant(1.2, 4), 2.1, 1.95, 0, True)],
    'room_02_geology': [(lambda: bench(1.6), -4.4, -0.75, 0, True)],
    'room_03_flora': [(lambda: bench(1.4), -8.6, -6.55, 0, True), (lambda: rug(1.8, 2.4), -6.1, -4.6, 90, False)],
    'room_05_ecosystems': [(lambda: bench(1.6), 4.4, -3.3, 0, True), (lambda: rug(2.4, 1.6), 5.9, -4.6, 0, False)],
    'room_06_kandt_history': [(lambda: rug(2.0, 2.6), 0, -4.6, 0, False)],
}


def build(ctx, rooms):
    """Adds exhibits (children of their room node), room dressing, lamps and lights."""
    col = ctx.collision_boxes
    lights_grp = empty('lights', parent=ctx.root, collection=ctx.col)
    for rid, title, c, r, desc in ROOMS:
        room_obj = rooms[rid]
        x0, z0, x1, z1 = ROOM_BOUNDS[rid]
        cxr, czr = (x0 + x1) / 2, (z0 + z1) / 2
        # dressing + lamp, added as a separate child mesh so the room node itself stays the floor
        dress = new()
        for builder, x, z, rot, collides in ROOM_DRESSING.get(rid, []):
            place(dress, builder(), x, z, rot, collide=col if collides else None)
        place(dress, pendant_lamp(0.95), cxr, czr, 0, y=CEIL)
        dress.tiles = ctx.tiles
        dress.build(rid + '_furnishings', ctx.mats, parent=room_obj, collection=ctx.col)
        for name, etitle, edesc, builder, x, z, rot in EXHIBITS.get(rid, []):
            mb = new()
            if builder is None:
                _custom_exhibit(name, mb, col)
            else:
                place(mb, builder(), x, z, rot, collide=col)
            mb.tiles = ctx.tiles
            obj = mb.build(name, ctx.mats, parent=room_obj, collection=ctx.col)
            set_extras(obj, kind='exhibit', title=etitle, description=edesc, room=rid, placeholder=True)
        # light
        ld = bpy.data.lights.new(f'light_{rid}', 'POINT')
        ld.energy = ctx.light_watts
        ld.color = (1.0, 0.86, 0.68)
        ld.shadow_soft_size = 0.2
        lo = bpy.data.objects.new(f'light_{rid}', ld)
        lo.location = to_blender((cxr, CEIL - 1.1, czr))
        ctx.col.objects.link(lo)
        lo.parent = lights_grp
