"""First-person holds and swings for the sabre and the double axe. FIX: what the real game (John's photo of his TV) differs from the known formula.
A version: t (0..1 of the swing) -> matrix. a: turn left on the screen, b: tip forward, c: the flat turns to you; x, y, z: the hand moves (blocks)."""
from fp2 import *
FIX=T(-.0123,.0126,.0815)@R('y',4.93)@R('x',-.16)@R('z',-.33)
REST=FIX@own(0)
def grip_at(M,g=(3.5,12.5)):return (M@np.array([g[0]/16,(16-g[1])/16,.5,1]))[:3]
PIV=grip_at(REST,(2.5,13.5))
def smooth(keys,t):
    Tm=[k[0] for k in keys];Vv=[np.array(k[1:],float) for k in keys]
    if t<=Tm[0]:return Vv[0]
    if t>=Tm[-1]:return Vv[-1]
    i=max(j for j in range(len(Tm)) if Tm[j]<=t);h=Tm[i+1]-Tm[i];f=(t-Tm[i])/h
    def m(j):
        if j in(0,len(Tm)-1):return np.zeros_like(Vv[0])
        a,b=(Vv[j]-Vv[j-1])/(Tm[j]-Tm[j-1]),(Vv[j+1]-Vv[j])/(Tm[j+1]-Tm[j]);w=2*a*b/np.where(np.abs(a+b)<1e-9,1,a+b);return np.where(a*b>0,w,0)
    a,b=m(i),m(i+1);return Vv[i]*(2*f**3-3*f*f+1)+h*a*(f**3-2*f*f+f)+Vv[i+1]*(3*f*f-2*f**3)+h*b*(f**3-f*f)
def turn(keys):
    def f(t):
        a,b,c,x,y,z=smooth(keys,t);return T(*(PIV+[x,y,z]))@R('z',a)@R('x',-b)@R('y',c)@T(*-PIV)@REST
    return f
van=lambda t:FIX@own(t)
soft=lambda **k:(lambda t:FIX@own(t,**k))
def lifted(fn,lift):
    """the hand stays a little closer and lower, so the end of the handle stays out of sight"""
    return lambda t:T(*(np.array(lift)*S(math.sqrt(t)*PI)))@fn(t)
VER={
'sabre':dict(secs=.35,v=[("1. Minecraft's own swing",van),
 ("2. Wide slash",turn([(0,0,0,0,0,0,0),(.12,-9,-6,8,.03,.02,0),(.32,56,30,58,-.06,.03,.08),(.44,70,34,66,-.10,-.01,.10),(.52,70,33,64,-.10,-.02,.10),(.78,20,10,22,-.02,-.06,.03),(1,0,0,0,0,0,0)])),
 ("3. Minecraft's, closer and wider",lifted(soft(sweep=.3,dip=.72,side=-22),(-.02,-.10,.12)))]),
# John, Dec 30: 2, "slighty quicker": .85 -> .65 s; the pause at the bottom and the return gave up most of it, so the chop still feels heavy
'axe':dict(secs=.65,v=[("1. Minecraft's own swing",van),
 ("2. Heavy chop",turn([(0,0,0,0,0,0,0),(.23,-10,-20,4,.02,.05,0),(.43,38,48,44,-.06,.05,.12),(.50,42,54,46,-.07,.00,.12),(.58,40,49,44,-.06,.02,.12),(.86,9,8,10,-.01,-.04,.02),(1,0,0,0,0,0,0)])),
 ("3. Cleave from the side",turn([(0,0,0,0,0,0,0),(.20,-14,-8,4,.04,.03,0),(.38,56,30,62,-.07,.04,.08),(.48,66,33,68,-.10,.01,.08),(.60,64,32,66,-.10,0,.08),(.86,14,7,14,-.02,-.05,.02),(1,0,0,0,0,0,0)]))])}
if __name__=='__main__':
    print('grip in view',PIV.round(3))
    names=[('sword',"iron sword"),('sabre','sabre'),('ironaxe','iron axe'),('axe','double axe')]
    g=Image.new('RGB',(4*484,228+274))
    for j,(W,H) in enumerate(((480,222),(480,270))):
        for i,(n,l) in enumerate(names):
            im,gr=art(n);f=draw(quads(im,gr),tex(im),REST,W,H);ImageDraw.Draw(f).text((5,5),l,fill='white');g.paste(f,(i*484,j*228))
    g.save('/tmp/rest.png')
    for k,w in VER.items():
        S_=[]
        for i,(l,fn) in enumerate(w['v']):strip(k,fn,f'/tmp/s{i}.png',n=16,W=320,H=148,cols=8);S_.append(Image.open(f'/tmp/s{i}.png'))
        g=Image.new('RGB',(S_[0].width,sum(s.height+8 for s in S_)));y=0
        for s in S_:g.paste(s,(0,y));y+=s.height+8
        g.save(f'/tmp/fp_{k}.png')
