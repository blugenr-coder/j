# cw_sky_claw: the giant silver arcade claw that comes down from the cloud (docs/ASSETS.md 5.1). Run: python3 cw_claw.py
# The same design at 1/13 scale is the claw machine's MiniClaw (cw_arcade.py imports make_claw()).
# Sizes (three.js units): hub 2.0 across x 1.5 tall (origin = the cable eye on top, y 0; the hub hangs below it),
#   three prongs 3.6 long, 0.28 thick (huggable), tips curl in, hinges on the hub's bottom rim (r 0.82, y -1.45).
#   Total height ~5.2 when closed. Closed: the tips meet ~0.35 from the axis (holds a hood / a backpack loop between them).
# Nodes (three.js): Hub (the whole claw's body, origin 0), CableTop (y 0.25, the cable attach), ProngA / ProngB / ProngC
#   (hinge pivots, A faces +Z/south at rest), ProngA_Tip ... (knuckle pivots at mid-length: floppiness, line 3),
#   GrabHood, GrabBag, CowGrab (between the closed tips), HugSpot (on ProngA at mid-length, the outside face: Daniel's chest),
#   HoodieHang (where the empty hoodie hangs from the closed tips).
# THE GLB IS EXPORTED CLOSED (prong pivot rotation 0). sets.js SET.clawOpen(o) opens it: each prong pivot turns about its own
#   local X axis (the rim tangent); +0.66 rad (38 deg) = open (span ~5.5 u).
# Materials: Chrome (brushed, metal 0.9: sets.js gives it an env map), ChromeDirty (grime under the hub and at the hinges),
#   Gunmetal (hinges, bolts), CapRed (the domed top cap), GlowCap (the ring of small lights round the cap, emissive: the CLINK
#   pulse), Rubber (tip pads).
from cwkit import *
import sys

def claw_mats(pre=''):
    CH = tmat(pre + 'Chrome', lambda: brushed_arr((0.80, 0.81, 0.83), 31, 256, 0.35), key='cw_chrome', rough=0.22, metal=0.9)
    CD = tmat(pre + 'ChromeDirty', lambda: brushed_arr((0.66, 0.66, 0.66), 32, 256, 0.6, grime=0.55), key='cw_chrome_dirty', rough=0.35, metal=0.85)
    GM = tmat(pre + 'Gunmetal', lambda: brushed_arr((0.26, 0.27, 0.29), 33, 128, 0.5, grime=0.2), key='cw_gunmetal', rough=0.42, metal=0.85)
    RD = tmat(pre + 'CapRed', lambda: paint_arr((0.72, 0.19, 0.16), 34, 256, 0.08, 0.15), key='cw_capred', rough=0.34)
    GL = glow(pre + 'GlowCap', (1.0, 0.86, 0.62), 3.0)
    RB = tmat(pre + 'Rubber', lambda: paint_arr((0.06, 0.06, 0.065), 35, 64, 0.2), key='cw_rubber', rough=0.85)
    return CH, CD, GM, RD, GL, RB

def prong_path(n=14):
    """Centre line of one prong in its hinge plane: (out, z) relative to the hinge, closed pose. Out = away from the axis."""
    ctrl = [(0.0, 0.0), (0.22, -0.45), (0.38, -1.1), (0.40, -1.8), (0.28, -2.5), (0.02, -3.05), (-0.26, -3.36), (-0.48, -3.46)]
    # Catmull-Rom through the control points
    out = []
    P_ = [ctrl[0]] + ctrl + [ctrl[-1]]
    for i in range(1, len(P_) - 2):
        p0, p1, p2, p3 = [np.array(p) for p in P_[i - 1:i + 3]]
        for k in range(n if i < len(P_) - 3 else n + 1):
            t = k / n
            out.append(tuple(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3)))
    return out

def taper_tube(name, pts, r0, r1, m, verts=12, flat=1.0, side=None):
    """tube() with a radius that tapers r0 -> r1 along the path; flat squashes the section along `side` (a Vector)."""
    o = tube(name, pts, 1.0, m, verts, 2.0)
    me = o.data; L = [0.0]
    for a, b in zip(pts, pts[1:]): L.append(L[-1] + (Vector(b) - Vector(a)).length)
    tot = L[-1]
    for vi, v in enumerate(me.vertices):
        ring = vi // verts
        if ring >= len(pts): continue
        c = Vector(pts[ring]); d = v.co - c; f = L[ring] / tot; r = r0 + (r1 - r0) * f
        if side is not None and flat != 1.0:
            s = Vector(side).normalized(); along = d.dot(s); d = d - s * along + s * along * flat
        v.co = c + d * r
    me.update(); return o

def make_claw(S=1.0, pre='', mats=None, lights=12):
    """Builds the claw at scale S (1 = the sky claw) with node names prefixed by `pre`. Returns the root empty (Hub)."""
    CH, CD, GM, RD, GL, RB = mats or claw_mats()
    s = lambda v: v * S
    root = empty(pre + 'Hub', (0, 0, 0)); root.empty_display_size = s(0.3)
    body = []
    # cable eye + shackle on top
    body.append(torus(pre + 'Eye', s(0.16), s(0.05), (0, 0, s(0.16)), GM, (PI / 2, 0, 0), 20, 8))
    body.append(cyl(pre + 'EyeBase', s(0.16), s(0.14), (0, 0, s(-0.02)), GM, 16, bevel=s(0.02)))
    # domed red cap with a ring of lights at its base
    cap = lathe_uv(pre + 'Cap', [(0.0, s(-0.06)), (s(0.22), s(-0.08)), (s(0.48), s(-0.17)), (s(0.66), s(-0.3)), (s(0.76), s(-0.42)), (s(0.8), s(-0.47)), (s(0.0), s(-0.47))], RD, 40, 3, 1.5)
    body.append(cap)
    body.append(lathe_uv(pre + 'CapRing', [(s(0.78), s(-0.47)), (s(0.86), s(-0.47)), (s(0.86), s(-0.55)), (s(0.78), s(-0.55))], CH, 40, 3, 2))
    lamps = []
    for k in range(lights):
        a = 2 * PI * (k + 0.5) / lights
        lamps.append(blob(pre + f'Lamp{k}', s(0.055), (s(0.70) * math.cos(a), s(0.70) * math.sin(a), s(-0.36)), GL, (1, 1, 0.8), 10, 6))
        lamps.append(torus(pre + f'LampRim{k}', s(0.06), s(0.014), (s(0.70) * math.cos(a), s(0.70) * math.sin(a), s(-0.34)), CH, (0, math.radians(30), a), 12, 5))
    # motor housing: chrome drum with two gunmetal bands, vertical ribs and rivets
    body.append(lathe_uv(pre + 'Drum', [(s(0.86), s(-0.55)), (s(0.98), s(-0.62)), (s(1.0), s(-0.7)), (s(1.0), s(-1.18)), (s(0.97), s(-1.26)), (s(0.9), s(-1.3))], CH, 64, 6, 1.4))
    for zz in (-0.72, -1.16):
        body.append(lathe_uv(pre + f'Band{zz}', [(s(1.0), s(zz - 0.04)), (s(1.03), s(zz - 0.03)), (s(1.03), s(zz + 0.03)), (s(1.0), s(zz + 0.04))], GM, 64, 6, 2))
    for k in range(18):
        a = 2 * PI * k / 18
        r = box(pre + f'Rib{k}', (s(0.05), s(0.06), s(0.36)), (s(1.015) * math.cos(a), s(1.015) * math.sin(a), s(-0.94)), CH, s(0.012), 1); r.rotation_euler.z = a
        body.append(r)
        for zz in (-0.72, -1.16):
            body.append(blob(pre + f'Rivet{k}{zz}', s(0.022), (s(1.035) * math.cos(a + 0.17), s(1.035) * math.sin(a + 0.17), s(zz)), GM, (1, 1, 1), 8, 5))
    # a stencilled plate on the front of the drum
    def plate_arr():
        def dr(d, img):
            d.rectangle([4, 4, 252, 92], outline=(40, 40, 44), width=6)
            d.text((128, 50), 'SKY CLAW', font=font(FONT_BLACK, 40), fill=(36, 36, 40), anchor='mm')
            for x in (16, 240):
                for y in (18, 78): d.ellipse([x - 6, y - 6, x + 6, y + 6], fill=(90, 90, 96))
        return text_arr(256, 96, (176, 170, 150), dr)
    PLT = tmat(pre + 'ClawPlate', plate_arr, key='cw_clawplate', rough=0.5, metal=0.4)
    pl = grid(pre + 'Plate', 8, 2, lambda u, v: (s(1.045) * math.cos(-PI / 2 - 0.36 + 0.72 * u) * 1.0, s(1.045) * math.sin(-PI / 2 - 0.36 + 0.72 * u), s(-1.07 + 0.26 * v)), PLT,
              uv_fn=lambda u, v: (u, v)); body.append(pl)
    # bottom plate (grimy) with the hinge brackets
    body.append(lathe_uv(pre + 'Bottom', [(s(0.9), s(-1.3)), (s(0.92), s(-1.36)), (s(0.86), s(-1.44)), (s(0.5), s(-1.5)), (s(0.0), s(-1.52))], CD, 48, 4, 1.4))
    body.append(lathe_uv(pre + 'Spindle', [(s(0.0), s(-1.5)), (s(0.22), s(-1.5)), (s(0.18), s(-1.72)), (s(0.1), s(-1.8)), (s(0.0), s(-1.82))], GM, 24, 2, 2))
    hub_mesh = joinp(pre + 'HubBody', body)
    lamp_mesh = joinp(pre + 'CapLights', lamps)
    for o in (hub_mesh, lamp_mesh):
        mw = o.matrix_world.copy(); o.parent = root; o.matrix_world = mw

    HR, HZ = 0.82, -1.45                         # hinge radius / height
    path = prong_path()
    brackets = []
    J = 6 * 14                                   # knuckle index along the path (~55 % of the length)
    names = 'ABC'
    for k in range(3):
        a = -PI / 2 + 2 * PI * k / 3             # A points to Blender -Y (three +Z, south)
        ca, sa = math.cos(a), math.sin(a)
        radial = Vector((ca, sa, 0)); tang = Vector((-sa, ca, 0))
        hinge = Vector((s(HR) * ca, s(HR) * sa, s(HZ)))
        P3 = [hinge + radial * s(o_) + Vector((0, 0, s(z_))) for (o_, z_) in path]
        # pivot empty at the hinge with local X = the tangent (rotating about +X opens the prong outward)
        piv = empty(pre + 'Prong' + names[k], tuple(hinge)); piv.empty_display_size = s(0.2)
        # make local X = tang, local Z = up, local Y = Z x X
        X = tang.normalized(); Z = Vector((0, 0, 1)); Y = Z.cross(X)
        piv.matrix_world = Matrix.Translation(hinge) @ Matrix((X, Y, Z)).transposed().to_4x4()
        piv.parent = root; piv.matrix_world = Matrix.Translation(hinge) @ Matrix((X, Y, Z)).transposed().to_4x4()
        up = P3[:J + 1]; lo = P3[J:]
        # upper prong: chrome, flattened a little sideways, with an outer rib and the hinge knuckle
        u_parts = [taper_tube(pre + f'ProngUp{k}', up, s(0.15), s(0.13), CH, 12, 0.85, tang)]
        u_parts.append(taper_tube(pre + f'RibUp{k}', [p + radial * s(0.11) for p in up[2:-3]], s(0.045), s(0.04), CD, 8))
        u_parts.append(cyl(pre + f'Knuckle{k}', s(0.12), s(0.44), tuple(hinge), GM, 16, rot=(0, PI / 2, a + PI / 2), bevel=s(0.02)))
        for sd in (-1, 1):
            u_parts.append(cyl(pre + f'Bolt{k}{sd}', s(0.07), s(0.06), tuple(hinge + tang * s(0.33 * sd)), GM, 6, rot=(0, PI / 2, a + PI / 2), bevel=s(0.01)))
            br = box(pre + f'Bracket{k}{sd}', (s(0.08), s(0.22), s(0.3)), tuple(hinge + tang * s(0.26 * sd) + Vector((0, 0, s(0.1)))), GM, s(0.02), 1); br.rotation_euler.z = a + PI / 2
            brackets.append(br)
        up_mesh = joinp(pre + f'ProngMesh{names[k]}', u_parts)
        mw = up_mesh.matrix_world.copy(); up_mesh.parent = piv; up_mesh.matrix_world = mw
        # knuckle pivot at the joint
        jp = P3[J]
        tip_piv = empty(pre + 'Prong' + names[k] + '_Tip', tuple(jp)); tip_piv.empty_display_size = s(0.15)
        tip_piv.matrix_world = Matrix.Translation(jp) @ Matrix((X, Y, Z)).transposed().to_4x4()
        mw = tip_piv.matrix_world.copy(); tip_piv.parent = piv; tip_piv.matrix_world = mw
        l_parts = [taper_tube(pre + f'ProngLo{k}', lo, s(0.13), s(0.11), CH, 12, 0.85, tang)]
        l_parts.append(cyl(pre + f'Joint{k}', s(0.11), s(0.32), tuple(jp), GM, 16, rot=(0, PI / 2, a + PI / 2), bevel=s(0.02)))
        for sd in (-1, 1):
            l_parts.append(cyl(pre + f'JBolt{k}{sd}', s(0.06), s(0.05), tuple(jp + tang * s(0.18 * sd)), GM, 6, rot=(0, PI / 2, a + PI / 2), bevel=s(0.01)))
        # the rubber tip pad on the hook
        tp = lo[-1]; td = (Vector(lo[-1]) - Vector(lo[-3])).normalized()
        pad = blob(pre + f'Pad{k}', s(0.16), tuple(Vector(tp) + td * s(0.04)), RB, (1, 1, 1), 12, 8); l_parts.append(pad)
        l_parts.append(taper_tube(pre + f'PadNeck{k}', [lo[-4], lo[-2]], s(0.135), s(0.15), RB, 12))
        lo_mesh = joinp(pre + f'ProngTipMesh{names[k]}', l_parts)
        mw = lo_mesh.matrix_world.copy(); lo_mesh.parent = tip_piv; lo_mesh.matrix_world = mw
        if k == 0:
            hs = P3[int(J * 0.85)] + radial * s(0.32)
            add_empty(pre + 'HugSpot', tuple(hs), piv)
    bm_ = joinp(pre + 'Brackets', brackets); mw = bm_.matrix_world.copy(); bm_.parent = root; bm_.matrix_world = mw
    # grab points (closed tips meet around z -4.9 at ~0.35 from the axis)
    tz = s(HZ + path[-1][1]);
    add_empty(pre + 'GrabHood', (0, 0, tz + s(0.15)), root); add_empty(pre + 'GrabBag', (0, 0, tz + s(0.1)), root)
    add_empty(pre + 'CowGrab', (0, 0, tz + s(0.3)), root); add_empty(pre + 'HoodieHang', (0, 0, tz + s(0.05)), root)
    add_empty(pre + 'CableTop', (0, 0, s(0.25)), root)
    return root

def build():
    reset(); seed(301)
    make_claw(1.0, '')
    finish('cw_sky_claw')

if __name__ == '__main__':
    build()
