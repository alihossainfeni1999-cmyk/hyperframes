"""Render a realistic transparent-body hero shot with Cycles (CPU).

Usage:
  blender -b -P hero_shot.py -- <models_dir> <out.png> [shot] [samples] [width] [height]
shot: "body" (full body), "heart" (close-up), "brain" (close-up)
Anatomy: BodyParts3D, (c) The Database Center for Life Science, CC BY-SA 2.1 Japan.
"""
import sys, math, os
import bpy
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
MODELS, OUT = argv[0], argv[1]
SHOT = argv[2] if len(argv) > 2 else 'body'
SAMPLES = int(argv[3]) if len(argv) > 3 else 64
W = int(argv[4]) if len(argv) > 4 else 1920
H = int(argv[5]) if len(argv) > 5 else 1080

bpy.ops.wm.read_factory_settings(use_empty=True)
try:
    bpy.ops.preferences.addon_enable(module='io_scene_gltf2')
except Exception as e:
    print('addon enable:', e)
scene = bpy.context.scene

# ---------- materials ----------
def principled(name, color, rough=0.45, sss=0.0, sss_radius=(1, 0.2, 0.1), transmission=0.0, alpha=1.0, emission=None, ior=1.45, coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    def setin(names, v):
        for n in names:
            if n in b.inputs:
                b.inputs[n].default_value = v
                return
    setin(['Subsurface Weight', 'Subsurface'], sss)
    if 'Subsurface Radius' in b.inputs:
        b.inputs['Subsurface Radius'].default_value = sss_radius
    setin(['Transmission Weight', 'Transmission'], transmission)
    setin(['IOR'], ior)
    setin(['Coat Weight', 'Clearcoat'], coat)
    b.inputs['Alpha'].default_value = alpha
    if emission:
        setin(['Emission Color', 'Emission'], (*emission[0], 1))
        setin(['Emission Strength'], emission[1])
    if alpha < 1:
        try:
            m.blend_method = 'BLEND'
        except Exception:
            pass
    return m

def glass_skin():
    """Thin clear shell: mix of transparent + glossy + fresnel-driven cyan glow."""
    m = bpy.data.materials.new('GlassSkin')
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    transp = nt.nodes.new('ShaderNodeBsdfTransparent')
    gloss = nt.nodes.new('ShaderNodeBsdfGlossy')
    gloss.inputs['Roughness'].default_value = 0.08
    gloss.inputs['Color'].default_value = (0.75, 0.9, 1.0, 1)
    emit = nt.nodes.new('ShaderNodeEmission')
    emit.inputs['Color'].default_value = (0.35, 0.75, 1.0, 1)
    emit.inputs['Strength'].default_value = 1.6
    lw = nt.nodes.new('ShaderNodeLayerWeight')
    lw.inputs['Blend'].default_value = 0.55
    # glow only at grazing angles
    pw = nt.nodes.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 2.2
    nt.links.new(lw.outputs['Facing'], pw.inputs[0])
    add = nt.nodes.new('ShaderNodeAddShader')
    nt.links.new(transp.outputs[0], add.inputs[0])
    mix_e = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(pw.outputs[0], mix_e.inputs[0])
    nt.links.new(gloss.outputs[0], mix_e.inputs[1])
    nt.links.new(emit.outputs[0], mix_e.inputs[2])
    mix_t = nt.nodes.new('ShaderNodeMixShader')
    fac = nt.nodes.new('ShaderNodeMath'); fac.operation = 'MULTIPLY'; fac.inputs[1].default_value = 0.85
    nt.links.new(pw.outputs[0], fac.inputs[0])
    nt.links.new(fac.outputs[0], mix_t.inputs[0])
    nt.links.new(transp.outputs[0], mix_t.inputs[1])
    nt.links.new(mix_e.outputs[0], mix_t.inputs[2])
    nt.links.new(mix_t.outputs[0], out.inputs['Surface'])
    try:
        m.blend_method = 'BLEND'
    except Exception:
        pass
    return m

MATS = {
    'skin': glass_skin(),
    'skeleton': principled('Bone', (0.86, 0.80, 0.68), rough=0.5, alpha=0.35),
    'heart': principled('Heart', (0.45, 0.02, 0.03), rough=0.3, sss=0.15, coat=0.6, emission=((1.0, 0.08, 0.08), 0.15)),
    'lungs': principled('Lungs', (0.85, 0.42, 0.48), rough=0.55, sss=0.2, alpha=0.75),
    'trachea': principled('Trachea', (0.8, 0.55, 0.55), rough=0.5, sss=0.2),
    'brain': principled('Brain', (0.86, 0.6, 0.62), rough=0.4, sss=0.25, coat=0.3),
    'liver': principled('Liver', (0.28, 0.05, 0.04), rough=0.3, sss=0.15, coat=0.5),
    'stomach': principled('Stomach', (0.85, 0.5, 0.42), rough=0.4, sss=0.25),
    'gut': principled('Gut', (0.88, 0.52, 0.45), rough=0.4, sss=0.25, coat=0.4),
    'kidneys': principled('Kidney', (0.38, 0.06, 0.06), rough=0.35, sss=0.15),
    'spleen': principled('Spleen', (0.32, 0.06, 0.14), rough=0.35, sss=0.15),
    'vessels': principled('Vessels', (0.6, 0.02, 0.03), rough=0.3, emission=((1.0, 0.1, 0.1), 0.4)),
    'eyes': principled('Eyes', (0.9, 0.9, 0.9), rough=0.15, coat=1.0),
}

# ---------- import (GLB: metres, Y up in glTF -> Blender converts to Z up) ----------
for name, mat in MATS.items():
    p = os.path.join(MODELS, name + '.glb')
    if not os.path.exists(p):
        continue
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=p)
    for o in set(bpy.data.objects) - before:
        if o.type == 'MESH':
            o.data.materials.clear()
            o.data.materials.append(mat)
            for poly in o.data.polygons:
                poly.use_smooth = True
            o.name = name

# ---------- world ----------
world = bpy.data.worlds.new('W'); scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes['Background']
bg.inputs['Color'].default_value = (0.006, 0.018, 0.04, 1)
bg.inputs['Strength'].default_value = 1.0

def area(name, loc, rot, size, energy, color):
    l = bpy.data.lights.new(name, 'AREA'); l.size = size; l.energy = energy; l.color = color
    o = bpy.data.objects.new(name, l); o.location = loc; o.rotation_euler = rot
    scene.collection.objects.link(o)
    return o

def look_at(obj, target):
    d = Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()

key = area('Key', (1.6, 2.2, 2.4), (0, 0, 0), 1.5, 450, (1.0, 0.95, 0.9)); look_at(key, (0, 0, 1.2))
rim = area('Rim', (-1.8, -1.8, 2.0), (0, 0, 0), 2.0, 700, (0.4, 0.7, 1.0)); look_at(rim, (0, 0, 1.2))
fill = area('Fill', (-2.0, 1.5, 0.8), (0, 0, 0), 2.0, 120, (0.5, 0.7, 1.0)); look_at(fill, (0, 0, 1.0))

# ---------- camera (glTF +Z forward becomes Blender -Y; body faces -Y) ----------
cam_d = bpy.data.cameras.new('Cam'); cam = bpy.data.objects.new('Cam', cam_d)
scene.collection.objects.link(cam); scene.camera = cam
cam_d.dof.use_dof = True
if SHOT == 'heart':
    cam.location = (0.35, -0.55, 1.33); target = (0.02, -0.03, 1.25); cam_d.lens = 60; cam_d.dof.aperture_fstop = 2.8
elif SHOT == 'brain':
    cam.location = (0.35, -0.55, 1.68); target = (0.0, 0.0, 1.58); cam_d.lens = 55; cam_d.dof.aperture_fstop = 3.5
else:
    cam.location = (0.9, -2.6, 1.15); target = (0.35, 0.0, 1.05); cam_d.lens = 45; cam_d.dof.aperture_fstop = 5.6
look_at(cam, target)
cam_d.dof.focus_distance = (Vector(target) - cam.location).length

# ---------- render settings ----------
scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = True
try:
    scene.cycles.denoiser = 'OPENIMAGEDENOISE'
except Exception:
    pass
scene.cycles.max_bounces = 6
scene.cycles.transparent_max_bounces = 16
scene.render.resolution_x = W
scene.render.resolution_y = H
scene.render.film_transparent = False
for vt in ('AgX', 'Filmic', 'Standard'):
    try:
        scene.view_settings.view_transform = vt
        break
    except Exception:
        pass
scene.render.image_settings.file_format = 'PNG'
scene.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print('WROTE', OUT)
