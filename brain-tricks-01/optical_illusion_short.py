"""
Factomind 3D | Science & Facts — "Which Circle Is Bigger? Your Brain Might Trick You"
Ebbinghaus illusion YouTube Short: 22 s, 1080x1920, 30 fps.

Pure Blender Python (built-in assets only: primitive meshes, built-in font, Cycles/EEVEE).
Tested with Blender 4.0+ (also works on 4.1–4.4 / 5.x).

Run (Windows PowerShell):
  & "C:\\Program Files\\Blender Foundation\\Blender 4.2\\blender.exe" -b -P optical_illusion_short.py -- --render
Options after "--":
  --render            render the MP4 (otherwise only builds + verifies + saves .blend)
  --out DIR           output folder (default: folder of this script)
  --engine EEVEE      use EEVEE (fast on a GPU) instead of CYCLES
  --samples N         Cycles samples (default 32)
  --preview           render a fast 540x960 preview
"""
import bpy, bmesh, math, os, sys, struct, wave
from mathutils import Vector

# ---------------------------------------------------------------- options
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def opt(name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default
DO_RENDER = '--render' in argv
PREVIEW = '--preview' in argv
OUT = os.path.abspath(opt('--out', os.path.dirname(os.path.abspath(__file__))))
ENGINE = opt('--engine', 'CYCLES').upper()
SAMPLES = int(opt('--samples', 32))
os.makedirs(OUT, exist_ok=True)

FPS = 30
DURATION = 22.0
F = lambda sec: int(round(sec * FPS)) + 1  # Blender frames start at 1

# ---------------------------------------------------------------- layout (scene units)
# Orthographic top view: visible area = 9 x 16 units (matches 1080 x 1920, 120 px per unit).
FRAME_W, FRAME_H = 9.0, 16.0
CENTER_R = 0.55          # orange disc radius (both identical)
DISC_H = 0.12            # disc thickness (both identical)
GROUP_Y = 2.3            # vertical position of both groups (upper-middle, above the Shorts side buttons)
A_X, B_X = -2.70, 2.05   # group centres
A_RING = dict(count=8, radius=0.20, dist=0.92)    # small surrounding discs
B_RING = dict(count=6, radius=0.70, dist=1.48)    # large surrounding discs
MEET_X = (A_X + B_X) / 2.0

# ---------------------------------------------------------------- timeline (seconds)
T = dict(
    q_on=0.0, q_off=4.8,          # "Which orange circle looks bigger?"
    blue_fade_out=(5.0, 6.0),     # surrounds disappear
    slide=(6.0, 8.0),             # centres slide together
    click=8.0,                    # perfect alignment -> click
    same_on=8.0, same_off=9.3,    # "EXACT SAME SIZE"
    back=(9.3, 11.0),             # centres return
    fadeA=(11.0, 11.8), fadeB=(11.9, 12.7),
    c2_on=9.4, c2_off=14.4,       # explanation caption
    c3_on=14.4, c3_off=18.0,      # "EBBINGHAUS ILLUSION"
    c4_on=18.0, c4_off=22.0,      # closing question
)

# ---------------------------------------------------------------- reset scene
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.name = 'IllusionShort'
scene.render.fps = FPS
scene.frame_start = 1
scene.frame_end = int(DURATION * FPS)  # 660 frames
scene.render.resolution_x = 540 if PREVIEW else 1080
scene.render.resolution_y = 960 if PREVIEW else 1920
scene.render.resolution_percentage = 100

# ---------------------------------------------------------------- materials
def mat_principled(name, rgb, rough=0.35, emit=0.0, coat=0.0, alpha_anim=False):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = (*rgb, 1)
    bsdf.inputs['Roughness'].default_value = rough
    for key in ('Coat Weight', 'Clearcoat'):
        if key in bsdf.inputs:
            bsdf.inputs[key].default_value = coat
            break
    for key in ('Emission Color', 'Emission'):
        if key in bsdf.inputs:
            bsdf.inputs[key].default_value = (*rgb, 1)
            break
    if 'Emission Strength' in bsdf.inputs:
        bsdf.inputs['Emission Strength'].default_value = emit
    if alpha_anim:
        out = nt.nodes['Material Output']
        tr = nt.nodes.new('ShaderNodeBsdfTransparent')
        mix = nt.nodes.new('ShaderNodeMixShader')
        mix.name = 'FADE'
        mix.inputs['Fac'].default_value = 1.0      # 1 = fully visible
        nt.links.new(tr.outputs[0], mix.inputs[1])
        nt.links.new(bsdf.outputs[0], mix.inputs[2])
        nt.links.new(mix.outputs[0], out.inputs['Surface'])
        try:
            m.blend_method = 'BLEND'
        except Exception:
            pass
    return m

def mat_emit(name, rgb, strength=1.0, alpha_anim=True):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    em = nt.nodes.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = (*rgb, 1)
    em.inputs['Strength'].default_value = strength
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    mix = nt.nodes.new('ShaderNodeMixShader')
    mix.name = 'FADE'
    mix.inputs['Fac'].default_value = 1.0
    nt.links.new(tr.outputs[0], mix.inputs[1])
    nt.links.new(em.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs['Surface'])
    try:
        m.blend_method = 'BLEND'
    except Exception:
        pass
    return m

def fade_key(mat, frame, value):
    s = mat.node_tree.nodes['FADE'].inputs['Fac']
    s.default_value = value
    s.keyframe_insert('default_value', frame=frame)

ORANGE = (1.0, 0.36, 0.02)
BLUE = (0.16, 0.30, 0.52)
NAVY = (0.012, 0.025, 0.07)
m_orange = mat_principled('Orange', ORANGE, rough=0.28, emit=0.35, coat=0.6)
m_blueA = mat_principled('BlueA', BLUE, rough=0.45, emit=0.08, alpha_anim=True)
m_blueB = mat_principled('BlueB', BLUE, rough=0.45, emit=0.08, alpha_anim=True)
m_bg = mat_principled('Navy', NAVY, rough=0.8)

# ---------------------------------------------------------------- geometry
def disc_mesh(name, radius):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=128,
                          radius1=radius, radius2=radius, depth=DISC_H)
    bmesh.ops.translate(bm, verts=bm.verts, vec=(0, 0, DISC_H / 2))  # sits on z=0
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    return me

def add_obj(name, mesh, loc, mat):
    o = bpy.data.objects.new(name, mesh)
    o.location = loc
    scene.collection.objects.link(o)
    if not o.data.materials:
        o.data.materials.append(mat)
    bev = o.modifiers.new('Bevel', 'BEVEL')       # soft rounded edge -> subtle 3D depth
    bev.width = 0.035
    bev.segments = 4
    bev.limit_method = 'ANGLE'
    o.visible_shadow = False
    return o

SHADOW_MATS = {}
def shadow_mat(key):
    if key in SHADOW_MATS:
        return SHADOW_MATS[key]
    m = bpy.data.materials.new(f'Shadow_{key}')
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (0, 0, 0, 1)
    tc = nt.nodes.new('ShaderNodeTexCoord')
    grad = nt.nodes.new('ShaderNodeTexGradient'); grad.gradient_type = 'SPHERICAL'
    mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.0, 1.0, 1.0)
    mul = nt.nodes.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = 0.75
    fade = nt.nodes.new('ShaderNodeMath'); fade.operation = 'MULTIPLY'; fade.name = 'SHADOW_FADE'; fade.inputs[1].default_value = 1.0
    mix = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    nt.links.new(mp.outputs['Vector'], grad.inputs['Vector'])
    nt.links.new(grad.outputs['Fac'], mul.inputs[0])
    nt.links.new(mul.outputs[0], fade.inputs[0])
    nt.links.new(fade.outputs[0], mix.inputs['Fac'])
    nt.links.new(tr.outputs[0], mix.inputs[1])
    nt.links.new(em.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs['Surface'])
    try:
        m.blend_method = 'BLEND'
    except Exception:
        pass
    SHADOW_MATS[key] = m
    return m

def add_shadow(parent, radius, key):
    me = bpy.data.meshes.new(parent.name + '_shadowmesh')
    bm = bmesh.new()
    bmesh.ops.create_circle(bm, cap_ends=True, segments=96, radius=radius * 1.45)
    bm.to_mesh(me); bm.free()
    sh = bpy.data.objects.new(parent.name + '_shadow', me)
    sh.parent = parent
    sh.location = (0.07, -0.09, -0.005 - parent.location.z)   # light from top-left
    sh.scale = (1 / 1.45 * 1.25, 1 / 1.45 * 1.25, 1)
    me.materials.append(shadow_mat(key))
    sh.visible_shadow = False
    scene.collection.objects.link(sh)
    return sh

# One shared mesh for BOTH orange discs -> guaranteed identical size/shape.
orange_mesh = disc_mesh('OrangeDisc', CENTER_R)
orange_mesh.materials.append(m_orange)
discA = add_obj('Orange_A', orange_mesh, (A_X, GROUP_Y, 0), m_orange)
discB = add_obj('Orange_B', orange_mesh, (B_X, GROUP_Y, 0), m_orange)

small_mesh = disc_mesh('BlueSmall', A_RING['radius']); small_mesh.materials.append(m_blueA)
large_mesh = disc_mesh('BlueLarge', B_RING['radius']); large_mesh.materials.append(m_blueB)
blue_objs = []
for gx, ring, mesh in ((A_X, A_RING, small_mesh), (B_X, B_RING, large_mesh)):
    for k in range(ring['count']):
        a = 2 * math.pi * k / ring['count'] + math.pi / 2
        o = add_obj(f'Blue_{"A" if mesh is small_mesh else "B"}_{k}', mesh,
                    (gx + math.cos(a) * ring['dist'], GROUP_Y + math.sin(a) * ring['dist'], -0.03), None)  # slightly lower: never coplanar with the orange discs
        blue_objs.append(o)

for o in (discA, discB):
    add_shadow(o, CENTER_R, 'orange')
for o in blue_objs:
    add_shadow(o, A_RING['radius'] if '_A_' in o.name else B_RING['radius'], 'blueA' if '_A_' in o.name else 'blueB')

# background plane
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, -0.01))
bg = bpy.context.active_object
bg.name = 'Background'
bg.scale = (FRAME_W * 1.6, FRAME_H * 1.3, 1)
m_bg = bpy.data.materials.new('NavyGradient')
m_bg.use_nodes = True
nt = m_bg.node_tree
for n in list(nt.nodes):
    nt.nodes.remove(n)
out = nt.nodes.new('ShaderNodeOutputMaterial')
em = nt.nodes.new('ShaderNodeEmission')
ramp = nt.nodes.new('ShaderNodeValToRGB')
grad = nt.nodes.new('ShaderNodeTexGradient')
grad.gradient_type = 'SPHERICAL'
tc = nt.nodes.new('ShaderNodeTexCoord')
mp = nt.nodes.new('ShaderNodeMapping')
mp.inputs['Location'].default_value = (0.5, 0.62, 0)   # glow centred behind the discs
mp.inputs['Scale'].default_value = (1.6, 0.9, 1)
ramp.color_ramp.elements[0].color = (0.004, 0.009, 0.03, 1)
ramp.color_ramp.elements[1].color = (0.035, 0.07, 0.17, 1)
nt.links.new(tc.outputs['UV'], mp.inputs['Vector'])
nt.links.new(mp.outputs['Vector'], grad.inputs['Vector'])
nt.links.new(grad.outputs['Fac'], ramp.inputs['Fac'])
nt.links.new(ramp.outputs['Color'], em.inputs['Color'])
nt.links.new(em.outputs[0], out.inputs['Surface'])
bg.data.materials.append(m_bg)
bg.visible_shadow = False

# ---------------------------------------------------------------- text (built-in font)
def make_text(name, body, loc, size, mat, outline_mat=None, align='CENTER'):
    cu = bpy.data.curves.new(name, 'FONT')
    cu.body = body
    cu.size = size
    cu.align_x = align
    cu.align_y = 'CENTER'
    cu.offset = 0.0
    cu.extrude = 0.0
    o = bpy.data.objects.new(name, cu)
    o.location = loc
    o.data.materials.append(mat)
    scene.collection.objects.link(o)
    if outline_mat:            # dark outline behind white text for readability
        cu2 = cu.copy()
        cu2.offset = 0.045        # outline only (keeps letter shapes clean)
        o2 = bpy.data.objects.new(name + '_outline', cu2)
        o2.location = (loc[0], loc[1], loc[2] - 0.02)
        o2.data.materials.clear()
        o2.data.materials.append(outline_mat)
        scene.collection.objects.link(o2)
        o2.visible_shadow = False
    o.visible_shadow = False
    return o

CAP_Z = [0.6]
def caption(name, body, y, size, on, off, color=(1, 1, 1)):
    mt = mat_emit(f'M_{name}', color, 1.6)
    CAP_Z[0] += 0.07                      # every caption on its own depth (no coplanar overlap)
    t = make_text(name, body, (CAPTION_X, y, CAP_Z[0]), size, mt)
    # fully hide while invisible (cleaner + faster renders)
    def vis(frame, hidden):
        t.hide_render = hidden
        t.keyframe_insert('hide_render', frame=frame)
    vis(1, on > 0)
    if on > 0:
        vis(max(1, F(on) - 4), False)
    if off < DURATION:
        vis(F(off) + 1, True)
    for m in (mt,):
        fade_key(m, max(1, F(on) - 4), 0.0 if on > 0 else 1.0)
        fade_key(m, F(on), 1.0)
        fade_key(m, F(off) - 4, 1.0)
        fade_key(m, F(off), 0.0 if off < DURATION else 1.0)
    return t

CAPTION_X = -0.35   # slightly left of centre: clear of the right-side Shorts buttons
WHITE = (1, 1, 1)
YELLOW = (1.0, 0.82, 0.1)

# Labels A / B above the groups
m_lab = mat_emit('M_labels', WHITE, 1.4, alpha_anim=True)
m_lab_ol = mat_emit('M_labels_ol', (0, 0, 0), 1.0, alpha_anim=True)
labA = make_text('Label_A', 'A', (A_X, GROUP_Y + 2.7, 0.6), 0.95, m_lab)
labB = make_text('Label_B', 'B', (B_X, GROUP_Y + 2.7, 0.6), 0.95, m_lab)
for m in (m_lab, m_lab_ol):   # labels hide while the discs travel, return afterwards
    fade_key(m, F(5.0), 1.0); fade_key(m, F(5.6), 0.0); fade_key(m, F(11.0), 0.0); fade_key(m, F(11.6), 1.0)

# Brand line at the top
m_brand = mat_emit('M_brand', WHITE, 1.2)
make_text('Brand', 'FACTOMIND 3D', (0, 7.15, 0.6), 0.42, m_brand)
m_brand2 = mat_emit('M_brand2', (1.0, 0.62, 0.15), 1.2)
make_text('Brand2', 'SCIENCE & FACTS', (0, 6.62, 0.6), 0.26, m_brand2)

# Captions (lower-middle; bottom 20 % and right ~15 % kept free for Shorts UI)
caption('Cap_Q', 'Which orange circle\nlooks bigger?', -2.3, 0.66, T['q_on'], T['q_off'])
caption('Cap_Same', 'EXACT SAME SIZE', -2.1, 0.8, T['same_on'], T['same_off'], YELLOW)
caption('Cap_Expl', 'The circles around them\nchange how big each\ncenter looks', -2.4, 0.58, T['c2_on'], T['c2_off'])
caption('Cap_Name', 'This is called the\nEBBINGHAUS\nILLUSION', -2.35, 0.66, T['c3_on'], T['c3_off'], YELLOW)
caption('Cap_End', 'Now that you know,\ndoes one still\nlook bigger?', -2.4, 0.62, T['c4_on'], T['c4_off'])

# ---------------------------------------------------------------- animation
def key_loc(o, frame, x):
    o.location.x = x
    o.keyframe_insert('location', index=0, frame=frame)

for o, home in ((discA, A_X), (discB, B_X)):
    key_loc(o, F(T['slide'][0]), home)
    key_loc(o, F(T['slide'][1]), MEET_X)       # perfect overlap
    key_loc(o, F(T['back'][0]), MEET_X)        # hold
    key_loc(o, F(T['back'][1]), home)

# fully remove the faded-out blue discs (and their shadows) while the orange discs travel
for o in blue_objs:
    for fr, hidden in ((1, False), (F(T['blue_fade_out'][1]) + 1, True), (F(T['fadeA'][0]) - 1, False)):
        o.hide_render = hidden
        o.keyframe_insert('hide_render', frame=fr)
        for ch in o.children:
            ch.hide_render = hidden
            ch.keyframe_insert('hide_render', frame=fr)
for m, (a, b) in ((m_blueA, T['blue_fade_out']), (m_blueB, T['blue_fade_out'])):
    fade_key(m, F(a), 1.0); fade_key(m, F(b), 0.0)
fade_key(m_blueA, F(T['fadeA'][0]), 0.0); fade_key(m_blueA, F(T['fadeA'][1]), 1.0)
def shadow_fade(key, frame, v):
    i = SHADOW_MATS[key].node_tree.nodes['SHADOW_FADE'].inputs[1]
    i.default_value = v
    i.keyframe_insert('default_value', frame=frame)
for k in ('blueA', 'blueB'):
    shadow_fade(k, F(T['blue_fade_out'][0]), 1.0); shadow_fade(k, F(T['blue_fade_out'][1]), 0.0)
shadow_fade('blueA', F(T['fadeA'][0]), 0.0); shadow_fade('blueA', F(T['fadeA'][1]), 1.0)
shadow_fade('blueB', F(T['fadeB'][0]), 0.0); shadow_fade('blueB', F(T['fadeB'][1]), 1.0)
fade_key(m_blueB, F(T['fadeB'][0]), 0.0); fade_key(m_blueB, F(T['fadeB'][1]), 1.0)

# smooth easing on every curve
for ad in [o.animation_data for o in bpy.data.objects if o.animation_data] + \
          [m.node_tree.animation_data for m in bpy.data.materials if m.node_tree and m.node_tree.animation_data]:
    if ad and ad.action:
        for fc in ad.action.fcurves:
            for kp in fc.keyframe_points:
                kp.interpolation = 'BEZIER'
                kp.easing = 'EASE_IN_OUT'

# alignment flash ring (thin white ring that pops when the discs match)
m_ring = mat_emit('M_ring', WHITE, 2.5)
bpy.ops.mesh.primitive_torus_add(major_radius=CENTER_R + 0.07, minor_radius=0.025,
                                 major_segments=128, minor_segments=8,
                                 location=(MEET_X, GROUP_Y, DISC_H + 0.03))
ring = bpy.context.active_object
ring.name = 'FlashRing'
ring.data.materials.append(m_ring)
fade_key(m_ring, F(T['click']) - 2, 0.0)
fade_key(m_ring, F(T['click']), 1.0)
fade_key(m_ring, F(T['click']) + 20, 0.0)
fade_key(m_ring, 1, 0.0)

# ---------------------------------------------------------------- camera & lights
cam_data = bpy.data.cameras.new('Cam')
cam_data.type = 'ORTHO'
cam_data.ortho_scale = FRAME_H          # vertical frame -> larger dimension = 16 units
cam_data.sensor_fit = 'AUTO'
cam = bpy.data.objects.new('Cam', cam_data)
cam.location = (0, 0, 20)
cam.rotation_euler = (0, 0, 0)          # straight down
scene.collection.objects.link(cam)
scene.camera = cam

def area(name, loc, size, energy, rot):
    L = bpy.data.lights.new(name, 'AREA')
    L.size = size
    L.energy = energy
    o = bpy.data.objects.new(name, L)
    o.location = loc
    o.rotation_euler = rot
    scene.collection.objects.link(o)
key = area('Key', (-4, 6, 9), 6, 900, (math.radians(-30), math.radians(-20), 0))
fill = area('Fill', (5, -6, 10), 10, 300, (math.radians(25), math.radians(20), 0))

world = bpy.data.worlds.new('World')
scene.world = world
world.use_nodes = True
world.node_tree.nodes['Background'].inputs['Color'].default_value = (*NAVY, 1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.25

# ---------------------------------------------------------------- render settings
if ENGINE == 'EEVEE':
    for e in ('BLENDER_EEVEE_NEXT', 'BLENDER_EEVEE'):
        try:
            scene.render.engine = e
            break
        except Exception:
            pass
else:
    scene.render.engine = 'CYCLES'
    scene.cycles.device = 'CPU'
    scene.cycles.samples = SAMPLES
    scene.cycles.max_bounces = 2
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.02
    scene.cycles.transparent_max_bounces = 8
    # official Blender builds include OpenImageDenoise; some Linux distro builds do not
    has_oidn = bool(getattr(bpy.app.build_options, 'openimagedenoise', False))
    scene.cycles.use_denoising = has_oidn
    if has_oidn:
        scene.cycles.denoiser = 'OPENIMAGEDENOISE'
    else:
        scene.cycles.samples = max(SAMPLES, 48)   # no denoiser -> a few more samples
for vt in ('Standard',):
    try:
        scene.view_settings.view_transform = vt
    except Exception:
        pass

# ---------------------------------------------------------------- click sound (generated, no assets)
click_path = os.path.join(OUT, 'click.wav')
with wave.open(click_path, 'w') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(48000)
    n = int(0.09 * 48000)
    frames = bytearray()
    for i in range(n):
        t = i / 48000
        v = (0.55 * math.sin(2 * math.pi * 1900 * t) + 0.35 * math.sin(2 * math.pi * 3100 * t)) * math.exp(-t * 70)
        v += 0.25 * math.sin(2 * math.pi * 180 * t) * math.exp(-t * 40)
        frames += struct.pack('<h', int(max(-1, min(1, v)) * 30000))
    w.writeframes(bytes(frames))
scene.sequence_editor_create()
snd = scene.sequence_editor.sequences.new_sound('Click', click_path, channel=1, frame_start=F(T['click']))
snd.volume = 0.8

# ---------------------------------------------------------------- verification
from bpy_extras.object_utils import world_to_camera_view
problems = []
if discA.data is not discB.data:
    problems.append('orange discs do not share one mesh')
if tuple(discA.scale) != tuple(discB.scale) or discA.location.z != discB.location.z:
    problems.append('orange discs differ in scale or height')
for fc in (discA.animation_data.action.fcurves):
    if fc.data_path != 'location':
        problems.append(f'disc A animates {fc.data_path} (only location allowed)')
scene.frame_set(F(T['click']))
if (discA.matrix_world.translation - discB.matrix_world.translation).length > 1e-6:
    problems.append('orange discs do not overlap exactly at the click')
overlap_err = (discA.matrix_world.translation - discB.matrix_world.translation).length

def inside(objs, frame, margin_x=0.02, margin_y=0.02, safe_right=None, safe_bottom=None):
    scene.frame_set(frame)
    dg = bpy.context.evaluated_depsgraph_get()
    for o in objs:
        oe = o.evaluated_get(dg)
        for c in oe.bound_box:
            p = world_to_camera_view(scene, cam, oe.matrix_world @ Vector(c))
            if not (margin_x <= p.x <= 1 - margin_x and margin_y <= p.y <= 1 - margin_y):
                problems.append(f'{o.name} leaves the frame at frame {frame} ({p.x:.3f},{p.y:.3f})')
                return
            if safe_right is not None and p.x > safe_right:
                problems.append(f'{o.name} enters the right-side Shorts controls ({p.x:.3f})')
                return
            if safe_bottom is not None and p.y < safe_bottom:
                problems.append(f'{o.name} enters the bottom Shorts UI ({p.y:.3f})')
                return

for fr in (1, F(5.5), F(7.0), F(8.0), F(10.0), F(13.0), scene.frame_end):
    inside([discA, discB] + blue_objs, fr)
caps = [o for o in scene.objects if o.name.startswith('Cap_') and not o.name.endswith('_outline')]
inside(caps, 1, safe_right=0.86, safe_bottom=0.22)

report = [
    f'Shared mesh for both orange discs: {discA.data is discB.data}',
    f'Scale A={tuple(discA.scale)}  B={tuple(discB.scale)};  height A={discA.location.z}  B={discB.location.z}',
    f'Overlap error at click frame: {overlap_err:.9f} units',
    f'Problems: {problems if problems else "none"}',
]
print('\n'.join('VERIFY: ' + r for r in report))
open(os.path.join(OUT, 'verify_report.txt'), 'w').write('\n'.join(report) + '\n')
scene.frame_set(1)

# ---------------------------------------------------------------- save + render
blend = os.path.join(OUT, 'optical_illusion_short.blend')
bpy.ops.wm.save_as_mainfile(filepath=blend)
print('SAVED', blend)

def anim_signature(frame):
    vals = []
    for idb in list(bpy.data.objects) + [m.node_tree for m in bpy.data.materials if m.node_tree]:
        ad = idb.animation_data
        if ad and ad.action:
            for fc in ad.action.fcurves:
                vals.append(round(fc.evaluate(frame), 4))
    return tuple(vals)

if DO_RENDER:
    import shutil, time
    r = scene.render
    frames_dir = os.path.join(OUT, 'frames' + ('_preview' if PREVIEW else ''))
    os.makedirs(frames_dir, exist_ok=True)
    r.image_settings.file_format = 'PNG'
    r.image_settings.color_mode = 'RGB'
    seen, names, rendered = {}, [], 0
    t0 = time.time()
    for fr in range(scene.frame_start, scene.frame_end + 1):
        name = f'f{fr:04d}.png'
        dst = os.path.join(frames_dir, name)
        sig = anim_signature(fr)
        if sig in seen:
            if not os.path.exists(dst):
                shutil.copyfile(seen[sig], dst)
        else:
            if not os.path.exists(dst):          # resumable: keeps frames already rendered
                scene.frame_set(fr)
                r.filepath = dst
                bpy.ops.render.render(write_still=True)
                rendered += 1
                print(f'RENDER frame {fr}/{scene.frame_end}  unique so far {len(seen)+1}  elapsed {time.time()-t0:.0f}s', flush=True)
            seen[sig] = dst
        names.append(name)
    print(f'UNIQUE FRAMES {len(seen)} of {len(names)} (rendered now: {rendered})')

    # assemble video + click sound in the Video Sequencer
    ed = bpy.data.scenes.new('Edit')
    ed.render.fps = FPS
    ed.render.resolution_x = scene.render.resolution_x
    ed.render.resolution_y = scene.render.resolution_y
    ed.render.resolution_percentage = 100
    ed.frame_start, ed.frame_end = 1, len(names)
    se = ed.sequence_editor_create()
    strip = se.sequences.new_image('frames', os.path.join(frames_dir, names[0]), channel=2, frame_start=1)
    for n in names[1:]:
        strip.elements.append(n)
    se.sequences.new_sound('Click', click_path, channel=1, frame_start=F(T['click'])).volume = 0.8
    try:
        ed.view_settings.view_transform = 'Standard'
    except Exception:
        pass
    er = ed.render
    er.use_sequencer = True
    er.image_settings.file_format = 'FFMPEG'
    er.ffmpeg.format = 'MPEG4'
    er.ffmpeg.codec = 'H264'
    er.ffmpeg.constant_rate_factor = 'HIGH'
    er.ffmpeg.ffmpeg_preset = 'GOOD'
    er.ffmpeg.audio_codec = 'AAC'
    er.ffmpeg.audio_bitrate = 192
    er.ffmpeg.audio_mixrate = 48000
    er.filepath = os.path.join(OUT, 'optical_illusion_short' + ('_preview' if PREVIEW else '') + '.mp4')
    bpy.ops.render.render(animation=True, scene='Edit')
    print('RENDERED', er.filepath)
