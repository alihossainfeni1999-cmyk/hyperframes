"""Build anatomy.glb for the dive-reflex Short from BodyParts3D (DBCLS, CC BY-SA 2.1 JP).
Usage: python3 -I build_anatomy.py <bp3d_dir> <out.glb>
Each group merges the element meshes (FJ*.obj) of its FMA concepts, converts
BP3D millimetres (Z up, -Y anterior) to Three.js metres (Y up, +Z anterior),
and decimates to a face budget so software WebGL can render it."""
import sys, os, glob, numpy as np, trimesh
bp, out = sys.argv[1], sys.argv[2]
GROUPS = {
  "skin": (["FMA7163"], 90000),
  "heart": (["FMA7088"], 30000),
  "brain": (["FMA50801"], 40000),
  "brainstem": (["FMA79876"], 8000),
  "lungs": (["FMA7309", "FMA7310"], 30000),
  "trachea": (["FMA7394"], 4000),
  "diaphragm": (["FMA13295"], 12000),
  "spleen": (["FMA7196"], 8000),
  "splenic_vessels": (["FMA14331", "FMA14773"], 6000),
  "liver": (["FMA7197"], 10000),
  "stomach": (["FMA7148"], 8000),
  "core_arteries": (["FMA3734", "FMA3932", "FMA3941", "FMA4058", "FMA3949", "FMA4062", "FMA14764"], 20000),
  "veins": (["FMA4720", "FMA10951"], 6000),
  "limb_arteries": (["FMA3951", "FMA22654", "FMA22689", "FMA22730", "FMA22796", "FMA18805",
                     "FMA70248", "FMA77380", "FMA77381", "FMA43894", "FMA43895"], 30000),
}
elem = {}
for f in ("partof_element_parts.txt", "isa_element_parts.txt"):
    for line in open(os.path.join(bp, f), encoding="utf-8", errors="ignore"):
        p = line.rstrip("\n").split("\t")
        if len(p) == 3 and p[0].startswith("FMA"):
            elem.setdefault(p[0], set()).add(p[2])
files = {os.path.basename(p)[:-4]: p for p in glob.glob(os.path.join(bp, "*", "*", "FJ*.obj"))}
scene = trimesh.Scene()
offset = None
meshes = {}
for name, (concepts, budget) in GROUPS.items():
    ids = set().union(*[elem.get(c, set()) for c in concepts])
    parts = [trimesh.load(files[i], force="mesh", process=False) for i in sorted(ids) if i in files]
    if not parts:
        print("MISSING", name); continue
    m = trimesh.util.concatenate(parts)
    v = m.vertices / 1000.0
    m.vertices = np.column_stack([v[:, 0], v[:, 2], -v[:, 1]])
    m.merge_vertices()
    n0 = len(m.faces)
    if n0 > budget:
        m = m.simplify_quadric_decimation(face_count=budget)
    meshes[name] = m
    print(f"{name:16s} elems={len(parts):3d} faces {n0:7d} -> {len(m.faces):6d}")
# centre on the skin: feet at y=0, body centred in x/z
sk = meshes["skin"].bounds
offset = np.array([-(sk[0][0] + sk[1][0]) / 2, -sk[0][1], -(sk[0][2] + sk[1][2]) / 2])
for name, m in meshes.items():
    m.vertices = m.vertices + offset
    m.fix_normals() if name != "skin" else None
    scene.add_geometry(m, node_name=name, geom_name=name)
    b = m.bounds
    print(f"{name:16s} centre={np.round(b.mean(0),3)} size={np.round(b[1]-b[0],3)}")
scene.export(out)
print("wrote", out, os.path.getsize(out) // 1024, "KB")
