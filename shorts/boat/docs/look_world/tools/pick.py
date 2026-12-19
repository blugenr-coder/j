import sys
from PIL import Image,ImageDraw
out=sys.argv[1]; cols=int(sys.argv[2]); tw=int(sys.argv[3]); items=sys.argv[4:]
ims=[]
for it in items:
    lab,p=it.split('=',1); im=Image.open(p).convert('RGB'); th=int(tw*1.78)
    im=im.resize((tw,th),Image.LANCZOS); ims.append((lab,im))
th=ims[0][1].height; rows=(len(ims)+cols-1)//cols
S=Image.new('RGB',(cols*tw,rows*(th+18)),(20,20,20)); d=ImageDraw.Draw(S)
for i,(lab,im) in enumerate(ims):
    x,y=(i%cols)*tw,(i//cols)*(th+18); S.paste(im,(x,y+18)); d.text((x+4,y+3),lab,fill=(255,255,255))
S.save(out,quality=90)
