# Paint textures shared by the boat2 boats (copied from bt2_boat_new.py, which builds on import).
from bt2kit import *

def hexs(h): return np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])

# ------------------------------------------------------------------ textures
def paint_planks(rgb, rows, sd, size=512, seam=0.5, streak=0.05, chips=0.0, grime=0.0, butts=True):
    """Fresh (or old) paint over planks: rows strakes along v (v 0 = bottom of the band), brush streaks along u,
    dark caulked seams, a few butt joints, optional chips showing wood and waterline grime."""
    r = np.random.default_rng(sd); yy, xx = np.mgrid[0:size, 0:size] / size
    vv = 1 - yy                                            # image row 0 = v 1
    row = np.minimum((vv * rows).astype(int), rows - 1); fr = (vv * rows) % 1
    tone = r.uniform(0.95, 1.05, rows)[row]
    st = pn(size, size, 90, 3, sd) * streak + pn(size, size, 8, 8, sd + 1) * 0.025
    col = np.array(rgb)[None, None] * (tone + st)[..., None]
    sh = np.clip(np.minimum(fr, 1 - fr) * size / rows / 3.0, 0, 1)
    col = col * (1 - seam * (1 - sh) ** 3)[..., None]
    col = col * (1 + 0.06 * (fr < 0.5) * (0.5 - fr) * 2 * 0)[..., None]
    if butts:
        for k in range(rows):
            for x in r.uniform(0, 1, 1):
                m = (row == k) & (np.abs(xx - x) < 1.2 / size); col[m] *= 0.62
    if chips:
        wood = wood_arr((0.5, 0.35, 0.22), sd + 5, size, 0.8, 0.4)
        c = fbm(size, sd + 9, (16, 32, 64, 128)) > (1 - chips)
        col = np.where(c[..., None], wood * 0.85, col)
    if grime:
        g = fbm(size, sd + 11, (4, 8, 16, 32))
        col = col * (1 - grime * (0.5 + 0.5 * g) * np.clip((0.35 - vv) / 0.35, 0, 1))[..., None]
    return np.clip(col, 0, 1)

def antifoul(size=256, sd=4):
    g = fbm(size, sd, (4, 8, 16, 32)); yy = np.mgrid[0:size, 0:size][0] / size
    c = hexs('#3a1f1a') * (0.75 + 0.45 * g)[..., None]
    return np.clip(c, 0, 1)

def deck_tex(size=512, sd=3):
    a = wood_arr((0.62, 0.48, 0.30), sd, size, 0.7, 0.05)
    # black caulking between the deck planks (band edges)
    vv = np.linspace(0, 1, size, endpoint=False)[:, None]; bv = (vv * NB) % 1
    return np.clip(a * (1 - 0.65 * (np.minimum(bv, 1 - bv) < 0.025))[..., None] if False else a * (1 - 0.65 * (np.minimum(bv, 1 - bv) < 0.025)).reshape(size, 1, 1), 0, 1)

