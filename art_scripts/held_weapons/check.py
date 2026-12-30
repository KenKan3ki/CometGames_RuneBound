"""Checks on the staging pack: other items keep the game's own poses to the last digit; the left fist stays on the scythe; every reference exists."""
import sys,json;from film import *;from posekit import G,HL,HR
def same(item,tags,story,first,n=40):
    a,b=Player(item,(),tags),Player(item,(SRC,PACK),tags);w=0
    for p in(a,b):p.at=None
    for i in range(n):
        s=story(i/n);a.step(10+i/20,.05,first,**s);b.step(10+i/20,.05,first,**s)
        for k in a.M:w=max(w,np.abs(a.M[k][0]-b.M[k][0]).max(),np.abs(a.M[k][1]-b.M[k][1]).max())
        assert len(a.q)==len(b.q),(item,first,len(a.q),len(b.q))
    return w
bad=0
for item,tags in(('minecraft:iron_sword',['minecraft:is_sword']),('minecraft:bread',[]),('minecraft:bow',[]),('minecraft:crossbow',[]),('',[]),('mcrpg:amethyst_sword',[])):
    for first in(False,True):
        for nm,st in(('swing',lambda t:dict(attack=t)),('use',lambda t:dict(use=t*1.4)),('walk',lambda t:dict(walk=1.,dist=t*20,sneak=float(t>.5)))):
            d=same(item,tags,st,first)
            if d>1e-6:bad+=1;print('DIFFERENT',item,nm,first,d)
print('other items identical to vanilla' if not bad else f'{bad} differences')
P=player('scythe')
for first in(False,True):
    for nm,st in(('swing',lambda t:dict(attack=t)),('cast in and out',lambda t:dict(use=t*1.6 if t<.7 else None)),('walk',lambda t:dict(walk=1.,dist=t*20))):
        P=player('scythe');w=wr=0
        for i in range(-10,60):
            P.step(10+i/40,.025,first,**st(max(0,i/60)))
            if i<0:continue
            def fistp(n,h,piv):m,T=P.M[n];return T+m@h
            l=fistp('leftarm',HL,0);r=fistp('rightarm',HR,0);m,T=P.AM['lean'];o=T;d=m@np.array([0,0,-1.]);w=max(w,np.linalg.norm((l-o)-d*((l-o)@d)));wr=max(wr,np.linalg.norm(r-o))
        print('first' if first else 'third',nm,f'left fist off the shaft by at most {w:.2f} px, right {wr:.2f} px')
# references
an={};[an.update(load(f)['animations']) for d in(SRC,PACK) for f in Path(d).glob('animations/*.json')]
gs=set()
for d in(SRC,PACK,V):
    for f in Path(d).glob('models/entity/*.json'):
        for g in load(f).get('minecraft:geometry',[]):gs.add(g['description']['identifier'])
for f in PACK.glob('attachables/*.json'):
    x=load(f)['minecraft:attachable']['description']
    for a in x['animations'].values():assert a in an,(f,a)
    for g in x['geometry'].values():assert g in gs,(f,g)
    t=x['textures']['default'];assert any((Path(d)/(t+'.png')).exists() for d in(PACK,SRC)),(f,t)
    for w in x['scripts']['animate']:assert (w if isinstance(w,str) else next(iter(w))) in x['animations']
print(len(list(PACK.glob('attachables/*.json'))),'attachables, all references exist')
