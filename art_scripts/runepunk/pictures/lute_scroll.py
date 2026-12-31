# The Power Chord scroll with a lute on it: same frame and seal, only the 10x9 picture is redrawn (STYLE.md).
from PIL import Image
R=Image.open; Z="../../../resource_pack/textures/"; O="out/resource_pack/textures/"
import os
P={"D":(74,42,20,255),"o":(160,58,12,255),"f":(240,130,30,255),"K":(43,29,22,255),".":(243,228,189,255)}
A=["......DDD.",".......DD.",".......DD.","..ooo.DD..",".offfDD...","offfKKo...","offfKKo...","offffo....",".oooo....."]
def put(im,ox,oy):
    for r,l in enumerate(A):
        for c,k in enumerate(l):
            if im.getpixel((ox+c,oy+r)) in P.values(): im.putpixel((ox+c,oy+r),P[k])
    return im
a=R(Z+"items/mcrpg_power_chord.png").convert("RGBA"); e=R(Z+"spellbook/elem/power_chord.png").convert("RGBA")

for d in("items","spellbook/elem"): os.makedirs(O+d,exist_ok=True)
new=put(a.copy(),5,5); ne=e.copy(); big,old=new.resize((32,32),0),a.resize((32,32),0)   # the book's copy is the item at 32x32 with the element's orb on top
for q in((x,y) for x in range(32) for y in range(32)):
    if e.getpixel(q)==old.getpixel(q): ne.putpixel(q,big.getpixel(q))
assert ne!=e
new.save(O+"items/mcrpg_power_chord.png"); ne.save(O+"spellbook/elem/power_chord.png")
g=Image.new("RGB",(1240,320),(139,139,139)); x=10
for i in(a,new,e,ne): j=i.resize((300,300),0); g.paste(j,(x,10),j); x+=305
for k,i in enumerate((a,new)): j=i.resize((60,60),0); g.paste(j,(240+k*305,10),j)
g.save("lute/scroll.png")
