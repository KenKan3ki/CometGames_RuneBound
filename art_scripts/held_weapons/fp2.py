"""First-person swings, second try: everything starts from the game's own swing of an item in the hand (the formula of its item renderer),
and only a little is added. View space: x right, y up, z towards you, in blocks. A version is a function t -> 4x4 matrix of the item."""
import sys,math;from pathlib import Path;import numpy as np;from PIL import Image,ImageDraw,ImageFont
sys.path[:0]=['/tmp/work/z3/tools']
import raster;from sim import mesh_quads
V=Path('/tmp/mojang/bedrock-samples/resource_pack/textures/items');ART=Path(__file__).resolve().parent/'blades'
S=math.sin;PI=math.pi
def T(x,y,z):m=np.eye(4);m[:3,3]=(x,y,z);return m
def R(ax,deg):
    a=math.radians(deg);c,s=math.cos(a),math.sin(a);m=np.eye(4);i,j={'x':(1,2),'y':(2,0),'z':(0,1)}[ax];m[i,i]=m[j,j]=c;m[i,j]=-s;m[j,i]=s;return m
SC=np.diag([.68,.68,.68,1.])
HOLD=T(1.13/16,3.2/16,1.13/16)@R('y',-90)@R('z',25)@SC@T(-.5,-.5,-.5)      # how every sword and axe sits in the hand
def own(t,sweep=1.,dip=1.,side=0.):
    """the game's own swing. dip: how far the point tips forward (80 degrees), sweep: how far the hand goes left"""
    f,f1=S(t*t*PI),S(math.sqrt(t)*PI)
    return T(-.4*f1*sweep,.2*S(math.sqrt(t)*2*PI),-.2*S(t*PI)*sweep)@T(.56,-.52,-.72)@R('y',45-20*f)@R('z',-20*f1+side*f1)@R('x',-80*f1*dip)@R('y',-45)@HOLD
def art(name):
    if name=='sword':return Image.open(V/'iron_sword.png').convert('RGBA'),(3.5,12.5)
    if name=='ironaxe':return Image.open(V/'iron_axe.png').convert('RGBA'),(3.5,12.5)
    return Image.open(ART/f'{name}/{name}_iron.png').convert('RGBA'),{'sabre':(3.5,16.5),'axe':(3.5,20.5)}[name]
def quads(im,grip):
    """the picture as a one pixel thick plate in the item's own space, its grip where a sword's grip is"""
    q=mesh_quads(dict(local_pivot=[0,0,0],position=[0,0,0],rotation=[0,0,0]),im,0);out=[]
    # mesh space: x is -px (the file's x is mirrored), y the thickness, z = py
    A=np.array([[-1/16,0,0],[0,0,-1/16],[0,1/16,0]]);b=np.array([(3.5-grip[0])/16,(3.5+grip[1])/16,7.5/16])
    return [(A@o+b,A@u,A@w,uv,ti,em) for o,u,w,uv,ti,em in q]
def draw(qs,tex,M,W=780,H=360,fov=70,cross=True):
    """camera at 0 looking along -z; the drawing tool looks along +z, so turn everything half round"""
    F=np.diag([-16.,16.,-16.]);Q=[(F@(M[:3,:3]@o+M[:3,3]),F@(M[:3,:3]@u),F@(M[:3,:3]@w),uv,ti,em) for o,u,w,uv,ti,em in qs]
    im=raster.draw(Q,tex,(0,0,0),(0,0,1),persp=fov,W=W,H=H)
    if cross:d=ImageDraw.Draw(im);x,y=W//2,H//2;d.line((x-5,y,x+5,y),fill=(235,)*3);d.line((x,y-5,x,y+5),fill=(235,)*3)
    return im
def tex(im):
    a=np.asarray(im)/255.;m=max(im.size);t=np.zeros((1,m,m,4));t[0,:a.shape[0],:a.shape[1]]=a;return t
def strip(name,fn,out,n=12,W=390,H=180,cols=6):
    im,g=art(name);q=quads(im,g);tx=tex(im);sh=Image.new('RGB',(cols*(W+4),(H+4)*-(-n//cols)))
    for i in range(n):
        t=i/n;f=draw(q,tx,fn(t),W,H);ImageDraw.Draw(f).text((5,4),f'{t:.2f}',fill='white');sh.paste(f,(i%cols*(W+4),i//cols*(H+4)))
    sh.save(out)
if __name__=='__main__':
    strip('sword',own,'/tmp/v_sword.png');strip('axe',own,'/tmp/v_axe.png');strip('sabre',own,'/tmp/v_sabre.png')
