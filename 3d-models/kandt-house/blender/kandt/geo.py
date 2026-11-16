"""Mesh building helpers.

All coordinates passed to these helpers are in glTF / model space:
  X right, Y up, Z towards the viewer (the house front faces +Z).
They are converted to Blender space (Z up) when the mesh is created:
  blender = (x, -z, y)
That conversion is a proper rotation, so face winding is preserved and the
Blender glTF exporter (+Y up) gives back exactly these coordinates.

UVs: every face gets a face-aligned planar projection in world space
(U = horizontal direction in the face plane, V = up the face), divided by the
material's tile size. Adjacent faces therefore tile continuously and nothing
stretches, including sloped roof faces.
"""
import math
import bpy
import numpy as np

UP = np.array([0.0, 1.0, 0.0])


def to_blender(p):
    return (p[0], -p[2], p[1])


def _face_basis(n):
    n = n / (np.linalg.norm(n) + 1e-12)
    u = np.cross(UP, n)
    if np.linalg.norm(u) < 1e-6:            # horizontal face: U = +X, V = -Z (or +Z)
        u = np.array([1.0, 0.0, 0.0])
    u /= np.linalg.norm(u)
    v = np.cross(n, u)
    return u, v


class MeshBuilder:
    """Accumulates polygons with per-face material and UVs, then creates a Blender object."""

    def __init__(self, tiles):
        self.tiles = tiles            # material name -> (tile_u, tile_v) in metres
        self.verts = []
        self.faces = []               # (vertex indices, material, uvs or None, smooth)
        self.mats = []

    # -- low level ---------------------------------------------------------
    def _mat_index(self, mat):
        if mat not in self.mats:
            self.mats.append(mat)
        return self.mats.index(mat)

    def poly(self, pts, mat, uvs=None, outward=None, smooth=False):
        """Add one planar polygon. pts: list of (x, y, z). If `outward` is given
        the winding is fixed so the face normal points that way."""
        pts = [np.asarray(p, float) for p in pts]
        if outward is not None:
            n = np.cross(pts[1] - pts[0], pts[2] - pts[0])
            if np.linalg.norm(n) < 1e-12 and len(pts) > 3:
                n = np.cross(pts[2] - pts[0], pts[3] - pts[0])
            if np.dot(n, outward) < 0:
                pts = pts[::-1]
                if uvs is not None:
                    uvs = uvs[::-1]
        base = len(self.verts)
        self.verts.extend(pts)
        self.faces.append((list(range(base, base + len(pts))), self._mat_index(mat), uvs, smooth))

    def mesh(self, verts, faces, mat, smooth=True, uvs=None):
        """Add an indexed mesh (shared vertices, for smooth shapes). faces: lists of indices."""
        base = len(self.verts)
        self.verts.extend(np.asarray(v, float) for v in verts)
        mi = self._mat_index(mat)
        for k, f in enumerate(faces):
            self.faces.append(([base + i for i in f], mi, uvs[k] if uvs else None, smooth))

    # -- primitives --------------------------------------------------------
    def box(self, x0, y0, z0, x1, y1, z1, mat, skip=(), mats=None):
        """Axis-aligned box. skip: subset of {'-x','+x','-y','+y','-z','+z'}.
        mats: optional per-face material overrides, e.g. {'+y': 'stone'}."""
        x0, x1 = min(x0, x1), max(x0, x1)
        y0, y1 = min(y0, y1), max(y0, y1)
        z0, z1 = min(z0, z1), max(z0, z1)
        if x1 - x0 < 1e-6 or y1 - y0 < 1e-6 or z1 - z0 < 1e-6:
            return
        c = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0),
             (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
        faces = {
            '-x': ([0, 4, 7, 3], (-1, 0, 0)), '+x': ([1, 2, 6, 5], (1, 0, 0)),
            '-y': ([0, 1, 5, 4], (0, -1, 0)), '+y': ([3, 7, 6, 2], (0, 1, 0)),
            '-z': ([0, 3, 2, 1], (0, 0, -1)), '+z': ([4, 5, 6, 7], (0, 0, 1)),
        }
        for key, (idx, n) in faces.items():
            if key in skip:
                continue
            m = (mats or {}).get(key, mat)
            self.poly([c[i] for i in idx], m, outward=np.array(n, float))

    def obox(self, center, size, axes, mat, skip=()):
        """Oriented box: center, size (sx, sy, sz) along the three unit `axes`."""
        center = np.asarray(center, float)
        ax = [np.asarray(a, float) / np.linalg.norm(a) for a in axes]
        h = [ax[i] * size[i] / 2 for i in range(3)]
        corners = {}
        for sx in (-1, 1):
            for sy in (-1, 1):
                for sz in (-1, 1):
                    corners[(sx, sy, sz)] = center + sx * h[0] + sy * h[1] + sz * h[2]
        for axis in range(3):
            for s in (-1, 1):
                others = [i for i in range(3) if i != axis]
                quad = []
                for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                    k = [0, 0, 0]
                    k[axis], k[others[0]], k[others[1]] = s, a, b
                    quad.append(corners[tuple(k)])
                key = ('-' if s < 0 else '+') + 'xyz'[axis]
                if key not in skip:
                    self.poly(quad, mat, outward=ax[axis] * s)

    def beam(self, p0, p1, w, h, mat, up=(0, 1, 0)):
        """Box of cross-section w x h running from p0 to p1."""
        p0, p1 = np.asarray(p0, float), np.asarray(p1, float)
        d = p1 - p0
        L = np.linalg.norm(d)
        a = d / L
        upv = np.asarray(up, float)
        side = np.cross(a, upv)
        if np.linalg.norm(side) < 1e-6:
            side = np.cross(a, (1, 0, 0))
        side /= np.linalg.norm(side)
        upn = np.cross(side, a)
        self.obox((p0 + p1) / 2, (L, w, h), (a, side, upn), mat)

    def cylinder(self, base, r0, r1, height, mat, seg=12, caps=(False, True), smooth=True, axis=None):
        """Tapered cylinder standing on `base` along +Y (or along `axis`)."""
        base = np.asarray(base, float)
        ax = np.asarray(axis if axis is not None else (0, 1, 0), float)
        ax /= np.linalg.norm(ax)
        t1 = np.cross(ax, (0, 0, 1) if abs(ax[2]) < 0.9 else (1, 0, 0))
        t1 /= np.linalg.norm(t1)
        t2 = np.cross(ax, t1)
        verts, faces = [], []
        for ring, (r, hh) in enumerate(((r0, 0.0), (r1, height))):
            for i in range(seg):
                a = 2 * math.pi * i / seg
                verts.append(base + ax * hh + (t1 * math.cos(a) + t2 * math.sin(a)) * r)
        for i in range(seg):
            j = (i + 1) % seg
            faces.append([i, j, seg + j, seg + i])
        self.mesh(verts, faces, mat, smooth=smooth)
        if caps[0] and r0 > 0:
            self.poly([verts[i] for i in range(seg)][::-1], mat, outward=-ax)
        if caps[1] and r1 > 0:
            self.poly([verts[seg + i] for i in range(seg)], mat, outward=ax)

    def ellipsoid(self, center, radii, mat, seg=12, rings=8):
        c = np.asarray(center, float)
        verts = [c + (0, -radii[1], 0)]
        for r in range(1, rings):
            phi = math.pi * r / rings - math.pi / 2
            for i in range(seg):
                th = 2 * math.pi * i / seg
                verts.append(c + (radii[0] * math.cos(phi) * math.cos(th), radii[1] * math.sin(phi), radii[2] * math.cos(phi) * math.sin(th)))
        verts.append(c + (0, radii[1], 0))
        top = len(verts) - 1
        faces = []
        for i in range(seg):
            j = (i + 1) % seg
            faces.append([0, 1 + j, 1 + i])
        for r in range(rings - 2):
            a0, a1 = 1 + r * seg, 1 + (r + 1) * seg
            for i in range(seg):
                j = (i + 1) % seg
                faces.append([a0 + i, a0 + j, a1 + j, a1 + i])
        last = 1 + (rings - 2) * seg
        for i in range(seg):
            j = (i + 1) % seg
            faces.append([last + i, last + j, top])
        self.mesh(verts, faces, mat, smooth=True)

    def rock(self, center, size, mat, seed):
        """Irregular low-poly rock specimen."""
        rng = np.random.default_rng(seed)
        c = np.asarray(center, float)
        b = MeshBuilder(self.tiles)
        b.ellipsoid((0, 0, 0), size, mat, seg=7, rings=5)
        verts = [v * rng.uniform(0.8, 1.15, 3) + c for v in b.verts]
        self.mesh(verts, [f[0] for f in b.faces], mat, smooth=False)

    # -- output ------------------------------------------------------------
    def build(self, name, materials, parent=None, collection=None, location=None):
        """Create the Blender object. If `location` (model space) is given, the
        object origin is placed there and vertices are stored relative to it."""
        if not self.faces:
            return None
        origin = np.asarray(location if location is not None else (0, 0, 0), float)
        me = bpy.data.meshes.new(name)
        bverts = [to_blender(v - origin) for v in self.verts]
        me.from_pydata(bverts, [], [f[0] for f in self.faces])
        me.update()
        has_mats = all(m in materials for m in self.mats)
        if has_mats:
            for m in self.mats:
                me.materials.append(materials[m])
        mi = np.array([f[1] if has_mats else 0 for f in self.faces], np.int32)
        me.polygons.foreach_set('material_index', mi)
        me.polygons.foreach_set('use_smooth', np.array([f[3] for f in self.faces], bool))
        uvl = me.uv_layers.new(name='UVMap')
        uvs = np.zeros((len(me.loops), 2), np.float32)
        for poly, (idx, m, fuv, _) in zip(me.polygons, self.faces):
            if fuv is not None:
                for k, li in enumerate(range(poly.loop_start, poly.loop_start + poly.loop_total)):
                    uvs[li] = fuv[k]
                continue
            pts = np.array([self.verts[i] for i in idx])
            n = np.cross(pts[1] - pts[0], pts[2] - pts[0])
            if np.linalg.norm(n) < 1e-12 and len(pts) > 3:
                n = np.cross(pts[2] - pts[0], pts[3] - pts[0])
            u, v = _face_basis(n)
            tu, tv = self.tiles.get(self.mats[m], (1.0, 1.0))
            for k, li in enumerate(range(poly.loop_start, poly.loop_start + poly.loop_total)):
                p = pts[k]
                uvs[li] = (np.dot(p, u) / tu, np.dot(p, v) / tv)
        uvl.data.foreach_set('uv', uvs.ravel())
        # n-gons (cylinder caps, curtain strips) -> triangles so tangents can be computed on export
        import bmesh
        bm = bmesh.new()
        bm.from_mesh(me)
        ngons = [f for f in bm.faces if len(f.verts) > 4]
        if ngons:
            bmesh.ops.triangulate(bm, faces=ngons)
            bm.to_mesh(me)
        bm.free()
        me.validate(clean_customdata=False)
        obj = bpy.data.objects.new(name, me)
        obj.location = to_blender(origin)
        (collection or bpy.context.scene.collection).objects.link(obj)
        if parent is not None:
            obj.parent = parent
        return obj


def empty(name, parent=None, location=(0, 0, 0), collection=None, **extras):
    obj = bpy.data.objects.new(name, None)
    obj.location = to_blender(location)
    obj.empty_display_size = 0.3
    (collection or bpy.context.scene.collection).objects.link(obj)
    if parent is not None:
        obj.parent = parent
    for k, v in extras.items():
        obj[k] = v
    return obj


def set_extras(obj, **extras):
    for k, v in extras.items():
        obj[k] = v
    return obj
