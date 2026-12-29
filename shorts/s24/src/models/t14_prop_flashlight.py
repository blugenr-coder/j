# #14 PROPS: THE FLASHLIGHT (REDO_PLAN V6, line 15 "grabbed a flashlight"). A chunky rubber-grip torch:
#   t14_prop_flashlight  origin = the GRIP centre (where the fist closes); the lens faces -Y (= +Z in three.js, the beam axis
#                        cast14 SET.flashlight points); 0.62 long. Parts: a ribbed black rubber grip, a yellow body band with
#                        the slide switch, a flared chrome head with a faceted reflector, the lens (material 'FlashLens': the
#                        JS lights it), a tail cap with a lanyard loop. (The beam cone + the SpotLight are three.js, cast14.)
# Run: python3 src/models/t14_prop_flashlight.py
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t14_prop_kit import *

def build():
    fresh()
    RUB = pmat('Rubber', (0.07, 0.075, 0.085), 0.65); YEL = pmat('BodyYellow', (0.95, 0.66, 0.08), 0.4)
    CHR = pmat('Chrome', (0.80, 0.82, 0.86), 0.18, 1.0); DK = pmat('DarkMetal', (0.18, 0.18, 0.2), 0.35, 0.8)
    LENS = emat('FlashLens', (1.0, 0.95, 0.80), 3.0); REF = pmat('Reflector', (0.92, 0.92, 0.95), 0.08, 1.0)
    def X(o):     # built along +Z -> along -Y (location remapped too)
        o.rotation_euler = (math.pi / 2, 0, 0); l = o.location.copy(); o.location = (l.x, -l.z, l.y); return o
    # body: lathe profile (r, z) along the torch axis, z from the tail (+0.3 along +Y) to the head (-0.35)
    X(lth('tail', [(0.0, -0.33), (0.07, -0.33), (0.088, -0.31), (0.09, -0.26), (0.0, -0.26)], DK, 24))
    X(lth('grip', [(0.0, -0.27), (0.086, -0.27), (0.086, 0.07), (0.0, 0.07)], RUB, 24))
    for k in range(9): X(torus(f'rib{k}', 0.087, 0.012, (0, 0, -0.24 + k * 0.034), RUB, maj=24, mino=6))
    X(lth('band', [(0.0, 0.06), (0.09, 0.06), (0.092, 0.2), (0.0, 0.2)], YEL, 24))
    X(lth('head', [(0.0, 0.19), (0.094, 0.19), (0.1, 0.23), (0.138, 0.31), (0.142, 0.345), (0.13, 0.352), (0.0, 0.352)], CHR, 32))
    X(torus('bezel', 0.135, 0.012, (0, 0, 0.35), DK, maj=32, mino=6))
    X(lth('refl', [(0.03, 0.30), (0.118, 0.345), (0.118, 0.346), (0.0, 0.346)], REF, 24))
    X(cyl('lens', 0.118, 0.006, (0, 0, 0.353), LENS, verts=32))
    # the slide switch on the band (on top, +Z)
    box('switch', (0.05, 0.07, 0.03), (0, -0.13, 0.095), DK, bevel=0.01, segs=2)
    box('switchbase', (0.07, 0.11, 0.012), (0, -0.13, 0.088), RUB, bevel=0.004, segs=1)
    # a lanyard loop on the tail
    rot(torus('loop', 0.035, 0.008, (0, 0.36, 0), DK, maj=16, mino=5), 0, math.pi / 2, 0)
    tube('lanyard', [(0, 0.39, 0), (0.01, 0.46, -0.05), (0.0, 0.5, -0.14), (-0.01, 0.48, -0.2)], 0.009, RUB, verts=6)
    # shift so the grip centre (y ~ +0.1 along the axis) is the origin
    for o in bpy.context.scene.objects:
        if o.type == 'MESH' and o.parent is None: o.location.y += -0.1
    join_all('t14_prop_flashlight'); done('t14_prop_flashlight')

if __name__ == '__main__': build()
