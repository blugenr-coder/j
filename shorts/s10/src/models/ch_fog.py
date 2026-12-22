# s10 "The Last Street": ch_fog.glb (docs/ASSETS.md 5.6, docs/FOG_R10.md). R10: the Fog is no longer a mesh. It is a real
# fog bank drawn in code (web/story/sets.js, the Fog block): a ground-hugging volume of drifting noise integrated along every
# view ray (in every material's fog step + a back-face box for the sky), lit per look. This GLB only carries the ANCHORS
# (empties, three.js coords, origin = the middle of the bank's front foot; sets.js places it at world (0, 0, 78), line 36: 90):
#   FogFront             (0, 0, 0)       the front of the bank (the leading edge creeps ~10-14 u further toward the town at the ground)
#   FogEyeL / FogEyeR    (-/+7, 9, 12)   where the two faint eye glows hang, 12 u deep inside the bank
# Run: python3 src/models/ch_fog.py
from gdkit import *

EYE = (7.0, 9.0, 12.0)

def build():
    reset()
    root = emp3('FogFront', 0, 0, 0)
    for s, tag in ((-1, 'L'), (1, 'R')):
        emp3('FogEye' + tag, s * EYE[0], EYE[1], EYE[2], root)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'ch_fog.glb'), export_format='GLB', export_extras=True)
    print('exported ch_fog (anchors only)')

if __name__ == '__main__':
    build()
