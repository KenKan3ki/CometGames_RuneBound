import n3; from n3 import *; import os
A=lambda p:Image.open(p).convert("RGBA"); VN="/home/user/van/%s.png"
W=Image.new("RGB",(1290,1500),"#3b3f45"); q=ImageDraw.Draw(W); B=F(24,"-Bold"); S=F(17,"-Bold")
def cell(im,x,y,k,bg="#8b8b8b",p=5): z=16*k; q.rectangle((x-p,y-p,x+z+p-1,y+z+p-1),fill=bg); b=im.resize((z,z),0); W.paste(b,(x,y),b)
def row(y,title,cells):
    q.text((24,y),title,font=B,fill="white")
    for i,(im,t,c) in enumerate(cells):
        x=30+i*252; cell(im,x,y+44,11)
        b=im.resize((48,48),0); q.rectangle((x+184,y+39,x+237,y+92),fill="#8b8b8b"); W.paste(b,(x+187,y+42),b); q.rectangle((x+184,y+97,x+237,y+150),fill="#1e1e22"); W.paste(b,(x+187,y+100),b)
        q.text((x-4,y+230),t,font=S,fill=c)
g="#aeb4bb"; w="white"; D["BLT2"]=BLT2; I=lambda n:img(n); VB=(A(VN%"bread"),"Minecraft's bread",g); BB=(I("BLT2"),"Your BLT",g)
row(14,"Cheese sandwich",[VB]+[(I(n),t,w) for n,t in (("cheese1","1. In a loaf"),("cheese2","2. Grilled, cut in half"),("cheese3","3. Thick, cut side"))])
row(290,"Corn bread",[VB]+[(I(n),t,w) for n,t in (("corn1","4. Loaf, end cut off"),("corn2","5. Thick slice"),("corn3","6. Wedge"),("corn4","7. Square with butter"))])
row(566,"Fish sandwich",[BB]+[(I(n),t,w) for n,t in (("fish1","8. Crispy fish"),("fish2","9. Three fish sticks"),("fish3","10. Shiny bun"),("fish4","11. In a loaf"))])
row(842,"Steak sandwich",[BB]+[(I(n),t,w) for n,t in (("steak1","12. Sliced steak"),("steak2","13. Whole steak"),("steak3","14. In a loaf"),("steak4","15. Open, on toast"))])
q.text((24,1118),"In your bag, mixed with Minecraft's own food",font=B,fill="white")
mix=["bread","cheese1","cheese2","cheese3","potato_baked","corn1","corn2","corn3","corn4","cookie","BLT2","fish_cooked","fish1","fish2","fish3","fish4","beef_cooked","steak1","steak2","steak3","steak4","pumpkin_pie"]
for i,m in enumerate(mix): cell(img(m) if m in D else A(VN%m),30+i%11*114,1166+i//11*114,6)
W.crop((0,0,1290,1390)).save("sheet3.png"); os.makedirs("out3",exist_ok=True)
for n in D: img(n).save(f"out3/{n}.png")
