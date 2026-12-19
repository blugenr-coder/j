import sys
from PIL import Image,ImageDraw
# label=path:x,y,w,h (fractions)
out=sys.argv[1]; cols=int(sys.argv[2]); T=int(sys.argv[3]); S=None; cells=[]
for it in sys.argv[4:]:
    lab,rest=it.split('=',1); p,box=rest.rsplit(':',1); x,y,w,h=[float(v) for v in box.split(',')]
    im=Image.open(p).convert('RGB'); W,H=im.size
    c=im.crop((int(x*W),int(y*H),int((x+w)*W),int((y+h)*H))).resize((T,T),Image.LANCZOS); cells.append((lab,c))
rows=(len(cells)+cols-1)//cols; S=Image.new('RGB',(cols*T,rows*(T+16)),(20,20,20)); d=ImageDraw.Draw(S)
for i,(lab,c) in enumerate(cells):
    x,y=(i%cols)*T,(i//cols)*(T+16); S.paste(c,(x,y+16)); d.text((x+3,y+2),lab,fill=(255,255,255))
S.save(out,quality=92)
