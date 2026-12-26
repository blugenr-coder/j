# cw_fountain: the hero fountain of the town square (docs/ASSETS.md 5.2, docs/shotlist.md 0.1). Run: python3 cw_fountain.py
# Origin = the fountain centre on the plaza (y 0). three.js sizes: basin outer r 4.6, rim (coping) top y 0.75, inner wall r 4.05
# (makeWater radius 4.0 at y 0.55 in code: the GLB has NO water surface in the basin), basin floor y 0.05.
# Two stone steps round it: r 4.6-5.3 top y 0.30, r 5.3-5.9 top y 0.15 (sets.js ground() returns these heights).
# Centre piece: octagonal plinth r 0.9 to y 0.9 with four fish spouts, a baluster column to y 2.6, the lower bowl r 1.5
# (lip y 2.6), a column, the upper bowl r 0.6 (lip y 3.5), a pinecone finial to y 4.1. Bowl water discs (BowlWater) are static.
# Nodes (three.js positions, for sets.js / the acts): Water (0, 0.55, 0), KyleRim, KyleSit, DanSplash, DanSit, KyleSplash,
#   MiaRim, MiaEdge, MomWade, DanEdge, SpoutN/E/S/W (stream starts), Streams (a group of the four arcing water streams +
#   the two bowl curtains, material FountainStream: semi-transparent, the story may scroll / hide them).
from cwkit import *
import sys

SPOTS = {  # three.js (x, y, z) = docs/shotlist.md 0.1
    'KyleRim': (0.4, 0.75, -4.3), 'KyleSit': (0.2, 0.55, -2.8), 'DanSplash': (-0.8, 0.55, -2.4), 'DanSit': (-0.8, 0.55, -2.4),
    'KyleSplash': (0.2, 0.55, -2.8), 'MiaRim': (-3.2, 0.75, -3.0), 'MiaEdge': (-4.3, 0.75, -1.0), 'MomWade': (-1.6, 0.55, -1.2),
    'DanEdge': (-4.65, 0.30, -3.25),
}

def build():
    reset(); seed(201)
    SAND = (0.80, 0.70, 0.55)
    WALL = tmat('Sandstone', lambda: ashlar_arr(SAND, 1, 512, rows=2, per=3, wet=0.08), key='cw_ashlar_wall', rough=0.88)
    WALLIN = tmat('SandstoneWet', lambda: ashlar_arr((0.62, 0.56, 0.45), 2, 512, rows=2, per=3, moss=(0.0, 0.35)), key='cw_ashlar_in', rough=0.7)
    COP = tmat('Coping', lambda: ashlar_arr((0.74, 0.65, 0.52), 3, 512, rows=1, per=1, joint=0.02), key='cw_coping', rough=0.82)
    STEP = tmat('StepStone', lambda: ashlar_arr((0.70, 0.66, 0.60), 4, 512, rows=1, per=2, joint=0.025), key='cw_stepstone', rough=0.92)
    CARV = tmat('CarvedStone', lambda: ashlar_arr((0.82, 0.73, 0.58), 5, 256, rows=1, per=1, joint=0.0, chip=0.0), key='cw_carved', rough=0.8)
    MOSS = tmat('Moss', lambda: paint_arr((0.22, 0.32, 0.12), 6, 128, 0.35), key='cw_moss', rough=1.0)
    BRASS = pmat('Brass', (0.78, 0.58, 0.26), 0.32, 0.9)
    BOWLW = pmat('BowlWater', (0.20, 0.45, 0.52), 0.06, 0.0)
    def strm_arr():
        r = np.random.default_rng(5); n = 256; a = np.zeros((n, n, 4)); a[..., :3] = (0.86, 0.94, 1.0)
        st = smooth(r.normal(0, 1, (n, n)), 2, 1); st = smooth(st, 30, 0); st = (st - st.mean()) / (st.std() + 1e-6)
        a[..., 3] = np.clip(0.16 + 0.26 * st, 0.03, 0.75); a[..., :3] *= (0.9 + 0.1 * st)[..., None]
        return np.clip(a, 0, 1)
    STRM = tmat('FountainStream', strm_arr, key='cw_stream', rough=0.05, alpha='BLEND', png=True)
    parts = []

    # ---------- steps (stone slabs with real joints) ----------
    n1, n2 = 20, 24
    for k in range(n1):
        a0, a1 = 2 * PI * k / n1, 2 * PI * (k + 1) / n1 - 0.006
        parts.append(arc_block(f'Step1_{k}', 4.5, 5.3, 0.15, 0.30, a0, a1, STEP, 6, 0.02, 0.9))
    for k in range(n2):
        a0, a1 = 2 * PI * (k + 0.5) / n2, 2 * PI * (k + 1.5) / n2 - 0.006
        parts.append(arc_block(f'Step2_{k}', 5.2, 5.9, 0.0, 0.15, a0, a1, STEP, 6, 0.02, 0.9))
    # a filler under step 1 (so no gap shows between the slabs and the plaza)
    parts.append(lathe_uv('StepCore', [(4.4, 0.0), (5.25, 0.0), (5.25, 0.149), (4.4, 0.149)], STEP, 64, 12, 1))

    # ---------- basin wall (outer face, ashlar), inner face (wet), floor ----------
    o = lathe_uv('WallOut', [(4.55, 0.25), (4.55, 0.62)], WALL, 96, 14, 2.6); parts.append(o)
    o = lathe_uv('WallIn', [(4.05, 0.62), (4.05, 0.05)], WALLIN, 96, 12, 2.6); parts.append(o)
    parts.append(lathe_uv('Floor', [(0.0, 0.05), (4.06, 0.05)], WALLIN, 64, 6, 0.6))
    # coping: 18 curved blocks with a rounded nose, darker damp top
    nc = 18
    for k in range(nc):
        a0, a1 = 2 * PI * (k + 0.25) / nc, 2 * PI * (k + 1.25) / nc - 0.004
        b = arc_block(f'Coping_{k}', 3.95, 4.72, 0.60, 0.75, a0, a1, COP, 8, 0.045, 0.8); parts.append(b)
    # moss tufts in the joints at the waterline (inside), a few on the steps' shady side
    for k in range(26):
        a = RNG.uniform(0, 2 * PI); rr = 4.03
        parts.append(blob(f'MossIn_{k}', RNG.uniform(0.05, 0.11), (rr * math.cos(a), rr * math.sin(a), 0.57), MOSS, (1.6, 1.6, 0.5), 6, 4))
    for k in range(14):
        a = RNG.uniform(0.6, 2.4); rr = RNG.choice([4.62, 5.32])
        parts.append(blob(f'MossOut_{k}', RNG.uniform(0.04, 0.08), (rr * math.cos(a), rr * math.sin(a), 0.16 if rr > 5 else 0.31), MOSS, (1.8, 1.8, 0.45), 6, 4))

    # brass plaque on the coping's outer face, facing south (three +Z = Blender -Y)
    def plaque_arr():
        def dr(d, img):
            d.rectangle([6, 6, 506, 122], outline=(70, 46, 16), width=8)
            f = font(F_SERIF, 54); d.text((256, 50), 'TOWN FOUNTAIN', font=f, fill=(60, 40, 14), anchor='mm')
            d.text((256, 98), 'EST. 1898', font=font(F_SERIF, 34), fill=(60, 40, 14), anchor='mm')
        return text_arr(512, 128, (200, 152, 70), dr)
    PL = tmat('Plaque', plaque_arr, key='cw_plaque', rough=0.35, metal=0.8)
    p = decal('Plaque', rect(0.62, 0.155), PL, (0.0, -4.735, 0.675)); parts.append(p)
    parts.append(box('PlaqueBack', (0.66, 0.02, 0.18), (0.0, -4.722, 0.675), BRASS, 0.005, 1))

    # ---------- centre piece ----------
    # octagonal plinth with a moulded base and cap
    pl = lathe_uv('Plinth', [(0.0, 0.05), (1.02, 0.05), (1.02, 0.18), (0.92, 0.22), (0.9, 0.78), (0.98, 0.82), (1.0, 0.9), (0.0, 0.9)], CARV, 8, 4, 2)
    pl.rotation_euler.z = PI / 8; parts.append(pl)
    # four fish spouts on the plinth faces (N, E, S, W): a fish body leaning out, mouth open, tail up on the plinth
    spouts = {}
    for k, (nm, ang) in enumerate((('SpoutS', -PI / 2), ('SpoutE', 0.0), ('SpoutN', PI / 2), ('SpoutW', PI))):
        ca, sa = math.cos(ang), math.sin(ang); R = 0.95
        body = blob(f'Fish{k}', 0.2, (R * ca, R * sa, 0.55), CARV, (1.0, 0.55, 0.62), 12, 8)
        body.rotation_euler = (0, math.radians(-25), ang); parts.append(body)
        head = blob(f'FishHead{k}', 0.16, ((R + 0.2) * ca, (R + 0.2) * sa, 0.47), CARV, (1.0, 0.85, 0.9), 12, 8); parts.append(head)
        lip = torus(f'FishLip{k}', 0.07, 0.025, ((R + 0.34) * ca, (R + 0.34) * sa, 0.43), CARV, (0, PI / 2, ang), 14, 6); parts.append(lip)
        for s in (-1, 1):   # eyes
            parts.append(blob(f'FishEye{k}{s}', 0.035, ((R + 0.26) * ca - s * 0.1 * sa, (R + 0.26) * sa + s * 0.1 * ca, 0.53), CARV, (1, 1, 1), 8, 6))
        tail = prism(f'FishTail{k}', [(-0.18, 0.0), (0.18, 0.0), (0.24, 0.26), (0.0, 0.12), (-0.24, 0.26)], 0.06, CARV, ((R - 0.12) * ca, (R - 0.12) * sa, 0.68), ang + PI / 2, 0.01)
        parts.append(tail)
        spouts[nm] = ((R + 0.38) * ca, (R + 0.38) * sa, 0.43)
    # baluster column to the lower bowl
    parts.append(lathe_uv('Column', [(0.0, 0.9), (0.5, 0.9), (0.5, 1.0), (0.36, 1.08), (0.3, 1.3), (0.42, 1.7), (0.3, 2.1), (0.24, 2.3), (0.36, 2.38), (0.0, 2.38)], CARV, 32, 4, 2))
    # lower bowl r 1.5, lip at 2.6: outer shell with gadroons (fluted), inner water disc
    prof = [(0.25, 2.3), (0.6, 2.36), (1.05, 2.45), (1.38, 2.52), (1.52, 2.6), (1.5, 2.66), (1.4, 2.62), (1.0, 2.52), (0.2, 2.48)]
    bowl = lathe_uv('BowlLow', prof, CARV, 64, 6, 2); parts.append(bowl)
    for k in range(16):  # gadroons under the bowl
        a = 2 * PI * k / 16
        g = blob(f'Gadroon{k}', 0.16, (0.92 * math.cos(a), 0.92 * math.sin(a), 2.42), CARV, (2.4, 0.9, 0.55), 10, 6)
        g.rotation_euler = (0, math.radians(-18), a); parts.append(g)
    bw = lathe_uv('BowlWaterLow', [(0.0, 2.58), (1.42, 2.58)], BOWLW, 64, 1, 1); parts.append(bw)
    # upper column + upper bowl r 0.6, lip 3.5
    parts.append(lathe_uv('Column2', [(0.0, 2.55), (0.22, 2.55), (0.16, 2.75), (0.2, 3.0), (0.13, 3.25), (0.2, 3.32), (0.0, 3.32)], CARV, 24, 3, 2))
    parts.append(lathe_uv('BowlUp', [(0.12, 3.28), (0.4, 3.36), (0.6, 3.48), (0.62, 3.53), (0.56, 3.52), (0.3, 3.44), (0.1, 3.42)], CARV, 40, 3, 2))
    parts.append(lathe_uv('BowlWaterUp', [(0.0, 3.5), (0.56, 3.5)], BOWLW, 40, 1, 1))
    # pinecone finial
    parts.append(lathe_uv('FinialStem', [(0.0, 3.45), (0.1, 3.45), (0.07, 3.65), (0.12, 3.7), (0.0, 3.72)], CARV, 16, 2, 2))
    cone = lathe_uv('Pinecone', [(0.0, 3.68), (0.13, 3.74), (0.16, 3.86), (0.12, 3.98), (0.05, 4.07), (0.0, 4.1)], CARV, 16, 2, 2); parts.append(cone)
    for k in range(18):  # scales
        zz = 3.76 + (k // 6) * 0.1; a = 2 * PI * (k % 6) / 6 + (k // 6) * 0.5; rr = 0.15 - (k // 6) * 0.03
        sc = blob(f'Scale{k}', 0.045, (rr * math.cos(a), rr * math.sin(a), zz), CARV, (1, 0.8, 0.5), 6, 4); sc.rotation_euler = (0, math.radians(30), a); parts.append(sc)

    fountain = joinp('Fountain', parts)
    for p_ in fountain.data.polygons: pass

    # ---------- water streams (separate: the story may scroll or hide them) ----------
    streams = []
    for nm, (x, y, z) in spouts.items():
        d = Vector((x, y, 0)).normalized()
        pts = [Vector((x, y, z)) + d * (0.9 * t) + Vector((0, 0, 0.18 * t - 0.62 * t * t)) for t in [i / 10 for i in range(11)]]
        streams.append(tube(f'Stream{nm[-1]}', pts, 0.035, STRM, 8, 3.0))
    # curtains of water off the two bowl lips
    streams.append(lathe_uv('CurtainLow', [(1.53, 2.58), (1.62, 2.2), (1.7, 1.6), (1.76, 0.56)], STRM, 64, 8, 2))
    streams.append(lathe_uv('CurtainUp', [(0.63, 3.5), (0.68, 3.2), (0.74, 2.9), (0.8, 2.6)], STRM, 40, 6, 2))
    sg = group('Streams', streams)

    # ---------- nodes ----------
    add_empty('Water', T(0, 0.55, 0))
    for k, (x, y, z) in SPOTS.items(): add_empty(k, T(x, y, z))
    for nm, (x, y, z) in spouts.items(): add_empty(nm, (x, y, z))
    finish('cw_fountain')

if __name__ == '__main__':
    build()
