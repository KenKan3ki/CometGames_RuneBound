"""Wrap 2 again (John, 13:55: "actually, can you redraw #2"). One letter per pixel. What was wrong: no outline at the top left, spotty shading, no tortilla edge round the filling,
a filling that read as a green ring. Now: one clean light along the roll, a pale rim with a dark line behind it, and a real squid ring in the cut."""
from PIL import Image
P=dict(zip("0123456","#7a5526 #a87c42 #b98f50 #cfac6c #e2c68c #f1dcae #fff3d2".split()))|dict(t="#c08a42",T="#a06a28",g="#1f6420",G="#3f962a",L="#86cc44",r="#92140f",R="#d42c1e",o="#f26a48",a="#9a560c",C="#d38a28",K="#f6bc58",k="#ffe09a",h="#5a3410",w="#fffdf4",W="#e6dfcc",n="#8a4a08")
def go(s,over=()):
    im=Image.new("RGBA",(16,16)); r=[(q+"."*16)[:16] for q in s.strip("\n").split("\n")]; r=(r+["."*16]*16)[:16]; g=[list(q) for q in r]
    for c,ps in over:
        for p in ps.split():
            x,y=map(int,p.split(","))
            if g[y][x] in "0123456": g[y][x]=c
    for y in range(16):
        for x in range(16):
            if g[y][x] not in ". ": im.putpixel((x,y),tuple(bytes.fromhex(P[g[y][x]][1:]))+(255,))
    return im
V={}
# a: one roll on the slant, the cut end full of chopped filling
V["a"]=go("""
..........2220..
........2256650.
.......256665540
......2566655430
.....25666554330
....256665544320
...2266655443320
..55LLG655443220
.5LGKkCG65544320
5LGKwCCaG3443220
5GKkCaGRRo333200
5LCCaKKRRr32200.
.5GRoCCaGG2200..
..5rRGwwG52000..
...55GG5500.....
.....000........
""",[("t","6,5 10,5 11,6 12,3"),("T","7,5 11,5")])
# b: the open end up, squid rings and lettuce coming out
V["b"]=go("""
..........kKC...
......L.KKC.aK..
.....LLKC.a..CK.
....LGLKC.CK.Ca.
....5LGKCCaKCCa.
....255LGCoRCG50
....2665GGRRG540
...256665GGG5430
..2566655554320.
.2566655444320..
.256655444320...
256655444320....
25655443320.....
2554443320......
.24433220.......
..200000........
""",[("t","5,9 9,9 3,12 6,13"),("T","6,9")])
# c: the cut end again, with grill marks and simple layers: lettuce, squid, tomato, lettuce
V["c"]=go("""
..........2220..
........2256650.
.......256665540
......2566655430
.....25666554330
....256665544320
...2266655443320
..5555LLG5443220
.55LLLGKkC443220
5LLGKkKCCa33200.
5GKKkCCaaRo3200.
5GCCaaRRoRRr200.
.5GaRRoRRrGG20..
.5GRRRrrGGG500..
..5GGGGG5550....
...55555000.....
""",[("t","5,4 6,5 7,6 8,7 8,2 9,3 10,4 11,5"),("T","12,6 13,7 9,8 10,9")])
# d: a slimmer roll, a long slanted cut, two rings one over the other
V["d"]=go("""
..........22200.
.........2566540
........25665430
.......256654430
......2566554320
.....25665543320
....55665543320.
..55LLG6543320..
.5LLKkKG543320..
.5GKkGCKG43220..
5LGCKCCaR3320...
5GwRKkKCR3320...
5LGRKGCaG320....
.5GGCCaGG20.....
..55GwGG50......
....55550.......
""",[("t","10,3 11,4 12,4"),("T","11,3")])
ORDER=["c","a","d","b"]; NAMES=["1. Layers, grilled","2. Chopped filling","3. Two rings","4. Rings on top"]
if __name__=="__main__":
    import sys
    from PIL import ImageDraw; from show import F; from redo import build; from pathlib import Path
    Z=12; C=16*Z+8; G=26; W=20+5*(C+G); o=Image.new("RGBA",(W,C+190),(58,60,66,255)); d=ImageDraw.Draw(o); I="resource_pack/textures/items/mcrpg_"
    def cell(im,x,y,z=Z): d.rectangle((x,y,x+16*z+7,y+16*z+7),fill=(139,139,139)); im=im.convert("RGBA"); o.alpha_composite(im.resize((16*z,16*z),0),(x+4,y+4))
    for i,(im,n) in enumerate([(build("wrap_4"),"Now")]+[(V[k],n) for k,n in zip(ORDER,NAMES)]): x=20+i*(C+G); cell(im,x,16); d.text((x,C+24),n,font=F(18),fill="white" if i else (170,170,178))
    y=C+62; d.text((20,y),"In your bag, next to meals you already have",font=F(16),fill=(205,205,212)); y+=28
    for i,im in enumerate([V[k] for k in ORDER]+[Image.open(I+n+".png") for n in ("lamb_wrap","tongue_taco","beef_taco","blt","steak_burger")]): cell(im,20+i*80,y,4)
    o.convert("RGB").save("food/sheets/wrap-2.png"); o.convert("RGB").save("/tmp/r.png")
    D=Path("food/meals20"); [V[k].save(D/"options"/f"wrap2_{i+1}.png") for i,k in enumerate(ORDER)]; import shutil; shutil.copy(__file__,D/"tools")
