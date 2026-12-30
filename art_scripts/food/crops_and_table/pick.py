from PIL import Image, ImageDraw, ImageFont; import sys
F=lambda s,b=1: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf"%("-Bold" if b else ""),s); V="/home/user/w/van/items/"
g=Image.new("RGB",(1500,960),"#3b3f45"); d=ImageDraw.Draw(g)
def put(p,x,y,k,bg="#8b8b8b"):
    im=Image.open(p).convert("RGBA"); s=16*k; d.rectangle((x-6,y-6,x+s+5,y+s+5),fill=bg); b=im.resize((s,s),0); g.paste(b,(x,y),b)
def row(y,I):
    for i,(n,p) in enumerate(I):
        x=36+i*293; put(p,x,y,16); d.text((x-6,y+268),n,font=F(22,n[0].isdigit()),fill="white" if n[0].isdigit() else "#cfd3d8"); put(p,x,y+312,5); put(p,x+100,y+312,5,"#1e1e22")
row(30,[("1. Two long leaves","co/out/c1b.png"),("2. Standing up","co/out/c2.png"),("3. No leaves","co/out/c3.png"),("4. Still wrapped","co/out/c4.png"),("Minecraft's carrot",V+"carrot.png")])
row(500,[("5. Straight","co/out/s_up.png"),("6. Tilted","co/out/s_tilt.png"),("7. Two on a stem","co/out/s_two.png"),("Before","co/out/s_now.png"),("Minecraft's apple",V+"apple.png")])
g.save(sys.argv[1])
