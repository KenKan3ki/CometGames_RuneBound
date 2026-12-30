import v3,final; from v3 import *; from PIL import Image; import os
A=lambda p:Image.open(p).convert("RGBA"); VN="/home/user/van/%s.png"
LASTI={n:A(f"food/redraw_kitchen/icons/{n}.png") for n in "cheese_sandwich corn_bread blt fish_sandwich steak_sandwich fish_and_chips chicken_sandwich".split()}
W=Image.new("RGB",(1290,1500),"#3b3f45"); q=ImageDraw.Draw(W); B=F(24,"-Bold"); S=F(17,"-Bold")
def cell(im,x,y,k,bg="#8b8b8b",p=5): z=16*k; q.rectangle((x-p,y-p,x+z+p-1,y+z+p-1),fill=bg); b=im.resize((z,z),0); W.paste(b,(x,y),b)
def row(y,title,cells):
    q.text((24,y),title,font=B,fill="white")
    for i,(im,t,c) in enumerate(cells):
        x=30+i*252; cell(im,x,y+44,11); cell(im,x+190,y+44,3,p=2) if 0 else None
        b=im.resize((48,48),0); q.rectangle((x+184,y+39,x+184+53,y+92),fill="#8b8b8b"); W.paste(b,(x+187,y+42),b); q.rectangle((x+184,y+97,x+237,y+150),fill="#1e1e22"); W.paste(b,(x+187,y+100),b)
        q.text((x-4,y+230),t,font=S,fill=c)
g="#aeb4bb"; w="white"
row(14,"Lying down like Minecraft's bread",[(A(VN%"bread"),"Minecraft's bread",g),(LASTI["cheese_sandwich"],"Cheese, last one",g),(img("cheese"),"Cheese, new",w),(LASTI["corn_bread"],"Corn bread, last one",g),(img("corn"),"Corn bread, new",w)])
row(290,"BLT, from your photo",[(LASTI["blt"],"Last one",g)]+[(img(n),t,w) for n,t in (("bltA","1. Double, with a pick"),("bltD","2. Single, up close"),("bltB","3. Diagonal, cut side"),("bltC","4. Diagonal, bread on top"))])
row(566,"Fish sandwich",[(LASTI["fish_sandwich"],"Last one",g)]+[(img(n),t,w) for n,t in (("fishA","5. Crispy, in a bun"),("fishD","6. Whole fish, in a bun"),("fishB","7. Diagonal, cut side"),("fishC","8. Diagonal, bread on top"))])
row(842,"Steak sandwich",[(LASTI["steak_sandwich"],"Last one",g)]+[(img(n),t,w) for n,t in (("steakA","9. Thick, from the front"),("steakB","10. Diagonal, cut side"),("steakC","11. Diagonal, bread on top"))])
q.text((24,1118),"In your bag, mixed with Minecraft's own food",font=B,fill="white")
mix=["bread",img("cheese"),"beef_cooked",img("corn"),"fish_cooked",LASTI["fish_and_chips"],"potato_baked",img("bltA"),img("bltD"),img("bltB"),img("bltC"),"cookie",img("fishA"),img("fishD"),img("fishB"),img("fishC"),"chicken_cooked",img("steakA"),img("steakB"),img("steakC"),"pumpkin_pie"]
for i,m in enumerate(mix): cell(A(VN%m) if isinstance(m,str) else m,30+i%11*114,1166+i//11*114,6)
W.crop((0,0,1290,1390)).save("sheet2.png"); os.makedirs("out2",exist_ok=True)
for n in "cheese corn bltA bltB bltC bltD fishA fishB fishC fishD steakA steakB steakC".split(): img(n).save(f"out2/{n}.png")
