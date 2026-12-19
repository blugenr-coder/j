#!/usr/bin/env python3
"""Reference-style face decals (docs/LOOK_CHARS.md section 4).  python3 src/faces/gen_faces_ref.py [outdir=faces]
Black marker ink on a transparent 256x256 PNG, drawn at 4x and downsampled. The head front covers texture x 21..235,
y 20..232 (measured with a grid on av2_daniel), so the head is W = 214 px wide.
Pass 2 sizes, measured on full-size reference frames (v2 9 s, 31 s, 94 s, 116 s; v1 24 s, 30 s, 112 s) as a share of W:
eye 0.12 x 0.19 (26 x 42 px) on y=98, 0.29 W apart; main stroke 0.056 W (12 px); the smile is a deep U, 0.33 W wide and
0.21 W deep; the frown is the same U upside down; the scream mouth is 0.36 W x 0.40 W, white inside.
Keeps scene.js faceVar() working: eyes are solid dark blobs centred above y=143, every mouth is centred below it, brows
never touch an eye (2.5 px gap), tears and red/white fills are not "ink". Writes every legacy name plus new ones, and a
dn_<name> copy of each with Daniel's round wire glasses. The golden-ticket files stay as <name>_old.png and the first
redraw (pass 1) as faces/_pass1/<name>.png: neither is overwritten."""
import sys, os, math
from PIL import Image, ImageDraw
K = 4; N = 256
INK = (17, 17, 17, 255); RED = (222, 48, 52, 255); WHITE = (248, 248, 246, 255); TEAR = (126, 220, 214, 255); TEARD = (46, 150, 160, 255)
EX = (97, 159); EY = 98; EW = 26; EH = 42; MY = 166; LW = 12

class F:
    def __init__(s): s.im = Image.new('RGBA', (N * K, N * K), (0, 0, 0, 0)); s.d = ImageDraw.Draw(s.im)
    def dot(s, x, y, r, c=INK): s.d.ellipse([(x - r) * K, (y - r) * K, (x + r) * K, (y + r) * K], fill=c)
    def ell(s, x, y, w, h, c=INK): s.d.ellipse([(x - w / 2) * K, (y - h / 2) * K, (x + w / 2) * K, (y + h / 2) * K], fill=c)
    def line(s, pts, w=LW, c=INK):
        s.d.line([(x * K, y * K) for x, y in pts], fill=c, width=int(w * K), joint='curve')
        for x, y in pts: s.dot(x, y, w / 2, c)
    def quad(s, p0, p1, p2, w=LW, c=INK, n=24):
        s.line([((1 - t) ** 2 * p0[0] + 2 * t * (1 - t) * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * t * (1 - t) * p1[1] + t * t * p2[1]) for t in [i / n for i in range(n + 1)]], w, c)
    def arc(s, cx, cy, rx, ry, a0, a1, w=LW, c=INK, n=40):
        """part of an ellipse, angles in degrees, 0 = +x, 90 = down (screen y)"""
        s.line([(cx + rx * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + ry * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)], w, c)
    def poly(s, pts, c): s.d.polygon([(x * K, y * K) for x, y in pts], fill=c)
    def erase(s, pts): s.d.polygon([(x * K, y * K) for x, y in pts], fill=(0, 0, 0, 0))
    def out(s): return s.im.resize((N, N), Image.LANCZOS)

# ---------- eyes ----------
def eyes(f, kind='dot', dy=0):
    y = EY + dy
    for i, x in enumerate(EX):
        sg = -1 if i == 0 else 1
        if kind == 'dot': f.ell(x, y, EW, EH)
        elif kind == 'small': f.ell(x, y + 2, EW - 5, EH - 10)
        elif kind in ('hollow', 'dazed'):            # white oval, thin outline, no pupil, two lash ticks low on the outer side (v1 24 s, v4 66 s)
            f.ell(x, y, EW + 2, EH + 2); f.ell(x, y, EW + 2 - 10, EH + 2 - 10, WHITE)
            if kind == 'hollow': f.line([(x + sg * 15, y + 13), (x + sg * 21, y + 17)], 4.5); f.line([(x + sg * 11, y + 20), (x + sg * 16, y + 25)], 4.5)
        elif kind == 'caret':                        # ^ ^ (v3 22 s, v4 24 s): wide and thick
            f.line([(x - 17, y + 9), (x, y - 9), (x + 17, y + 9)], 10)
        elif kind == 'shut':                         # closed lids, bulging down (v1 84 s, v2 112 s)
            f.arc(x, y - 4, 15, 13, 12, 168, 9)
        elif kind == 'squeeze':                      # > < (v3 50 s, v4 60 s)
            f.line([(x + sg * 16, y - 15), (x - sg * 11, y), (x + sg * 16, y + 15)], 7.5)
        elif kind == 'lid':                          # half-lidded: the oval with a flat top under a lid line (smug, bored; v4 62 s)
            f.ell(x, y, EW, EH); f.erase([(x - 24, y - 34), (x + 24, y - 34), (x + 24, y - 3), (x - 24, y - 3)]); f.line([(x - 15, y - 9), (x + 15, y - 9)], 8)
def clip_eye_under(f, i, a, b, gap=2.5, w=LW):
    """cut the part of eye i that is above the brow line a-b (+ a gap), like the refs' pressed eyes (v2 31 s, 94 s; v4 54 s)"""
    (x0, y0), (x1, y1) = (a, b) if a[0] < b[0] else (b, a)
    o = w / 2 + gap; m = (y1 - y0) / (x1 - x0); xa, xb = (0, 127) if i == 0 else (129, 256)
    f.erase([(xa, y0 + m * (xa - x0) + o), (xb, y0 + m * (xb - x0) + o), (xb, 0), (xa, 0)])
# ---------- brows ----------
def brows(f, kind):
    L, R = EX
    if kind == 'sad':        # inner ends high, the outer end droops onto the eye and cuts its corner (v1 0 s, 82 s, 112 s; v2 54 s)
        for i, (x, sg) in enumerate(((L, 1), (R, -1))):
            a, b = (x - sg * 20, EY - 15), (x + sg * 17, EY - 33); clip_eye_under(f, i, a, b, 2.5, 8)
            f.quad(a, (x - sg * 2, EY - 31), b, 8)
    elif kind == 'up':       # raised arcs (surprise)
        for x in (L, R): f.arc(x, EY - 30, 16, 11, 200, 340, 7)
    elif kind == 'angry':    # both pressed: thick bars, inner ends low, cutting the top off the eyes (v4 54 s teacher, v2 42 s)
        for i, (x, sg) in enumerate(((L, 1), (R, -1))):
            a, b = (x - sg * 23, EY - 25), (x + sg * 19, EY - 4); clip_eye_under(f, i, a, b); f.line([a, b], LW)
    elif kind == 'stern':    # one raised arch over a whole eye + one pressed bar over a half eye: the hero's and the mayor's
        f.arc(L, EY - 22, 22, 17, 196, 344, 10)           # angry face (v1 80 s, v2 30 s, 31 s, 94 s)
        a, b = (R - 24, EY - 8), (R + 25, EY - 15); clip_eye_under(f, 1, a, b); f.line([a, b], LW); f.line([a, (R - 25, EY - 1)], LW - 2)
    elif kind == 'skeptic':  # one flat brow low, one raised (doubt)
        f.arc(R, EY - 24, 19, 13, 200, 340, 8)
        a, b = (L - 22, EY - 9), (L + 22, EY - 7); clip_eye_under(f, 0, a, b, 2.5, 10); f.line([a, b], 10)
# ---------- mouths ----------
def mouth(f, kind, dy=0):
    y = MY + dy; cx = 128
    if kind == 'flat': f.line([(cx - 21, y), (cx + 21, y)])
    elif kind == 'flat_s': f.line([(cx - 13, y), (cx + 13, y)])
    elif kind == 'slant': f.line([(cx - 20, y + 5), (cx + 20, y - 5)])
    elif kind == 'smile': f.arc(cx, y - 16, 29, 32, 0, 180)                 # the deep U of v2 9 s / v1 30 s: 70 x 44 px outside
    elif kind == 'smile_s': f.arc(cx, y - 9, 22, 19, 0, 180)
    elif kind == 'smile_big': f.arc(cx, y - 19, 37, 38, 0, 180)               # v2 116 s
    elif kind == 'smirk': f.quad((cx - 24, y - 2), (cx + 2, y + 20), (cx + 28, y - 14))
    elif kind == 'frown': f.arc(cx, y + 16, 30, 31, 180, 360)                 # v2 31 s, 94 s
    elif kind == 'frown_s': f.arc(cx, y + 9, 20, 18, 180, 360)
    elif kind in ('open', 'open_s', 'open_big'):   # red D mouth, flat top, round bottom, thick outline (v2 130 s, v4 57 s, 58 s, v1 114 s)
        w, h = {'open': (30, 34), 'open_s': (20, 18), 'open_big': (36, 42)}[kind]; y0 = y - h * 0.5
        pts = [(cx - w, y0)] + [(cx + w * math.cos(a), y0 + h * math.sin(a)) for a in [math.pi * i / 24 for i in range(25)]]
        f.poly(pts, RED); f.line(pts + [pts[0]], 9)
    elif kind in ('open_sad', 'open_sad_s'):       # red mouth, arched top, flat bottom (v1 82 s, 118 s, v2 158 s)
        w, h = {'open_sad': (26, 28), 'open_sad_s': (18, 18)}[kind]; y0 = y + h * 0.5
        pts = [(cx - w * math.cos(a), y0 - h * math.sin(a)) for a in [math.pi * i / 24 for i in range(25)]]
        f.poly(pts, RED); f.line(pts + [pts[0]], 9)
    elif kind == 'o':                              # small round mouth, white inside (the scream family, shut down)
        f.ell(cx, y, 28, 32); f.ell(cx, y, 28 - 16, 32 - 16, WHITE)
    elif kind in ('scream', 'scream_s'):           # tall arch, white inside, flat bottom, thick outline (v1 24 s, v2 4 s, v4 66 s)
        w, h = {'scream': (32, 80), 'scream_s': (23, 52)}[kind]; yb = y + h * 0.42; yt = yb - h + w
        pts = [(cx - w, yb)] + [(cx - w * math.cos(a), yt - w * 1.05 * math.sin(a)) for a in [math.pi * i / 24 for i in range(25)]] + [(cx + w, yb)]
        f.poly(pts, WHITE); f.line(pts + [pts[0]], 10)
def tears(f, long=True, shut=False):
    for x in EX:   # mint-cyan streak from under the eye with a drop at the end (v1 104-160 s)
        y0 = EY + (10 if shut else EH / 2 + 1); y1 = EY + (72 if long else 50)
        f.line([(x, y0), (x, y1)], 13, TEARD); f.dot(x, y1 + 3, 9, TEARD)
        f.line([(x, y0), (x, y1)], 8.5, TEAR); f.dot(x, y1 + 3, 6.8, TEAR)
def glasses(f):  # Daniel: thin round wire frames joined by a bridge (one connected stroke wider than 115 px: never read as eyes)
    r = 30; L, R = EX
    for x in (L, R): f.arc(x, EY + 1, r, r * 1.02, 0, 360, 4.6, n=56)
    f.quad((L + r, EY - 3), (128, EY - 9), (R - r, EY - 3), 4.6)
    f.line([(L - r, EY - 4), (L - r - 8, EY - 7)], 4.6); f.line([(R + r, EY - 4), (R + r + 8, EY - 7)], 4.6)

# name: (eyes, brows, mouth, extras)   — the ref frame each one copies is listed in docs/LOOK_CHARS.md
SPEC = {
 # calm
 'neutral': ('dot', None, 'flat', ''), 'blank': ('small', None, 'flat_s', ''), 'c_neutral': ('dot', None, 'smile_s', ''),
 'happy': ('dot', None, 'smile', ''), 'c_grin': ('caret', None, 'smile', ''), 'c_happy': ('caret', None, 'open', ''), 'grin': ('dot', None, 'open', ''),
 'c_joy': ('dot', None, 'smile_big', ''),
 # talking pairs
 'talk': ('dot', None, 'open_s', ''), 'c_talk': ('dot', None, 'flat_s', ''), 'c_talk_open': ('dot', None, 'open', ''),
 # sad / worried
 'sad': ('dot', 'sad', 'frown', ''), 'c_sad': ('dot', None, 'frown', ''), 'c_sad_open': ('dot', 'sad', 'open_sad', ''),
 'worried': ('dot', 'sad', 'frown_s', ''), 'c_worried': ('dot', 'sad', 'flat_s', ''), 'c_worried_open': ('dot', 'sad', 'open_sad_s', ''),
 # anger / resolve / adults
 'c_angry': ('dot', 'stern', 'frown', ''), 'c_angry_open': ('dot', 'angry', 'open_sad', ''), 'c_brave': ('dot', 'angry', 'flat', ''),
 'c_sus': ('dot', 'skeptic', 'slant', ''), 'c_smug': ('lid', None, 'smirk', ''), 'evil': ('dot', 'angry', 'smile', ''), 'c_stern': ('dot', 'stern', 'frown', ''), 'c_furious': ('dot', 'angry', 'frown', ''),
 # fear
 'shock': ('hollow', None, 'flat_s', ''), 'c_shock': ('hollow', 'up', 'o', ''), 'c_gasp': ('hollow', None, 'scream_s', ''),
 'scream': ('hollow', None, 'scream', ''), 'c_scream': ('hollow', None, 'scream', ''), 'terror': ('hollow', 'sad', 'frown_s', ''), 'c_terror': ('hollow', None, 'flat_s', ''),
 # crying
 'c_tears': ('dot', 'sad', 'frown', 't'), 'cry': ('dot', 'sad', 'open_sad', 't'), 'c_cry': ('shut', 'sad', 'frown', 't'), 'c_wail': ('shut', 'sad', 'open_sad', 't'),
 'c_cry_smile': ('dot', 'sad', 'smile', 't'), 'c_terror_cry': ('hollow', None, 'scream', 't'),
 # eyes shut / special
 'sleep': ('shut', None, 'flat_s', ''), 'c_closed': ('shut', None, 'frown_s', ''), 'c_dazed': ('dazed', None, 'flat', ''),
 'c_squeeze': ('squeeze', None, 'flat', ''), 'c_squeeze_open': ('squeeze', None, 'scream_s', ''), 'c_bored': ('lid', None, 'slant', ''),
}
LEGACY = ['blank','c_angry','c_angry_open','c_brave','c_cry','c_cry_smile','c_gasp','c_grin','c_happy','c_neutral','c_sad','c_sad_open','c_scream','c_shock','c_smug','c_sus','c_talk','c_talk_open','c_tears','c_terror','c_wail','c_worried','c_worried_open','cry','evil','grin','happy','neutral','sad','scream','shock','sleep','talk','terror','worried']
def draw(name, gl=False):
    e, b, m, x = SPEC[name]; f = F()
    if 't' in x: tears(f, long=(m not in ('smile',)), shut=(e == 'shut'))
    eyes(f, e, dy=(-8 if m in ('scream', 'scream_s') else 0))
    if b: brows(f, b)
    mouth(f, m)
    if gl: glasses(f)
    return f.out()
if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', '..', 'faces')
    os.makedirs(out, exist_ok=True)
    assert all(n in SPEC for n in LEGACY)
    for n in SPEC:
        p = os.path.join(out, n + '.png'); old = os.path.join(out, n + '_old.png')
        if os.path.exists(p) and not os.path.exists(old) and n in LEGACY and '--keep-old' in sys.argv: os.rename(p, old)
        draw(n).save(p); draw(n, True).save(os.path.join(out, 'dn_' + n + '.png'))
    print(len(SPEC), 'faces +', len(SPEC), 'dn_ ->', out)
