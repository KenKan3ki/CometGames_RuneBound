from PIL import Image, ImageDraw; from show import F; from redo import build, WRAPS, TACOS; from pathlib import Path
Z=12; C=16*Z+8; G=26; W=20+4*(C+G); o=Image.new("RGBA",(W,2*(C+62)+130),(58,60,66,255)); d=ImageDraw.Draw(o); I="resource_pack/textures/items/mcrpg_"
def cell(im,x,y,z=Z): d.rectangle((x,y,x+16*z+7,y+16*z+7),fill=(139,139,139)); im=im.convert("RGBA"); o.alpha_composite(im.resize((16*z,16*z),0),(x+4,y+4))
def dim(im): return im.convert("RGBA")
for r,(old,names,labels) in enumerate((("calamari_wrap",WRAPS,["1. Cut in two","2. One big half","3. In paper"]),("tongue_taco",TACOS,["4. From the side","5. A pair","6. Open, with lime"]))):
    y=16+r*(C+62)
    for i,n in enumerate([old]+names):
        x=20+i*(C+G); cell(build(n),x,y); d.text((x,y+C+8),"Before" if i==0 else labels[i-1],font=F(18),fill=(170,170,178) if i==0 else "white")
y=16+2*(C+62); d.text((20,y),"In your bag, next to the taco and wrap you already have",font=F(16),fill=(205,205,212)); y+=28
ims=[build(n) for n in WRAPS]+[Image.open(I+"lamb_wrap.png")]+[build(n) for n in TACOS]+[Image.open(I+"beef_taco.png")]
for i,im in enumerate(ims): cell(im,20+i*80,y,4)
o.convert("RGB").save("food/sheets/wrap-taco.png"); o.convert("RGB").save("/tmp/j.png")
D=Path("food/meals20"); (D/"options").mkdir(exist_ok=True); [build(n).save(D/"options"/f"{n}.png") for n in WRAPS+TACOS]
import shutil; shutil.copy("redo.py",D/"tools"); shutil.copy("redo_john.py",D/"tools")
