# Blender: builds the CROWD cast - distinct Roblox R6 avatars mixed from the Town Story Engine library
# (body/clothes of one avatar + hair / hats / glasses / beards of others), with recoloured skin, tinted hair,
# varied heights and downscaled textures. Never uses the six main-cast outfits or their hair, nor Christmas clothes.
# Writes assets/rbx/av_crowd_NN.glb + assets/rbx/meta_crowd.json ({skin:[r,g,b] sRGB 0..1, height, body, acc}).
# Usage: python3 -I src/import_crowd.py <town-story-engine-dir>
import sys, os, json, shutil, tempfile
import numpy as np
from PIL import Image
import bpy
TSE = os.path.abspath(sys.argv[1]); sys.path.insert(0, os.path.join(TSE, 'blender'))
import rbx_import
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'rbx'); os.makedirs(OUT, exist_ok=True)
AV = os.path.join(TSE, 'assets', 'avatars_classic')
BODY_W, ACC_MAX = int(os.environ.get('BODY_W', 1024)), int(os.environ.get('ACC_MAX', 512))  # source: 2048x1024 / up to 1024

# main-cast sources that must never appear in the crowd (bodies jax dad_rain principal mia nora milo, hair kai dad mayor lily mom theo)
FORBIDDEN_BODY = {'jax', 'dad_rain', 'principal', 'mia', 'nora', 'milo', 'santa', 'mrsclaus', 'holly', 'pip'}  # pip = elf outfit
FORBIDDEN_ACC = {'jax', 'kai', 'dad', 'dad_rain', 'mayor', 'principal', 'mia', 'lily', 'nora', 'mom', 'milo', 'theo'}

# accessory pieces: key -> (avatar, [accessory indices])
A = {
    'ben_hair': ('ben', [0]), 'dex_pigtails': ('dex', [0]), 'doc_hair': ('doctor', [0]), 'gary_hair': ('gary', [1]),
    'gary_longbeard': ('gary', [0, 1]), 'buns_grey': ('grandma', [0, 1]), 'holly_hair': ('holly', [1]), 'ivy_braid': ('ivy', [0]),
    'claus_buns': ('mrsclaus', [0]), 'claus_glasses': ('mrsclaus', [1]), 'red_beanie': ('red', [0, 1]),
    'red_messy': ('red', [1]), 'remy_hair': ('remy', [0]), 'rosa_bun': ('rosa', [0]), 'skye_hair': ('skye', [0]),
    'skye_glasses': ('skye', [1]), 'curly': ('teacher', [0]), 'round_glasses': ('teacher', [1]), 'bob': ('tess', [0, 1]),
    'zoe_buns': ('zoe', [0]), 'red_cap': ('pizza_guy', [0]), 'beard': ('pizza_guy', [1]), 'mustache': ('fogg', [1]),
    'white_beard': ('santa', [1]),
}
# multiply tints for hair (only visible on light/grey hair textures)
T = {'black': (0.22, 0.2, 0.19), 'brown': (0.55, 0.36, 0.24), 'auburn': (0.95, 0.5, 0.3), 'blonde': (1.0, 0.88, 0.6),
     'grey': (0.92, 0.92, 0.95), 'ginger': (1.0, 0.62, 0.35), 'dark': (0.4, 0.3, 0.24)}
# skin tones (sRGB 0..1), Roblox-like spread from very light to deep brown
SK = [(0.98, 0.86, 0.75), (0.96, 0.8, 0.69), (0.93, 0.75, 0.6), (0.88, 0.67, 0.53), (0.82, 0.62, 0.45), (0.78, 0.54, 0.37),
      (0.66, 0.44, 0.29), (0.55, 0.35, 0.23), (0.45, 0.29, 0.19), (0.36, 0.23, 0.15)]

# (body, [accessory keys], {key: tint}, skin index, height)
CROWD = [
    ('ben', ['curly'], {'curly': 'dark'}, 7, 1.0),             ('dex', ['red_beanie'], {}, 1, 0.95),
    ('doctor', ['rosa_bun'], {}, 4, 1.12),                     ('doctor_suit', ['ben_hair'], {}, 2, 1.08),
    ('fogg', ['remy_hair', 'mustache'], {}, 3, 1.15),          ('gary', ['skye_hair', 'skye_glasses'], {}, 0, 1.1),
    ('grandma', ['claus_buns', 'claus_glasses'], {'claus_buns': 'grey'}, 1, 1.05), ('ivy', ['zoe_buns'], {}, 6, 0.95),
    ('lunchlady', ['buns_grey'], {'buns_grey': 'brown'}, 8, 1.1), ('kai', ['dex_pigtails'], {}, 2, 0.9),
    ('pizza_guy', ['doc_hair', 'beard'], {}, 5, 1.18),         ('red', ['holly_hair'], {}, 3, 1.0),
    ('remy', ['gary_hair'], {'gary_hair': 'black'}, 9, 1.05), ('rosa', ['bob'], {}, 0, 1.08),
    ('skye', ['red_messy'], {}, 5, 1.0),                       ('teacher', ['gary_hair', 'white_beard'], {'gary_hair': 'grey'}, 2, 1.17),
    ('tess', ['rosa_bun'], {}, 6, 1.0),                        ('zoe', ['ben_hair'], {}, 8, 0.92),
    ('kai', ['curly'], {'curly': 'black'}, 4, 1.02),                       ('dad', ['red_cap', 'ben_hair', 'mustache'], {'ben_hair': 'dark'}, 1, 1.2),
    ('mayor', ['curly', 'round_glasses'], {'curly': 'grey'}, 2, 1.18), ('lily', ['buns_grey'], {'buns_grey': 'blonde'}, 0, 0.96),
    ('mom', ['skye_hair'], {}, 6, 1.12),                       ('theo', ['doc_hair'], {}, 3, 0.98),
    ('ben', ['zoe_buns'], {}, 2, 0.93),                        ('dex', ['gary_longbeard'], {'gary_longbeard': 'brown'}, 4, 1.15),
    ('doctor', ['red_messy', 'round_glasses'], {}, 1, 1.1),                      ('fogg', ['red_beanie'], {}, 9, 1.08),
    ('gary', ['curly'], {'curly': 'auburn'}, 1, 1.06),         ('grandma', ['curly', 'round_glasses'], {'curly': 'grey'}, 5, 1.04),
    ('ivy', ['claus_buns'], {'claus_buns': 'dark'}, 3, 1.0),   ('lily', ['remy_hair'], {}, 7, 0.9),
    ('red', ['bob'], {}, 2, 0.97),                             ('remy', ['dex_pigtails'], {}, 0, 0.95),
    ('rosa', ['skye_hair', 'round_glasses'], {}, 8, 1.1),      ('skye', ['zoe_buns'], {}, 3, 0.98),
    ('tess', ['ben_hair', 'skye_glasses'], {}, 1, 1.02),       ('zoe', ['doc_hair'], {}, 6, 0.96),
    ('kai', ['red_cap', 'ben_hair'], {'ben_hair': 'black'}, 0, 1.0),                          ('theo', ['gary_hair'], {'gary_hair': 'blonde'}, 2, 1.04),
    ('mom', ['claus_buns'], {'claus_buns': 'auburn'}, 4, 1.13), ('lily', ['red_messy'], {}, 6, 0.98),
    ('dad', ['doc_hair', 'skye_glasses'], {}, 5, 1.16),        ('doctor_suit', ['bob'], {}, 7, 1.05),
    ('lunchlady', ['holly_hair'], {}, 2, 1.06),                ('teacher', ['remy_hair', 'beard'], {}, 8, 1.14),
]

def recolor_body(src, dst, old, new):
    """Swap the baked skin colour in an R6 body atlas (flat skin regions) for a new tone, keeping shading."""
    im = np.asarray(Image.open(src).convert('RGBA')).astype(np.float32)
    rgb, o, n = im[..., :3], np.array(old) * 255, np.array(new) * 255
    d = np.abs(rgb - o).max(-1)
    w = np.clip((22 - d) / 8, 0, 1)[..., None]           # full swap within 14 levels, fade out by 22 (anti-aliased edges)
    rgb[:] = rgb * (1 - w) + np.clip(rgb * (n / np.maximum(o, 1)), 0, 255) * w
    img = Image.fromarray(im.astype(np.uint8), 'RGBA')
    if img.width > BODY_W: img = img.resize((BODY_W, BODY_W * img.height // img.width), Image.LANCZOS)
    img.save(dst)

def shrink(path):
    img = Image.open(path)
    if max(img.size) > ACC_MAX:
        img.thumbnail((ACC_MAX, ACC_MAX), Image.LANCZOS); img.save(path)

def crowd_dir(name, body, accs, tints, skin):
    assert body not in FORBIDDEN_BODY
    d = os.path.join(tempfile.gettempdir(), 'rbxcrowd', name); shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    b = json.load(open(os.path.join(AV, body, 'avatar.json')))
    old = b['parts']['Head']['color']
    for f in os.listdir(os.path.join(AV, body)):
        if not f.startswith('acc_') and f != 'body.png': shutil.copy(os.path.join(AV, body, f), d)
    recolor_body(os.path.join(AV, body, 'body.png'), os.path.join(d, 'body.png'), old, skin)
    for p in b['parts'].values():
        if 'color' in p: p['color'] = list(skin)
    b['accessories'] = []
    for key in accs:
        src, idx = A[key]; assert src not in FORBIDDEN_ACC, key
        sa = json.load(open(os.path.join(AV, src, 'avatar.json')))['accessories']
        for i in idx:
            a = dict(sa[i])
            if key in tints: a['tint'] = list(T[tints[key]])
            b['accessories'].append(a)
            if a['texture'] and not os.path.exists(os.path.join(d, a['texture'])):
                shutil.copy(os.path.join(AV, src, a['texture']), d); shrink(os.path.join(d, a['texture']))
    b['name'] = name
    json.dump(b, open(os.path.join(d, 'avatar.json'), 'w'))
    return d

def export_selected(path):
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_apply=True,
                              export_vertex_color='ACTIVE', export_yup=True)

if __name__ == '__main__':
    sig = [(b, tuple(a), tuple(sorted(t.items())), s) for b, a, t, s, h in CROWD]
    assert len(set(sig)) == len(sig), 'duplicate crowd recipe'
    only = set(os.environ['ONLY'].split(',')) if os.environ.get('ONLY') else None
    meta = {}
    for i, (body, accs, tints, si, h) in enumerate(CROWD):
        name = 'crowd_%02d' % i
        meta[name] = {'skin': list(SK[si]), 'height': h, 'body': body, 'acc': accs, 'tint': tints}
        if only and name not in only: continue
        bpy.ops.wm.read_factory_settings(use_empty=True)
        rig = rbx_import.import_avatar(crowd_dir(name, body, accs, tints, SK[si]), name)
        for o in rig['collection'].objects: o.select_set(True)
        export_selected(os.path.join(OUT, f'av_{name}.glb')); print('crowd', name, body, accs)
    json.dump(meta, open(os.path.join(OUT, 'meta_crowd.json'), 'w'), indent=1)
