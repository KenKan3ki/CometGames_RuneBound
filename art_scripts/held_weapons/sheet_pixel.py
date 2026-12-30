"""All 20 pixel models at an angle, with John's icon and the item's name."""
import sys,json;from sim import *;from pixel_long import ROWS,long;from PIL import ImageDraw,ImageFont
F=ImageFont.load_default(17);I=SRC/'textures/items';ims=[]
W,H=300,330
for n in ROWS:
    im=long(n);A=np.asarray(im);on=A[...,3]>12;ys,xs=np.nonzero(on);z=9.0;cx,cy=(xs.min()+xs.max()+1)/2,(ys.min()+ys.max()+1)/2
    out=Image.new('RGB',(W,H),(62,67,74));d=ImageDraw.Draw(out);dx,dy=-4,4                     # one pixel thick, seen a little from the left and below
    s=lambda x,y:(W/2+(x-cx)*z+2,H/2+(y-cy)*z-2)
    c=lambda x,y,k:tuple(int(v*k) for v in A[y,x,:3])
    for y,x in zip(ys,xs):
        a,b=s(x,y);e,f=s(x+1,y+1)
        if x==0 or not on[y,x-1]:d.polygon([(a,b),(a+dx,b+dy),(a+dx,f+dy),(a,f)],fill=c(x,y,.72))
        if y==31 or not on[y+1,x]:d.polygon([(a,f),(a+dx,f+dy),(e+dx,f+dy),(e,f)],fill=c(x,y,.5))
    for y,x in zip(ys,xs):a,b=s(x,y);d.rectangle((a,b,a+z-1,b+z-1),fill=c(x,y,1))
    ic=Image.open(I/f'mcrpg_{n}.png').convert('RGBA').resize((80,80),0);out.paste(ic,(8,H-90),ic)
    t=json.load(open(SRC.parent/f'behavior_pack/items/{n}.json'))["minecraft:item"]["components"]["minecraft:display_name"]["value"]
    b=Image.new('RGB',(W,H+30),(40,44,50));b.paste(out,(0,30));ImageDraw.Draw(b).text((W/2,15),t,font=F,fill='white',anchor='mm');ims.append(b)
g=Image.new('RGB',(5*W,4*(H+30)));[g.paste(i,(k%5*W,k//5*(H+30))) for k,i in enumerate(ims)];g.save(sys.argv[1])
