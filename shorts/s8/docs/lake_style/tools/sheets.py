import cv2, json, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
video, shotsF, prefix = sys.argv[1:4]
shots = json.load(open(shotsF))  # list of [t0,t1,label]
cap = cv2.VideoCapture(video); fps = 30
TW, TH = 216, 384; COLS, ROWS = 6, 4
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 13) if __import__('os').path.exists('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf') else ImageFont.load_default()
tiles = []
for n, (a, b, lab) in enumerate(shots):
    t = a + (b - a) * 0.5
    cap.set(cv2.CAP_PROP_POS_FRAMES, int(round(t * fps)))
    ok, f = cap.read()
    if not ok: continue
    im = Image.fromarray(cv2.cvtColor(cv2.resize(f, (TW, TH), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB))
    d = ImageDraw.Draw(im); txt = f'#{n} {a:.1f}s {b-a:.2f}s {lab}'
    d.rectangle([0, 0, TW, 18], fill=(0, 0, 0)); d.text((3, 2), txt, fill=(255, 255, 0), font=font)
    tiles.append(im)
per = COLS * ROWS
for s in range(0, len(tiles), per):
    sheet = Image.new('RGB', (COLS * TW, ROWS * TH), (30, 30, 30))
    for j, im in enumerate(tiles[s:s + per]): sheet.paste(im, ((j % COLS) * TW, (j // COLS) * TH))
    sheet.save(f'{prefix}_{s // per:02d}.jpg', quality=85)
print(len(tiles))
