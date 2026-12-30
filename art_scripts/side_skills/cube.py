# isometric picture of a block from three faces, like the game's inventory
from PIL import Image; import numpy as np
def cube(top,side,s=12):
    n=16*s; W=int(n*1.74)+2; H=int(n*2.02)+2; im=Image.new('RGBA',(W,H)); t=np.asarray(top.convert('RGBA')); d=np.asarray(side.convert('RGBA')); out=np.zeros((H,W,4),np.uint8)
    cx=W/2; ax=n*.866; ay=n*.5; h=n*1.0
    for y in range(H):
        for x in range(W):
            X=x-cx; Y=y
            # top: u right-down, v left-down
            a=(X/ax+Y/ay)/2; b=(Y/ay-X/ax)/2
            if 0<=a<1 and 0<=b<1: c=t[int(b*16),int(a*16)].astype(float); k=1
            elif X<0:
                a=(X+ax)/ax; yy=Y-ay-a*ay; b=yy/h
                if not(0<=a<1 and 0<=b<1): continue
                c=d[int(b*16),int(a*16)].astype(float); k=.8
            else:
                a=X/ax; yy=Y-(2*ay)+a*ay; b=yy/h
                if not(0<=a<1 and 0<=b<1): continue
                c=d[int(b*16),int(a*16)].astype(float); k=.6
            out[y,x]=[*(c[:3]*k),255]
    return Image.fromarray(out)
if __name__=='__main__':
    B='/home/user/src/resource_pack/textures/blocks/mcrpg_'; F='food/blocks/mcrpg_'; O='/home/user/art/out/mcrpg_'; V='/home/user/van/'
    L=[(O+'scribing_desk_top',O+'scribing_desk_side'),(B+'class_table_top',B+'class_table_side'),(B+'arcane_table_top',B+'arcane_table_side'),(F+'butcher_table_top',F+'butcher_table_side'),(V+'cartography_table_top',V+'cartography_table_side1')]
    g=Image.new('RGB',(5*345,400),(139,139,139))
    for i,(a,b) in enumerate(L): c=cube(Image.open(a+'.png'),Image.open(b+'.png')); g.paste(c,(i*345+4,4),c)
    g.save('b1.png')
