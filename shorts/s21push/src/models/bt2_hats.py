# boat2 character accessories (docs/ASSETS.md 4.13). Blender Z up, FRONT -Y (three +Z = the face side of an R6 avatar).
# Built for a nominal R6 head 0.54 wide; origin = the centre of the hat's bottom ring. sets.js cast() scales each hat to the
# avatar's HeadMesh width and parents it to the head (attach). Run: python3 bt2_hats.py [names]
#   bt2_beanie     knit fisherman's beanie with a folded rib cuff; material 'Knit' (light grey texture: recolour rust / olive / grey).
#   bt2_guard_cap  dark navy peaked cap, black glossy visor, a gold band and a brass anchor badge on the front.
from bt2kit import *

def knit_arr(base, size=256, sd=3, rib=36):
    yy, xx = np.mgrid[0:size, 0:size] / size
    r = 0.72 + 0.28 * np.abs(np.sin(xx * PI * rib)); st = 0.9 + 0.1 * np.sin(yy * PI * 70 + np.sin(xx * PI * rib) * 2)
    return np.clip(np.array(base)[None, None] * (r * st)[..., None] * (0.93 + 0.12 * fbm(size, sd, (8, 16)))[..., None], 0, 1)

def build_beanie():
    reset(); seed(140)
    K = tmat('Knit', lambda: knit_arr((0.86, 0.86, 0.84), 256, 3), key='bt2knit', rough=1.0)
    R, Hd = 0.292, 0.23
    def dome(u, v):                          # v 0 at the cuff top .. 1 at the crown; a soft slouch toward the back
        a = 2 * PI * u; ph = v * PI / 2; rr = R * math.cos(ph) * (1 + 0.03 * math.sin(a * 8) * (1 - v))
        return (rr * math.cos(a), rr * math.sin(a) * 1.02 + 0.03 * v * v, 0.06 + Hd * math.sin(ph) * (1 + 0.08 * max(0, math.sin(a))))
    grid('Crown', 40, 10, dome, K, (lambda u, v: (u * 3, v * 1.2)), True, True)
    def cuff(u, v):                          # the folded rib: a short band standing 1 cm proud
        a = 2 * PI * u; rr = R + 0.012 + 0.006 * math.sin(v * PI)
        return (rr * math.cos(a), rr * math.sin(a) * 1.02, 0.075 * v - 0.005)
    grid('Cuff', 40, 3, cuff, K, (lambda u, v: (u * 6, v * 0.4)), True, True)
    def lip(u, v):                           # closes the cuff top onto the crown
        a = 2 * PI * u; rr = R + 0.018 - 0.02 * v
        return (rr * math.cos(a), rr * math.sin(a) * 1.02, 0.07 + 0.004 * v)
    grid('CuffTop', 40, 1, lip, K, None, True, True)
    finish('bt2_beanie')

def build_guard_cap():
    reset(); seed(141)
    NAVY = tmat('CapCloth', lambda: np.clip(np.array((0.10, 0.12, 0.18))[None, None] * (0.85 + 0.3 * fbm(256, 142, (16, 32, 64)))[..., None], 0, 1), key='bt2capcloth', rough=0.85)
    VIS = pmat('Visor', (0.03, 0.03, 0.035), 0.18); GOLD = metal('CapGold', (0.82, 0.62, 0.26), 0.3, 0.75)
    R = 0.29
    lathe('Crown', [(0.0, 0.2), (R + 0.03, 0.2), (R + 0.045, 0.185), (R + 0.03, 0.17), (R - 0.005, 0.07), (R, 0.0), (R - 0.01, 0.0), (R - 0.015, 0.07), (R + 0.02, 0.17), (0.0, 0.185)], NAVY, 40)
    cyl('Band', R + 0.004, 0.05, (0, 0, 0.04), NAVY, 40)
    torus('Cord', R + 0.006, 0.006, (0, 0, 0.07), GOLD, maj=40, mino=5)
    def vis(u, v):                           # the peak: a curved half-disc out to the front (-Y), tipped down
        a = PI + PI * u; rr = R + 0.0 + 0.15 * v * (0.35 + 0.65 * math.sin(PI * u))
        return (rr * math.cos(a) * (1 - 0.02 * v), rr * math.sin(a), 0.01 - 0.05 * v * v)
    o = grid('Visor', 24, 3, vis, VIS, None, True)
    o2 = grid('VisorUnder', 24, 3, lambda u, v: (lambda p: (p[0], p[1], p[2] - 0.01))(vis(u, v)), VIS, None, True)
    for p_ in o2.data.polygons: p_.flip()
    # brass anchor badge on the front of the crown
    prism('BadgeRing', [(math.cos(a) * 0.045, 0.13 + math.sin(a) * 0.045) for a in np.linspace(0, 2 * PI, 16, endpoint=False)], 0.012, GOLD, loc=(0, -R - 0.026, 0))
    box('BadgeShank', (0.01, 0.012, 0.05), (0, -R - 0.034, 0.13), NAVY, 0, 1)
    box('BadgeStock', (0.04, 0.012, 0.008), (0, -R - 0.034, 0.148), NAVY, 0, 1)
    for sd in (-1, 1):                        # the flukes: a V at the foot of the shank (reads as an anchor, not a T)
        o = kbox(f'Fluke{sd}', (0.03, 0.012, 0.009), (sd * 0.012, -R - 0.034, 0.104), NAVY, 0, 1); o.rotation_euler.y = sd * 0.75
    finish('bt2_guard_cap')

if __name__ == '__main__':
    for w_ in (sys.argv[1:] or ['beanie', 'guard_cap']): globals()['build_' + w_]()
