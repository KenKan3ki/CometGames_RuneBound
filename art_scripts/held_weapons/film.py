"""Plays the staging pack: film(item, story) -> frames. story: function t -> dict(attack=, use=, walk=...)."""
import json,sys;from sim import *;from PIL import ImageDraw,ImageFont
PACK=Path('weapons_v1/pack/resource_pack')
def player(item):
    t=json.load(open(PACK.parent/'tags.json')).get(item);p=Player('mcrpg:'+item,(SRC,PACK),tags=['mcrpg:'+t] if t else []);
    return p
VIEWS={'side':dict(view=(-1,-.12,.35)),'front':dict(view=(.35,-.12,1)),'q':dict(view=(-.75,-.2,1)),'top':dict(view=(0,-1,.01))}
def film(item,story,seconds,fps=20,views=('q','fp'),W=300,H=300,FW=533,span=58,centre=(0,18,-4),warm=.5):
    a,b=player(item),player(item);out=[];n=round(seconds*fps);sub=2
    for i in range(-round(warm*fps),n):
        t=i/fps+10;s=story(max(0,i/fps));fr=[]
        a.step(t,1/fps,False,**s);b.step(t,1/fps,True,**s)
        if i<0:continue
        for v in views:fr.append(b.fp(FW,H) if v=='fp' else a.shot(W=W,H=H,span=span,centre=centre,**VIEWS[v]))
        im=Image.new('RGB',(sum(x.width for x in fr)+4*(len(fr)-1),H),(62,67,74));x=0
        for f in fr:im.paste(f,(x,0));x+=f.width+4
        out.append(im)
    return out
def sheet(frames,cols,out,labels=None):
    w,h=frames[0].size;g=Image.new('RGB',((w+4)*cols,(h+4)*(-(-len(frames)//cols))))
    for i,f in enumerate(frames):
        f=f.copy()
        if labels:ImageDraw.Draw(f).text((5,4),str(labels[i]),fill='white')
        g.paste(f,(i%cols*(w+4),i//cols*(h+4)))
    g.save(out)
