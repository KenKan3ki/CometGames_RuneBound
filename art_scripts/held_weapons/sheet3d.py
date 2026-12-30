"""All 20 3D models beside John's icons."""
import sys;from sim import *;from models3d import M;from PIL import ImageDraw,ImageFont
F=ImageFont.load_default(17);I=SRC/'textures/items';ims=[]
for n in M:
    v=M[n]();g,im=v.build('x');G=Geo(g["minecraft:geometry"][0],[im],0,[b for b in v.b if b.startswith(('glow','gem'))]);m=G.place({});q=[]
    for b,qs in G.q.items():q+=Player._x(qs,m[b],G.b[b]["pivot"])
    R=rot((-90,0,0));q=[(R@o,R@a,R@b,uv,t,e) for o,a,b,uv,t,e in q];L={'wand':11,'sceptre':14,'staff':25}[v.kind];lo,hi=-v.grip,L-v.grip+13
    c=np.array([0,(lo+hi)/2,0]);d=np.array((-.55,-.22,-1.));d/=np.linalg.norm(d);W,H=300,330
    a=raster.draw(q,np.asarray(im)[None]/255.,c-d*140,d,persp=2*math.degrees(math.atan((hi-lo+7)/2/140)),W=W,H=H,bg=(62,67,74));ic=Image.open(I/f'mcrpg_{n}.png').convert('RGBA').resize((80,80),0);a.paste(ic,(8,H-90),ic)
    import json;t=json.load(open(SRC.parent/f'behavior_pack/items/{n}.json'))["minecraft:item"]["components"]["minecraft:display_name"]["value"];b=Image.new('RGB',(W,H+30),(40,44,50));b.paste(a,(0,30));ImageDraw.Draw(b).text((W/2,15),t,font=F,fill='white',anchor='mm');ims.append(b)
g=Image.new('RGB',(5*300,4*360));[g.paste(i,(k%5*300,k//5*360)) for k,i in enumerate(ims)];g.save(sys.argv[1])
