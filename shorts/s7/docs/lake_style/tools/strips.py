import cv2, sys
from PIL import Image, ImageDraw, ImageFont
video, out = sys.argv[1], sys.argv[2]; wins = [float(x) for x in sys.argv[3].split(',')]
cap = cv2.VideoCapture(video); TW, TH = 144, 256
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 12)
sheet = Image.new('RGB', (10 * TW, len(wins) * 2 * TH), (20, 20, 20))
for r, w0 in enumerate(wins):
    for j in range(20):
        t = w0 + j * 0.2; cap.set(cv2.CAP_PROP_POS_FRAMES, int(round(t * 30))); ok, f = cap.read()
        if not ok: continue
        im = Image.fromarray(cv2.cvtColor(cv2.resize(f, (TW, TH), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB))
        ImageDraw.Draw(im).text((3, 2), f'{t:.1f}', fill=(255, 255, 0), font=font)
        sheet.paste(im, ((j % 10) * TW, (r * 2 + j // 10) * TH))
sheet.save(out, quality=85)
