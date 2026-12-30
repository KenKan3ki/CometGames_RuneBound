"""John, 14:02: "a mix between 1 and 3" (wrap-2.png; first said 2 and 3): the grill marks and clear layers of 1, the slimmer roll and two squid rings of 3."""
from wrap2 import go, V
from PIL import Image
M={}
GR=[("t","7,5 8,6 9,7 10,8 9,3 10,4 11,5 12,6"),("T","11,9 13,7")]   # the grill marks of 1
# A: 3's roll and long cut, 1's layers standing up: lettuce, the two rings, tomato, lettuce
M["a"]=go("""
..........2220..
.........256650.
........25666540
.......256655430
......2566554330
.....25665544320
...5566655443320
..5LLLG65543320.
.5LGkKKGR443220.
.5GKkGCKRo43200.
5LGKCCaRRr3320..
5LGkKKaRrG320...
5GKkGCKRRG320...
.5GCCaRrG320....
..5GGRrG550.....
...55555........
""",GR)
# B: the cut more from the front: the rings one behind the other, tomato under them
M["b"]=go("""
..........2220..
.........256650.
........25666540
.......256655430
......2566554330
.....25665544320
...5566655443320
..5LLGkKG543320.
.5LGkKGCKG43220.
5LLKkKCCaG43200.
5GKkGCKaRRo3320.
5GKCCCaRoRr320..
5GaCaRRRRRG320..
.5GRRoRRrGG20...
..5GRRrGGG550...
...5555555......
""",GR)
# C: 1's fatter roll and wide layers, with two clear rings in the squid layer
M["c"]=go("""
..........2220..
........2256650.
.......256665540
......2566655430
.....25666554330
....256665544320
...2266655443320
..5555LLG5443220
.55LLGkKKG443220
5LLGkKGCKG33200.
5GKkKKCCaRo3200.
5GKGCKaaRRr200..
5GCCCaRRoRRG20..
.5GaRRoRRrG500..
..5GGRrGGG55....
...5555550......
""",[("t","5,4 6,5 7,6 8,7 8,2 9,3 10,4 11,5"),("T","12,6 13,7 9,8 10,9")])
if __name__=="__main__":
    from PIL import ImageDraw; from show import F; from pathlib import Path; import shutil
    Z=12; C=16*Z+8; G=26; W=20+5*(C+G); o=Image.new("RGBA",(W,C+190),(58,60,66,255)); d=ImageDraw.Draw(o); I="resource_pack/textures/items/mcrpg_"
    def cell(im,x,y,z=Z): d.rectangle((x,y,x+16*z+7,y+16*z+7),fill=(139,139,139)); im=im.convert("RGBA"); o.alpha_composite(im.resize((16*z,16*z),0),(x+4,y+4))
    for i,(im,n) in enumerate([(V["c"],"Your 1"),(V["d"],"Your 3"),(M["a"],"A. Slim"),(M["b"],"B. More tomato"),(M["c"],"C. Wider")]): x=20+i*(C+G); cell(im,x,16); d.text((x,C+24),n,font=F(17),fill="white" if i>1 else (170,170,178))
    y=C+62; d.text((20,y),"In your bag, next to meals you already have",font=F(16),fill=(205,205,212)); y+=28
    for i,im in enumerate(list(M.values())+[Image.open(I+n+".png") for n in ("lamb_wrap","tongue_taco","beef_taco","blt","steak_burger")]): cell(im,20+i*80,y,4)
    o.convert("RGB").save("food/sheets/wrap-mix.png"); o.convert("RGB").save("/tmp/r.png")
    D=Path("food/meals20"); [im.save(D/"options"/f"mix_{k}.png") for k,im in M.items()]; shutil.copy(__file__,D/"tools")
