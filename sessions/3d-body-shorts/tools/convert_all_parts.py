"""Convert ALL BodyParts3D parts (STL) -> simplified GLB + searchable catalog.

Source: BodyParts3D, (c) 2008 Database Center for Life Science (DBCLS), CC BY-SA 2.1 Japan.
Every part shares one body coordinate system (millimetres, z = up), so any set of parts
placed together sits in its true anatomical position.

Usage: python3 tools/convert_all_parts.py <BodyParts3D_data dir>
Output: public/models/all/<system>/<FMA id>_<name>.glb and public/models/all/catalog.json
"""
import json, os, re, sys
from multiprocessing import Pool

import numpy as np

DATA = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'models', 'all')
MAX_TRIS = 12000          # per part; keeps renders fast while staying detailed
BIG = {'FMA7163': 40000}  # skin gets more detail

SYSTEMS = [  # first match wins
    ('skin', r'\bskin\b'),
    ('nervous', r'lateral ventricle|third ventricle|fourth ventricle|gyr|lobule|sulcus|cortex|nucleus|fornix|corpus callosum|hemisphere|cingul|insula|cuneus|operculum|colliculus|amygdala|caudate|putamen|pallidus|claustrum|mammillary|pineal|tectum|tegmentum|peduncle|midbrain|hypothal|vermis|nerve|brain|cerebr|cerebell|spinal cord|gyrus|lobe of cerebr|thalam|pons|medulla oblongata|ganglion|plexus|hippocamp|ventricle of brain|cranial'),
    ('vessels', r'arter|vein|aorta|vena cava|sinus\b|venous|arch of aorta|trunk\b|vessel|capillar'),
    ('heart', r'heart|atrium|ventricle|valve|myocard|cardiac|coronary'),
    ('muscles', r'longus|brevis|flexor|extensor|adductor|abductor|capitis|pollicis|hallucis|digitorum|digiti|oblique|rectus|cervicis|thoracis|interosse|brachii|brachialis|lumbrical|biceps|triceps|levator|scalenus|serratus|gluteus|quadratus|iliocostalis|longissimus|semispinalis|teres|trapezius|deltoid|opponens|vastus|colli\\b|labii|depressor|pterygoid|lumborum|rotator|orbicularis|abdominis|rhomboid|medius|obturator|minimus|latissimus|pectoralis|sartorius|gracilis|pectineus|soleus|gastrocnemius|plantaris|popliteus|tibialis|peroneus|fibularis|iliacus|psoas|piriformis|gemellus|masseter|temporalis|buccinator|platysma|zygomaticus|risorius|mentalis|nasalis|procerus|frontalis|occipitalis|sternocleidomastoid|splenius|multifid|spinalis|supraspinatus|infraspinatus|subscapularis|coracobrachialis|anconeus|supinator|pronator|palmaris|semitendinosus|semimembranosus|tensor|linea alba|intercostal|corrugator|levatores|digastric|hyoid|mylohyoid|geniohyoid|stylohyoid|omohyoid|thyrohyoid|sternothyroid|accessorius|muscle|tendon|aponeurosis|diaphragm|ligament|fascia'),
    ('skeleton', r'bone|vertebra|rib\b|ribs|sternum|femur|tibia|fibula|humerus|radius|ulna|pelvis|sacrum|coccyx|skull|mandible|maxilla|clavicle|scapula|patella|phalan|carpal|tarsal|metacarp|metatars|calcane|talus|ilium|ischium|pubis|cartilage|joint|disc|tooth|teeth|cranium|hyoid|atlas|axis\b'),
    ('respiratory', r'lung|bronch|trachea|larynx|pharynx|nasal|pleura'),
    ('digestive', r'stomach|intestin|colon|rectum|anus|esophag|duoden|jejun|ileum|cecum|appendix|liver|gallbladder|pancrea|bile|hepatic|tongue|salivary|oral|mouth|parotid|submandibular|sublingual'),
    ('urinary', r'kidney|ureter|bladder|urethra|renal'),
    ('reproductive', r'testis|ovary|uterus|prostate|vagina|penis|scrotum|epididym|seminal|fallopian|uterine'),
    ('endocrine_lymph', r'thyroid|adrenal|pituitary|thymus|spleen|lymph|tonsil|gland'),
    ('eye_ear', r'eye|eyeball|lens|retina|cornea|ear\b|cochlea|tympan|auricle|ossicle|malleus|incus|stapes'),
]


def system_of(name):
    n = name.lower()
    for sysname, pat in SYSTEMS:
        if re.search(pat, n):
            return sysname
    return 'other'


def slug(s):
    return re.sub(r'[^a-z0-9]+', '_', s.lower()).strip('_')[:60]


def labels():
    names = {}
    with open(os.path.join(DATA, 'parts_list_e.txt'), encoding='utf-8', errors='replace') as f:
        next(f)
        for line in f:
            parts = line.rstrip('\n').split('\t')
            if len(parts) >= 2:
                names[parts[0].strip('"')] = parts[1].strip('"')
    return names


def convert(job):
    import trimesh, fast_simplification
    fid, name, system = job
    src = os.path.join(DATA, 'stl', f'{fid}.stl')
    dest_dir = os.path.join(OUT, system)
    fname = f'{fid}_{slug(name)}.glb'
    try:
        m = trimesh.load(src, force='mesh')
        m.merge_vertices()
        n0 = len(m.faces)
        target = BIG.get(fid.replace('nsn', ''), MAX_TRIS)
        if n0 > target:
            v, f = fast_simplification.simplify(m.vertices.astype(np.float32), m.faces.astype(np.int32), 1 - target / n0)
            m = trimesh.Trimesh(v, f)
        if len(m.faces) > 50:
            trimesh.smoothing.filter_taubin(m, iterations=4)
        lo, hi = m.bounds
        os.makedirs(dest_dir, exist_ok=True)
        m.export(os.path.join(dest_dir, fname))
        return {'fma': fid, 'name': name, 'system': system, 'file': f'models/all/{system}/{fname}',
                'center': ((lo + hi) / 2).round(2).tolist(), 'size': (hi - lo).round(2).tolist(),
                'tris': int(len(m.faces)), 'source_tris': int(n0)}
    except Exception as e:  # keep going; report at the end
        return {'fma': fid, 'name': name, 'error': str(e)}


if __name__ == '__main__':
    names = labels()
    jobs = []
    for f in sorted(os.listdir(os.path.join(DATA, 'stl'))):
        if not f.endswith('.stl'):
            continue
        fid = f[:-4]
        name = names.get(fid) or names.get(fid.replace('nsn', '')) or fid
        jobs.append((fid, name, system_of(name)))
    with Pool(max(1, os.cpu_count() - 1)) as pool:
        results = pool.map(convert, jobs, chunksize=4)
    ok = [r for r in results if 'error' not in r]
    bad = [r for r in results if 'error' in r]
    json.dump({'source': 'BodyParts3D, (c) 2008 DBCLS, CC BY-SA 2.1 Japan', 'units': 'mm, z-up',
               'parts': ok}, open(os.path.join(OUT, 'catalog.json'), 'w'), indent=1)
    from collections import Counter
    print(f'converted {len(ok)} / {len(jobs)} parts, {len(bad)} failed')
    for k, v in sorted(Counter(r['system'] for r in ok).items(), key=lambda x: -x[1]):
        print(f'  {k:16s} {v}')
    for r in bad[:10]:
        print('FAILED', r['fma'], r['name'], r['error'][:100])
