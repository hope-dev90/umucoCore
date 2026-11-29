"""All dimensions, colours, room and exhibit definitions for the Kandt House model.

Units are metres, in glTF/model space: X right, Y up, +Z = front of the house.
The origin is the centre of the ground plane; the lawn surface is y = 0.

Anything marked ASSUMPTION is not taken from plans or surveys of the real
building. README.md lists them all. Replace them when real data is available.
"""

# ---------------------------------------------------------------------------
# Output / quality
# ---------------------------------------------------------------------------
QUALITY = {
    'full': dict(tex_scale=1.0, ao_size=2048, ao_samples=128, jpeg=86),
    'fast': dict(tex_scale=0.25, ao_size=512, ao_samples=8, jpeg=75),   # for quick iteration
}

# ---------------------------------------------------------------------------
# Materials. tex: texture set from textures.py; tile: metres per texture repeat (u, v)
# factor: sRGB colour multiplied with the texture. All PBR metallic-roughness.
# ---------------------------------------------------------------------------
MATERIALS = {
    # Colours checked against 2020s photos of the museum (Wikimedia Commons, see README):
    # pink lime-washed walls, terracotta tiles, teal window and door joinery, brick piers.
    'plaster':       dict(tex='plaster', tile=(2.5, 2.5), rough=0.92, factor=(1.0, 0.79, 0.86)),
    'plaster_trim':  dict(tex='plaster', tile=(2.5, 2.5), rough=0.85, factor=(1.0, 0.93, 0.94)),
    'plaster_wall':  dict(tex='plaster', tile=(2.5, 2.5), rough=0.92),                    # garden wall stays off-white
    'roof_sheet':    dict(tex='roof', tile=(0.76, 0.76), rough=0.6, metal=0.15),   # earlier corrugated iron (kept for reference)
    'roof_tiles':    dict(tex='tiles', tile=(1.5, 2.0), rough=0.78),
    'brick':         dict(tex='brick', tile=(1.0, 1.0), rough=0.9),
    'paint_teal':    dict(color=(0.04, 0.50, 0.55), rough=0.45),
    'paint_grey':    dict(color=(0.42, 0.45, 0.47), rough=0.55),
    'timber':        dict(tex='timber', tile=(1.2, 1.2), rough=0.6),
    'timber_door':   dict(tex='timber', tile=(1.2, 1.2), rough=0.55, factor=(0.80, 0.72, 0.66)),
    'boards':        dict(tex='floor', tile=(2.1, 2.1), rough=0.7, factor=(0.85, 0.80, 0.74)),  # verandah ceiling, soffits
    'floorboards':   dict(tex='floor', tile=(2.1, 2.1), rough=0.45),
    'stone':         dict(tex='stone', tile=(1.6, 1.6), rough=0.9),
    'laterite':      dict(tex='laterite', tile=(2.2, 2.2), rough=1.0),
    'soil':          dict(tex='laterite', tile=(1.5, 1.5), rough=1.0, factor=(0.62, 0.55, 0.50)),
    'gravel':        dict(tex='gravel', tile=(1.2, 1.2), rough=0.95),
    'grass':         dict(tex='grass', tile=(3.2, 3.2), rough=0.95, vertex_color=True),
    'bark':          dict(tex='bark', tile=(0.9, 1.6), rough=0.95),
    'foliage':       dict(tex='foliage', rough=0.75, alpha='clip'),
    'flowers':       dict(tex='flowers', rough=0.7, alpha='clip'),
    'glass':         dict(color=(0.86, 0.92, 0.95), alpha=0.16, rough=0.04, blend=True),
    'metal_dark':    dict(color=(0.06, 0.06, 0.06), rough=0.38, metal=0.85),
    'brass':         dict(color=(0.78, 0.58, 0.28), rough=0.32, metal=1.0),
    'lamp_glow':     dict(color=(1.0, 0.93, 0.80), emission=(1.0, 0.82, 0.55), emission_strength=4.0, rough=0.5),
    'fabric_cream':  dict(tex='fabric', tile=(0.6, 0.6), rough=0.95, factor=(0.95, 0.90, 0.80)),
    'fabric_red':    dict(tex='fabric', tile=(0.6, 0.6), rough=0.95, factor=(0.62, 0.16, 0.12)),
    'fabric_green':  dict(tex='fabric', tile=(0.6, 0.6), rough=0.95, factor=(0.22, 0.36, 0.26)),
    'rug':           dict(tex='rug', rough=0.98),
    'panel':         dict(tex='panels', rough=0.7),
    'clay':          dict(color=(0.66, 0.60, 0.52), rough=0.85),     # neutral placeholder for specimens
    'backdrop':      dict(color=(0.42, 0.55, 0.60), rough=0.95),
    'paint_white':   dict(color=(0.92, 0.91, 0.88), rough=0.6),
}

# ---------------------------------------------------------------------------
# House body
# ---------------------------------------------------------------------------
HOUSE = dict(
    cx=0.0, cz=-2.0,          # centre of the house body (verandah extends to +Z)
    width=20.0,               # X, outer faces                        ASSUMPTION
    depth=11.0,               # Z, outer faces                        ASSUMPTION
    wall=0.45,                # exterior wall thickness (masonry)     ASSUMPTION
    floor=0.6,                # finished floor level above the garden ASSUMPTION
    wall_h=4.0,               # floor to wall top                     ASSUMPTION
    ceiling_h=3.7,            # floor to ceiling                      ASSUMPTION
    partition=0.25,           # interior wall thickness
    plinth_out=0.1,           # plinth projection beyond the wall
)

ROOF = dict(pitch_deg=22.0, overhang=0.7, thickness=0.14, fascia=0.24)          # hipped, low pitch (photos)

# Raised central block with its own hipped tile roof and one small window front and back.
# Measured off photographs against the back-window spacing (which matches OPENINGS['back']):
# width ~0.6 x the spacing of the second pair of back windows (9.2 m) -> 5.6 m; wall top
# ~2.6-2.9 m above the main wall top (2.9 used); windows ~1.1 x 0.85 m. No windows show on the short sides
# (the main roof covers most of them). Depth is not visible in any photo: ASSUMPTION.
UPPER = dict(width=5.6, depth=5.0, wall_top_above=2.9, wall=0.35, roof_pitch_deg=22.0, overhang=0.55,
             front_window=(1.1, 0.85), side_window=None)

CHIMNEY = dict(x=5.0, z=-4.8, sx=0.8, sz=0.6, above_ridge=0.6)                   # ASSUMPTION: position and size

WINDOW = dict(width=1.1, sill=0.95, head=2.9, frame=0.08)
ARCHED_WINDOWS = ('back',)                           # walls whose windows have round-arched heads (photos)
DOOR = dict(width=1.2, head=2.4)                     # interior doorways (wide enough to walk through)
ENTRANCE = dict(width=1.6, head=2.8)                 # double front door
BACK_DOOR = dict(width=1.2, head=2.6)

# Exterior openings, as offsets along each wall from the wall centre.
# Front/back walls run along X; side walls along Z (+ = towards the front).
OPENINGS = {
    'front': [('entrance', 0.0), ('window', -4.6), ('window', 4.6), ('window', -7.9), ('window', 7.9)],
    'back':  [('back_door', 0.0), ('window', -1.75), ('window', 1.75), ('window', -4.6), ('window', 4.6), ('window', -7.9), ('window', 7.9)],
    'left':  [('window', 2.6), ('window', -2.6)],
    'right': [('window', 2.6), ('window', -2.6)],
}

VERANDAH = dict(
    depth=3.0, posts=8, post=0.2, post_base=0.36, post_base_h=0.35,
    beam_w=0.2, beam_h=0.24, roof_drop=0.62, roof_pitch_deg=12.0, roof_overhang=0.4,
    steps=4, tread=0.34, step_width=3.0,
    pier=0.44, screen_base=0.65, entrance_bay=3,         # brick piers, glazed screens; bay index left open at the steps
)                                                        # front only; brick piers and glazed screens (photos)

# ---------------------------------------------------------------------------
# Interior: hall partitions at x = cx +- hall/2, cross walls at z = cz
# ---------------------------------------------------------------------------
HALL_WIDTH = 5.2                                         # ASSUMPTION: central hall plan

# Rooms: id, node name, title, (column, row). column: -1 west, 0 centre, 1 east. row: 1 front, -1 back.
ROOMS = [
    ('room_01_entrance_hall', 'Entrance hall', 0, 1,
     'Placeholder: reception and introduction to the museum and the house.'),
    ('room_02_geology', 'Geology of Rwanda', -1, 1,
     'Placeholder: rocks and minerals, volcanic and mining history.'),
    ('room_03_flora', 'Plants of Rwanda', -1, -1,
     'Placeholder: herbarium sheets, seeds and medicinal plants.'),
    ('room_04_fauna', 'Animals of Rwanda', 1, 1,
     'Placeholder: mounted specimens of mammals and birds.'),
    ('room_05_ecosystems', 'Ecosystems', 1, -1,
     'Placeholder: dioramas of wetland and montane forest habitats.'),
    ('room_06_kandt_history', 'Richard Kandt and early Kigali', 0, -1,
     'Placeholder: the house, its first resident and the founding of Kigali.'),
]

# Interior doors: node name, from room, to room, wall ('x' = partition running along Z at hall edge,
# 'z' = cross wall), offset (z for 'x' walls, x for 'z' walls), side (-1 west / +1 east for 'x' walls,
# column for 'z' walls).
INTERIOR_DOORS = [
    ('door_entrance_hall_geology', 'room_01_entrance_hall', 'room_02_geology', 'x', -1, 0.9),
    ('door_entrance_hall_fauna', 'room_01_entrance_hall', 'room_04_fauna', 'x', 1, 0.9),
    ('door_entrance_hall_kandt_history', 'room_01_entrance_hall', 'room_06_kandt_history', 'z', 0, 0.0),
    ('door_kandt_history_flora', 'room_06_kandt_history', 'room_03_flora', 'x', -1, -4.9),
    ('door_kandt_history_ecosystems', 'room_06_kandt_history', 'room_05_ecosystems', 'x', 1, -4.9),
    ('door_geology_flora', 'room_02_geology', 'room_03_flora', 'z', -1, -6.4),
    ('door_fauna_ecosystems', 'room_04_fauna', 'room_05_ecosystems', 'z', 1, 6.4),
]

# ---------------------------------------------------------------------------
# Garden
# ---------------------------------------------------------------------------
GARDEN = dict(
    size=(96.0, 84.0),        # ground plane incl. surroundings outside the wall
    wall_half=(28.0, 23.0),   # boundary wall centre lines at x = +-28, z = +-23   ASSUMPTION
    apron=1.1, path_w=2.6,
    wall_h=1.25, wall_t=0.3, gate_w=4.0, pillar=0.55, pillar_h=1.9,
)
# Trees: (x, z, species, scale, rotation_deg). ASSUMPTION: illustrative positions and species.
TREES = [
    (-18, -14, 'broad', 1.05, 10), (-21, 4, 'broad', 1.2, 70), (-15, 14, 'tall', 1.0, 140),
    (18, -13, 'broad', 1.15, 200), (21, 5, 'tall', 1.05, 250), (15, 15, 'broad', 1.0, 300),
    (-11, 17, 'broad', 0.85, 30), (11, 17, 'broad', 0.9, 120),
    (-9, -17, 'tall', 0.95, 80), (10, -18, 'broad', 1.1, 160), (1, -20, 'broad', 0.95, 220),
    (-25, -19, 'tall', 1.1, 20), (25, -19, 'tall', 1.0, 90), (-25, 19, 'tall', 0.95, 170), (25, 19, 'broad', 0.9, 260),
    # outside the wall, for context only
    (-36, 8, 'broad', 1.2, 15), (-38, -14, 'tall', 1.1, 50), (37, -6, 'broad', 1.3, 95), (39, 16, 'tall', 1.0, 140),
    (-14, -33, 'broad', 1.25, 185), (12, -34, 'tall', 1.15, 230), (-30, 31, 'broad', 1.1, 275), (31, 30, 'broad', 1.2, 320),
]
SHRUBS = [(-14.3, 3), (14.3, 3), (-14.3, -5.5), (14.3, -5.5), (-14.3, -9.6), (14.3, -9.6),
          (-10.5, 12.5), (10.5, 12.5), (-3.2, 20.5), (3.2, 20.5), (-17, -1), (17, -1), (-6, -11), (6, -11)]
# Flower beds: (x0, z0, x1, z1)
FLOWER_BEDS = [(-9.6, 7.7, -2.3, 8.9), (2.3, 7.7, 9.6, 8.9), (-7.5, 11.5, -2.4, 15.5), (2.4, 11.5, 7.5, 15.5)]
