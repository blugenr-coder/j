#!/usr/bin/env python3
"""#15 faces (cast part): faces/<name>.png -> faces/r15_<new>.png (+ Daniel's glasses versions dg_r15_<new>.png)

  r15_sadbrow   the round-eye 'sad' face with its brows flipped to the SAD slant (high at the middle, low at the outer ends):
                the stock sad.png brows slant down to the middle and read as ANGRY on Dad ("Dad hasn't smiled since").
  r15_hurt      'sad' brows + the r_tired heavy lids? no: the sad brows over the 'worried' mouth (a tired, hurt look)
Pure function of the source PNGs.
"""
import os, numpy as np
from PIL import Image
from scipy import ndimage
F = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'faces')

def flip_brows(src):
    a = np.array(src.convert('RGBA')); al = a[..., 3] > 40
    lab, n = ndimage.label(al); out = a.copy()
    for k in range(1, n + 1):
        m = lab == k; ys, xs = np.where(m)
        if ys.max() > 95 or ys.min() < 10 or m.sum() < 15: continue          # brows only: above the eyes
        x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
        crop = a[y0:y1 + 1, x0:x1 + 1].copy(); mk = m[y0:y1 + 1, x0:x1 + 1]
        out[y0:y1 + 1, x0:x1 + 1][mk] = 0
        fl = crop[:, ::-1]; fm = mk[:, ::-1]
        reg = out[y0:y1 + 1, x0:x1 + 1]; reg[fm] = fl[fm]
    return Image.fromarray(out, 'RGBA')

def paste_mouth(dst, mouth_src):
    a = np.array(dst); b = np.array(mouth_src.convert('RGBA'))
    a[150:, :] = 0; a[150:, :][b[150:, :, 3] > 0] = b[150:, :][b[150:, :, 3] > 0]
    return Image.fromarray(a, 'RGBA')

for pre in ('', 'dg_'):
    sad = Image.open(os.path.join(F, pre + 'sad.png'))
    sb = flip_brows(sad); sb.save(os.path.join(F, pre + 'r15_sadbrow.png'))
    paste_mouth(sb.copy(), Image.open(os.path.join(F, pre + 'worried.png'))).save(os.path.join(F, pre + 'r15_hurt.png'))
print('ok')
