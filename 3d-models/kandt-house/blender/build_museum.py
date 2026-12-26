"""Builds assets/museum.glb with Blender in background mode.

  blender -b --factory-startup -P blender/build_museum.py -- [--fast] [--out assets/museum.glb] [--blend build/museum.blend]

or simply `npm run build` (see scripts/build.js). --fast uses small textures and a
quick AO bake for iteration; the default is the full-quality build.
"""
import os
import sys
import time
import json
import struct
import argparse

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)

import importlib
import kandt
from kandt import config, textures, geo, materials, house, interior, garden, bake
import utils.transport
import utils.session
for m in (config, textures, geo, materials, house, interior, garden, bake):
    importlib.reload(m)


class Ctx:
    pass


def main():
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument('--fast', action='store_true')
    ap.add_argument('--out', default=os.path.join(ROOT, 'assets', 'museum.glb'))
    ap.add_argument('--blend', default='')
    ap.add_argument('--no-bake', action='store_true')
    args = ap.parse_args(argv)
    q = config.QUALITY['fast' if args.fast else 'full']
    t0 = time.time()

    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.fps = 24
    scene.world = bpy.data.worlds.new('World')
    scene.unit_settings.system = 'METRIC'

    ctx = Ctx()
    ctx.col = scene.collection
    ctx.collision_boxes, ctx.collision_walls, ctx.instanced = [], [], []
    ctx.light_watts = 14.0          # exported as raw candela (see export_import_convert_lighting_mode)
    print('Textures')
    tex_dir = os.path.join(ROOT, 'build', 'textures')
    ctx.tex = materials.make_textures(tex_dir, q, os.path.join(ROOT, 'textures'))
    ctx.mats = materials.make_materials(ctx.tex)
    ctx.tiles = materials.tile_sizes()

    ctx.root = geo.empty('kandt_house_museum', collection=ctx.col)
    geo.set_extras(ctx.root, kind='site', title='Kandt House Museum (Richard Kandt Museum of Natural History), Kigali',
                   description='Stylised reconstruction for orientation. Not a measured survey; see README for assumptions.',
                   units='metres', up='+Y', front='+Z')
    print('House')
    h = house.build(ctx)
    print('Interior')
    interior.build(ctx, h['floors'])
    print('Garden')
    ctx.garden = geo.empty('garden', parent=ctx.root, collection=ctx.col)
    geo.set_extras(ctx.garden, kind='zone', title='Garden', description='Placeholder garden layout.')
    g = dict(ground=garden.ground(ctx), paths=garden.paths(ctx), beds=garden.flower_beds(ctx), wall=garden.boundary_wall(ctx))
    garden.vegetation(ctx)
    ctx.coll_grp = geo.empty('collision', parent=ctx.root, collection=ctx.col)
    geo.set_extras(ctx.coll_grp, kind='collision', description='Invisible simplified collision meshes. Do not render.')
    coll = garden.collision(ctx, h)
    garden.hotspots(ctx, h)

    if not args.no_bake:
        print('Ambient occlusion')
        hide = [o for o in bpy.data.objects if o.name.startswith('collision_') or (o.parent and o.parent.name == 'doors') or
                (o.parent and o.parent.parent and o.parent.parent.name == 'doors')]
        for o in hide:
            o.hide_render = True
        objs = {o.name: o for o in bpy.data.objects}
        ext = [objs[n] for n in ('house_exterior', 'windows', 'verandah', 'roof_structure', 'chimney')]
        intr = [objs[n] for n in ('interior_walls', 'door_frames', 'ceiling', 'window_curtains')]
        intr += [o for o in bpy.data.objects if o.type == 'MESH' and (o.name.startswith('room_') or o.name.startswith('exhibit_'))]
        gnd = [g['ground'], g['paths'], g['beds'], g['wall']]
        ao_dir = os.path.join(ROOT, 'build', 'ao')
        os.makedirs(ao_dir, exist_ok=True)
        S, N = q['ao_size'], q['ao_samples']
        bake.bake_group('exterior', ext, S, N, 2.2, ao_dir, 90)
        bake.bake_group('interior', intr, S, N, 1.4, ao_dir, 90)
        bake.bake_group('garden', gnd, S, N, 4.0, ao_dir, 90)
        for o in hide:
            if not o.name.startswith('collision_'):
                o.hide_render = False

    scene.frame_set(0)
    if args.blend:
        os.makedirs(os.path.dirname(args.blend), exist_ok=True)
        bpy.ops.wm.save_as_mainfile(filepath=args.blend)
    os.makedirs(os.path.dirname(args.out), exist_ok=True)
    print('Export')
    bpy.ops.export_scene.gltf(
        filepath=args.out, export_format='GLB', use_selection=False,
        export_extras=True, export_lights=True, export_import_convert_lighting_mode='RAW', export_gpu_instances=True, export_yup=True,
        export_animations=True, export_animation_mode='ACTIONS', export_merge_animation='NLA_TRACK',
        export_force_sampling=True, export_optimize_animation_size=True, export_anim_slide_to_zero=True,
        export_tangents=True, export_image_format='AUTO', export_vertex_color='MATERIAL',
        export_apply=True, export_texcoords=True, export_normals=True, export_unused_images=False,
    )
    report(args.out, time.time() - t0)


def report(path, secs):
    b = open(path, 'rb').read()
    n = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + n])
    acc = j['accessors']
    tri = 0
    mesh_tris = {}
    for mi, m in enumerate(j['meshes']):
        t = 0
        for p in m['primitives']:
            t += (acc[p['indices']]['count'] if 'indices' in p else acc[p['attributes']['POSITION']]['count']) // 3
        mesh_tris[mi] = t
    for nd in j['nodes']:
        if 'mesh' in nd:
            inst = nd.get('extensions', {}).get('EXT_mesh_gpu_instancing')
            k = acc[inst['attributes']['TRANSLATION']]['count'] if inst else 1
            tri += mesh_tris[nd['mesh']] * k
    views = j['bufferViews']
    print(f'\nWrote {path}: {len(b) / 1048576:.2f} MB in {secs:.0f}s')
    print(f'  rendered triangles (instances expanded, incl. collision): {tri}')
    print(f'  unique triangles in file: {sum(mesh_tris.values())}')
    print(f'  nodes {len(j["nodes"])}, meshes {len(j["meshes"])}, materials {len(j.get("materials", []))}, '
          f'animations {len(j.get("animations", []))}, lights {len(j.get("extensions", {}).get("KHR_lights_punctual", {}).get("lights", []))}')
    img_bytes = 0
    for im in j.get('images', []):
        sz = views[im['bufferView']]['byteLength']
        img_bytes += sz
        print(f'  image {im["name"]:<18} {im["mimeType"]:<11} {sz / 1024:7.0f} KB')
    print(f'  images total {img_bytes / 1048576:.2f} MB')
    if j.get('extensions', {}).get('KHR_lights_punctual'):
        print('  light 0:', j['extensions']['KHR_lights_punctual']['lights'][0])


main()
