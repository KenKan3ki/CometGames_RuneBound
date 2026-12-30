import sys; from pathlib import Path; from PIL import Image, ImageDraw; from show import F; import fix2; from fix2 import M
sys.argv=[""]; import re
src=open("/home/user/w/allmeat.py").read().split("Z=4; C=16*Z+8")[0]; src=src.replace('Path("rel33/src")','Path("/home/user/w/rel33/src")').replace('"van/items"','"/home/user/w/van/items"').replace('f"van/items/','f"/home/user/w/van/items/'); exec(src)
NEW=[("horse",[("horse_sirloin","seared_horse_sirloin","Sirloin"),("horse_flank","grilled_horse_flank","Flank")]),
("camel",[("camel_hump","roast_camel_hump","Hump"),("camel_brisket","smoked_camel_brisket","Brisket")]),
("llama",[("llama_neck","roast_llama_neck","Neck"),("llama_shoulder","roast_llama_shoulder","Shoulder")]),
("hoglin",[("hoglin_ribs","grilled_hoglin_ribs","Ribs"),("hoglin_cheek","braised_hoglin_cheek","Cheek")]),
("polar_bear",[("bear_paw","roast_bear_paw","Paw"),("bear_loin","roast_bear_loin","Loin")]),
("turtle",[("turtle_neck","stewed_turtle_neck","Neck"),("turtle_tail","stewed_turtle_tail","Tail")]),
("sniffer",[("sniffer_rib_steak","grilled_sniffer_rib_steak","Rib steak"),("sniffer_tongue","roast_sniffer_tongue","Tongue")]),
("armadillo",[("armadillo_leg","fried_armadillo_leg","Leg")]),("strider",[("strider_fillet","seared_strider_fillet","Fillet")]),
("squid",[("squid_tube","calamari","Body")]),("dunelatch",[("dunelatch_body","roast_dunelatch_body","Body")]),
("cow",[("beef_shank","braised_beef_shank","Shank")]),("pig",[("pork_ribs","barbecue_pork_ribs","Ribs")]),("sheep",[("lamb_shank","braised_lamb_shank","Shank")]),("goat",[("goat_shoulder","roast_goat_shoulder","Shoulder")]),
("chicken",[("chicken_wing","fried_chicken_wing","Wing")]),("rabbit",[("rabbit_saddle","roast_rabbit_saddle","Saddle")]),("salmon",[("salmon_steak","grilled_salmon_steak","Steak")])]
OLD={a:[i for i,_ in dict.fromkeys((i,0) for i,_ in ch) if i not in("minecraft:bone","mcrpg:fat")] for a,_,ch in AN}; IT={a:it for a,it,_ in AN}
Z=5; C=16*Z+8; CW=C+16; RH=2*C+50; COL=600; N=-(-len(NEW)//2); W=2*COL+20; o=Image.new("RGBA",(W,92+N*(RH+14)),(58,60,66,255)); d=ImageDraw.Draw(o)
def cell(im,x,y,z=Z,new=False):
    if new: d.rectangle((x-4,y-4,x+16*z+11,y+16*z+11),fill=(244,200,84))
    d.rectangle((x,y,x+16*z+7,y+16*z+7),fill=(139,139,139)); o.alpha_composite(im.resize((16*z,16*z),0),(x+4,y+4))
d.text((20,14),"More cuts for every animal",font=F(26),fill="white"); d.text((20,50),"Yellow frame: new. Top: raw. Bottom: cooked.",font=F(18),fill=(200,200,206)); num=0
for k,(a,cuts) in enumerate(NEW):
    x,y=20+(k//N)*COL,92+(k%N)*(RH+14); z=6; cell(pic(IT[a]),x,y+30,z); d.text((x,y+30+16*z+12),a.replace("_"," ").capitalize(),font=F(18),fill="white"); X=x+128
    for i in OLD[a]: cell(pic(i),X,y); cell(cooked(i),X,y+C+30); d.text((X,y+C+3),SHORT.get(name(i),name(i)),font=F(14),fill=(200,200,206)); X+=CW
    X+=6
    for r,c,n in cuts: num+=1; cell(M[r](),X,y,new=True); cell(M[c](),X,y+C+30,new=True); d.text((X,y+C+7),f"{num}. {n}",font=F(13),fill=(255,222,130)); X+=CW+4
    if X>x+COL: print("wide",a,X-x)
print(num,o.size); p="food/sheets/more-cuts.png"; o.convert("RGB").save(p); o.convert("RGB").save("/tmp/more.png")
D=Path("food/animals/cuts"); D.mkdir(exist_ok=True); [f().save(D/f"{n}.png") for n,f in M.items()]
