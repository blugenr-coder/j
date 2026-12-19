import sys,os
from PIL import Image,ImageDraw
src,out,step,cols,tw=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5])
fs=sorted(f for f in os.listdir(src) if f.endswith('.jpg'))[::step]
per=cols*4
for p in range(0,len(fs),per):
    ch=fs[p:p+per]; ims=[Image.open(os.path.join(src,f)).convert('RGB') for f in ch]
    th=int(tw*ims[0].height/ims[0].width)
    S=Image.new('RGB',(cols*tw,((len(ch)+cols-1)//cols)*th))
    d=ImageDraw.Draw(S)
    for i,im in enumerate(ims):
        x,y=(i%cols)*tw,(i//cols)*th; S.paste(im.resize((tw,th)),(x,y)); d.text((x+3,y+3),ch[i][:-4],fill=(255,255,0))
    S.save(f"{out}_{p//per:02d}.jpg",quality=85)
