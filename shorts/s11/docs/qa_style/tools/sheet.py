import json, sys
from PIL import Image, ImageDraw, ImageFont
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
L = json.load(open('luma.json'))['shots']; ims = []
for s in L:
    t = (s['start'] + s['end']) / 2; k = int(round(t * 24)) + 1
    im = Image.open(f'f24/{k:05d}.jpg').convert('RGB').resize((180, 320)); d = ImageDraw.Draw(im)
    d.text((5, 5), f"S{s['i']:02d} {t:.1f}s", font=F, fill=(255, 255, 0), stroke_width=2, stroke_fill=(0, 0, 0))
    d.text((5, 292), f"Y {s['Y']:.0f}", font=F, fill=(255, 255, 0) if s['Y'] >= 65 else (255, 60, 60), stroke_width=2, stroke_fill=(0, 0, 0)); ims.append(im)
c = 12; r = (len(ims) + c - 1) // c; sh = Image.new('RGB', (180 * c, 320 * r))
for j, im in enumerate(ims): sh.paste(im, ((j % c) * 180, (j // c) * 320))
sh.save(sys.argv[1], quality=85)
