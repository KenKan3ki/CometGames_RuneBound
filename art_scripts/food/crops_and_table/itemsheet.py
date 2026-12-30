from PIL import Image, ImageDraw, ImageFont; from pathlib import Path; import sys
F=lambda s,b=1: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf"%("-Bold" if b else ""),s)
V=Path("/home/user/w/van/items"); N="tomato lettuce onion corn chili rice strawberry cleaver".split()
new=lambda n: Image.open("cl/out/after.png" if n=="cleaver" else f"s2/out/{n}.png").convert("RGBA")
old=lambda n: Image.open("cl/out/before.png" if n=="cleaver" else f"out/{n}.png").convert("RGBA")
own=lambda n: Image.open(V/f"{n}.png").convert("RGBA")
W,H=1500,1500; g=Image.new("RGB",(W,H),"#3b3f45"); d=ImageDraw.Draw(g)
def put(im,x,y,k,bg="#8b8b8b",pad=6):
    s=16*k; d.rectangle((x-pad,y-pad,x+s+pad-1,y+s+pad-1),fill=bg); b=im.resize((s,s),0); g.paste(b,(x,y),b)
d.text((40,26),"The crop items and the Cleaver, drawn again",font=F(32),fill="white"); d.text((40,70),"Left: before.  Right: new.",font=F(20,0),fill="#cfd3d8")
for i,n in enumerate(N):
    x,y=46+i%4*365,124+i//4*235; put(old(n),x,y,9); put(new(n),x+168,y,9); d.text((x-6,y+158),n.capitalize(),font=F(20),fill="white")
y=610; d.text((40,y),"Minecraft's own",font=F(24),fill="white")
for i,n in enumerate("carrot potato beetroot apple iron_axe iron_sword".split()): put(own(n),46+i*182,y+46,9); d.text((40+i*182,y+204),n.replace("_"," ").capitalize(),font=F(18,0),fill="#cfd3d8")
y=870; d.text((40,y),"The Cleaver up close: before, new, Minecraft's axe",font=F(24),fill="white")
for i,im in enumerate((old("cleaver"),new("cleaver"),own("iron_axe"))): put(im,46+i*300,y+46,16)
y=1210; d.text((40,y),"Size in your bag: before on top, new under it",font=F(24),fill="white")
for j,(bg,x0) in enumerate((("#8b8b8b",46),("#1e1e22",780))):
    for r,f in enumerate((old,new)):
        for i,n in enumerate(N): put(f(n),x0+i*62,y+48+r*66,3,bg,5)
    for i,n in enumerate("carrot potato apple iron_axe".split()): put(own(n),x0+i*62,y+48+2*66,3,bg,5)
d.text((330,y+48+2*66+12),"Minecraft's own",font=F(18,0),fill="#cfd3d8")
g.save(sys.argv[1])
