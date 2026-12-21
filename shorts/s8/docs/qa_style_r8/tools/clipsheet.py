# clipsheet.py dir T0 out.jpg t1 t2 ... [--old olddir oldT0]  frames of a range clip (24 fps), labelled
import sys
from PIL import Image, ImageDraw, ImageFont
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
d, T0, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]; ts = [float(x) for x in sys.argv[4:]]
ims = []
for t in ts:
    k = int(round((t - T0) * 24)) + 1; im = Image.open(f'{d}/{k:05d}.jpg').convert('RGB'); dr = ImageDraw.Draw(im)
    dr.text((8, 8), f'{t:.2f}', font=F, fill=(255, 255, 0), stroke_width=2, stroke_fill=(0, 0, 0)); ims.append(im)
W, H = ims[0].size; c = min(6, len(ims)); r = (len(ims) + c - 1) // c; sh = Image.new('RGB', (W * c, H * r))
for j, im in enumerate(ims): sh.paste(im, ((j % c) * W, (j // c) * H))
sh.save(out, quality=85)
