import sys,os
from PIL import Image,ImageDraw
src,out,a,b,step,cols,tw=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]),int(sys.argv[6]),int(sys.argv[7])
fs=[f for f in sorted(os.listdir(src)) if f.endswith('.jpg')]
fs=[f for i,f in enumerate(fs) if a<=i+1<=b][::step]
ims=[Image.open(os.path.join(src,f)).convert('RGB') for f in fs]; th=int(tw*ims[0].height/ims[0].width)
S=Image.new('RGB',(cols*tw,((len(fs)+cols-1)//cols)*th)); d=ImageDraw.Draw(S)
for i,im in enumerate(ims):
    x,y=(i%cols)*tw,(i//cols)*th; S.paste(im.resize((tw,th)),(x,y)); d.text((x+2,y+2),fs[i][:-4],fill=(255,255,0))
S.save(out,quality=82)
