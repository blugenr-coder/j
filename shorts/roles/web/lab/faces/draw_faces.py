# Draws the new expression PNGs into faces/ in the existing styles (256x256 RGBA, transparent).
# c_* = classic Roblox family (solid black dot eyes ~16x34 at x 105/149, y 75; simple black strokes)
# plain names = the big-eye family (white eyes with black ring + pupil, like neutral.png / terror.png)
# python3 draw_faces.py [outdir]
import sys, math
from PIL import Image, ImageDraw
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/user/j/shorts/roles/faces'
K = 4; N = 256 * K
INK = (0, 0, 0, 255); RED = (150, 28, 40, 255); RED2 = (205, 70, 85, 255); DARK = (40, 8, 12, 255)
TEAR = (120, 185, 255, 255); TEAR2 = (200, 230, 255, 255); WHITE = (255, 255, 255, 255)
def new(): im = Image.new('RGBA', (N, N), (0, 0, 0, 0)); return im, ImageDraw.Draw(im)
def S(v): return [x * K for x in v]
def ell(d, cx, cy, rx, ry, fill=INK, outline=None, w=0): d.ellipse(S([cx - rx, cy - ry, cx + rx, cy + ry]), fill=fill, outline=outline, width=int(w * K))
def line(d, pts, w, fill=INK):
    d.line([(x * K, y * K) for x, y in pts], fill=fill, width=int(w * K), joint='curve')
    for x, y in (pts[0], pts[-1]): r = w / 2; ell(d, x, y, r, r, fill)
def curve(p0, p1, p2, n=24): return [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]) for t in [i / n for i in range(n + 1)]]
def poly(d, pts, fill): d.polygon([(x * K, y * K) for x, y in pts], fill=fill)
def dots(d, ry=17, rx=8.5, y=75, dx=0): ell(d, 105 - dx, y, rx, ry); ell(d, 149 + dx, y, rx, ry)
def brows_worry(d, y=40, w=7): line(d, curve((80, y + 10), (92, y - 2), (112, y - 6)), w); line(d, curve((176, y + 10), (164, y - 2), (144, y - 6)), w)
def brows_up(d, y=38, w=7): line(d, curve((88, y + 6), (104, y - 6), (120, y + 2)), w); line(d, curve((168, y + 6), (152, y - 6), (136, y + 2)), w)
def brows_angry(d, y=44, w=9): line(d, [(82, y - 10), (118, y + 6)], w); line(d, [(174, y - 10), (138, y + 6)], w)
def tears(d, xs=(105, 149), y0=96, y1=200, w=9):
    for x in xs:
        o = -10 if x < 128 else 10
        pts = curve((x, y0), (x + o * 0.6, (y0 + y1) / 2), (x + o, y1))
        line(d, pts, w, TEAR); line(d, [(px - 1.5, py) for px, py in pts[2:-6]], 2.5, TEAR2)
        ell(d, x + o, y1 + 4, w * 0.75, w, TEAR)
def drop(d, x=196, y=40, s=1.0):
    poly(d, [(x, y - 16 * s), (x - 8 * s, y), (x + 8 * s, y)], TEAR); ell(d, x, y + 2 * s, 9 * s, 9 * s, TEAR); ell(d, x - 3 * s, y + 1 * s, 2.5 * s, 3.5 * s, TEAR2)
def open_mouth(d, cx, cy, rx, ry, shape='O', rim=6):
    # dark open mouth with a red tongue; shape O (oval), D (open smile: flat top, round bottom), U (open frown: round top, flat bottom)
    if shape == 'O':
        ell(d, cx, cy, rx + rim, ry + rim, INK); ell(d, cx, cy, rx, ry, DARK); ell(d, cx, cy + ry * 0.5, rx * 0.62, ry * 0.42, RED)
        return
    pts = []
    for i in range(41):
        a = math.pi * i / 40
        if shape == 'D': pts.append((cx - rx * math.cos(a), cy + ry * math.sin(a)))
        else: pts.append((cx - rx * math.cos(a), cy + ry * 0.25 - ry * math.sin(a) * 0.9))
    if shape == 'D': pts = [(cx + rx * 1.05, cy - ry * 0.05)] + pts[::-1] + [(cx - rx * 1.05, cy - ry * 0.05)]
    def grow(p, k): return [(cx + (x - cx) * (1 + k / rx), cy + (y - cy) * (1 + k / ry)) for x, y in p]
    poly(d, grow(pts, rim), INK); poly(d, pts, DARK)
    if shape == 'D': ell(d, cx, cy + ry * 0.62, rx * 0.55, ry * 0.36, RED)
    else: ell(d, cx, cy + ry * 0.05, rx * 0.5, ry * 0.3, RED)
def save(im, name):
    im.resize((256, 256), Image.LANCZOS).save(f'{OUT}/{name}.png'); print('wrote', name)

# --- c_ family ---
im, d = new(); dots(d, 19, 9.5, 76); brows_worry(d, 38); open_mouth(d, 128, 178, 24, 36, 'O', 7); save(im, 'c_scream')
im, d = new(); dots(d, 18, 9, 76); brows_up(d, 40); open_mouth(d, 128, 172, 15, 20, 'O', 6); save(im, 'c_gasp')
im, d = new(); dots(d, 15, 8, 80); brows_worry(d, 44, 8)
# terror: gritted teeth grimace + sweat drop
d.rounded_rectangle(S([80, 150, 176, 196]), radius=18 * K, fill=INK); d.rounded_rectangle(S([88, 157, 168, 189]), radius=12 * K, fill=WHITE)
line(d, [(88, 173), (168, 173)], 4)
for x in (108, 128, 148): line(d, [(x, 158), (x, 188)], 3.5)
drop(d, 192, 44, 1.1); save(im, 'c_terror')
im, d = new()
for cx in (103, 153):  # squeezed shut eyes (><)
    s = 1 if cx < 128 else -1
    line(d, [(cx - 14 * s, 62), (cx + 10 * s, 76), (cx - 14 * s, 90)], 8)
brows_worry(d, 40, 7); tears(d, (101, 155), 96, 160, 10); open_mouth(d, 128, 182, 34, 30, 'U', 7); save(im, 'c_wail')
im, d = new(); dots(d, 17, 8.5, 75); tears(d, (105, 149), 98, 140, 8)
line(d, curve((80, 160), (128, 214), (176, 160)), 10); save(im, 'c_cry_smile')
im, d = new(); dots(d, 15, 8.5, 80); brows_angry(d, 52, 9); line(d, curve((92, 178), (124, 190), (164, 168)), 9); save(im, 'c_brave')
# open-mouth partners for flapping (v4: closed smile <-> open smile)
im, d = new(); dots(d); open_mouth(d, 128, 166, 40, 34, 'D', 6); save(im, 'c_talk_open')
im, d = new(); dots(d, 17, 8.5, 72); open_mouth(d, 128, 180, 30, 26, 'U', 6); save(im, 'c_sad_open')
im, d = new(); dots(d, 15, 8.5, 80); brows_angry(d, 52, 9); open_mouth(d, 128, 182, 34, 26, 'U', 6); save(im, 'c_angry_open')
im, d = new(); dots(d, 17, 8.5, 80); line(d, [(84, 64), (118, 50)], 6); line(d, [(172, 64), (138, 50)], 6); open_mouth(d, 128, 178, 18, 16, 'O', 6); save(im, 'c_worried_open')

# --- big-eye family (neutral.png style: white eyes, black ring ~6 px, pupils) ---
def bigeyes(d, pr=5, py=0, r=26, ring=6, sq=1.0):
    for cx in (92, 164):
        ell(d, cx, 100, r + ring, (r + ring) * sq, INK); ell(d, cx, 100, r, r * sq, WHITE); ell(d, cx + (4 if cx < 128 else -4), 100 + py, pr, pr, INK)
im, d = new(); bigeyes(d, 4.5, -2); line(d, curve((50, 56), (70, 40), (110, 48)), 7); line(d, curve((206, 56), (186, 40), (146, 48)), 7)
open_mouth(d, 128, 186, 20, 30, 'O', 6); save(im, 'scream')
im, d = new(); bigeyes(d, 7, 4, 25, 6, 0.85); line(d, [(52, 60), (108, 70)], 7); line(d, [(204, 60), (148, 70)], 7)
tears(d, (92, 164), 126, 200, 10); open_mouth(d, 128, 188, 26, 22, 'U', 6); save(im, 'cry')
# tears + frown (the v1 crying face: dot eyes, two tear streaks, a sad arc)
im, d = new(); dots(d, 17, 8.5, 74); tears(d, (105, 149), 96, 150, 8)
line(d, curve((84, 200), (128, 150), (172, 200)), 10); save(im, 'c_tears')
