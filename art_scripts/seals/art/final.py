from PIL import Image, ImageDraw, ImageFont
import signs, sys
D="/usr/share/fonts/truetype/dejavu/DejaVuSans"; F=lambda s,b=True:ImageFont.truetype(D+("-Bold" if b else "")+".ttf",s)
P="/tmp/w/src/resource_pack/textures/items/mcrpg_%s.png"
OLD=[("fire_seal","Fire"),("frost_seal","Frost"),("storm_seal","Storm"),("water_seal","Water"),("wind_seal","Wind"),("soulbound","Soulbound")]
T=[("momentum","Momentum","more damage for hits in a row",1),("first_blood","First Blood","first hit on a full-health mob",2),("pin","Pin","more damage to slowed or held mobs",1),
("toll","Toll","a kill heals 1 heart",1),("huntsman","Huntsman","after a kill, the next hit is stronger",2),("venom","Venom","your hits poison",2),
("bramble","Bramble","your hits hold the mob in place",2),("soft_landing","Soft Landing","falls hurt half as much",1),("barbed","Barbed","mobs that hit you get hurt",1),
("evergreen","Evergreen","slow healing out of a fight",1),("everlast","Everlast","wears out half as fast",2),("gleaner","Gleaner","drops go straight to your bag",3)]
BG,INK,SUB,CARD,PICK=(30,31,36),(240,240,240),(170,172,180),(43,45,52),(120,200,110)
CW,CH,M=640,330,20; W=2*CW+3*M; top=300
im=Image.new("RGB",(W,top+6*(CH+M)),BG); d=ImageDraw.Draw(im)
def icon(i,x,y,s): b=i.resize((16*s,16*s),0); im.paste(b,(x,y),b)
def slot(i,x,y,dark):
    d.rectangle((x,y,x+53,y+53),fill=(49,49,54) if dark else (139,139,139),outline=(20,20,22) if dark else (85,85,85),width=2); icon(i,x+3,y+3,3)
d.text((M,14),"Today's six",font=F(28),fill=INK)
for k,(o,n) in enumerate(OLD):
    i=Image.open(P%o).convert("RGBA"); x=M+k*218; icon(i,x+10,60,9); slot(i,x+158,72,False); slot(i,x+158,132,True); d.text((x+82,212),n,font=F(22,False),fill=SUB,anchor="ma")
d.text((M,258),"The 12 new ones",font=F(28),fill=INK); d.text((W-M,264),"green frame = my pick",font=F(22),fill=PICK,anchor="ra")
for q,(id,n,does,pick) in enumerate(T):
    x0=M+(q%2)*(CW+M); y0=top+(q//2)*(CH+M); d.rounded_rectangle((x0,y0,x0+CW,y0+CH),12,fill=CARD)
    d.text((x0+18,y0+12),n,font=F(28),fill=INK); d.text((x0+18,y0+48),does,font=F(20,False),fill=SUB)
    for k in range(3):
        i=signs.seal(id,k); x=x0+14+k*206
        if k+1==pick: d.rounded_rectangle((x,y0+82,x+200,y0+CH-10),10,outline=PICK,width=4)
        d.text((x+14,y0+90),str(k+1),font=F(26),fill=INK); icon(i,x+38,y0+88,9); slot(i,x+44,y0+248,False); slot(i,x+110,y0+248,True)
im.save(sys.argv[1])
