from PIL import Image, ImageDraw; from show import F; from animals import build; from meats import M
Z=13; S=16*Z; W=1000; o=Image.new("RGBA",(W,760),(58,60,66,255)); d=ImageDraw.Draw(o)
def cell(im,x,y,z):
    d.rectangle((x,y,x+16*z+7,y+16*z+7),fill=(139,139,139)); im=im.convert("RGBA").crop((0,0,16,16)); o.alpha_composite(im.resize((16*z,16*z),0),(x+4,y+4))
for k,t in enumerate(("On the table","Raw","Cooked")): d.text((230+k*(S+30),18),t,font=F(22),fill=(200,200,205))
for i,(n,a,r,k) in enumerate((("Squid","squid_carcass","squid_tentacle","grilled_tentacle"),("Dunelatch","dunelatch_carcass","dunelatch_leg","roast_dunelatch_leg"))):
    y=54+i*(S+34); d.text((24,y+S//2-14),n,font=F(28),fill="white")
    for c,im in enumerate((build(a),M[r](),M[k]())): cell(im,230+c*(S+30),y,Z)
y=54+2*(S+34)+6; d.text((24,y),"In your bag, next to the carcasses you already picked",font=F(22),fill="white"); y+=40
I="food/icons_v2/"
for i,p in enumerate(["cow","pig","horse","camel","hoglin","squid","dunelatch","turtle","strider","polar_bear"]):
    import os; q=I+p+"_carcass.png"; cell(Image.open(q) if os.path.exists(q) else build(p+"_carcass"),24+i*95,y,5)
o=o.crop((0,0,W,y+110)); o.convert("RGB").save("/tmp/two_john.png")
D="food/animals/"
for n in ("squid_carcass","dunelatch_carcass"): build(n).save(D+"icons/"+n+".png")
o.convert("RGB").save("food/sheets/squid-and-dunelatch.png")
