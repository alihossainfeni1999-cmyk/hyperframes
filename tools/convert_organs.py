"""Convert BodyParts3D STL organs -> simplified GLB files for Three.js.
Source: BodyParts3D, Copyright 2008 Life Science Integrated Database Center (DBCLS), CC BY-SA 2.1 Japan.
All organs share one body coordinate system (mm); we keep it, so relative placement stays anatomical."""
import json, sys, os
import numpy as np, trimesh, fast_simplification

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'models')
ORGANS = {  # name: (FMA files, target triangle count)
    'appendix': (['FMA14542'], 4000),
    'colon': (['FMA14543nsn'], 20000),
    'liver': (['FMA7197'], 14000),
    'gallbladder': (['FMA7202'], 6000),
    'spleen': (['FMA7196'], 8000),
    'kidney_r': (['FMA7204', 'FMA15571'], 10000),
    'kidney_l': (['FMA7205', 'FMA15572'], 10000),
    'lung_r': (['FMA7333', 'FMA7337', 'FMA7383'], 24000),
    'lung_l': (['FMA7370', 'FMA7371'], 20000),
    'trachea': (['FMA7394'], 5000),
    'heart': (['FMA7274'], 14000),
    'stomach': (['FMA7148'], 8000),
    'skin': (['FMA7163'], 40000),
}
manifest = {}
for name, (ids, target) in ORGANS.items():
    m = trimesh.util.concatenate([trimesh.load(os.path.join(SRC, f'{i}.stl')) for i in ids])
    m.merge_vertices()
    n0 = len(m.faces)
    if n0 > target:
        v, f = fast_simplification.simplify(m.vertices.astype(np.float32), m.faces.astype(np.int32), 1 - target / n0)
        m = trimesh.Trimesh(v, f)
    trimesh.smoothing.filter_taubin(m, iterations=6)   # removes scan stair-stepping
    m.fix_normals()
    lo, hi = m.bounds
    manifest[name] = {'center': ((lo + hi) / 2).round(2).tolist(), 'size': (hi - lo).round(2).tolist(), 'tris': len(m.faces)}
    m.export(os.path.join(OUT, f'{name}.glb'))
    print(f'{name:12s} {n0:7d} -> {len(m.faces):6d} tris  size(mm) {np.round(hi - lo).tolist()}')
json.dump(manifest, open(os.path.join(OUT, 'manifest.json'), 'w'), indent=1)
