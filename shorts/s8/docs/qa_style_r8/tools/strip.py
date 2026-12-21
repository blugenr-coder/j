# strip.py out.jpg t1 t2 ...  (frames from f24 at 24 fps), labelled
import sys
from PIL import Image, ImageDraw, ImageFont
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
ts = [float(x) for x in sys.argv[2:]]; ims = []
for t in ts:
    k = int(round(t * 24)) + 1
    im = Image.open(f'/tmp/claude-0/s/949951425115/scratchpad/s8fix/style/f24/{k:05d}.jpg').convert('RGB')
    d = ImageDraw.Draw(im); d.text((8, 8), f'{t:.2f}', font=F, fill=(255, 255, 0), stroke_width=2, stroke_fill=(0, 0, 0)); ims.append(im)
W, H = ims[0].size; cols = min(6, len(ims)); rows = (len(ims) + cols - 1) // cols
sh = Image.new('RGB', (W * cols, H * rows))
for j, im in enumerate(ims): sh.paste(im, ((j % cols) * W, (j // cols) * H))
sh.save(sys.argv[1], quality=85)
