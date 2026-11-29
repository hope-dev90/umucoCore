"""Procedural, tileable PBR textures generated with numpy.

Every function returns float32 arrays in [0, 1]. Colour arrays are sRGB,
shape (H, W, 3) or (H, W, 4). Height maps are (H, W). Row 0 is the BOTTOM
row of the image (Blender's pixel order), so +row = +V. Normal maps follow
the OpenGL / glTF convention (green = +V).

All noise is generated in the frequency domain or on wrapped lattices, so
every texture tiles seamlessly.
"""
import numpy as np


# ---------------------------------------------------------------------------
# Noise primitives
# ---------------------------------------------------------------------------

def _freqs(n):
    f = np.fft.fftfreq(n) * n          # integer frequencies, wraps -> tileable
    return np.meshgrid(f, f)           # (ky, kx) order handled by caller


def spectral(n, seed, beta=2.0, fmin=1.0, fmax=None, stretch=(1.0, 1.0)):
    """Tileable 1/f^beta noise, normalised to [0, 1].
    stretch=(sx, sy) < 1 elongates features along that axis."""
    rng = np.random.default_rng(seed)
    kx, ky = _freqs(n)
    r = np.sqrt((kx * stretch[0]) ** 2 + (ky * stretch[1]) ** 2)
    filt = np.zeros_like(r)
    m = r >= fmin
    if fmax:
        m &= r <= fmax
    filt[m] = 1.0 / (r[m] ** (beta / 2.0))
    white = rng.standard_normal((n, n))
    out = np.real(np.fft.ifft2(np.fft.fft2(white) * filt))
    lo, hi = np.percentile(out, (0.5, 99.5))
    return np.clip((out - lo) / (hi - lo + 1e-9), 0, 1).astype(np.float32)


def voronoi(n, cells, seed, jitter=0.9):
    """Tileable jittered-grid Voronoi. Returns (f1, f2, cell_id) where f1/f2
    are distances (in cell units) to the nearest / second-nearest point."""
    rng = np.random.default_rng(seed)
    pts = rng.random((cells, cells, 2)) * jitter + (1 - jitter) / 2
    ids = rng.random((cells, cells))
    yy, xx = np.mgrid[0:n, 0:n].astype(np.float32)
    gx, gy = xx / n * cells, yy / n * cells
    cx, cy = np.floor(gx).astype(int), np.floor(gy).astype(int)
    f1 = np.full((n, n), 9.0, np.float32)
    f2 = np.full((n, n), 9.0, np.float32)
    cid = np.zeros((n, n), np.float32)
    for oy in (-1, 0, 1):
        for ox in (-1, 0, 1):
            nx, ny = cx + ox, cy + oy
            wx, wy = nx % cells, ny % cells
            px = nx + pts[wy, wx, 0]
            py = ny + pts[wy, wx, 1]
            d = np.sqrt((gx - px) ** 2 + (gy - py) ** 2)
            closer = d < f1
            f2 = np.where(closer, f1, np.minimum(f2, d))
            cid = np.where(closer, ids[wy, wx], cid)
            f1 = np.where(closer, d, f1)
    return f1, f2, cid


def blur(a, passes=1):
    """Cheap wrapped box blur."""
    for _ in range(passes):
        a = (a + np.roll(a, 1, 0) + np.roll(a, -1, 0)) / 3
        a = (a + np.roll(a, 1, 1) + np.roll(a, -1, 1)) / 3
    return a


def normal_from_height(h, strength=1.0):
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * 0.5 * strength * h.shape[1] / 256
    dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * 0.5 * strength * h.shape[0] / 256
    nz = np.ones_like(h)
    l = np.sqrt(dx * dx + dy * dy + nz * nz)
    return np.stack([(-dx / l + 1) / 2, (-dy / l + 1) / 2, (nz / l + 1) / 2], -1).astype(np.float32)


def mix(a, b, t):
    t = t[..., None] if np.ndim(t) == 2 else t
    return a * (1 - t) + b * t


def col(*rgb):
    return np.array(rgb, np.float32)


def resize(a, n):
    """Nearest-neighbour downsample of a square array to n x n."""
    step = a.shape[0] // n
    return a[::step, ::step]


# ---------------------------------------------------------------------------
# Materials
# ---------------------------------------------------------------------------

def plaster(n=2048):
    """Lime-washed plaster: off-white, soft mottling, faint vertical stains."""
    low = spectral(n, 11, beta=3.0, fmin=1)
    mid = spectral(n, 12, beta=2.0, fmin=4)
    grain = spectral(n, 13, beta=0.8, fmin=64)
    streak = spectral(n, 14, beta=2.4, fmin=2, stretch=(1.0, 0.12))    # long vertical streaks
    stain = np.clip((streak - 0.62) * 3.0, 0, 1) * np.clip((low - 0.35) * 2, 0, 1)
    base = col(0.93, 0.91, 0.86)
    c = base[None, None] * (0.95 + 0.05 * low[..., None]) * (0.985 + 0.03 * grain[..., None])
    c = mix(c, col(0.80, 0.75, 0.66)[None, None], stain * 0.45)
    c = mix(c, col(0.88, 0.86, 0.82)[None, None], np.clip((mid - 0.7) * 2, 0, 1) * 0.5)
    h = 0.55 * mid + 0.45 * grain
    return np.clip(c, 0, 1), normal_from_height(blur(resize(h, n // 2), 1), 1.2)


def roof_sheet(n=1024, corrugations=10):
    """Painted corrugated iron with rust streaks running down the slope (V)."""
    u = (np.arange(n) / n)[None, :].repeat(n, 0)
    wave = 0.5 + 0.5 * np.sin(u * 2 * np.pi * corrugations)
    streak = spectral(n, 21, beta=2.2, fmin=2, stretch=(1.0, 0.08))
    blotch = spectral(n, 22, beta=2.5, fmin=1)
    fine = spectral(n, 23, beta=1.0, fmin=48)
    paint = col(0.50, 0.22, 0.13)
    rust = col(0.36, 0.20, 0.10)
    dark = col(0.20, 0.10, 0.07)
    t_rust = np.clip((streak - 0.55) * 2.2, 0, 1) * (0.6 + 0.4 * blotch)
    c = mix(paint[None, None] * (0.9 + 0.15 * blotch[..., None]), rust[None, None], t_rust * 0.7)
    c = mix(c, dark[None, None], (1 - wave) * 0.25)        # valleys collect dirt
    c *= (0.96 + 0.06 * fine[..., None])
    h = wave + 0.03 * fine
    return np.clip(c, 0, 1), normal_from_height(h, 5.0)


def clay_tiles(n=1024, cols=6, rows=8):
    """Terracotta Roman/pantile roof tiles as on the Kandt House today: rounded
    channels across U, overlapping courses down V, sun-faded and lichen-streaked."""
    u = (np.arange(n) / n)[None, :].repeat(n, 0)
    v = (np.arange(n) / n)[:, None].repeat(n, 1)
    cu = (u * cols) % 1.0
    cv = (v * rows) % 1.0
    roll = np.sin(cu * np.pi) ** 0.8                       # rounded tile profile
    course = cv                                            # each course thickens towards its lower edge
    lip = np.clip((cv - 0.86) / 0.14, 0, 1)                # shadow under the next course
    tid = np.floor(u * cols) + np.floor(v * rows) * 31
    tile_var = (np.sin(tid * 12.9898) * 43758.5453) % 1.0  # per-tile colour shift
    low = spectral(n, 24, beta=2.6, fmin=1)
    fine = spectral(n, 25, beta=1.0, fmin=48)
    streak = spectral(n, 26, beta=2.2, fmin=2, stretch=(1.0, 0.1))
    base = mix(col(0.74, 0.36, 0.22)[None, None], col(0.62, 0.28, 0.17)[None, None], tile_var[..., None] * 0.7 + low[..., None] * 0.3)
    c = base * (0.78 + 0.26 * roll[..., None]) * (0.94 + 0.08 * fine[..., None])
    c = mix(c, col(0.30, 0.16, 0.11)[None, None], lip[..., None] * 0.55)
    c = mix(c, col(0.50, 0.42, 0.34)[None, None], np.clip((streak - 0.66) * 2.0, 0, 1)[..., None] * 0.35)   # lichen / dirt
    h = roll * 0.7 + course * 0.35 - lip * 0.5 + 0.04 * fine
    return np.clip(c, 0, 1), normal_from_height(h, 4.0)


def brick(n=1024, rows=13, per_row=4):
    """Fired red-brown brick in running bond with pale mortar (verandah piers)."""
    u = (np.arange(n) / n)[None, :].repeat(n, 0)
    v = (np.arange(n) / n)[:, None].repeat(n, 1)
    r = np.floor(v * rows)
    uu = (u * per_row + 0.5 * (r % 2)) % 1.0
    vv = (v * rows) % 1.0
    mortar = ((uu < 0.035) | (uu > 0.965) | (vv < 0.07) | (vv > 0.93)).astype(float)
    bid = np.floor(u * per_row + 0.5 * (r % 2)) + r * 17
    var = (np.sin(bid * 78.233) * 43758.5453) % 1.0
    fine = spectral(n, 71, beta=1.0, fmin=40)
    low = spectral(n, 72, beta=2.4, fmin=1)
    b = mix(col(0.58, 0.29, 0.18)[None, None], col(0.44, 0.22, 0.14)[None, None], var[..., None] * 0.8 + low[..., None] * 0.2)
    b *= (0.9 + 0.16 * fine[..., None])
    c = mix(b, col(0.72, 0.67, 0.58)[None, None] * (0.92 + 0.1 * fine[..., None]), mortar[..., None])
    h = (1 - mortar) * 0.8 + 0.15 * fine
    return np.clip(c, 0, 1), normal_from_height(h, 2.5)


def timber(n=1024):
    """Stained hardwood grain running along U."""
    grain = spectral(n, 31, beta=2.0, fmin=1, stretch=(0.04, 1.0))
    rings = np.sin(spectral(n, 32, beta=2.5, fmin=1, stretch=(0.08, 1.0)) * 40) * 0.5 + 0.5
    fine = spectral(n, 33, beta=1.0, fmin=32, stretch=(0.15, 1.0))
    c = mix(col(0.42, 0.26, 0.14)[None, None], col(0.27, 0.15, 0.08)[None, None], 0.55 * rings + 0.45 * grain)
    c *= (0.93 + 0.1 * fine[..., None])
    h = 0.6 * rings + 0.4 * fine
    return np.clip(c, 0, 1), normal_from_height(h, 0.6)


def floorboards(n=2048, planks=15, seed=41):
    """Planks running along U; tile covers `planks` boards across V."""
    rng = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:n, 0:n]
    row = (yy * planks) // n
    v_in = (yy * planks / n) - row
    offsets = rng.random(planks)
    lengths = rng.choice([0.5, 1.0], planks)            # board lengths as a fraction of the tile
    u = (xx / n + offsets[row]) % 1.0
    seg = np.floor(u / lengths[row]).astype(int)
    u_in = (u / lengths[row]) - seg
    board_id = (row * 7 + seg * 13) % 97
    tone = (np.sin(board_id * 12.9898) * 43758.5453) % 1.0
    grain = spectral(n, 42, beta=2.0, fmin=2, stretch=(0.03, 1.0))
    fine = spectral(n, 43, beta=1.0, fmin=64, stretch=(0.2, 1.0))
    base = mix(col(0.58, 0.39, 0.22)[None, None], col(0.42, 0.26, 0.14)[None, None], tone * 0.8 + grain * 0.4)
    c = base * (0.92 + 0.12 * fine[..., None])
    gap_v = np.minimum(v_in, 1 - v_in) * (n / planks)    # pixels to long edge
    gap_u = np.minimum(u_in, 1 - u_in) * (n * lengths[row])
    edge = np.clip(np.minimum(gap_v, gap_u * 1.0) / 2.5, 0, 1)
    c *= (0.45 + 0.55 * edge[..., None])
    h = edge * 0.8 + 0.2 * fine
    return np.clip(c, 0, 1), normal_from_height(resize(h, n // 2), 2.0)


def stone(n=1024):
    """Irregular dressed volcanic stone with lighter mortar joints."""
    f1, f2, cid = voronoi(n, 6, 51, jitter=0.85)
    edge = f2 - f1
    mortar = np.clip(1 - edge / 0.07, 0, 1)
    fine = spectral(n, 52, beta=1.2, fmin=24)
    low = spectral(n, 53, beta=2.5, fmin=1)
    stone_c = mix(col(0.36, 0.34, 0.32)[None, None], col(0.48, 0.44, 0.40)[None, None], cid * 0.7 + low * 0.3)
    stone_c *= (0.85 + 0.25 * fine[..., None])
    c = mix(stone_c, col(0.62, 0.60, 0.56)[None, None] * (0.9 + 0.1 * fine[..., None]), mortar)
    h = np.clip(edge * 4, 0, 1) * (1 - mortar) * 0.8 + 0.25 * fine
    return np.clip(c, 0, 1), normal_from_height(h, 2.5)


def laterite(n=1024):
    """Compacted red laterite earth with small dark pebbles."""
    low = spectral(n, 61, beta=2.6, fmin=1)
    mid = spectral(n, 62, beta=1.6, fmin=8)
    f1, f2, cid = voronoi(n, 40, 63)
    pebble = np.clip((0.22 - f1) / 0.08, 0, 1) * (cid > 0.6)
    c = mix(col(0.66, 0.33, 0.18)[None, None], col(0.52, 0.24, 0.13)[None, None], low * 0.7 + mid * 0.3)
    c = mix(c, col(0.34, 0.18, 0.12)[None, None], pebble * 0.8)
    h = 0.4 * mid + 0.6 * pebble + 0.2 * low
    return np.clip(c, 0, 1), normal_from_height(h, 1.6)


def gravel(n=1024):
    """Loose grey-beige gravel."""
    f1, f2, cid = voronoi(n, 28, 71, jitter=1.0)
    dome = np.clip(1 - f1 / 0.55, 0, 1) ** 0.6
    gap = np.clip((f2 - f1) / 0.12, 0, 1)
    fine = spectral(n, 72, beta=1.0, fmin=48)
    tone = mix(col(0.62, 0.58, 0.52)[None, None], col(0.45, 0.42, 0.38)[None, None], cid)
    tone = mix(tone, col(0.62, 0.42, 0.30)[None, None], (cid > 0.85).astype(np.float32) * 0.6)
    c = tone * (0.55 + 0.45 * gap[..., None]) * (0.92 + 0.12 * fine[..., None])
    h = dome * gap
    return np.clip(c, 0, 1), normal_from_height(h, 3.0)


def grass(n=2048):
    """Lawn: blade-scale noise over patchy colour variation."""
    patch = spectral(n, 81, beta=2.8, fmin=1)
    mid = spectral(n, 82, beta=1.8, fmin=6)
    blades = spectral(n, 83, beta=0.6, fmin=200)
    blades2 = spectral(n, 84, beta=0.6, fmin=120, stretch=(1.0, 0.35))
    dry = np.clip((patch - 0.62) * 2.5, 0, 1)
    c = mix(col(0.25, 0.42, 0.13)[None, None], col(0.36, 0.52, 0.18)[None, None], mid)
    c = mix(c, col(0.55, 0.55, 0.26)[None, None], dry * 0.5)
    b = 0.5 * blades + 0.5 * blades2
    c *= (0.62 + 0.55 * b[..., None])
    return np.clip(c, 0, 1), normal_from_height(resize(b, n // 2), 1.5)


def bark(n=512):
    streak = spectral(n, 91, beta=2.0, fmin=2, stretch=(1.0, 0.08))
    fine = spectral(n, 92, beta=1.0, fmin=24)
    fiss = np.clip((0.35 - streak) * 4, 0, 1)
    c = mix(col(0.40, 0.34, 0.28)[None, None], col(0.22, 0.18, 0.15)[None, None], fiss)
    c *= (0.85 + 0.25 * fine[..., None])
    h = 1 - fiss + 0.2 * fine
    return np.clip(c, 0, 1), normal_from_height(h, 3.0)


def fabric(n=512, threads=48):
    """Neutral woven cloth (tinted per material with a colour factor)."""
    yy, xx = np.mgrid[0:n, 0:n] / n
    wx = 0.5 + 0.5 * np.sin(xx * 2 * np.pi * threads)
    wy = 0.5 + 0.5 * np.sin(yy * 2 * np.pi * threads)
    checker = (np.floor(xx * threads) + np.floor(yy * threads)) % 2
    h = np.where(checker > 0, wx, wy)
    slub = spectral(n, 101, beta=1.5, fmin=8)
    g = 0.78 + 0.16 * h + 0.06 * slub
    return np.clip(np.stack([g, g, g], -1), 0, 1), normal_from_height(h, 1.0)


def rug(n=1024):
    """Placeholder geometric rug: border bands and a zigzag field."""
    yy, xx = np.mgrid[0:n, 0:n] / n
    cream, terra, dark, ochre = col(0.86, 0.80, 0.68), col(0.62, 0.26, 0.15), col(0.12, 0.10, 0.09), col(0.76, 0.56, 0.24)
    c = np.empty((n, n, 3), np.float32)
    c[:] = terra
    d = np.minimum(np.minimum(xx, 1 - xx), np.minimum(yy, 1 - yy))
    zig = (np.abs(((xx * 8) % 1) - 0.5) * 2 * 0.25 + yy * 6) % 1
    field = zig < 0.5
    c[field] = cream
    c[(d < 0.08)] = dark
    c[(d >= 0.08) & (d < 0.1)] = ochre
    c[(d >= 0.1) & (d < 0.12)] = cream
    c[d < 0.02] = ochre
    fine = spectral(n, 111, beta=0.8, fmin=64)
    c *= (0.9 + 0.12 * fine[..., None])
    return np.clip(c, 0, 1)


def panels(n=1024, seed=121):
    """2x2 atlas of placeholder exhibition panels (header, picture, text lines).
    Rows are written top-down here and flipped at the end."""
    rng = np.random.default_rng(seed)
    out = np.ones((n, n, 3), np.float32) * col(0.93, 0.90, 0.83)
    half = n // 2
    headers = [col(0.18, 0.32, 0.22), col(0.55, 0.36, 0.12), col(0.35, 0.20, 0.12), col(0.12, 0.30, 0.34)]
    for i in range(4):
        oy, ox = (i // 2) * half, (i % 2) * half
        cell = out[oy:oy + half, ox:ox + half]
        cell[:] = col(0.93, 0.90, 0.83)
        m = 18
        cell[m:m + 52, m:half - m] = headers[i]                                  # header band
        cell[m + 20:m + 32, m + 16:m + 16 + int(half * 0.45)] = col(0.95, 0.93, 0.88)  # title text bar
        # picture: landscape-like gradient with hills
        py0, py1, px0, px1 = 90, 290, m, half - m
        yy, xx = np.mgrid[py0:py1, px0:px1]
        t = (yy - py0) / (py1 - py0)
        sky = mix(col(0.62, 0.74, 0.82)[None, None], col(0.88, 0.86, 0.78)[None, None], t)
        hill = (yy - py0) > (120 + 30 * np.sin(xx / 37.0 + i) + 15 * np.sin(xx / 13.0))
        sky[hill] = mix(col(0.35, 0.45, 0.22)[None, None], col(0.25, 0.32, 0.16)[None, None], t)[hill]
        cell[py0:py1, px0:px1] = sky
        # text lines
        for k in range(9):
            y = 310 + k * 20
            ln = int((half - 2 * m) * rng.uniform(0.55, 1.0))
            cell[y:y + 7, m:m + ln] = col(0.45, 0.43, 0.40)
        cell[:4, :] = cell[-4:, :] = cell[:, :4] = cell[:, -4:] = headers[i] * 0.6
    return out[::-1].copy()


# ---------------------------------------------------------------------------
# Alpha-tested foliage atlases
# ---------------------------------------------------------------------------

def _stamp_leaf(rgba, cx, cy, ang, length, width, color, base_at_center=False, rng=None, taper=0.8):
    """Rasterise one leaf (pointed ellipse with midrib) into rgba (rows top-down)."""
    h, w, _ = rgba.shape
    r = int(length) + 2
    x0, x1 = max(0, int(cx - r)), min(w, int(cx + r))
    y0, y1 = max(0, int(cy - r)), min(h, int(cy + r))
    if x0 >= x1 or y0 >= y1:
        return
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
    dx, dy = xx - cx, yy - cy
    ca, sa = np.cos(ang), np.sin(ang)
    s = dx * ca + dy * sa            # along leaf
    t = -dx * sa + dy * ca           # across
    if not base_at_center:
        s = s + length / 2
    sn = s / length
    inside = (sn > 0) & (sn < 1)
    prof = np.where(inside, np.clip(np.sin(np.clip(sn, 0, 1) * np.pi), 0, 1) ** taper, 0) * width / 2
    mask = inside & (np.abs(t) < prof)
    if not mask.any():
        return
    shade = 0.82 + 0.25 * (t / (width / 2 + 1e-6)) - 0.12 * sn
    rib = np.abs(t) < max(0.8, width * 0.04)
    c = color[None, None] * shade[..., None]
    c = np.where(rib[..., None], c * 0.8 + 0.1, c)
    region = rgba[y0:y1, x0:x1]
    region[mask, :3] = c[mask]
    region[mask, 3] = 1.0


def _stamp_blade(rgba, bx, by, ang, length, width, color):
    """Grass blade from a base point, tapering to a tip (rows top-down, ang=0 points up)."""
    _stamp_leaf(rgba, bx, by, ang - np.pi / 2, length, width, color, base_at_center=True, taper=0.25)


def foliage_atlas(n=1024, seed=131):
    """2x2 atlas: [0] broadleaf cluster dark, [1] broadleaf cluster light,
    [2] small shrub leaves, [3] grass tuft. Returns RGBA, rows bottom-up."""
    rng = np.random.default_rng(seed)
    out = np.zeros((n, n, 4), np.float32)
    half = n // 2
    specs = [
        dict(count=260, L=(40, 75), Wf=0.42, cols=[(0.17, 0.33, 0.12), (0.22, 0.40, 0.14), (0.13, 0.27, 0.10)]),
        dict(count=240, L=(38, 70), Wf=0.40, cols=[(0.30, 0.46, 0.16), (0.36, 0.52, 0.20), (0.25, 0.40, 0.13)]),
        dict(count=420, L=(18, 34), Wf=0.5, cols=[(0.20, 0.36, 0.13), (0.27, 0.43, 0.16), (0.16, 0.30, 0.11)]),
    ]
    for i, sp in enumerate(specs):
        oy, ox = (i // 2) * half, (i % 2) * half
        cell = out[oy:oy + half, ox:ox + half]
        for _ in range(sp['count']):
            a = rng.uniform(0, 2 * np.pi)
            rr = half * 0.40 * np.sqrt(rng.random())
            cx, cy = half / 2 + rr * np.cos(a), half / 2 + rr * np.sin(a)
            L = rng.uniform(*sp['L'])
            ang = np.arctan2(cy - half / 2, cx - half / 2) + rng.normal(0, 0.6)   # point outward
            c = np.array(sp['cols'][rng.integers(len(sp['cols']))], np.float32) * rng.uniform(0.85, 1.12)
            _stamp_leaf(cell, cx, cy, ang, L, L * sp['Wf'], c)
    # grass tuft
    cell = out[half:, half:]
    for _ in range(70):
        bx = half / 2 + rng.normal(0, half * 0.08)
        ang = rng.normal(0, 0.35)
        L = rng.uniform(half * 0.45, half * 0.9)
        c = np.array([0.27, 0.45, 0.15], np.float32) * rng.uniform(0.75, 1.2)
        _stamp_blade(cell, bx, half - 6, ang, L, rng.uniform(7, 12), c)
    # bleed colour into transparent pixels so mipmaps don't produce dark halos
    m = out[..., 3] > 0
    mean = out[m, :3].mean(0)
    out[~m, :3] = mean
    return np.clip(out[::-1], 0, 1).copy()


def flower_atlas(n=512, seed=141):
    """2x2 atlas of small flowering plants: red, yellow, white, pink. Rows bottom-up."""
    rng = np.random.default_rng(seed)
    out = np.zeros((n, n, 4), np.float32)
    half = n // 2
    petals = [(0.78, 0.12, 0.10), (0.95, 0.75, 0.15), (0.95, 0.94, 0.90), (0.85, 0.35, 0.55)]
    for i, pc in enumerate(petals):
        oy, ox = (i // 2) * half, (i % 2) * half
        cell = out[oy:oy + half, ox:ox + half]
        for _ in range(28):   # foliage
            bx = half / 2 + rng.normal(0, half * 0.12)
            _stamp_blade(cell, bx, half - 4, rng.normal(0, 0.6), rng.uniform(half * 0.3, half * 0.6), rng.uniform(10, 16),
                         np.array([0.2, 0.38, 0.13], np.float32) * rng.uniform(0.8, 1.15))
        for _ in range(9):    # flower heads
            fx = half / 2 + rng.normal(0, half * 0.16)
            fy = rng.uniform(half * 0.15, half * 0.5)
            pr = rng.uniform(12, 20)
            c = np.array(pc, np.float32) * rng.uniform(0.85, 1.05)
            for k in range(5):
                a = k * 2 * np.pi / 5 + rng.uniform(0, 1)
                _stamp_leaf(cell, fx, fy, a, pr, pr * 0.7, c, base_at_center=True, taper=0.6)
            yy, xx = np.mgrid[0:half, 0:half]
            ctr = (xx - fx) ** 2 + (yy - fy) ** 2 < (pr * 0.25) ** 2
            cell[ctr, :3] = (0.55, 0.40, 0.10)
            cell[ctr, 3] = 1
    m = out[..., 3] > 0
    out[~m, :3] = out[m, :3].mean(0)
    return np.clip(out[::-1], 0, 1).copy()
