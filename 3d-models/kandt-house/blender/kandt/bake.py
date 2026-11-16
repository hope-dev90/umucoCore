"""Ambient-occlusion baking into lightmap atlases (UV map 'AO' = glTF TEXCOORD_1)."""
import math
import os
import bpy
import numpy as np
from .materials import add_occlusion
from .config import MATERIALS

SKIP_AO = {name for name, s in MATERIALS.items() if s.get('blend') or s.get('alpha') == 'clip' or s.get('emission')}


def _unwrap(objs):
    for o in objs:
        me = o.data
        if 'AO' not in me.uv_layers:
            me.uv_layers.new(name='AO')
        me.uv_layers.active = me.uv_layers['AO']
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.0, area_weight=0.0, correct_aspect=True, scale_to_bounds=False)
    bpy.ops.uv.pack_islands(rotate=True, margin_method='FRACTION', margin=0.004, shape_method='CONCAVE')
    bpy.ops.object.mode_set(mode='OBJECT')


def bake_group(name, objs, size, samples, distance, folder, jpeg):
    objs = [o for o in objs if o is not None and o.type == 'MESH']
    print(f'  AO bake {name}: {len(objs)} objects, {size}px, {samples} samples, distance {distance} m')
    _unwrap(objs)
    img = bpy.data.images.new(f'ao_{name}_tmp', size, size, alpha=False)
    img.colorspace_settings.name = 'Non-Color'
    tmp_nodes = []
    for m in {s.material for o in objs for s in o.material_slots if s.material}:
        n = m.node_tree.nodes.new('ShaderNodeTexImage')
        n.image = img
        m.node_tree.nodes.active = n
        tmp_nodes.append((m, n))
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.device = 'CPU'
    scene.cycles.samples = samples
    scene.world.light_settings.distance = distance
    bpy.ops.object.bake(type='AO', margin=12, margin_type='EXTEND', use_clear=True)
    for m, n in tmp_nodes:
        m.node_tree.nodes.remove(n)
    # light denoise and contrast shaping, then save as JPEG
    px = np.array(img.pixels[:], np.float32).reshape(size, size, 4)
    ao = px[..., 0]
    for _ in range(1 if size <= 1024 else 2):
        ao = (ao + np.roll(ao, 1, 0) + np.roll(ao, -1, 0) + np.roll(ao, 1, 1) + np.roll(ao, -1, 1)) / 5
    ao = np.clip(0.08 + 0.92 * ao, 0, 1) ** 1.15
    px[..., 0] = px[..., 1] = px[..., 2] = ao
    px[..., 3] = 1
    img.pixels.foreach_set(px.ravel())
    path = os.path.join(folder, f'ao_{name}.jpg')
    img.file_format = 'JPEG'
    img.save(filepath=path, quality=jpeg)
    bpy.data.images.remove(img)
    out = bpy.data.images.load(path)
    out.name = f'ao_{name}'
    out.colorspace_settings.name = 'Non-Color'
    # swap in materials that read the occlusion map
    cache = {}
    for o in objs:
        for slot in o.material_slots:
            m = slot.material
            if m is None or m.name in SKIP_AO:
                continue
            if m.name not in cache:
                cache[m.name] = add_occlusion(m, out)
            slot.link = 'DATA'
            slot.material = cache[m.name]
        o.data.uv_layers.active = o.data.uv_layers['UVMap']
        o.data.uv_layers['UVMap'].active_render = True
    return out
