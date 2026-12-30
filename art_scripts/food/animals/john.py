from PIL import Image, ImageDraw; from show import F; from animals import A, build; from meats import M
Z=8; S=16*Z; W=1340; bg=(58,60,66,255)
L=[("1. Horse",["horse"],"horse_meat","horse_steak"),("2. Donkey",["donkey"],"horse_meat","horse_steak"),("3. Mule",["mule"],"horse_meat","horse_steak"),("4. Camel",["camel"],"camel_meat","camel_roast"),("5. Llama",["llama"],"llama_meat","llama_jerky"),("6. Hoglin",["hoglin"],"hoglin_ham","roast_hoglin_ham"),
   ("7. Polar bear",["polar_bear"],"bear_meat","bear_roast"),("8. Turtle",["turtle"],"turtle_flipper","grilled_turtle_flipper"),("9. Armadillo",["armadillo"],"armadillo_meat","armadillo_in_shell"),("10. Sniffer",["sniffer"],"sniffer_steak","herbed_sniffer_steak"),("11. Strider",["strider"],"strider_leg","roast_strider_leg"),("12. Squid",[],"squid_tentacle","grilled_tentacle"),("13. Dunelatch",[],"dunelatch_leg","roast_dunelatch_leg")]
R=7; H=70+R*(S+44)+30+S//2*2+70; o=Image.new("RGBA",(W,H),bg); d=ImageDraw.Draw(o)
def cell(im,x,y,z=Z):
    d.rectangle((x,y,x+16*z+7,y+16*z+7),fill=(139,139,139)); 
    if im: im=im.convert("RGBA").crop((0,0,16,16)); o.alpha_composite(im.resize((16*z,16*z),0),(x+4,y+4))
for c in (0,1):
    for k,t in enumerate(("On the table","Raw","Cooked")): d.text((190+c*670+k*(S+16) if 0 else 200+c*670+k*(S+16),18),t,font=F(20),fill=(200,200,205))
for i,(t,a,r,k) in enumerate(L):
    c,y=i//R,60+(i%R)*(S+44); x=c*670+20; n,_,name=t.partition(" "); d.text((x,y+40),n,font=F(26),fill="white"); d.text((x,y+72),name,font=F(22),fill="white")
    if a: cell(build(a[0]+"_carcass"),x+176,y)
    else: d.text((x+182,y+52),"drops the\nmeat itself",font=F(18),fill=(170,170,176))
    cell(M[r](),x+176+S+16,y); cell(M[k](),x+176+2*(S+16),y)
y=60+R*(S+44)+8; d.text((20,y),"In your bag, next to Minecraft's own meat and the pictures you already have",font=F(22),fill="white"); y+=38
V="/tmp/vt/"; I="food/icons_v2/"
row=[V+"beef_raw.png",M["horse_meat"](),V+"porkchop_raw.png",M["camel_meat"](),I+"raw_ham.png",M["hoglin_ham"](),V+"mutton_raw.png",M["bear_meat"](),I+"cow_carcass.png",build("horse_carcass"),I+"pig_carcass.png",build("hoglin_carcass"),V+"beef_cooked.png",M["llama_jerky"](),V+"fish_raw.png",M["squid_tentacle"]()]
for i,p in enumerate(row): cell(Image.open(p) if isinstance(p,str) else p,20+i*82,y,4)
o=o.crop((0,0,W,y+90)); o.convert("RGB").save("/tmp/animals.png"); print(o.size)
