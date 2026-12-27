# Blender: converts Roblox avatars (R6, from Town Story Engine's avatars_classic) and Roblox Creator Store
# free models into GLB for the three.js animator. New characters are mixed: body/clothes of one avatar,
# accessories (hair, hats) of another.
# Usage: python3 src/import_rbx.py <town-story-engine-dir>
import sys, os, json, shutil, tempfile
import bpy
TSE = os.path.abspath(sys.argv[1]); sys.path.insert(0, os.path.join(TSE, 'blender'))
import rbx_import, props
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'rbx'); os.makedirs(OUT, exist_ok=True)
AV = os.path.join(TSE, 'assets', 'avatars_classic')

CAST = {  # name: (body from, accessories from or None, height)
    'daniel': ('jax', 'kai', 1.0), 'dad': ('dad_rain', 'dad', 1.15), 'mayor': ('principal', 'mayor', 1.2),
    'sophie': ('mia', 'lily', 0.95), 'mom': ('nora', 'mom', 1.12), 'friend': ('milo', 'theo', 1.0),
}
EXTRAS = ['grandma', 'gary', 'fogg', 'doctor', 'dex', 'ben', 'lunchlady', 'ivy', 'remy', 'red', 'pizza_guy', 'rosa', 'tess', 'teacher', 'skye', 'zoe']

def mixed_dir(name, body, acc, height):
    acc = acc or body
    d = os.path.join(tempfile.gettempdir(), 'rbxmix', name); shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    b = json.load(open(os.path.join(AV, body, 'avatar.json')))
    for f in os.listdir(os.path.join(AV, body)):
        if not f.startswith('acc_'): shutil.copy(os.path.join(AV, body, f), d)
    if acc:
        a = json.load(open(os.path.join(AV, acc, 'avatar.json')))
        b['accessories'] = a['accessories']
        for f in os.listdir(os.path.join(AV, acc)):
            if f.startswith('acc_'): shutil.copy(os.path.join(AV, acc, f), d)
    b['name'] = name; b['height'] = height
    json.dump(b, open(os.path.join(d, 'avatar.json'), 'w'))
    return d

def export_selected(path):
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_apply=True,
                              export_vertex_color='ACTIVE', export_yup=True)

meta = {}
for name, (body, acc, h) in list(CAST.items()) + [(e, (e, None, json.load(open(os.path.join(AV, e, 'avatar.json'))).get('height', 1.0))) for e in EXTRAS]:
    if os.path.exists(os.path.join(OUT, f'av_{name}.glb')) and os.environ.get('SKIP_AV'):
        meta[name] = json.load(open(os.path.join(OUT, 'meta.json'))).get(name, {}) if os.path.exists(os.path.join(OUT, 'meta.json')) else {}
    bpy.ops.wm.read_factory_settings(use_empty=True)
    rig = rbx_import.import_avatar(mixed_dir(name, body, acc, h), name)
    head = rig['data']['parts']['Head']
    meta[name] = {'skin': head['color'], 'height': rig['height']}
    for o in rig['collection'].objects: o.select_set(True)
    export_selected(os.path.join(OUT, f'av_{name}.glb')); print('avatar', name)

MODELS = {'house_main': 8990504731, 'house_small': 8881398029, 'lamp': 15077974482, 'fence': 115166383514065, 'bush': 5003870763,
          'flower_bush': 1353190583, 'hedge': 14355085874, 'bench': 14874085291, 'mailbox': 16368315268, 'clock': 116789605263815,
          'bookshelf': 15077805709, 'flowerbed': 9053621191, 'trash': 9523877223, 'picnic': 393609716, 'pine': 2620742046}
for key, mid in MODELS.items():
    bpy.ops.wm.read_factory_settings(use_empty=True); props._cache.clear(); props._mats.clear()
    root = props.place(mid)
    for o in bpy.data.objects: o.select_set(True)
    export_selected(os.path.join(OUT, f'm_{key}.glb'))
    meta['m_' + key] = {'size': props.size(mid), 'id': mid}; print('model', key, props.size(mid))
json.dump(meta, open(os.path.join(OUT, 'meta.json'), 'w'), indent=1)
