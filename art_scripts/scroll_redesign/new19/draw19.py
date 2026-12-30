import sys;from PIL import Image,ImageDraw,ImageFont
import round2 as R,clean
R.INK.update(z="#4a3f2b",m="#33373f",M="#7c828d",t="#0f5560",v="#3f2270",V="#7d50d0",L="#ccacff");R.C["any"]="#d6d9de #8b9199 #5d626b #33373f"
L=[l.rstrip('\n').split('|') for l in open(sys.argv[1])];out=[]
for a,n,art in L:
    i,c,k=a.split();px=clean.new(art);b=clean.breaks(clean.measure(px,12,11))
    if b:print('BREAKS',i,b,clean.measure(px,12,11))
    R.S[i]=(n,c,k,' '.join(art.split())+' '+'.'*10);im=R.scroll(i);im.save(f'/tmp/new19/{i}.png');out.append((n,c,k,im))
W=5*250;F=ImageFont.load_default;g=Image.new('RGB',(W,4*236),(58,62,70));d=ImageDraw.Draw(g)
for j,(n,c,k,im) in enumerate(out):
    x,y=j%5*250+12,j//5*236+8;q=im.resize((160,160),0);g.paste(q,(x,y),q);d.text((x+2,y+164),n,font=F(23),fill='white');d.text((x+2,y+192),('Every class' if c=='any' else c.capitalize())+' · '+k,font=F(18),fill=(200,206,214))
    for m,bg in enumerate(((139,139,139),(24,24,26))):d.rectangle((x+166,y+10+m*68,x+230,y+74+m*68),fill=bg);q=im.resize((60,60),0);g.paste(q,(x+168,y+12+m*68),q)
g.save(sys.argv[2])
