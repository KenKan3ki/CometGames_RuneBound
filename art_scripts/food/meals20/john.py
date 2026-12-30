import sys; from PIL import Image, ImageDraw; from show import F; from new import build, NAMES
T=dict(tourtiere="Tourtière",horse_steak_and_fries="Horse Steak and Fries",butchers_feast="Butcher's Feast"); Z=9; C=16*Z+8; G=34; W=20+5*(C+G); o=Image.new("RGBA",(W,20+4*(C+50)+150),(58,60,66,255)); d=ImageDraw.Draw(o)
def cell(im,x,y,z=Z): d.rectangle((x,y,x+16*z+7,y+16*z+7),fill=(139,139,139)); im=im.convert("RGBA"); o.alpha_composite(im.resize((16*z,16*z),0),(x+4,y+4))
for i,n in enumerate(NAMES):
    x,y=20+i%5*(C+G),16+i//5*(C+50); cell(build(n),x,y); name=T.get(n,n.replace("_"," ").title()); d.text((x,y+C+6),f"{i+1}. {name}",font=F(15 if len(name)<18 else 12),fill="white")
y=16+4*(C+50)+4; d.text((20,y),"In your bag, new ones next to meals you already have",font=F(18),fill=(205,205,212)); y+=30; I="resource_pack/textures/items/mcrpg_"
for i,n in enumerate("steak_burger camel_burger beef_taco tongue_taco beef_stew llama_stew chili_con_carne bear_chili rib_platter hoglin_barbecue strawberry_tart sugar_pie".split()): cell(build(n) if n in NAMES else Image.open(I+n+".png"),20+i*76,y,4)
o.convert("RGB").save("food/sheets/new-meals.png"); o.convert("RGB").save("/tmp/j.png"); print(o.size)
from pathlib import Path; D=Path("food/meals20"); (D/"icons").mkdir(parents=True,exist_ok=True); (D/"tools").mkdir(exist_ok=True); [build(n).save(D/"icons"/f"{n}.png") for n in NAMES]
