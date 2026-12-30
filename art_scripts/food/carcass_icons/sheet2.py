import os,sys; sys.path.insert(0,"/home/user/r/tab"); os.chdir("/home/user/r/tab")
from PIL import Image, ImageDraw, ImageFont; from block import scene
B="/home/user/r/"; F=lambda s: ImageFont.load_default(s); BG=(43,47,54); SLOT=(139,139,139); GOLD=(255,214,110); BLUE=(150,215,255); GREY=(175,180,188)
N=[("cow_carcass","Cow Carcass"),("pig_carcass","Pig Carcass"),("sheep_carcass","Sheep Carcass"),("goat_carcass","Goat Carcass"),("fat","Fat"),("cleaver","Cleaver"),
("beef_loin","Beef Loin"),("loin_steak","Loin Steak"),("beef_ribs","Beef Ribs"),("grilled_ribs","Grilled Ribs"),("raw_ham","Raw Ham"),("roast_ham","Roast Ham"),("pork_belly","Pork Belly"),("bacon","Bacon"),("leg_of_lamb","Leg of Lamb"),("roast_leg_of_lamb","Roast Leg of Lamb"),("lamb_rack","Lamb Rack"),("roast_lamb_rack","Roast Lamb Rack"),("goat_leg","Goat Leg"),("roast_goat_leg","Roast Goat Leg"),("goat_meat","Goat Meat"),("cooked_goat_meat","Cooked Goat Meat"),("chicken_breast","Chicken Breast"),("grilled_chicken_breast","Grilled Breast"),("chicken_drumstick","Drumstick"),("fried_drumstick","Fried Drumstick"),("rabbit_leg","Rabbit Leg"),("roast_rabbit_leg","Roast Rabbit Leg"),("fish_fillet","Fish Fillet"),("cooked_fillet","Cooked Fillet")]
ic=lambda d,n: Image.open(f"{B}{d}/{n}.png").convert("RGBA").crop((0,0,16,16))
W=1500; g=Image.new("RGB",(W,2600),BG); d=ImageDraw.Draw(g)
def slot(x,y,im,s,edge=None):
    c=16*s; d.rectangle((x,y,x+c+7,y+c+7),fill=SLOT,outline=edge,width=3 if edge else 0); b=im.resize((c,c),0); g.paste(b,(x+4,y+4),b)
y=16; d.text((20,y),"Butcher table icons, redrawn: before on the left, new on the right",font=F(26),fill=GOLD); y+=48
cw=242; S=6; ch=138
for i,(n,t) in enumerate(N):
    x,yy=20+i%6*cw+(i%6)*3,y+i//6*ch; slot(x,yy,ic("old",n),S); slot(x+110,yy,ic("v2",n),S,GOLD); w=d.textlength(t,F(16)); d.text((x+107-w/2,yy+107),t,font=F(16),fill="white")
y+=5*ch+14
d.text((20,y),"New ones mixed with Minecraft's own (blue frame)",font=F(24),fill=GOLD); y+=38
V=["beef_raw","beef_cooked","porkchop_raw","porkchop_cooked","mutton_raw","mutton_cooked","chicken_raw","chicken_cooked","rabbit_raw","rabbit_cooked","fish_salmon_raw","iron_axe"]
M=[]; mine=["beef_loin","loin_steak","raw_ham","roast_ham","leg_of_lamb","roast_leg_of_lamb","chicken_breast","fried_drumstick","rabbit_leg","roast_rabbit_leg","fish_fillet","cleaver"]
for a,b in zip(mine,V): M+=[("v2",a),("van",b)]
for i,(f,n) in enumerate(M): slot(20+i%12*122,y+i//12*122,ic(f,n),S+.5 if 0 else 6,BLUE if f=="van" else None)
y+=2*122+10
d.text((20,y),"Size in your bag",font=F(24),fill=GOLD); y+=38
for r,(f,t) in enumerate((("old","Before"),("v2","New"))):
    d.text((20,y+8),t,font=F(18),fill=GREY if r==0 else "white")
    for i,(n,_) in enumerate(N): X=100+i*46; d.rectangle((X,y,X+41,y+41),fill=SLOT); im=ic(f,n).resize((32,32),0); g.paste(im,(X+5,y+5),im)
    y+=50
y+=14; d.text((20,y),"Lying on the table",font=F(24),fill=GOLD); y+=38
for i,n in enumerate(("cow_carcass","pig_carcass","sheep_carcass","goat_carcass")): g.paste(scene([(n,(0,0))],(.3,1.15,-1),356,27),(20+i*368,y))
y+=356+20; g.crop((0,0,W,y)).save(B+"compare.png"); print(y)
