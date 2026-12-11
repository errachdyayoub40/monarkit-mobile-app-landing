import numpy as np,cv2
from PIL import Image
from scipy import ndimage as nd
T=np.array(Image.open('template-chellal.webp').convert('RGBA'))
m=np.array(Image.open('mask.png'))>127
H,W=m.shape
def fit(pts):  # fit x = a*y+b or y=a*x+b
    p=np.polyfit(pts[:,0],pts[:,1],1);return p
rows=range(250,850);cols=range(160,380)
L=np.array([(y,np.nonzero(m[y])[0].min()) for y in rows]);R=np.array([(y,np.nonzero(m[y])[0].max()) for y in rows])
Tp=np.array([(x,np.nonzero(m[:,x])[0].min()) for x in cols]);B=np.array([(x,np.nonzero(m[:,x])[0].max()) for x in cols])
l=fit(L);r=fit(R);t=fit(Tp);b=fit(B)
def inter(v,h): # v: x=a*y+b ; h: y=c*x+d
    a,bb=v;c,d=h;y=(c*bb+d)/(1-c*a);return (a*y+bb,y)
q=np.float32([inter(l,t),inter(r,t),inter(r,b),inter(l,b)]);print(q)
# island
lum=T[...,:3].mean(2)
isl=(lum<70)&m;isl[200:]=False
lab,n=nd.label(isl);sz=nd.sum(isl,lab,range(1,n+1));isl=lab==(np.argmax(sz)+1)
isl=nd.binary_fill_holes(isl)
isa=nd.gaussian_filter(isl.astype(np.float32),0.8)
ys,xs=np.nonzero(isl);print('island',xs.min(),xs.max(),ys.min(),ys.max())
mf=nd.gaussian_filter(nd.binary_dilation(m,iterations=1).astype(np.float32),0.7)
import sys
for a,n in [('core','monark-core'),('med','formation-medicale'),('fr','reseau-franchises')]:
    S=np.array(Image.open(f'flat-{a}.png').convert('RGB'))
    h,w=S.shape[:2]
    M=cv2.getPerspectiveTransform(np.float32([[0,0],[w,0],[w,h],[0,h]]),q)
    Wp=cv2.warpPerspective(S,M,(W,H),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    out=T.astype(np.float32).copy()
    k=mf[...,None]
    out[...,:3]=out[...,:3]*(1-k)+Wp*k
    ia=isa[...,None];Ti=T[...,:3].astype(np.float32);Ti=np.where(Ti.mean(2,keepdims=True)<90,Ti,12);out[...,:3]=out[...,:3]*(1-ia)+Ti*ia
    # subtle glass reflection like the template: keep 6% of template luminance highlights? skip
    o=Image.fromarray(out.clip(0,255).astype(np.uint8))
    o.save(f'mock-{a}.png');o.save(f'../../mobile-app-landing/assets/img/projets/{n}-mockup.webp',quality=88,method=6)
    o.save(f'../plugin/monarkit-mobile-landing/assets/img/projets/{n}-mockup.webp',quality=88,method=6)
print(W,H)
