import s1; from s1 import *; import os
R="food/redraw_kitchen/"; A=lambda p:Image.open(p).convert("RGBA"); VN="/home/user/van/%s.png"
W=Image.new("RGB",(1040,1010),"#3b3f45"); q=ImageDraw.Draw(W); B=F(24,"-Bold"); S=F(17,"-Bold"); g="#aeb4bb"; w="white"
def cell(im,x,y,k,bg="#8b8b8b",p=5): z=16*k; q.rectangle((x-p,y-p,x+z+p-1,y+z+p-1),fill=bg); b=im.resize((z,z),0); W.paste(b,(x,y),b)
def row(y,title,cells):
    q.text((24,y),title,font=B,fill="white")
    for i,(im,t,c) in enumerate(cells):
        x=30+i*252; cell(im,x,y+44,11); b=im.resize((48,48),0); q.rectangle((x+184,y+39,x+237,y+92),fill="#8b8b8b"); W.paste(b,(x+187,y+42),b); q.rectangle((x+184,y+97,x+237,y+150),fill="#1e1e22"); W.paste(b,(x+187,y+100),b); q.text((x-4,y+230),t,font=S,fill=c)
row(14,"Before",[(A(VN%"bread"),"Minecraft's bread",g),(A(R+"round4/cornA.png"),"Old 4",g),(A(R+"round4/cornB.png"),"Old 5",g)])
row(290,"With baked stripes that follow the curve",[(img(n),t,w) for n,t in (("s1","1. Old 4, two stripes"),("s2","2. Old 5, two stripes"),("s3","3. Old 4, three stripes"),("s4","4. Lighter crust, soft"))])
q.text((24,566),"In your bag, mixed with Minecraft's own food",font=B,fill="white")
mix=[A(VN%"bread"),img("s1"),img("s2"),A(VN%"potato_baked"),img("s3"),img("s4"),A(VN%"cookie"),A(VN%"pumpkin_pie")]
for j,bg in enumerate(("#8b8b8b","#1e1e22")):
    for i,m in enumerate(mix): cell(m,30+i*110,614+j*110,6,bg)
q.text((24,846),"The kitchen so far, all final",font=B,fill="white")
for i,n in enumerate("cheese_sandwich blt fish_sandwich steak_burger fish_and_chips".split()): cell(A(R+f"final/{n}.png"),30+i*110,892,6)
W.save("sheet5.png"); os.makedirs("out5",exist_ok=True)
for n in D: img(n).save(f"out5/corn_{n}.png")
