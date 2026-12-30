from PIL import Image, ImageDraw; from show import F; from ribs import V; from fix2 import M
Z=12; C=16*Z+8; W=20+3*(C+24); o=Image.new("RGBA",(W+10,2*C+230),(58,60,66,255)); d=ImageDraw.Draw(o)
def cell(im,x,y,z=Z):
    d.rectangle((x,y,x+16*z+7,y+16*z+7),fill=(139,139,139)); im=im.convert("RGBA").crop((0,0,16,16)); o.alpha_composite(im.resize((16*z,16*z),0),(x+4,y+4))
names={1:"1. Rack with bones",2:"2. One big rib",3:"3. Thick slab"}
for i in V:
    x=20+(i-1)*(C+24); d.text((x,12),names[i],font=F(20),fill="white"); cell(V[i][0],x,46); cell(V[i][1],x,46+C+10)
y=46+2*C+28; d.text((20,y),"In your bag, with the ribs and pork you already have",font=F(18),fill=(210,210,215)); y+=34; I="/home/user/w/b33/art/icons/"
row=[Image.open("/tmp/vt/porkchop_raw.png"),Image.open(I+"raw_ham.png"),Image.open(I+"pork_belly.png"),Image.open(I+"beef_ribs.png"),M["hoglin_ribs"](),None]+[V[i][0] for i in V]
for i,im in enumerate(row):
    if im: cell(im,20+i*75,y,4)
o.convert("RGB").save("food/sheets/pork-ribs.png"); print(o.size)
