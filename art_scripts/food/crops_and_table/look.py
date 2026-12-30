import sys; from pathlib import Path; from PIL import Image, ImageDraw
sys.path.insert(0,'/home/user/w'); 
def look(names,out,cols,scale=12,black=True):
    c=16*scale+10; r=-(-len(names)//cols); g=Image.new('RGB',(cols*c+10+cols*40,r*(c+16)+10),(60,66,72)); d=ImageDraw.Draw(g)
    V=Path('/home/user/w/van/items')
    for i,n in enumerate(names):
        p=Path('out')/f'{n}.png'; v=not p.exists(); p=V/f'{n}.png' if v else p; im=Image.open(p).convert('RGBA'); w=im.width; k=16*scale//w
        x,y=10+i%cols*(c+40),10+i//cols*(c+16); d.rectangle((x,y,x+c-10,y+c-10),fill=(139,139,139)); b=im.resize((w*k,)*2,0); g.paste(b,(x,y),b); d.text((x,y+c-9),n,fill=(150,220,255) if v else 'white')
        for j,bg in enumerate(((139,139,139),(30,30,34),(235,235,235))):
            yy=y+j*40; d.rectangle((x+c-6,yy,x+c+30,yy+36),fill=bg); s=im.resize((32,32),0) if w==16 else im.resize((40,40),0).crop((0,0,40,40)).resize((32,32),0)
            if j==2: k2=Image.new('RGBA',(32,32),(0,0,0,255)); g.paste(k2,(x+c-4,yy+2),s)
            else: g.paste(s,(x+c-4,yy+2),s)
    g.save(out)
if __name__=='__main__': look(sys.argv[3:],sys.argv[1],int(sys.argv[2]))
