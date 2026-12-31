# The six small RunePunk pictures. Each starts from today's picture and only redraws the modern part.
import os
from PIL import Image,ImageDraw,ImageFont
R="../../../resource_pack/textures/"; O="out/resource_pack/textures/"
hx=lambda c:tuple(int(c[i:i+2],16) for i in(0,2,4))+(255,)
def load(n): return Image.open(R+f"items/mcrpg_{n}.png").convert("RGBA")
def coin(n,base,shadow,layers,old):
    """A seal: the old symbol goes, the new one comes with the shadow the other seals have (one pixel right and down)."""
    im=load(n); q=[hx(c) for c in old]
    for y in range(4,12):
        for x in range(4,13):
            if im.getpixel((x,y)) in q: im.putpixel((x,y),hx(base))
    S={(4+x,4+y):c for y,l in enumerate(layers[0]) for x,k in enumerate(l) if k!="." for c in[layers[1][k]]}
    for x,y in S:
        for p in((x+1,y),(x,y+1),(x+1,y+1)):
            if p not in S and im.getpixel(p)==hx(base): im.putpixel(p,hx(shadow))
    for p,c in S.items(): im.putpixel(p,hx(c))
    return im
NAIL=["..HHHH..",".HHHHHN.","...ssN..","...ssN..","...ssN..","...ssN..","....s...","....s..."]
SACK=[".HH.HHN.","..HHHN..","..RRRR..",".HHHHHN.","HLLHHHHN","HLHHHHHN","HHHHHHNN",".HHHNNN."]
def pin(): return coin("pin","747e92","3a4252",(NAIL,dict(H="e0e8f4",s="f6faff",N="aab4c6")),["ff7a68","f6faff","3a4252"])
def gleaner(): return coin("gleaner","ae9668","5e4a2c",(SACK,dict(H="8a4a22",L="bd7440",N="5c2d14",R="ffd64f")),["fffbea","e0503c","5e4a2c"])
GLASS=[".FFFFFFF.","..owwwo..","..ossso..","..ossso..","...oso...","...oso...","..owswo..","..ossso..",".FFFFFFF."]
def tempo(im=None):
    im=im or load("quick_tempo"); P=dict(F="6b3f1c",o="3f434b",w="fffdf4",s="eca640")
    for y,l in enumerate(GLASS):
        for x,k in enumerate(l): im.putpixel((5+x,4+y),hx(P.get(k,"f3e4bd")))
    return im
D,M,L,K,E="553b0c","6a4a0f","7f5a16","1f1502","45320d"
def rows(im,y0,ls,pal,x0=0):
    for y,l in enumerate(ls):
        for x,k in enumerate(l):
            if k!=" ": im.putpixel((x0+x,y0+y),(0,0,0,0) if k=="." else hx(pal[k]))
    return im
W=dict(D=D,M=M,L=L,K=K,E=E,R="96702a",r="7f5a16",c="e8dccb",p="c05c72",d="a08a74")
def wings(): return rows(load("spicy_wings"),9,[".ERRRRRrrrrrrrK.",".EMLMMMMMMMMMDK.","..KMLMMMMMMMDK..","...KMMMMMMDDK...","....KKMMDDKK....","......KKKK......"],W) 
def snow(): return rows(load("strawberry_ice_cream"),9,["..E         dK..","..ELLMMMMMMMDK..","...KLMMMMMMDK...","....KKMMMDKK....","......KKKK......","................"],W)
B=dict(o="cfa863",l="f7e6bd",m="ecd49c",n="dcbc7c",f="bd9550",k="8a6430",W="fff6dc")
def wrap(): return rows(load("lamb_wrap"),9,["..oWl        ","..olmf    ","..omnmfmk ","...kmnnk..","....kkk..."],B)
F={"pin":pin,"gleaner":gleaner,"quick_tempo":tempo,"spicy_wings":wings,"strawberry_ice_cream":snow,"lamb_wrap":wrap}
T={"pin":"Pin seal","gleaner":"Gleaner seal","quick_tempo":"Quick Tempo","spicy_wings":"Spicy Wings","strawberry_ice_cream":"Strawberry Ice Cream","lamb_wrap":"Lamb Wrap"}
if __name__=="__main__":
    os.makedirs(O+"items",exist_ok=True); os.makedirs(O+"spellbook/elem",exist_ok=True)
    f=ImageFont.load_default(19); o=Image.new("RGB",(3*410,2*272),(139,139,139)); d=ImageDraw.Draw(o)
    for k,(n,fn) in enumerate(F.items()):
        a=load(n); b=fn(); assert a.size==b.size and a.tobytes()!=b.tobytes(); b.save(O+f"items/mcrpg_{n}.png")
        x,y=k%3*410,k//3*272; d.text((x+10,y+5),f"{k+1}  {T[n]}",font=f,fill=(25,25,25))
        for j,i in enumerate((a,b)):
            z=i.resize((180,180),0); o.paste(z,(x+10+j*200,y+32),z); s=32 if i.width==16 else 40; z=i.resize((s,s),0); o.paste(z,(x+80+j*200,y+218),z)
        d.text((x+14,y+248),"old",font=f,fill=(70,70,70)); d.text((x+214,y+248),"new",font=f,fill=(25,25,25))
    a,b,e=load("quick_tempo"),tempo(),Image.open(R+"spellbook/elem/quick_tempo.png").convert("RGBA"); u,v=a.resize((32,32),0),b.resize((32,32),0)
    for q in((x,y) for x in range(32) for y in range(32)):
        if e.getpixel(q)==u.getpixel(q): e.putpixel(q,v.getpixel(q))
    e.save(O+"spellbook/elem/quick_tempo.png"); o.save("six/old-and-new.png")
