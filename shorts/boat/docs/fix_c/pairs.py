# pairs.py out.jpg dirA dirB labelA labelB -- times : grid of (A|B) pairs, 6 pairs a row
import sys
from PIL import Image, ImageDraw
a=sys.argv; out,A,B,la,lb=a[1:6]; ts=a[a.index('--')+1:]; w,h,n=180,320,6
rows=(len(ts)+n-1)//n; S=Image.new('RGB',(n*(2*w+8),rows*(h+18)),(20,20,20)); d=ImageDraw.Draw(S)
for i,t in enumerate(ts):
    r,c=divmod(i,n); x=c*(2*w+8); y=r*(h+18)
    for k,D in enumerate((A,B)):
        try: S.paste(Image.open(f'{D}/t_{float(t):.2f}.png').convert('RGB').resize((w,h)),(x+k*w,y+18))
        except Exception: pass
    d.text((x+2,y+3),f't={t}  {la} | {lb}',fill=(255,230,80))
S.save(out,quality=88)
