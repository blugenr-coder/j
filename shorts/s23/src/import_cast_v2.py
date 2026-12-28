# Blender: builds the v2 MAIN CAST (Daniel, dad, mayor, Sophie, mom, friend) from the Town Story Engine R6 library.
# Compared with src/import_rbx.py: role-driven accessory mixes (dad's rain hat + field bag, mayor's top hat +
# moustache, friend's glasses ...), hair tints / skin tones that make the family read as one family, kids clearly
# shorter than adults, full-resolution textures. Writes NEW files only:
#   assets/rbx/av2_<name>.glb  (same node names as av_<name>.glb: <name>_Torso_joint ... and <name>_Head mesh)
#   assets/rbx/meta_cast_v2.json  {name: {skin:[r,g,b] sRGB 0..1, height, body, acc, faces:{neutral,talk,scared,sad,smile,evil}}}
# and copies the useful classic faces into faces/c_<name>.png (never overwrites).
# Body bodies stay within the main-cast set that import_crowd.py never uses (jax dad_rain principal mia nora milo).
# Usage: python3 -I src/import_cast_v2.py <town-story-engine-dir>      (ONLY=dad,mayor to rebuild some)
import sys, os, json, shutil, tempfile
import numpy as np
from PIL import Image
import bpy
TSE = os.path.abspath(sys.argv[1]); sys.path.insert(0, os.path.join(TSE, 'blender'))
import rbx_import
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'assets', 'rbx'); os.makedirs(OUT, exist_ok=True)
AV = os.path.join(TSE, 'assets', 'avatars_classic')
FACES_CLASSIC = os.path.join(TSE, 'assets', 'generated', 'faces_classic')

FAMILY_SKIN = (0.96, 0.8, 0.69)
# hair / accessory multiply tints (sRGB)
T = {'brown': (0.62, 0.42, 0.28), 'dark_brown': (0.45, 0.3, 0.2), 'leather': (0.62, 0.45, 0.33),
     'olive': (0.55, 0.6, 0.42), 'grey': (0.85, 0.85, 0.88)}

# name: body avatar, skin (None = keep), [(accessory avatar, index, tint key or None, shift xyz studs in part space, scale)], height
CAST = {
    # 12-ish protagonist: blue hoodie, messy black hair
    'daniel': dict(body='jax', skin=None, acc=[('kai', 0, None, (0, 0, 0), 1.0)], height=0.94),
    # lake inspector: yellow rain jacket + jeans, rain hat over a brown buzz cut, moustache, field bag on the hip
    'dad': dict(body='dad_rain', skin=None, acc=[('dad_rain', 0, None, (0, 0, 0), 1.0), ('principal', 0, 'dark_brown', (0, 0, 0), 1.0), ('fogg', 1, 'dark_brown', (0, 0, 0), 1.0),
                                                ('fogg', 0, 'olive', (0, 0, 0), 1.0)], height=1.18),
    # sinister mayor: black suit + tie, top hat, grey officer moustache
    'mayor': dict(body='principal', skin=None, acc=[('mayor', 0, None, (0, 0, 0), 1.0), ('principal', 1, None, (0, 0, 0), 1.0)], height=1.22),
    # little sister: striped tee + shorts, ponytail tinted to the family brown, family skin tone
    'sophie': dict(body='mia', skin=FAMILY_SKIN, acc=[('lily', 0, 'dark_brown', (0, 0, 0), 1.0)], height=0.84),
    # mom: lilac hoodie + jeans, two-tone bun, glasses
    'mom': dict(body='nora', skin=None, acc=[('mom', 0, None, (0, 0, 0), 1.0), ('mrsclaus', 1, None, (0, 0, 0), 1.0)], height=1.12),
    # best friend: purple tee + grey shorts, theo's hair + glasses
    'friend': dict(body='milo', skin=None, acc=[('theo', 0, None, (0, 0, 0), 1.0), ('theo', 1, None, (0, 0, 0), 1.0)], height=0.97),
}

# face plan: paths relative to the project root (faces/*.png are the house style; faces/c_*.png = classic Roblox faces)
FACES = {
    'daniel': dict(neutral='faces/neutral.png', talk='faces/talk.png', scared='faces/terror.png', sad='faces/sad.png', smile='faces/happy.png', evil='faces/evil.png'),
    'dad':    dict(neutral='faces/neutral.png', talk='faces/talk.png', scared='faces/worried.png', sad='faces/sad.png', smile='faces/happy.png', evil='faces/c_angry.png'),
    'mayor':  dict(neutral='faces/c_smug.png', talk='faces/c_talk.png', scared='faces/c_shock.png', sad='faces/c_worried.png', smile='faces/c_grin.png', evil='faces/c_sus.png'),
    'sophie': dict(neutral='faces/happy.png', talk='faces/talk.png', scared='faces/shock.png', sad='faces/c_cry.png', smile='faces/grin.png', evil='faces/evil.png'),
    'mom':    dict(neutral='faces/neutral.png', talk='faces/talk.png', scared='faces/worried.png', sad='faces/sad.png', smile='faces/happy.png', evil='faces/evil.png'),
    'friend': dict(neutral='faces/happy.png', talk='faces/talk.png', scared='faces/terror.png', sad='faces/sad.png', smile='faces/grin.png', evil='faces/evil.png'),
}
CLASSIC_COPY = ['angry', 'cry', 'grin', 'happy', 'neutral', 'sad', 'shock', 'smug', 'sus', 'talk', 'worried']


def copy_faces():
    for f in CLASSIC_COPY:
        dst = os.path.join(ROOT, 'faces', 'c_%s.png' % f)
        if os.path.exists(dst): continue
        im = Image.open(os.path.join(FACES_CLASSIC, f + '.png')).convert('RGBA')
        if im.size != (256, 256): im = im.resize((256, 256), Image.LANCZOS)
        im.save(dst); print('face', dst)


def recolor_body(src, dst, old, new):
    """Swap the baked skin colour in an R6 body atlas for a new tone (same as import_crowd.py, full resolution)."""
    im = np.asarray(Image.open(src).convert('RGBA')).astype(np.float32)
    rgb, o, n = im[..., :3], np.array(old) * 255, np.array(new) * 255
    d = np.abs(rgb - o).max(-1)
    w = np.clip((22 - d) / 8, 0, 1)[..., None]
    rgb[:] = rgb * (1 - w) + np.clip(rgb * (n / np.maximum(o, 1)), 0, 255) * w
    Image.fromarray(im.astype(np.uint8), 'RGBA').save(dst)


def cast_dir(name, c):
    d = os.path.join(tempfile.gettempdir(), 'rbxcast2', name); shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    b = json.load(open(os.path.join(AV, c['body'], 'avatar.json')))
    for f in os.listdir(os.path.join(AV, c['body'])):
        if not f.startswith('acc_'): shutil.copy(os.path.join(AV, c['body'], f), d)
    if c['skin']:
        recolor_body(os.path.join(AV, c['body'], 'body.png'), os.path.join(d, 'body.png'), b['parts']['Head']['color'], c['skin'])
        for p in b['parts'].values():
            if 'color' in p: p['color'] = list(c['skin'])
    b['accessories'] = []
    for src, idx, tint, shift, sc in c['acc']:
        a = dict(json.load(open(os.path.join(AV, src, 'avatar.json')))['accessories'][idx])
        if tint: a['tint'] = list(T[tint])
        if shift != (0, 0, 0) or sc != 1.0:
            v = np.array(a['verts']); cen = v.mean(0)
            a['verts'] = ((v - cen) * sc + cen + np.array(shift)).tolist()
        a['id'] = '%s_%d' % (a['id'], len(b['accessories']))      # unique material names
        b['accessories'].append(a)
        if a['texture'] and not os.path.exists(os.path.join(d, a['texture'])):
            shutil.copy(os.path.join(AV, src, a['texture']), d)
    b['name'] = name; b['height'] = c['height']
    json.dump(b, open(os.path.join(d, 'avatar.json'), 'w'))
    return d, b['parts']['Head']['color']


def export_selected(path):
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_apply=True,
                              export_vertex_color='ACTIVE', export_yup=True)


if __name__ == '__main__':
    copy_faces()
    only = set(os.environ['ONLY'].split(',')) if os.environ.get('ONLY') else None
    mp = os.path.join(OUT, 'meta_cast_v2.json')
    meta = json.load(open(mp)) if os.path.exists(mp) else {}
    for name, c in CAST.items():
        if only and name not in only and name in meta: continue
        d, skin = cast_dir(name, c)
        meta[name] = {'skin': list(skin), 'height': c['height'], 'body': c['body'],
                      'acc': ['%s:%d%s' % (s, i, ':' + t if t else '') for s, i, t, _, _ in c['acc']], 'faces': FACES[name]}
        if only and name not in only: continue
        bpy.ops.wm.read_factory_settings(use_empty=True)
        rig = rbx_import.import_avatar(d, name)
        for o in rig['collection'].objects: o.select_set(True)
        export_selected(os.path.join(OUT, f'av2_{name}.glb')); print('cast2', name, c['body'], meta[name]['acc'])
    json.dump(meta, open(mp, 'w'), indent=1)
