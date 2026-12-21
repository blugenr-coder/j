import numpy as np, sys, json
name=sys.argv[1]
S=np.load(name+'_small.npy').astype(np.float32)  # N,192,108,3
N=len(S)
mask=np.ones(192,bool); mask[int(192*0.57):int(192*0.76)]=False
A=S[:,mask]
d=np.abs(A[1:]-A[:-1]).mean(axis=(1,2,3))
# histogram diff
def hist(f):
    h=[np.histogram(f[...,c],bins=16,range=(0,256))[0] for c in range(3)]
    return np.concatenate(h)/f[...,0].size
H=np.array([hist(a) for a in A])
hd=np.abs(H[1:]-H[:-1]).sum(1)
np.save(name+'_d.npy',np.stack([d,hd],1))
print(np.percentile(d,[50,90,95,98,99]), np.percentile(hd,[50,90,95,98,99]))
