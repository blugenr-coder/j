import sys,numpy as np
from PIL import Image,ImageEnhance
def regrade(im,black,white,sat,gamma=1.0):
    a=np.asarray(im.convert('RGB'),dtype=np.float32)
    a=np.clip((a-black)/(white-black),0,1)**gamma*255
    im=Image.fromarray(a.astype(np.uint8)); return ImageEnhance.Color(im).enhance(sat)
if __name__=='__main__':
    src,dst,b,w,s,g=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4]),float(sys.argv[5]),float(sys.argv[6])
    regrade(Image.open(src),b,w,s,g).save(dst,quality=92)
