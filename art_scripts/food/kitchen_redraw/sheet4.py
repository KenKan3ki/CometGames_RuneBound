import i2,n3; from i2 import *; from PIL import Image; import os
OLD=n3.D if False else None
R="food/redraw_kitchen/"; A=lambda p:Image.open(p).convert("RGBA"); VN="/home/user/van/%s.png"
W=Image.new("RGB",(1040,1010),"#3b3f45"); q=ImageDraw.Draw(W); B=F(24,"-Bold"); S=F(17,"-Bold")
def cell(im,x,y,k,bg="#8b8b8b",p=5): z=16*k; q.rectangle((x-p,y-p,x+z+p-1,y+z+p-1),fill=bg); b=im.resize((z,z),0); W.paste(b,(x,y),b)
def row(y,title,cells):
    q.text((24,y),title,font=B,fill="white")
    for i,(im,t,c) in enumerate(cells):
        x=30+i*252; cell(im,x,y+44,11); b=im.resize((48,48),0); q.rectangle((x+184,y+39,x+237,y+92),fill="#8b8b8b"); W.paste(b,(x+187,y+42),b); q.rectangle((x+184,y+97,x+237,y+150),fill="#1e1e22"); W.paste(b,(x+187,y+100),b); q.text((x-4,y+230),t,font=S,fill=c)
g="#aeb4bb"; w="white"; P2=A(R+"round3/cheese2.png"); P4=A(R+"round3/corn1.png")
row(14,"Cheese sandwich",[(P2,"Your pick",g)]+[(img(n),t,w) for n,t in (("cheeseA","1. Clean toast"),("cheeseB","2. Melting over"),("cheeseC","3. White inside shows"))])
row(290,"Corn bread",[(P4,"Your pick",g)]+[(img(n),t,w) for n,t in (("cornA","4. Darker crust"),("cornB","5. Corn in the crust"),("cornC","6. Bigger cut end"))])
q.text((24,566),"In your bag, mixed with Minecraft's own food",font=B,fill="white")
mix=[A(VN%"bread"),img("cheeseA"),img("cheeseB"),img("cheeseC"),A(VN%"potato_baked"),img("cornA"),img("cornB"),img("cornC"),A(VN%"cookie")]
for j,bg in enumerate(("#8b8b8b","#1e1e22")):
    for i,m in enumerate(mix): cell(m,30+i*110,614+j*110,6,bg)
q.text((24,846),"The kitchen so far, all final",font=B,fill="white")
for i,n in enumerate("blt fish_sandwich steak_burger fish_and_chips".split()): cell(A(R+f"final/{n}.png"),30+i*110,892,6)
W.save("sheet4.png"); os.makedirs("out4",exist_ok=True)
for n in D: img(n).save(f"out4/{n}.png")
