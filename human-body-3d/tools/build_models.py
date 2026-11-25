"""Convert selected BodyParts3D STL parts into simplified GLB groups for the video.

Data: BodyParts3D, (c) The Database Center for Life Science, CC BY-SA 2.1 Japan.
"""
import re, sys, os, json
import numpy as np
import trimesh
import fast_simplification

SRC = sys.argv[1]  # .../BodyParts3D_data
OUT = sys.argv[2]
os.makedirs(OUT, exist_ok=True)

parts = []
for line in open(os.path.join(SRC, 'parts_list_e.txt'), encoding='utf-8').read().splitlines()[1:]:
    pid, name = line.split('\t')[:2]
    pid = pid.strip('"')
    f = os.path.join(SRC, 'stl', pid + '.stl')
    if os.path.exists(f):
        parts.append((pid, name, f))

BONE = r'bone|vertebra|rib\b|ribs|skull|sternum|clavicle|scapula|humerus|femur|tibia|fibula|radius|ulna|hip|sacrum|coccyx|patella|phalan|carpal|tarsal|mandible|maxilla|cartilage|calcaneus|talus|atlas|axis|manubrium|xiphoid|ilium|ischium|pubis'
GROUPS = {
    'skin': (r'^skin$', 60000),
    'heart': (r'wall of heart', 30000),
    'lungs': (r'lobe of (right |left )?lung|middle lobe of lung', 30000),
    'trachea': (r'^trachea$|bronch', 6000),
    'brain': (r'gyrus|gyri|lobule|cuneus|pole of|operculum|cerebellum|white matter structure of cerebral', 60000),
    'liver': (r'^liver$', 10000),
    'stomach': (r'^stomach$', 6000),
    'gut': (r'duodenum|jejunum|ileum|colon|rectum|cecum|caecum', 40000),
    'kidneys': (r'^(right|left) kidney$', 8000),
    'spleen': (r'^spleen$|pancreas', 6000),
    'vessels': (r'artery|aorta|vena cava|vein', 40000),
    'skeleton': (BONE, 120000),
    'eyes': (r'^eyeball$', 4000),
}

# Bounding box from skin -> normalise all groups with the same transform
info = {}
meshes = {}
for g, (rx, target) in GROUPS.items():
    sel = [p for p in parts if re.search(rx, p[1], re.I)]
    if g == 'vessels':
        sel = [p for p in sel if not re.search(r'pulmonary|coronary|cerebral|digital|choroid', p[1], re.I)]
    if not sel:
        print('!! no parts for', g)
        continue
    ms = [trimesh.load(p[2], force='mesh') for p in sel]
    m = trimesh.util.concatenate(ms)
    m.merge_vertices()
    n0 = len(m.faces)
    if n0 > target:
        v, f = fast_simplification.simplify(m.vertices.astype(np.float32), m.faces.astype(np.int64), target_reduction=1 - target / n0)
        m = trimesh.Trimesh(v, f, process=True)
    meshes[g] = m
    info[g] = {'parts': len(sel), 'faces_in': n0, 'faces_out': len(m.faces)}
    print(g, info[g])

# BodyParts3D: mm, Z up (head +Z). Convert to metres, Y up, feet at 0, centred in X/Z.
b = meshes['skin'].bounds
cx, cy = (b[0][0] + b[1][0]) / 2, (b[0][1] + b[1][1]) / 2
zmin = b[0][2]
height = b[1][2] - b[0][2]
print('skin bounds mm', b.tolist(), 'height', height)
for g, m in meshes.items():
    v = m.vertices.copy()
    x, y, z = v[:, 0] - cx, v[:, 1] - cy, v[:, 2] - zmin
    # data: -Y is anterior (face) -> map to +Z (towards camera)
    m.vertices = np.stack([x, z, -y], axis=1) / 1000.0

    m.export(os.path.join(OUT, g + '.glb'))
    info[g]['bounds_m'] = np.round(m.bounds, 4).tolist()
json.dump(info, open(os.path.join(OUT, 'models.json'), 'w'), indent=1)
