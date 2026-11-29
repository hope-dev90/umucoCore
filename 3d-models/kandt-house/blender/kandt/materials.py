"""Texture baking-to-disk and Blender material creation."""
import os
import bpy
import numpy as np
from . import textures as T
from .config import MATERIALS

# texture set -> (generator, base size, has normal map, alpha)
TEXTURE_SETS = {
    'plaster':  (T.plaster, 2048, True, False),
    'roof':     (T.roof_sheet, 1024, True, False),
    'tiles':    (T.clay_tiles, 1024, True, False),
    'brick':    (T.brick, 1024, True, False),
    'timber':   (T.timber, 1024, True, False),
    'floor':    (T.floorboards, 2048, True, False),
    'stone':    (T.stone, 1024, True, False),
    'laterite': (T.laterite, 1024, True, False),
    'gravel':   (T.gravel, 1024, True, False),
    'grass':    (T.grass, 2048, True, False),
    'bark':     (T.bark, 512, True, False),
    'fabric':   (T.fabric, 512, True, False),
    'rug':      (T.rug, 1024, False, False),
    'panels':   (T.panels, 1024, False, False),
    'foliage':  (T.foliage_atlas, 1024, False, True),
    'flowers':  (T.flower_atlas, 512, False, True),
}


def _save(name, arr, folder, jpeg_quality, non_color=False):
    h, w = arr.shape[:2]
    alpha = arr.shape[2] == 4
    rgba = arr if alpha else np.concatenate([arr, np.ones((h, w, 1), np.float32)], -1)
    img = bpy.data.images.new(name + '_tmp', w, h, alpha=alpha)
    img.pixels.foreach_set(rgba.astype(np.float32).ravel())
    ext = 'png' if alpha else 'jpg'
    path = os.path.join(folder, f'{name}.{ext}')
    img.file_format = 'PNG' if alpha else 'JPEG'
    img.save(filepath=path, quality=jpeg_quality)
    bpy.data.images.remove(img)
    out = bpy.data.images.load(path)
    out.name = name
    if non_color:
        out.colorspace_settings.name = 'Non-Color'
    return out


def _override(override_dir, name, non_color=False):
    """Use a real photo/texture from textures/ if one exists for this slot."""
    if not override_dir:
        return None
    for ext in ('jpg', 'jpeg', 'png'):
        p = os.path.join(override_dir, f'{name}.{ext}')
        if os.path.exists(p):
            img = bpy.data.images.load(p)
            img.name = name
            if non_color:
                img.colorspace_settings.name = 'Non-Color'
            print(f'  texture {name}: override {p}')
            return img
    return None


def make_textures(folder, quality, override_dir=None):
    """Generate every texture set and return {set: {'color': img, 'normal': img|None}}.
    Files in `override_dir` named <set>_color / <set>_normal replace the generated ones."""
    os.makedirs(folder, exist_ok=True)
    out = {}
    for key, (fn, size, has_normal, alpha) in TEXTURE_SETS.items():
        oc, on = _override(override_dir, f'{key}_color'), _override(override_dir, f'{key}_normal', True)
        if oc is not None and (on is not None or not has_normal):
            out[key] = {'color': oc, 'normal': on}
            continue
        n = size if key in ('panels', 'foliage', 'flowers') else max(128, int(size * quality['tex_scale']))   # atlases use fixed pixel layouts
        res = fn(n)
        colr, nrm = (res if isinstance(res, tuple) else (res, None))
        entry = {'color': oc or _save(f'{key}_color', colr, folder, quality['jpeg'])}
        entry['normal'] = on or (_save(f'{key}_normal', nrm, folder, min(95, quality['jpeg'] + 6), non_color=True) if has_normal and nrm is not None else None)
        out[key] = entry
        print(f'  texture {key}: {n}px' + (' + normal' if entry['normal'] else ''))
    return out


def _gltf_output_group():
    g = bpy.data.node_groups.get('glTF Material Output')
    if g is None:
        g = bpy.data.node_groups.new('glTF Material Output', 'ShaderNodeTree')
        g.interface.new_socket('Occlusion', in_out='INPUT', socket_type='NodeSocketFloat')
    return g


def make_material(name, spec, tex):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes['Principled BSDF']
    bsdf.inputs['Roughness'].default_value = spec.get('rough', 0.8)
    bsdf.inputs['Metallic'].default_value = spec.get('metal', 0.0)
    color = spec.get('color')
    if color:
        bsdf.inputs['Base Color'].default_value = (*_lin(color), 1)
    m.use_backface_culling = True
    uv = nt.nodes.new('ShaderNodeUVMap')
    uv.uv_map = 'UVMap'
    if 'tex' in spec:
        ts = tex[spec['tex']]
        ti = nt.nodes.new('ShaderNodeTexImage')
        ti.image = ts['color']
        ti.name = 'base_tex'
        nt.links.new(uv.outputs[0], ti.inputs[0])
        src = ti.outputs['Color']
        if spec.get('factor') or spec.get('vertex_color'):
            mix = nt.nodes.new('ShaderNodeMix')
            mix.data_type = 'RGBA'
            mix.blend_type = 'MULTIPLY'
            mix.inputs['Factor'].default_value = 1.0
            nt.links.new(src, mix.inputs[6])
            if spec.get('vertex_color'):
                vc = nt.nodes.new('ShaderNodeVertexColor')
                vc.layer_name = 'Col'
                nt.links.new(vc.outputs['Color'], mix.inputs[7])
            else:
                mix.inputs[7].default_value = (*_lin(spec['factor']), 1)
            src = mix.outputs[2]
        nt.links.new(src, bsdf.inputs['Base Color'])
        if ts['normal'] is not None:
            tn = nt.nodes.new('ShaderNodeTexImage')
            tn.image = ts['normal']
            nt.links.new(uv.outputs[0], tn.inputs[0])
            nm = nt.nodes.new('ShaderNodeNormalMap')
            nm.uv_map = 'UVMap'
            nt.links.new(tn.outputs['Color'], nm.inputs['Color'])
            nt.links.new(nm.outputs['Normal'], bsdf.inputs['Normal'])
        if spec.get('alpha') == 'clip':
            r = nt.nodes.new('ShaderNodeMath')
            r.operation = 'ROUND'
            nt.links.new(ti.outputs['Alpha'], r.inputs[0])
            nt.links.new(r.outputs[0], bsdf.inputs['Alpha'])
            m.use_backface_culling = False
    if spec.get('blend'):
        bsdf.inputs['Alpha'].default_value = spec.get('alpha', 0.2)
        m.surface_render_method = 'BLENDED'
        m.use_backface_culling = False
    if spec.get('emission'):
        bsdf.inputs['Emission Color'].default_value = (*_lin(spec['emission']), 1)
        bsdf.inputs['Emission Strength'].default_value = spec.get('emission_strength', 1.0)
    return m


def _lin(c):
    """sRGB -> linear, matching what glTF stores in factors."""
    c = np.asarray(c, float)
    return tuple(np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4))


def make_materials(tex):
    return {name: make_material(name, spec, tex) for name, spec in MATERIALS.items()}


def tile_sizes():
    return {name: spec.get('tile', (1.0, 1.0)) for name, spec in MATERIALS.items()}


def add_occlusion(mat, ao_image):
    """Return a copy of `mat` that reads ambient occlusion from `ao_image` on UV map 'AO'."""
    m = mat.copy()
    m.name = f'{mat.name}__{ao_image.name}'
    nt = m.node_tree
    g = nt.nodes.new('ShaderNodeGroup')
    g.node_tree = _gltf_output_group()
    uv = nt.nodes.new('ShaderNodeUVMap')
    uv.uv_map = 'AO'
    ti = nt.nodes.new('ShaderNodeTexImage')
    ti.image = ao_image
    nt.links.new(uv.outputs[0], ti.inputs[0])
    sep = nt.nodes.new('ShaderNodeSeparateColor')
    nt.links.new(ti.outputs['Color'], sep.inputs[0])
    nt.links.new(sep.outputs[0], g.inputs[0])
    return m
