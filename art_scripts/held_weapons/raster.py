"""Fast perspective/ortho rasteriser for textured quads (numba). A quad: corner O, edges E (u) and F (v), uv rect in pixels of a texture."""
import numpy as np, math
from numba import njit
SUN=np.array([-3,6,-4])/math.sqrt(61)
@njit(cache=True)
def _draw(O,E,F,UV,TI,texs,shade,cam,X,Y,Z,persp,k,W,H,img,dep):
    for q in range(O.shape[0]):
        o=O[q]-cam;e=E[q];f=F[q]
        # corners in camera space
        xs0=1e9;xs1=-1e9;ys0=1e9;ys1=-1e9;behind=0
        for a in range(2):
            for b in range(2):
                p=o+a*e+b*f;px=(p*X).sum();py=(p*Y).sum();pz=(p*Z).sum()
                if persp:
                    if pz<.05: behind+=1;pz=.05
                    sx=W/2+px/pz*k;sy=H/2-py/pz*k
                else: sx=W/2+px*k;sy=H/2-py*k
                xs0=min(xs0,sx);xs1=max(xs1,sx);ys0=min(ys0,sy);ys1=max(ys1,sy)
        if behind==4: continue
        x0=max(0,int(math.floor(max(xs0,-1.))));x1=min(W,int(math.ceil(min(xs1,W+1.)))+1);y0=max(0,int(math.floor(max(ys0,-1.))));y1=min(H,int(math.ceil(min(ys1,H+1.)))+1)
        if x0>=x1 or y0>=y1: continue
        n=np.cross(e,f);u0,v0,uw,vh=UV[q];ti=TI[q]
        nn=(n*n).sum()
        if nn<1e-12: continue
        no=(n*o).sum()
        for iy in range(y0,y1):
            for ix in range(x0,x1):
                cx=(ix+.5-W/2)/k;cy=(H/2-iy-.5)/k
                if persp:
                    d=X*cx+Y*cy+Z;den=(n*d).sum()
                    if abs(den)<1e-9: continue
                    t=no/den
                    if t<.05: continue
                    p=d*t-o;z=t
                else:
                    base=X*cx+Y*cy;den=(n*Z).sum()
                    if abs(den)<1e-9: continue
                    t=(no-(n*base).sum())/den;p=base+Z*t-o;z=t
                if z>=dep[iy,ix]: continue
                # solve p=a e+b f
                a=(np.cross(p,f)*n).sum()/nn;b=(np.cross(e,p)*n).sum()/nn
                if a<0 or a>=1 or b<0 or b>=1: continue
                tu=int(math.floor(u0+a*uw));tv=int(math.floor(v0+b*vh))
                th,tw=texs.shape[1],texs.shape[2]
                tu=min(max(tu,0),tw-1);tv=min(max(tv,0),th-1)
                c=texs[ti,tv,tu]
                if c[3]<.05: continue
                dep[iy,ix]=z
                for j in range(3): img[iy,ix,j]=min(1.,c[j]*shade[q])
def draw(quads,texs,cam,fwd,up=(0,1,0),persp=70,ortho=None,W=480,H=480,bg=(109,116,123),ss=2):
    """quads: (O,E,F,uv,ti,emissive). persp = vertical fov in degrees, or ortho = units shown vertically."""
    O=np.array([q[0] for q in quads],float);E=np.array([q[1] for q in quads],float);F=np.array([q[2] for q in quads],float);UV=np.array([q[3] for q in quads],float);TI=np.array([q[4] for q in quads],np.int64)
    Z=np.array(fwd,float);Z/=np.linalg.norm(Z);X=np.cross(Z,np.array(up,float));X/=np.linalg.norm(X);Y=np.cross(X,Z)
    n=np.cross(E,F);n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
    c=O+E/2+F/2-np.array(cam,float);side=np.where(((n*c).sum(1) if not ortho else (n@Z))>0,-1,1);n=n*side[:,None]
    sh=.80+.10*n[:,1]+.16*np.maximum(0,n@SUN)+.0
    sh=np.array([1.08 if q[5] else s for q,s in zip(quads,sh)])
    w,h=W*ss,H*ss;k=(h/2/math.tan(math.radians(persp/2))) if not ortho else h/ortho
    img=np.empty((h,w,3));img[:]=np.array(bg)/255;dep=np.full((h,w),1e18)
    _draw(O,E,F,UV,TI,texs,sh,np.array(cam,float),X,Y,Z,not ortho,float(k),w,h,img,dep)
    from PIL import Image
    im=Image.fromarray((np.clip(img,0,1)*255+.5).astype(np.uint8))
    return im.resize((W,H),Image.BOX) if ss>1 else im
