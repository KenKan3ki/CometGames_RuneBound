from PIL import Image, ImageDraw, ImageFont; import sys
F=lambda s,b=1: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf"%("-Bold" if b else ""),s); V="/home/user/w/van/items/"
N="tomato lettuce onion corn chili rice strawberry".split(); g=Image.new("RGB",(1560,1290),"#3b3f45"); d=ImageDraw.Draw(g)
def put(p,x,y,k,bg="#8b8b8b"):
    im=Image.open(p).convert("RGBA"); s=16*k; d.rectangle((x-6,y-6,x+s+5,y+s+5),fill=bg); b=im.resize((s,s),0); g.paste(b,(x,y),b)
def tx(x,y,t,s=22,b=1,c="white"): d.text((x,y),t,font=F(s,b),fill=c)
X=lambda i: 190+i*194
for i,n in enumerate(N): tx(X(i)-6,22,n.capitalize())
for r,(a,b) in enumerate((("1","Shape"),("2","Texture"),("3","Details"))):
    y=64+r*192; tx(26,y+58,f"{a}. {b}")
    for i,n in enumerate(N): put(f"st/{a}/out/{n}.png",X(i),y,11)
y=690; tx(26,y+48,"Last ones",22,0,"#cfd3d8")
for i,n in enumerate(N): put(f"s2/out/{n}.png",X(i)+16,y,9)
y=880; tx(26,y+48,"Minecraft's",22,0,"#cfd3d8"); tx(26,y+76,"own",22,0,"#cfd3d8")
for i,n in enumerate("apple carrot potato beetroot melon sweet_berries glow_berries".split()):
    import os
    if os.path.exists(V+n+".png"): put(V+n+".png",X(i)+16,y,9)
y=1080; tx(26,y+4,"In your bag")
for j,bg in enumerate(("#8b8b8b","#1e1e22")):
    for i,n in enumerate(N): put(f"st/3/out/{n}.png",190+j*690+i*92,y,4,bg)
    for i,n in enumerate("apple carrot potato beetroot".split()): put(V+n+".png",190+j*690+i*92,y+94,4,bg)
g.save(sys.argv[1])
