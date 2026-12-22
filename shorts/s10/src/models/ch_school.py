# s10 "The Last Street": ch_school.glb (docs/ASSETS.md 5.8): the school on d5, s7's cw_school look (red SchoolBrick, cream
# trim, tall windows with kids' drawings, flat gravel roof behind a parapet) rebuilt to fit one 12 u square:
#   footprint 11.0 x 9.0, two storeys, parapet top 8.5, a white bell cupola on the roof centre to 11.0, the SCHOOL sign over the
#   door, door 1.6 x 2.6, a flagpole with a rigid painted-metal pennant (no cloth), roof vents, a skylight and a painted chess
#   knight on the gravel (the school team's logo, read from the top-downs).
# Front = Blender -Y (three +Z); sets.js turns it PI so the front faces First Street (-Z). Origin = the footprint centre.
# Run: python3 src/models/ch_school.py
from gdkit import *
import houses as H
from cw_landmarks import lit_tex, tbx, panel, drawing_window_arr, school_sign_arr

def done(name):
    assert name.startswith('ch_'), name; export_extras(name)

def knight_logo_arr(S=512):
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    d.ellipse((10, 10, S - 10, S - 10), fill=(244, 240, 228, 255)); d.ellipse((40, 40, S - 40, S - 40), fill=(40, 70, 130, 255))
    k = [(-0.42, -0.62), (0.42, -0.62), (0.42, -0.48), (0.3, -0.4), (0.26, -0.12), (0.06, 0.06), (0.28, 0.0), (0.4, 0.1), (0.38, 0.24),
         (0.16, 0.44), (0.06, 0.62), (-0.02, 0.5), (-0.14, 0.58), (-0.2, 0.42), (-0.3, 0.18), (-0.34, -0.12), (-0.3, -0.4), (-0.42, -0.48)]
    d.polygon([(S / 2 + x * S * 0.42, S / 2 - y * S * 0.42) for x, y in k], fill=(244, 240, 228, 255))
    a = np.asarray(img).astype(np.float32) / 255
    a[..., :3] *= (0.9 + 0.12 * fbm(S, 5, (8, 16, 32)))[..., None]
    return np.clip(a, 0, 1)

def build():
    reset(); seed(163)
    brick = tmat('SchoolBrick', lambda: H.brick_tex((0.62, 0.3, 0.21), 63), key='cw_school_brick', rough=0.9)
    trim = pmat('SchoolTrim', (0.88, 0.85, 0.78), 0.7)
    par = tmat('Parapet', lambda: H.plaster_tex((0.8, 0.77, 0.7), 64), key='cw_parapet', rough=0.85)
    gravel = tmat('Gravel', lambda: H.stone_tex((0.5, 0.48, 0.45), 65, 128, 90), key='cw_gravel', rough=1.0)
    metal_ = pmat('RoofMetal', (0.62, 0.64, 0.66), 0.45, 0.6)
    frame = pmat('WinFrame', (0.9, 0.9, 0.86), 0.5)
    white = tmat('CupolaWhite', lambda: H.plaster_tex((0.93, 0.92, 0.88), 66), key='ch_cupola', rough=0.7)
    W, D, ZT = 11.0, 9.0, 7.7
    hw, hd, yf = W / 2, D / 2, -D / 2
    P = [tbx('Body', (W, D, ZT), (0, 0, ZT / 2), brick, 1 / 2.6),
         box('Base', (W + 0.2, D + 0.2, 0.6), (0, 0, 0.3), par, 0.02, 1),
         box('Band', (W + 0.16, D + 0.16, 0.22), (0, 0, 3.9), trim, 0.02, 1)]
    for (sx, sy, x, y) in ((W + 0.3, 0.4, 0, yf), (W + 0.3, 0.4, 0, -yf), (0.4, D, -hw, 0), (0.4, D, hw, 0)):
        P.append(tbx('Par', (sx, sy, 0.8), (x, y, ZT + 0.4), par, 1 / 2.0)); P.append(box('Coping', (sx + 0.14, sy + 0.14, 0.1), (x, y, ZT + 0.85), trim, 0.02, 1))
    rf = box('RoofDeck', (W - 0.4, D - 0.4, 0.06), (0, 0, ZT + 0.03), gravel, 0, 1); uvbox(rf, 1 / 3.0); P.append(rf)
    # the knight logo painted on the gravel (a thin raised disc, not a coplanar decal), back half of the roof
    lm = tmat('KnightLogo', knight_logo_arr, key='ch_school_logo', rough=0.8)
    lg = cyl('LogoDisc', 1.7, 0.02, (2.2, 1.6, ZT + 0.07), lm, 40)
    me = lg.data; lay = me.uv_layers.get('UVMap') or me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        for li in p.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co; lay.data[li].uv = (co.x / 3.4 + 0.5, co.y / 3.4 + 0.5)
    P.append(lg)
    for (x, y, h) in ((-3.8, 2.8, 1.0), (-4.3, -2.6, 0.8), (4.2, -2.8, 0.9)):
        P.append(cyl('Vent', 0.2, h, (x, y, ZT + h / 2), metal_, 12)); P.append(cyl('VentCap', 0.32, 0.08, (x, y, ZT + h + 0.04), metal_, 12))
    P.append(box('Skylight', (1.8, 1.8, 0.4), (-2.2, 2.2, ZT + 0.2), frame, 0.03, 2))
    P.append(box('SkyGlass', (1.55, 1.55, 0.06), (-2.2, 2.2, ZT + 0.42), mat('Window', (1.0, 0.85, 0.55), 0.2), 0, 1))
    # bell cupola on the roof centre: a square base, four posts, a bell, a little dome and a finial (top 11.0)
    P.append(box('CupBase', (2.0, 2.0, 1.0), (0, -0.5, ZT + 0.5), white, 0.03, 2))
    for sx in (-1, 1):
        for sy in (-1, 1): P.append(box('CupPost', (0.2, 0.2, 1.1), (sx * 0.8, -0.5 + sy * 0.8, ZT + 1.55), white, 0.02, 1))
    P.append(box('CupRoof', (2.2, 2.2, 0.16), (0, -0.5, ZT + 2.18), white, 0.03, 2))
    P.append(lth('CupDome', [(0.0, ZT + 2.26), (0.95, ZT + 2.26), (0.85, ZT + 2.6), (0.55, ZT + 2.86), (0.2, ZT + 2.98), (0.0, ZT + 3.0)], trim, 24, (0, -0.5, 0)))
    P.append(lth('Bell', [(0.0, ZT + 1.2), (0.42, ZT + 1.2), (0.36, ZT + 1.35), (0.28, ZT + 1.75), (0.12, ZT + 1.95), (0.0, ZT + 1.97)], pmat('BellBronze', (0.6, 0.44, 0.22), 0.35, 0.8), 20, (0, -0.5, 0)))
    P.append(rod('Finial', (0, -0.5, ZT + 3.0), (0, -0.5, 11.0 - 0.12), 0.04, metal_)); P.append(ico('FinialBall', 0.12, (0, -0.5, 10.9), metal_, sub=2))
    # windows
    pane_mats = [lit_tex(f'Drawings{k}', drawing_window_arr(70 + k), 0.18, 0.25) for k in range(4)]
    plain = mat('Window', (1.0, 0.85, 0.55), 0.2)
    def win(x, y, z, rz, k):
        g = [box('Frm', (1.6, 0.14, 2.4), (0, 0.0, 0), frame, 0.02, 1)]
        pm = pane_mats[k % 4] if k % 3 != 2 else plain
        if pm is plain: g.append(box('Pn', (1.36, 0.04, 2.14), (0, -0.08, 0), plain, 0, 1))
        else: g.append(panel('Pn', 1.36, 2.14, pm, (0, -0.09, 0)))
        g.append(box('Mid', (1.36, 0.06, 0.07), (0, -0.1, 0.22), frame, 0, 1)); g.append(box('Mul', (0.06, 0.06, 2.14), (0, -0.1, 0), frame, 0, 1))
        g.append(box('Sill', (1.8, 0.3, 0.12), (0, -0.14, -1.27), trim, 0.02, 1))
        o = joinp('Win', g); o.rotation_euler = (0, 0, rz); o.location = (x, y, z); return o
    k = 0
    for row, z in enumerate((2.2, 5.9)):
        for x in (-4.3, -2.6, 2.6, 4.3):
            P.append(win(x, yf - 0.02, z, 0, k)); k += 1
        for x in (-4.0, -2.0, 0.0, 2.0, 4.0):
            P.append(win(x, -yf + 0.02, z, PI, k)); k += 1
        for y in (-2.4, 0.0, 2.4):
            P.append(win(-hw - 0.02, y, z, -PI / 2, k)); k += 1; P.append(win(hw + 0.02, y, z, PI / 2, k)); k += 1
    # entrance: steps, door (1.6 x 2.6), canopy, SCHOOL sign over it
    P.append(box('Porch', (3.2, 1.4, 0.3), (0, yf - 0.7, 0.15), par, 0.02, 1))
    door = pmat('SchoolDoor', (0.18, 0.32, 0.55), 0.5)
    for s in (-1, 1):
        P.append(box(f'Door{s}', (0.78, 0.1, 2.6), (s * 0.4, yf - 0.03, 0.3 + 1.3), door, 0.02, 2))
        P.append(box(f'DoorWin{s}', (0.4, 0.04, 0.8), (s * 0.4, yf - 0.1, 0.3 + 1.85), plain, 0, 1))
    P.append(box('DoorFrame', (1.9, 0.08, 0.16), (0, yf - 0.06, 2.98), trim, 0.02, 1))
    P.append(box('Canopy', (3.0, 1.4, 0.22), (0, yf - 0.7, 3.25), trim, 0.03, 2))
    sg = tmat('SchoolSign', school_sign_arr, key='cw_school_sign', rough=0.6)
    P.append(box('SignBoard', (3.4, 0.14, 0.72), (0, yf - 0.06, 4.6), trim, 0.02, 1))
    P.append(panel('SignFace', 3.24, 0.62, sg, (0, yf - 0.14, 4.6)))
    # flagpole with a rigid pennant (painted metal, no cloth) at the front-left corner
    P.append(rod('Flagpole', (-5.0, yf - 0.9, 0.6), (-5.0, yf - 0.9, 10.0), 0.06, metal_))
    P.append(ico('PoleBall', 0.13, (-5.0, yf - 0.9, 10.1), pmat('Gilt', (0.9, 0.7, 0.25), 0.3, 0.9), sub=2))
    pen = prism('Pennant', [(0.0, 0.0), (1.6, 0.35), (0.0, 0.7)], 0.03, pmat('PennantBlue', (0.2, 0.36, 0.7), 0.45, 0.2), (-5.0 + 0.04, yf - 0.9, 9.0))
    P.append(pen); P.append(box('PoleFoot', (0.5, 0.5, 0.6), (-5.0, yf - 0.9, 0.3), par, 0.02, 1))
    joinp('School', P)
    add_empty('RoofTop', (0, 0, ZT + 0.06)); add_empty('CupolaTop', (0, -0.5, 11.0))
    done('ch_school')

if __name__ == '__main__':
    build()
