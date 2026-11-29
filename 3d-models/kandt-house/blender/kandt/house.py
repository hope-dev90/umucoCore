"""House shell: plinth, walls, openings, windows, doors, roof, chimney, verandah,
interior partitions, floors, ceilings. Model space (Y up, front = +Z)."""
import math
import numpy as np
from .config import ARCHED_WINDOWS, UPPER, HOUSE, ROOF, CHIMNEY, WINDOW, DOOR, ENTRANCE, BACK_DOOR, OPENINGS, VERANDAH, HALL_WIDTH, ROOMS, INTERIOR_DOORS
from .geo import MeshBuilder, empty, set_extras

# ---------------------------------------------------------------------------
# Derived dimensions
# ---------------------------------------------------------------------------
CX, CZ = HOUSE['cx'], HOUSE['cz']
W, D, T = HOUSE['width'], HOUSE['depth'], HOUSE['wall']
FL = HOUSE['floor']                       # finished floor level
BASE = FL - 0.02                          # walls and partitions stand on the slab
TOP = FL + HOUSE['wall_h']                # wall top
CEIL = FL + HOUSE['ceiling_h']            # ceiling underside
X0, X1 = CX - W / 2, CX + W / 2
Z0, Z1 = CZ - D / 2, CZ + D / 2           # back / front outer faces
IX0, IX1, IZ0, IZ1 = X0 + T, X1 - T, Z0 + T, Z1 - T
PT = HOUSE['partition']
HX = HALL_WIDTH / 2                       # partition centre lines at CX +- HX
VZ1 = Z1 + VERANDAH['depth']              # verandah front edge
STEPS_Z = VZ1 + VERANDAH['steps'] * VERANDAH['tread']


def room_bounds(col, row):
    """Interior faces (x0, z0, x1, z1) of the room in a column (-1, 0, 1) and row (1 front, -1 back)."""
    xs = {-1: (IX0, CX - HX - PT / 2), 0: (CX - HX + PT / 2, CX + HX - PT / 2), 1: (CX + HX + PT / 2, IX1)}[col]
    zs = {1: (CZ + PT / 2, IZ1), -1: (IZ0, CZ - PT / 2)}[row]
    return (xs[0], zs[0], xs[1], zs[1])


ROOM_BOUNDS = {r[0]: room_bounds(r[2], r[3]) for r in ROOMS}


def _wbox(mb, axis, fixed, t, a0, a1, y0, y1, mat, skip_along=False, mats=None):
    """Box for a wall running along `axis` ('x' or 'z'), centred on `fixed` with thickness t."""
    if a1 - a0 < 1e-4 or y1 - y0 < 1e-4:
        return
    if axis == 'x':
        mb.box(a0, y0, fixed - t / 2, a1, y1, fixed + t / 2, mat, skip=('-x', '+x') if skip_along else (), mats=mats)
    else:
        mb.box(fixed - t / 2, y0, a0, fixed + t / 2, y1, a1, mat, skip=('-z', '+z') if skip_along else (), mats=mats)


def _pt(axis, a, y, p):
    """Point from (along, y, perpendicular) wall coordinates."""
    return (a, y, p) if axis == 'x' else (p, y, a)


def _abox(mb, axis, a0, a1, y0, y1, p0, p1, mat, skip=()):
    if axis == 'x':
        mb.box(a0, y0, p0, a1, y1, p1, mat, skip=skip)
    else:
        mb.box(p0, y0, a0, p1, y1, a1, mat, skip=tuple(s.replace('x', '§').replace('z', 'x').replace('§', 'z') for s in skip))


class Wall:
    """A straight wall with rectangular openings, built from solid pieces so every
    reveal is real geometry."""

    def __init__(self, axis, fixed, t, a0, a1, y0, y1, out_sign=1):
        self.axis, self.fixed, self.t, self.a0, self.a1, self.y0, self.y1 = axis, fixed, t, a0, a1, y0, y1
        self.out = out_sign               # +1: exterior face at fixed + t/2
        self.openings = []                # dicts with a0, a1, y0, y1, kind, ...

    def add_opening(self, a0, a1, y0, y1, kind, **kw):
        self.openings.append(dict(a0=a0, a1=a1, y0=y0, y1=y1, kind=kind, **kw))

    def build(self, mb, mat='plaster', inner=None):
        """inner: material for the interior face (exterior walls are pink outside,
        light inside)."""
        mats = None
        if inner:
            face = ('-' if self.out > 0 else '+') + ('z' if self.axis == 'x' else 'x')
            mats = {face: inner}
        ops = sorted(self.openings, key=lambda o: o['a0'])
        cur = self.a0
        for o in ops:
            _wbox(mb, self.axis, self.fixed, self.t, cur, o['a0'], self.y0, self.y1, mat, mats=mats)
            _wbox(mb, self.axis, self.fixed, self.t, o['a0'], o['a1'], self.y0, o['y0'], mat, skip_along=True, mats=mats)
            _wbox(mb, self.axis, self.fixed, self.t, o['a0'], o['a1'], o['y1'], self.y1, mat, skip_along=True, mats=mats)
            cur = o['a1']
        _wbox(mb, self.axis, self.fixed, self.t, cur, self.a1, self.y0, self.y1, mat, mats=mats)

    @property
    def p_ext(self):
        return self.fixed + self.out * self.t / 2

    @property
    def p_int(self):
        return self.fixed - self.out * self.t / 2


# ---------------------------------------------------------------------------
# Windows
# ---------------------------------------------------------------------------

def window(mbw, mbc, wall, o):
    """Frame, casement sashes with glazing bars, glass, sills, plaster surround (mbw)
    and an open pair of curtains with a rail (mbc)."""
    ax, s = wall.axis, wall.out
    a0, a1, y0, y1 = o['a0'], o['a1'], o['y0'], o['y1']
    arch_top = None
    if o.get('arch'):                                      # rectangular lower part up to the springing line
        arch_top, y1 = y1, y1 - (a1 - a0) / 2
    fr = WINDOW['frame']
    pe, pi = wall.p_ext, wall.p_int
    pf = pe - s * 0.14                                     # frame plane, set back into the reveal
    P = lambda p0, p1: (min(p0, p1), max(p0, p1))
    # outer frame
    fp0, fp1 = P(pf - s * 0.05, pf + s * 0.05)
    _abox(mbw, ax, a0, a0 + fr, y0, y1, fp0, fp1, 'paint_teal')
    _abox(mbw, ax, a1 - fr, a1, y0, y1, fp0, fp1, 'paint_teal')
    _abox(mbw, ax, a0 + fr, a1 - fr, y1 - fr, y1, fp0, fp1, 'paint_teal')
    _abox(mbw, ax, a0 + fr, a1 - fr, y0, y0 + fr, fp0, fp1, 'paint_teal')
    # glass
    g0, g1 = a0 + fr, a1 - fr
    gy0, gy1 = y0 + fr, y1 - fr
    mbw.poly([_pt(ax, g0, gy0, pf), _pt(ax, g1, gy0, pf), _pt(ax, g1, gy1, pf), _pt(ax, g0, gy1, pf)], 'glass',
             outward=np.array((0, 0, s) if ax == 'x' else (s, 0, 0), float))
    # sashes: meeting stile, transom, glazing bars
    sp0, sp1 = P(pf - s * 0.035, pf + s * 0.035)
    mid = (a0 + a1) / 2
    _abox(mbw, ax, mid - 0.04, mid + 0.04, gy0, gy1, sp0, sp1, 'paint_teal')
    transom = gy0 + (gy1 - gy0) * (0.999 if arch_top else 0.78)   # arched: the springing bar is the transom
    _abox(mbw, ax, g0, g1, transom - 0.035, transom + 0.035, sp0, sp1, 'paint_teal')
    # small square panes, as in the photos: 4 rows x 2 per sash below the transom, 2 above
    for k in (1, 2, 3):
        yb = gy0 + (transom - gy0) * k / 4
        _abox(mbw, ax, g0, g1, yb - 0.018, yb + 0.018, sp0, sp1, 'paint_teal')
    if not arch_top:
        _abox(mbw, ax, g0, g1, (transom + gy1) / 2 - 0.018, (transom + gy1) / 2 + 0.018, sp0, sp1, 'paint_teal')
    for ab in ((g0 + mid) / 2, (mid + g1) / 2):
        _abox(mbw, ax, ab - 0.018, ab + 0.018, gy0, gy1, sp0, sp1, 'paint_teal')
    # stone sill outside, timber sill board inside
    _abox(mbw, ax, a0 - 0.07, a1 + 0.07, y0 - 0.07, y0 + 0.02, *P(pf, pe + s * 0.07), 'stone')
    _abox(mbw, ax, a0 - 0.05, a1 + 0.05, y0 - 0.03, y0 + 0.025, *P(pf, pi - s * 0.04), 'timber')
    # raised plaster surround on the exterior face
    b, proud = 0.15, 0.035
    sp = P(pe, pe + s * proud)
    if arch_top:
        _abox(mbw, ax, a0 - b, a0, y0 - 0.07, y1, *sp, 'plaster_trim')
        _abox(mbw, ax, a1, a1 + b, y0 - 0.07, y1, *sp, 'plaster_trim')
        _arch_fanlight(mbw, ax, s, mid, y1, (a1 - a0) / 2, fr, pf, pe, b, proud)
        y1 = arch_top
    else:
        _abox(mbw, ax, a0 - b, a0, y0 - 0.07, y1 + b, *sp, 'plaster_trim')
        _abox(mbw, ax, a1, a1 + b, y0 - 0.07, y1 + b, *sp, 'plaster_trim')
        _abox(mbw, ax, a0, a1, y1, y1 + b, *sp, 'plaster_trim')
        _abox(mbw, ax, a0 - b - 0.03, a1 + b + 0.03, y1 + b, y1 + b + 0.06, *P(pe, pe + s * (proud + 0.03)), 'plaster_trim')
    # curtains, drawn open
    pc = pi - s * 0.09
    rail_y = y1 + 0.18
    _abox(mbc, ax, a0 - 0.45, a1 + 0.45, rail_y - 0.02, rail_y + 0.02, *P(pc - 0.02, pc + 0.02), 'brass')
    for c0, c1 in ((a0 - 0.42, a0 + 0.12), (a1 - 0.12, a1 + 0.42)):
        folds = 6
        top, bot = rail_y - 0.03, FL + 0.08 if o.get('long_curtains') else y0 - 0.15
        pts_top, pts_bot = [], []
        for k in range(folds * 2 + 1):
            a = c0 + (c1 - c0) * k / (folds * 2)
            off = (0.035 if k % 2 else -0.035) * s
            pts_top.append(_pt(ax, a, top, pc + off))
            pts_bot.append(_pt(ax, a, bot, pc + off * 1.3))
        for k in range(folds * 2):
            quad = [pts_bot[k], pts_bot[k + 1], pts_top[k + 1], pts_top[k]]
            mbc.poly(quad, 'fabric_cream', outward=np.array((0, 0, -s) if ax == 'x' else (-s, 0, 0), float))
            mbc.poly(quad[::-1], 'fabric_cream')


def _arc(c, ys, r, n):
    """Points (along, y) on a half circle over (c, ys), left to right."""
    return [(c - r * math.cos(math.pi * k / n), ys + r * math.sin(math.pi * k / n)) for k in range(n + 1)]


def _arch_fanlight(mb, ax, s, c, ys, r, fr, pf, pe, b, proud, n=14):
    """Half-round fanlight: glass, teal frame and radial bars, and a raised plaster arch surround."""
    nrm = np.array((0, 0, s) if ax == 'x' else (s, 0, 0), float)
    P3 = lambda a, y, p: np.array(_pt(ax, a, y, p), float)
    ri = r - fr
    mb.poly([_pt(ax, a, y, pf) for a, y in _arc(c, ys, ri, n)], 'glass', outward=nrm)
    for rr, w, p, depth, mat in ((r - fr / 2, fr, pf, 0.1, 'paint_teal'), (r + b / 2, b, pe + s * proud / 2, proud, 'plaster_trim')):
        pts = _arc(c, ys, rr, n)
        for (ua, va), (ub, vb) in zip(pts, pts[1:]):
            mb.beam(P3(ua, va, p), P3(ub, vb, p), w * 1.04, depth, mat, up=nrm)
    for ang in (math.pi / 4, math.pi / 2, 3 * math.pi / 4):          # radial glazing bars
        mb.beam(P3(c, ys, pf), P3(c - ri * math.cos(ang), ys + ri * math.sin(ang), pf), 0.036, 0.07, 'paint_teal', up=nrm)


def arch_head(mb, wall, o, n=12):
    """Fill the top corners of a rectangular opening so its head is a round arch:
    plaster spandrels on both faces and a curved soffit through the wall."""
    ax = wall.axis
    a0, a1, y1 = o['a0'], o['a1'], o['y1']
    r, c = (a1 - a0) / 2, (a0 + a1) / 2
    ys = y1 - r
    pe, pi = wall.p_ext, wall.p_int
    nrm = np.array((0, 0, wall.out) if ax == 'x' else (wall.out, 0, 0), float)
    pts = _arc(c, ys, r, 2 * n)
    for (ua, va), (ub, vb) in zip(pts, pts[1:]):
        if min(y1 - va, y1 - vb) < 1e-4 and abs(ub - ua) < 1e-4:
            continue
        for p, nv, mat in ((pe, nrm, 'plaster'), (pi, -nrm, 'plaster_wall')):
            if y1 - va > 1e-4 or y1 - vb > 1e-4:
                mb.poly([_pt(ax, ua, va, p), _pt(ax, ub, vb, p), _pt(ax, ub, y1, p), _pt(ax, ua, y1, p)], mat, outward=nv)
        inward = np.array(_pt(ax, c - (ua + ub) / 2, ys - (va + vb) / 2, 0.0), float)
        mb.poly([_pt(ax, ua, va, pe), _pt(ax, ub, vb, pe), _pt(ax, ub, vb, pi), _pt(ax, ua, va, pi)], 'plaster', outward=inward)


# ---------------------------------------------------------------------------
# Doors
# ---------------------------------------------------------------------------

def door_leaf(width, height, thick, glazed_top=False, mat='timber_door'):
    """Panelled door leaf in hinge-local space: hinge edge on x=0, leaf along +X,
    centred on z=0, bottom at y=0."""
    mb = MeshBuilder({})
    mb.box(0, 0, -thick / 2, width, height, thick / 2, mat)
    st, rail = 0.11, 0.12
    rows = [(rail, height * 0.38), (height * 0.38 + rail, height * 0.66), (height * 0.66 + rail, height - rail)]
    for k, (ya, yb) in enumerate(rows):
        for sgn in (-1, 1):
            z0, z1 = sorted((sgn * thick / 2, sgn * (thick / 2 + 0.012)))
            mb.box(st, ya, z0, width - st, yb, z1, mat, skip=('-z',) if sgn > 0 else ('+z',))
    # handles
    for sgn in (-1, 1):
        mb.cylinder((width - 0.08, 1.02, sgn * thick / 2), 0.025, 0.025, sgn * 0.06, 'brass', seg=10, axis=(0, 0, 1), caps=(False, True))
    return mb


def _lin_frame(mb, axis, a0, a1, y0, y1, p0, p1, trim=0.09, proud=0.025):
    """Jamb linings on the reveal and architraves on both faces of a doorway."""
    _abox(mb, axis, a0, a0 + 0.025, y0, y1, p0 - 0.005, p1 + 0.005, 'timber')
    _abox(mb, axis, a1 - 0.025, a1, y0, y1, p0 - 0.005, p1 + 0.005, 'timber')
    _abox(mb, axis, a0, a1, y1 - 0.025, y1, p0 - 0.005, p1 + 0.005, 'timber')
    for pa, pb in ((p0 - proud, p0), (p1, p1 + proud)):
        _abox(mb, axis, a0 - trim, a0, y0, y1 + trim, pa, pb, 'timber')
        _abox(mb, axis, a1, a1 + trim, y0, y1 + trim, pa, pb, 'timber')
        _abox(mb, axis, a0, a1, y1, y1 + trim, pa, pb, 'timber')


def make_door(ctx, name, axis, a0, a1, y0, y1, p_center, thick, into_sign, leaves=1, from_room='', to_room='', parent=None):
    """Create hinged leaf object(s) with open/close NLA clips. into_sign: perpendicular
    direction (+1/-1) the leaf swings towards."""
    import bpy
    inset = thick / 2 + 0.006                     # keeps the open leaf clear of the jamb lining
    width = (a1 - a0 - 2 * inset) / leaves
    height = y1 - y0 - 0.01
    clip_base = name if name.startswith('door_') else 'door_' + name.replace('_door', '')
    holder = empty(name, parent=parent, collection=ctx.col)
    nv = into_sign * (-1 if to_room == 'outside' else 1)          # unit normal pointing from `from_room` to `to_room`
    normal = [0.0, 0.0, float(nv)] if axis == 'x' else [float(nv), 0.0, 0.0]
    set_extras(holder, kind='door', title=name.replace('_', ' '), from_room=from_room, to_room=to_room,
               clip_open=clip_base + '_open', clip_close=clip_base + '_close', normal=normal,
               center=[(a0 + a1) / 2 if axis == 'x' else p_center, y0, p_center if axis == 'x' else (a0 + a1) / 2])
    objs = []
    for i in range(leaves):
        hinge_a = a0 + inset if i == 0 else a1 - inset
        along = 1 if i == 0 else -1
        mb = door_leaf(width - 0.004, height, thick, mat='paint_teal' if 'outside' in (from_room, to_room) else 'timber_door')
        # transform leaf-local (x along leaf, z thickness) into world orientation about the hinge
        if axis == 'x':
            M = np.array([[along, 0, 0], [0, 1, 0], [0, 0, along]], float)
            hinge = np.array((hinge_a, y0 + 0.005, p_center))
        else:
            M = np.array([[0, 0, along], [0, 1, 0], [along, 0, 0]], float) @ np.diag((1, 1, -1))
            hinge = np.array((p_center, y0 + 0.005, hinge_a))
        mb.verts = [M @ v + hinge for v in mb.verts]
        if np.linalg.det(M) < 0:
            mb.faces = [(f[0][::-1], f[1], f[2], f[3]) for f in mb.faces]
        mb.tiles = ctx.tiles
        leaf_name = name if leaves == 1 else f'{name}_{"left" if i == 0 else "right"}'
        obj = mb.build(leaf_name + ('_leaf' if leaves == 1 else ''), ctx.mats, parent=holder, collection=ctx.col, location=hinge)
        # pick the swing direction: leaf direction rotated by +90deg about Y must point to into_sign side
        leaf_dir = M @ np.array((1.0, 0, 0))
        rotated = np.array((leaf_dir[2], 0, -leaf_dir[0]))            # +90deg about +Y
        perp = rotated[2] if axis == 'x' else rotated[0]
        angle = math.radians(90) * (1 if perp * into_sign > 0 else -1)
        _door_clips(obj, clip_base, angle)
        objs.append(obj)
    return holder, objs


def _door_clips(obj, clip_base, angle, frames=24):
    obj.rotation_mode = 'XYZ'
    obj.animation_data_create()
    for clip, (v0, v1) in ((clip_base + '_open', (0.0, angle)), (clip_base + '_close', (angle, 0.0))):
        import bpy
        act = bpy.data.actions.new(f'{obj.name}__{clip}')
        obj.animation_data.action = act
        obj.rotation_euler[2] = v0
        obj.keyframe_insert('rotation_euler', index=2, frame=1)
        obj.rotation_euler[2] = v1
        obj.keyframe_insert('rotation_euler', index=2, frame=1 + frames)
        obj.animation_data.action = None
        tr = obj.animation_data.nla_tracks.new()
        tr.name = clip
        st = tr.strips.new(clip, 1, act)
        st.extrapolation = 'NOTHING'
    obj.rotation_euler[2] = 0.0


# ---------------------------------------------------------------------------
# Build
# ---------------------------------------------------------------------------

def build(ctx):
    """Builds the house. Returns dict of objects plus metadata used by other modules."""
    tiles, mats = ctx.tiles, ctx.mats
    out = {}
    ext = MeshBuilder(tiles)          # plinth, exterior walls, surrounds, steps at back
    win = MeshBuilder(tiles)          # window joinery + glass
    cur = MeshBuilder(tiles)          # curtains
    frames = MeshBuilder(tiles)       # door linings and architraves
    doors = []                        # (name, axis, a0, a1, y0, y1, p, thick, into, leaves, from, to)

    # plinth / foundation
    po = HOUSE['plinth_out']
    ext.box(X0 - po, 0, Z0 - po, X1 + po, BASE, Z1, 'stone')
    ext.box(X0 - po - 0.03, BASE - 0.06, Z0 - po - 0.03, X1 + po + 0.03, BASE, Z1, 'stone', skip=('-y', '+z'))   # projecting cap

    # exterior walls
    walls = {
        'front': Wall('x', Z1 - T / 2, T, X0, X1, BASE, TOP, +1),
        'back': Wall('x', Z0 + T / 2, T, X0, X1, BASE, TOP, -1),
        'left': Wall('z', X0 + T / 2, T, IZ0, IZ1, BASE, TOP, -1),
        'right': Wall('z', X1 - T / 2, T, IZ0, IZ1, BASE, TOP, +1),
    }
    centers = {'front': CX, 'back': CX, 'left': CZ, 'right': CZ}
    for side, items in OPENINGS.items():
        wall = walls[side]
        for kind, off in items:
            c = centers[side] + off
            if kind == 'window':
                wall.add_opening(c - WINDOW['width'] / 2, c + WINDOW['width'] / 2, FL + WINDOW['sill'], FL + WINDOW['head'], 'window',
                                 arch=side in ARCHED_WINDOWS)
            elif kind == 'entrance':
                wall.add_opening(c - ENTRANCE['width'] / 2, c + ENTRANCE['width'] / 2, BASE, FL + ENTRANCE['head'], 'entrance')
            elif kind == 'back_door':
                wall.add_opening(c - BACK_DOOR['width'] / 2, c + BACK_DOOR['width'] / 2, BASE, FL + BACK_DOOR['head'], 'back_door')
    for side, wall in walls.items():
        wall.build(ext, 'plaster', inner='plaster_wall')
        for o in wall.openings:
            if o['kind'] == 'window':
                if o.get('arch'):
                    arch_head(ext, wall, o)
                window(win, cur, wall, o)
            else:
                p0, p1 = sorted((wall.p_ext, wall.p_int))
                _lin_frame(frames, wall.axis, o['a0'], o['a1'], FL, o['y1'], p0, p1, trim=0.11)
                # stone threshold
                _abox(ext, wall.axis, o['a0'], o['a1'], BASE, FL + 0.02, p0 - 0.02, p1 + 0.02, 'stone')
                pf = wall.p_ext - wall.out * 0.1
                if o['kind'] == 'entrance':
                    doors.append(('entrance_door', wall.axis, o['a0'] + 0.03, o['a1'] - 0.03, FL + 0.02, o['y1'] - 0.025, pf,
                                  0.055, -wall.out, 2, 'outside', 'room_01_entrance_hall'))
                else:
                    doors.append(('door_kandt_history_garden', wall.axis, o['a0'] + 0.03, o['a1'] - 0.03, FL + 0.02, o['y1'] - 0.025, pf,
                                  0.05, -wall.out, 1, 'room_06_kandt_history', 'outside'))

    # back steps
    bd = [o for o in walls['back'].openings if o['kind'] == 'back_door'][0]
    for k in range(3):
        top = FL * (3 - k) / 4
        ext.box((bd['a0'] + bd['a1']) / 2 - 1.0, 0, Z0 - po - (k + 1) * 0.34, (bd['a0'] + bd['a1']) / 2 + 1.0, top, Z0 - po - k * 0.34, 'stone')

    # interior partitions
    iw = MeshBuilder(tiles)
    partitions = {
        ('x', -1): Wall('z', CX - HX, PT, IZ0, IZ1, BASE, CEIL, -1),
        ('x', 1): Wall('z', CX + HX, PT, IZ0, IZ1, BASE, CEIL, 1),
        ('z', -1): Wall('x', CZ, PT, IX0, CX - HX - PT / 2, BASE, CEIL, 1),
        ('z', 0): Wall('x', CZ, PT, CX - HX + PT / 2, CX + HX - PT / 2, BASE, CEIL, 1),
        ('z', 1): Wall('x', CZ, PT, CX + HX + PT / 2, IX1, BASE, CEIL, 1),
    }
    room_center = {r[0]: ((ROOM_BOUNDS[r[0]][0] + ROOM_BOUNDS[r[0]][2]) / 2, (ROOM_BOUNDS[r[0]][1] + ROOM_BOUNDS[r[0]][3]) / 2) for r in ROOMS}
    for name, frm, to, wall_kind, side, off in INTERIOR_DOORS:
        wall = partitions[(wall_kind, side)]
        c = off
        a0, a1 = c - DOOR['width'] / 2, c + DOOR['width'] / 2
        wall.add_opening(a0, a1, BASE, FL + DOOR['head'], 'door')
        p0, p1 = wall.fixed - PT / 2, wall.fixed + PT / 2
        _lin_frame(frames, wall.axis, a0, a1, FL, FL + DOOR['head'], p0, p1)
        _abox(frames, wall.axis, a0, a1, BASE, FL + 0.008, p0, p1, 'timber')   # threshold strip
        tc = room_center[to]
        into = np.sign((tc[0] if wall.axis == 'z' else tc[1]) - wall.fixed)
        doors.append((name, wall.axis, a0 + 0.03, a1 - 0.03, FL + 0.01, FL + DOOR['head'] - 0.03, wall.fixed, 0.045, into, 1, frm, to))
    for wall in partitions.values():
        wall.build(iw, 'plaster_wall')

    out['house_exterior'] = ext.build('house_exterior', mats, parent=ctx.root, collection=ctx.col)
    wins = win.build('windows', mats, parent=ctx.root, collection=ctx.col)
    cur_obj = cur.build('window_curtains', mats, parent=wins, collection=ctx.col)
    out['windows'] = wins
    out['window_curtains'] = cur_obj
    out['interior_walls'] = iw.build('interior_walls', mats, parent=ctx.root, collection=ctx.col)
    out['door_frames'] = frames.build('door_frames', mats, parent=out['interior_walls'], collection=ctx.col)
    set_extras(out['house_exterior'], kind='zone', title='House exterior', description='Placeholder: historic house built for Richard Kandt.')

    # doors
    dgrp = empty('doors', parent=ctx.root, collection=ctx.col)
    out['doors'] = []
    for (name, axis, a0, a1, y0, y1, p, thick, into, leaves, frm, to) in doors:
        holder, _ = make_door(ctx, name, axis, a0, a1, y0, y1, p, thick, into, leaves, frm, to, parent=dgrp)
        out['doors'].append(dict(name=name, holder=holder, axis=axis, a0=a0, a1=a1, p=p, frm=frm, to=to, into=into))

    out.update(build_roof(ctx))
    out['verandah'] = build_verandah(ctx)
    out['floors'] = room_floors(ctx, out['doors'], walls)
    out['walls'] = walls
    out['partitions'] = partitions
    return out


def build_roof(ctx):
    tiles, mats = ctx.tiles, ctx.mats
    roof_grp = empty('roof', parent=ctx.root, collection=ctx.col)
    set_extras(roof_grp, kind='zone', title='Roof and ceilings', description='Hide this node for a cut-away (dollhouse) view of the interior.')
    rb = MeshBuilder(tiles)
    o, th = ROOF['overhang'], ROOF['thickness']
    tp = math.tan(math.radians(ROOF['pitch_deg']))
    dt = th / math.cos(math.radians(ROOF['pitch_deg']))
    eave = TOP - o * tp                                   # underside at the eave line
    x0, x1, z0, z1 = X0 - o, X1 + o, Z0 - o, Z1 + o
    Dp, Wp = z1 - z0, x1 - x0
    rise = Dp / 2 * tp
    half = (Wp - Dp) / 2

    def shape(dy):
        y = eave + dy
        A, B, C, Dd = (x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1)
        R1, R2 = (CX - half, y + rise, CZ), (CX + half, y + rise, CZ)
        return A, B, C, Dd, R1, R2

    A, B, C, Dd, R1, R2 = shape(dt)
    faces = [([Dd, C, R2, R1], (0, 1, 1)), ([B, A, R1, R2], (0, 1, -1)), ([C, B, R2], (1, 1, 0)), ([A, Dd, R1], (-1, 1, 0))]
    for f, n in faces:
        rb.poly(f, 'roof_tiles', outward=np.array(n, float))
    a, b, c, d, r1, r2 = shape(0)
    for f, n in [([d, c, r2, r1], (0, -1, -1)), ([b, a, r1, r2], (0, -1, 1)), ([c, b, r2], (-1, -1, 0)), ([a, d, r1], (1, -1, 0))]:
        rb.poly(f, 'boards', outward=np.array(n, float))
    # eave edge band + fascia board
    fh = ROOF['fascia']
    top_e = eave + dt
    rb.box(x0 - 0.03, top_e - fh, z1, x1 + 0.03, top_e + 0.01, z1 + 0.03, 'paint_grey')
    rb.box(x0 - 0.03, top_e - fh, z0 - 0.03, x1 + 0.03, top_e + 0.01, z0, 'paint_grey')
    rb.box(x0 - 0.03, top_e - fh, z0, x0, top_e + 0.01, z1, 'paint_grey')
    rb.box(x1, top_e - fh, z0, x1 + 0.03, top_e + 0.01, z1, 'paint_grey')
    # ridge and hip cappings
    cap = 0.03
    rr1, rr2 = np.array(R1) + (0, cap, 0), np.array(R2) + (0, cap, 0)
    rb.beam(rr1, rr2, 0.3, 0.12, 'roof_tiles')
    for corner, ridge in ((A, R1), (Dd, R1), (B, R2), (C, R2)):
        rb.beam(np.array(corner) + (0, cap, 0), np.array(ridge) + (0, cap, 0), 0.28, 0.1, 'roof_tiles')
    roof_obj = rb.build('roof_structure', mats, parent=roof_grp, collection=ctx.col)

    # chimney (assumption)
    ch = MeshBuilder(tiles)
    cx, cz, sx, sz = CHIMNEY['x'], CHIMNEY['z'], CHIMNEY['sx'], CHIMNEY['sz']
    ctop = eave + dt + rise + CHIMNEY['above_ridge']
    ch.box(cx - sx / 2, CEIL, cz - sz / 2, cx + sx / 2, ctop, cz + sz / 2, 'plaster', skip=('-y',))
    ch.box(cx - sx / 2 - 0.07, ctop, cz - sz / 2 - 0.07, cx + sx / 2 + 0.07, ctop + 0.12, cz + sz / 2 + 0.07, 'stone')
    ch.box(cx - sx / 2 - 0.03, ctop - 0.35, cz - sz / 2 - 0.03, cx + sx / 2 + 0.03, ctop - 0.27, cz + sz / 2 + 0.03, 'plaster_trim')
    ch.cylinder((cx, ctop + 0.12, cz), 0.11, 0.09, 0.32, 'laterite', seg=10, caps=(False, False))
    ch.cylinder((cx, ctop + 0.12, cz), 0.075, 0.065, 0.321, 'metal_dark', seg=10, caps=(False, True))
    chim = ch.build('chimney', mats, parent=roof_grp, collection=ctx.col)
    upper = build_upper(ctx, eave, dt, rise).build('upper_storey', mats, parent=roof_grp, collection=ctx.col)
    set_extras(upper, kind='zone', title='Raised central block', description='The taller central part of the house, with its own tiled roof.')

    # ceilings with a cornice in every room
    ce = MeshBuilder(tiles)
    ce.box(IX0, CEIL, IZ0, IX1, CEIL + 0.06, IZ1, 'plaster_trim', skip=('+y',))
    for rid, (bx0, bz0, bx1, bz1) in ROOM_BOUNDS.items():
        k = 0.09
        ce.box(bx0, CEIL - k, bz0, bx1, CEIL, bz0 + k, 'plaster_trim', skip=('+y', '-z'))
        ce.box(bx0, CEIL - k, bz1 - k, bx1, CEIL, bz1, 'plaster_trim', skip=('+y', '+z'))
        ce.box(bx0, CEIL - k, bz0 + k, bx0 + k, CEIL, bz1 - k, 'plaster_trim', skip=('+y', '-x'))
        ce.box(bx1 - k, CEIL - k, bz0 + k, bx1, CEIL, bz1 - k, 'plaster_trim', skip=('+y', '+x'))
        # ceiling rose
        cxr, czr = (bx0 + bx1) / 2, (bz0 + bz1) / 2
        ce.cylinder((cxr, CEIL - 0.03, czr), 0.28, 0.32, 0.03, 'plaster_trim', seg=16, caps=(True, False))
    ceil = ce.build('ceiling', mats, parent=roof_grp, collection=ctx.col)
    return {'roof': roof_grp, 'roof_structure': roof_obj, 'chimney': chim, 'ceiling': ceil, 'upper_storey': upper,
            'roof_dims': dict(eave=eave, dt=dt, rise=rise)}


def _screen(mb, a, b, y0, y1, p, depth, axis='x'):
    """Glazed teal screen between a and b along `axis`, in the plane p: outer frame,
    mullions about every 0.6 m and two transoms, with small square panes."""
    fr = 0.07
    P = (p - depth / 2, p + depth / 2)
    _abox(mb, axis, a, b, y0, y0 + fr, *P, 'paint_teal')
    _abox(mb, axis, a, b, y1 - fr, y1, *P, 'paint_teal')
    _abox(mb, axis, a, a + fr, y0, y1, *P, 'paint_teal')
    _abox(mb, axis, b - fr, b, y0, y1, *P, 'paint_teal')
    n = max(2, round((b - a) / 0.6))
    for k in range(1, n):
        c = a + (b - a) * k / n
        _abox(mb, axis, c - 0.025, c + 0.025, y0, y1, *P, 'paint_teal')
    for f in (0.33, 0.66):
        c = y0 + (y1 - y0) * f
        _abox(mb, axis, a, b, c - 0.025, c + 0.025, *P, 'paint_teal')
    for s in (1, -1):
        mb.poly([_pt(axis, a + fr, y0 + fr, p), _pt(axis, b - fr, y0 + fr, p), _pt(axis, b - fr, y1 - fr, p), _pt(axis, a + fr, y1 - fr, p)][::s], 'glass',
                outward=np.array((0, 0, s) if axis == 'x' else (s, 0, 0), float))


def build_upper(ctx, eave, dt, rise):
    """Raised central block above the main roof, with its own hipped tile roof and
    small teal windows on each face (photos)."""
    tiles, mats = ctx.tiles, ctx.mats
    U = UPPER
    mb = MeshBuilder(tiles)
    hw, hd, t = U['width'] / 2, U['depth'] / 2, U['wall']
    ux0, ux1, uz0, uz1 = CX - hw, CX + hw, CZ - hd, CZ + hd
    yb, yt = CEIL + 0.06, TOP + U['wall_top_above']
    mb.box(ux0, yb, uz0, ux1, yt, uz0 + t, 'plaster', skip=('-y',))
    mb.box(ux0, yb, uz1 - t, ux1, yt, uz1, 'plaster', skip=('-y',))
    mb.box(ux0, yb, uz0 + t, ux0 + t, yt, uz1 - t, 'plaster', skip=('-y',))
    mb.box(ux1 - t, yb, uz0 + t, ux1, yt, uz1 - t, 'plaster', skip=('-y',))
    mb.box(ux0 + t, yt - 0.12, uz0 + t, ux1 - t, yt, uz1 - t, 'boards', skip=('+y',))
    # windows set flush on the faces
    fw, fh = U['front_window']
    wy = yt - 0.32                                       # just under the soffit, clear of the main roof
    faces = [('x', uz1, 1, CX, fw, fh), ('x', uz0, -1, CX, fw, fh)]
    if U.get('side_window'):
        sw, sh = U['side_window']
        faces += [('z', ux0, -1, CZ, sw, sh), ('z', ux1, 1, CZ, sw, sh)]
    for (axis, p, out, c, w, h) in faces:
        pf = p + out * 0.02
        a0, a1, y0, y1 = c - w / 2, c + w / 2, wy - h, wy
        P = sorted((pf, pf + out * 0.05))
        for (aa, ab, ya, yb2) in ((a0, a1, y0, y0 + 0.07), (a0, a1, y1 - 0.07, y1), (a0, a0 + 0.07, y0, y1), (a1 - 0.07, a1, y0, y1)):
            _abox(mb, axis, aa, ab, ya, yb2, *P, 'paint_teal')
        cols = max(2, round(w / 0.28))
        for k in range(1, cols):
            x = a0 + w * k / cols
            _abox(mb, axis, x - 0.02, x + 0.02, y0, y1, *P, 'paint_teal')
        for k in (1, 2):
            y = y0 + h * k / 3
            _abox(mb, axis, a0, a1, y - 0.02, y + 0.02, *P, 'paint_teal')
        pg = pf + out * 0.025
        quad = [_pt(axis, a0, y0, pg), _pt(axis, a1, y0, pg), _pt(axis, a1, y1, pg), _pt(axis, a0, y1, pg)]
        mb.poly(quad, 'glass', outward=np.array((0, 0, out) if axis == 'x' else (out, 0, 0), float))
        _abox(mb, axis, a0 - 0.06, a1 + 0.06, y0 - 0.06, y0, *sorted((p, p + out * 0.08)), 'plaster_trim')
    # hipped roof
    o = U['overhang']
    tp = math.tan(math.radians(U['roof_pitch_deg']))
    rx0, rx1, rz0, rz1 = ux0 - o, ux1 + o, uz0 - o, uz1 + o
    ue = yt - o * tp
    urise = (rz1 - rz0) / 2 * tp
    uhalf = ((rx1 - rx0) - (rz1 - rz0)) / 2
    for dy, mat, sgn in ((0.12, 'roof_tiles', 1), (0.0, 'boards', -1)):
        y = ue + dy
        A, B, C, Dd = (rx0, y, rz0), (rx1, y, rz0), (rx1, y, rz1), (rx0, y, rz1)
        R1, R2 = (CX - uhalf, y + urise, CZ), (CX + uhalf, y + urise, CZ)
        faces = [([Dd, C, R2, R1], (0, 1, 1)), ([B, A, R1, R2], (0, 1, -1)), ([C, B, R2], (1, 1, 0)), ([A, Dd, R1], (-1, 1, 0))]
        for f, n in faces:
            mb.poly(f if sgn > 0 else f[::-1], mat, outward=np.array(n, float) * sgn)
    y = ue + 0.12
    mb.beam(np.array((CX - uhalf, y + urise + 0.03, CZ)), np.array((CX + uhalf, y + urise + 0.03, CZ)), 0.3, 0.12, 'roof_tiles')
    for corner, ridge in (((rx0, y, rz0), (CX - uhalf, y + urise, CZ)), ((rx0, y, rz1), (CX - uhalf, y + urise, CZ)),
                          ((rx1, y, rz0), (CX + uhalf, y + urise, CZ)), ((rx1, y, rz1), (CX + uhalf, y + urise, CZ))):
        mb.beam(np.array(corner) + (0, 0.03, 0), np.array(ridge) + (0, 0.03, 0), 0.28, 0.1, 'roof_tiles')
    for (x0, z0, x1, z1) in ((rx0, rz1, rx1, rz1 + 0.03), (rx0, rz0 - 0.03, rx1, rz0), (rx0 - 0.03, rz0, rx0, rz1), (rx1, rz0, rx1 + 0.03, rz1)):
        mb.box(x0, ue - 0.12, z0, x1, ue + 0.13, z1, 'paint_grey')
    return mb


def build_verandah(ctx):
    tiles, mats = ctx.tiles, ctx.mats
    V = VERANDAH
    vb = MeshBuilder(tiles)
    po = HOUSE['plinth_out']
    vb.box(X0 - po, 0, Z1, X1 + po, FL, VZ1, 'stone')
    # steps
    n = V['steps']
    for k in range(n):
        top = FL * (n - k) / (n + 1)
        vb.box(CX - V['step_width'] / 2, 0, VZ1 + k * V['tread'], CX + V['step_width'] / 2, top, VZ1 + (k + 1) * V['tread'], 'stone')
    # roof geometry
    slope = math.tan(math.radians(V['roof_pitch_deg']))
    y0 = TOP - V['roof_drop']
    ze = VZ1 + V['roof_overhang']
    yat = lambda z: y0 - (z - Z1) * slope
    rx0, rx1 = X0 - 0.3, X1 + 0.3
    th = 0.1
    top = [(rx0, yat(ze) + th, ze), (rx1, yat(ze) + th, ze), (rx1, yat(Z1) + th, Z1), (rx0, yat(Z1) + th, Z1)]
    bot = [(rx0, yat(ze), ze), (rx1, yat(ze), ze), (rx1, yat(Z1), Z1), (rx0, yat(Z1), Z1)]
    vb.poly(top, 'roof_tiles', outward=np.array((0, 1, 0.2)))
    vb.poly(bot, 'boards', outward=np.array((0, -1, -0.2)))
    vb.poly([bot[0], bot[1], top[1], top[0]], 'paint_white', outward=np.array((0, 0, 1.0)))
    vb.poly([bot[0], top[0], top[3], bot[3]], 'paint_white', outward=np.array((-1.0, 0, 0)))
    vb.poly([bot[1], bot[2], top[2], top[1]], 'paint_white', outward=np.array((1.0, 0, 0)))
    vb.box(rx0 - 0.02, yat(ze) - 0.18, ze, rx1 + 0.02, yat(ze) + th + 0.01, ze + 0.03, 'paint_grey')        # fascia
    # Brick piers under a plastered lintel, with glazed teal screens on a low
    # plastered base between them (as in photos of the museum today). The bay
    # at the front steps is left open as the way in.
    pz = VZ1 - 0.22
    beam_top = yat(pz + V['beam_w'] / 2) - 0.005
    beam_bot = beam_top - 0.34
    vb.box(X0 - 0.05, beam_bot, pz - 0.25, X1 + 0.05, beam_top, pz + 0.25, 'plaster')
    xs = [X0 + 0.15 + i * (W - 0.3) / (V['posts'] - 1) for i in range(V['posts'])]
    pr = V['pier'] / 2
    for x in xs:
        vb.box(x - pr, FL, pz - pr, x + pr, beam_bot, pz + pr, 'brick', skip=('-y', '+y'))
        vb.box(x - pr - 0.04, FL, pz - pr - 0.04, x + pr + 0.04, FL + 0.12, pz + pr + 0.04, 'plaster_trim', skip=('-y',))
    sb, gt = FL + V['screen_base'], 0.06                      # screen base top, glazing depth
    bays = [(xs[i] + pr, xs[i + 1] - pr) for i in range(len(xs) - 1)]
    for i, (a, b) in enumerate(bays):
        if i == V['entrance_bay']:
            continue
        vb.box(a, FL, pz - 0.14, b, sb, pz + 0.14, 'plaster')                       # low base wall
        vb.box(a - 0.01, sb, pz - 0.17, b + 0.01, sb + 0.05, pz + 0.17, 'plaster_trim')   # sill
        ctx.collision_boxes.append((a, pz - 0.17, b, pz + 0.17, 3.0))
        _screen(vb, a, b, sb + 0.05, beam_bot, pz, gt)
    # side returns of the verandah, closed the same way
    za, zb = Z1 + 0.02, pz - pr
    for xa, xb in ((X0 - 0.05, X0 + 0.23), (X1 - 0.23, X1 + 0.05)):
        vb.box(xa, FL, za, xb, sb, zb, 'plaster')
        vb.box(xa - 0.01, sb, za, xb + 0.01, sb + 0.05, zb, 'plaster_trim')
        ctx.collision_boxes.append((xa, za, xb, zb, 3.0))
        _screen(vb, za, zb, sb + 0.05, beam_bot, (xa + xb) / 2, gt, axis='z')
    # wall plate and rafters under the boarded ceiling
    vb.box(X0, yat(Z1 + 0.12) - 0.2, Z1, X1, yat(Z1 + 0.12), Z1 + 0.12, 'timber')
    for i in range(16):
        x = X0 + 0.4 + i * (W - 0.8) / 15
        vb.beam((x, yat(Z1 + 0.12) - 0.07, Z1 + 0.12), (x, yat(pz - 0.1) - 0.07, pz - 0.1), 0.07, 0.12, 'timber')
    obj = vb.build('verandah', mats, parent=ctx.root, collection=ctx.col)
    set_extras(obj, kind='zone', title='Verandah', description='Placeholder: covered verandah along the front of the house.')
    return obj


def room_floors(ctx, doors, walls):
    """Per-room floor + skirting objects; returned for the interior module to parent exhibits."""
    tiles, mats = ctx.tiles, ctx.mats
    rooms_grp = empty('rooms', parent=ctx.root, collection=ctx.col)
    out = {}
    door_spans = []          # (axis, fixed, a0, a1) of every doorway, for skirting gaps
    for d in doors:
        door_spans.append((d['axis'], d['p'], d['a0'] - 0.03, d['a1'] + 0.03))
    for rid, title, col, row, desc in ROOMS:
        x0, z0, x1, z1 = ROOM_BOUNDS[rid]
        mb = MeshBuilder(tiles)
        mb.box(x0, BASE, z0, x1, FL, z1, 'floorboards', skip=('-y', '-x', '+x', '-z', '+z'))
        sk_h, sk_t = 0.17, 0.022
        sides = [('x', z0, x0, x1, +1), ('x', z1, x0, x1, -1), ('z', x0, z0, z1, +1), ('z', x1, z0, z1, -1)]
        for axis, fixed, a0, a1, inward in sides:
            gaps = sorted((s[2], s[3]) for s in door_spans if s[0] == axis and abs(s[1] - fixed) < 0.4 and s[3] > a0 and s[2] < a1)
            cur = a0
            for g0, g1 in gaps + [(a1, a1)]:
                if g0 - cur > 0.02:
                    p0, p1 = sorted((fixed, fixed + inward * sk_t))
                    _abox(mb, axis, cur, g0, FL, FL + sk_h, p0, p1, 'timber', skip=('-y',))
                cur = max(cur, g1)
        obj = mb.build(rid, mats, parent=rooms_grp, collection=ctx.col)
        set_extras(obj, kind='room', title=title, description=desc, bounds=[x0, z0, x1, z1], floor_y=FL,
                   center=[(x0 + x1) / 2, FL, (z0 + z1) / 2])
        out[rid] = obj
    out['_group'] = rooms_grp
    return out
