"""The previews: python3 gifs.py scythe|dagger|casters|songs out.gif"""
import sys;from film import *;from concurrent.futures import ProcessPoolExecutor
F=ImageFont.load_default(18);F2=ImageFont.load_default(13);FPS=25
def seq(*parts):
    """parts: (label, seconds, story of local time)"""
    out=[]
    for l,s,f in parts:out+=[(l,f(i/FPS)) for i in range(round(s*FPS))]
    return out
def attack(d,slow=1,rest=0.):return ('',(d*slow)+rest,lambda t:dict(attack=min(.9999,t/(d*slow)) if t<d*slow else 0.))
def run(item,steps,H=300,TW=300,FW=533,span=58,centre=(0,18,-4),view='q',extra=''):
    a,b=player(item),player(item);out=[]
    for i in range(-20,len(steps)):
        l,s=steps[max(i,0)] if i>=0 else ('',{});t=10+i/FPS;a.step(t,1/FPS,False,**s);b.step(t,1/FPS,True,**s)
        if i<0:continue
        im=Image.new('RGB',(TW+FW+6,H+26),(40,44,50));im.paste(a.shot(W=TW,H=H,span=span,centre=centre,**VIEWS[view]),(0,26));im.paste(b.fp(FW,H),(TW+6,26));d=ImageDraw.Draw(im);d.text((8,3),f'{extra}{l}',font=F,fill='white');out.append(im)
    return out
def save(fr,out,colors=250):
    q=[f.quantize(255,method=Image.Quantize.MEDIANCUT,kmeans=2,dither=0) for f in fr];q[0].save(out,save_all=True,append_images=q[1:],duration=1000//FPS,loop=0,optimize=False);import os;print(out,len(fr),os.path.getsize(out)//1024,'KB')
N=lambda l,s:(l,s,lambda t:{})
def lab(l,p):return (l,p[1],p[2])
def cast(l,s=1.5,rest=.5):return (l,s+rest,lambda t:dict(use=t) if t<s else {})
VIEWS.update(sc=dict(view=(.42,-.16,1)),dg=dict(view=(-1,-.14,.75)))
def weapon(item,d,cs,name):
    p=[N('Holding',1.2),lab('Attack',attack(d,1,.35)),lab('Attack',attack(d,1,.6)),lab('Attack, slow motion',attack(d,5,.5))]
    if cs:p+=[cast('Holding right-click, three casts',6,.6)]
    return run(item,seq(*p),extra=name+': ',view='sc' if cs else 'dg',span=54 if cs else 40,centre=(3,19,-2) if cs else (0,19,-3))
def J1(a):f,k=a;return f(*k)
def small(item,name):return run(item,seq(N('holding',.7),cast('right-click held',1.6,.4)),H=280,TW=240,FW=480,span=60,centre=(0,25,-3),extra=name+': ')
JOBS={'scythe':[(weapon,('scythe',.7,True,'Scythe'))],'dagger':[(weapon,('dagger',.5,False,'Dagger'))],
 'casters':[(small,x) for x in(('wand','Wand'),('wand_bone','Bone wand'),('staff_archmage','Archmage staff'),('summoning_staff','Summoning staff'),('sceptre','Sceptre'),('sceptre_golden','Golden sceptre'))],
 'songs':[(small,x) for x in(('guitar','Guitar'),('flute','Flute'),('drum','War drum'),('harp','Harp'),('horn','War horn'),('sanctified_bell','Sanctified bell'),('plague_censer','Plague censer'),('evoker_grimoire',"Archevoker's Grimoire"))]}
if __name__=='__main__':
    with ProcessPoolExecutor(3) as x:fr=[f for L in x.map(J1,JOBS[sys.argv[1]]) for f in L]
    save(fr,sys.argv[2])
