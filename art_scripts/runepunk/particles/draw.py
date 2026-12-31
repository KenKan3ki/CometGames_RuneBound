import random
from PIL import Image,ImageDraw,ImageFont
import glob
F=[f for f in glob.glob("/usr/share/fonts/**/*.ttf",recursive=True)]
pick=lambda k:next((f for f in F if k in f),F[0])
REG=pick("DejaVuSans.ttf"); BOLD=pick("DejaVuSans-Bold.ttf")
h=lambda s:tuple(int(s[i:i+2],16) for i in(1,3,5))
STONE=[h(x) for x in("#383b3d","#4a4d4e","#5c5f5f","#707370","#858881")]
IRON=[h(x) for x in("#17191f","#2a2d36","#3b3f49","#55575f","#7f828b")]
WOOD=[h(x) for x in("#1f150b","#341f14","#45291c","#5c3a22","#75502f")]
BRASS=[h(x) for x in("#5a3410","#966822","#b9862f","#d4a23e","#ffe282")]
PAPER=[h(x) for x in("#96703f","#c39a5e","#dbb87c","#ecd3a0","#f8e8c4")]
DEEP=[h(x) for x in("#13111b","#201c2d","#312b44","#463e60","#615787")]
VIO=[h(x) for x in("#2c1955","#8a4fd0","#b17df0","#d7b2ff","#f7ecff")]
TEAL=[h(x) for x in("#0b4f5e","#0c7f8c","#17b3bb","#4fe3e2","#e6fffb")]
def noise(r,seed,base=2,p=.45):
    R=random.Random(seed); g=[[base]*16 for _ in range(16)]
    for _ in range(26):
        x,y,w,s=R.randrange(16),R.randrange(16),R.randint(2,4),R.choice((-1,1))
        for i in range(w): g[y][(x+i)%16]=base+s
    return [[r[max(0,min(4,v))] for v in row] for row in g]
def bevel(g,r,riv=True):
    for i in range(16):
        g[0][i]=g[i][0]=r[4]; g[15][i]=g[i][15]=r[0]
        if 0<i<15: g[1][i]=g[i][1]=r[3]; g[14][i]=g[i][14]=r[1]
    if riv:
        for x,y in((3,3),(12,3),(3,12),(12,12)): g[y][x]=r[4]; g[y+1][x]=r[0]
    return g
def planks(seed=3):
    R=random.Random(seed); g=[]
    for y in range(16):
        b=y%4; row=[WOOD[0] if b==3 else WOOD[2 if b else 3] for _ in range(16)]
        if b<3:
            x=R.randrange(12)
            for i in range(R.randint(3,5)): row[(x+i)%16]=WOOD[3 if b else 4]
            x=R.randrange(12)
            for i in range(3): row[(x+i)%16]=WOOD[1 if b==2 else 2]
        g.append(row)
    for y,x in((0,5),(4,12),(8,3),(12,9)):
        for k in range(3): g[y+k][x]=WOOD[0]
    return g
def amethyst():
    g=noise(VIO,5,1); 
    P=[h(x) for x in("#3a1d63","#5a3494","#7d52c3","#a57be6","#cbaafa")]
    for y in range(16):
        for x in range(16): g[y][x]=P[(((x+y)//4)+((x-y)//5))%4+ (1 if (x+2*y)%11==0 and ((x+y)//4+(x-y)//5)%4<4 else 0)]
    return g
S={ # signs 7 wide: straight lines and 45 degree corners, original
"Lift": ["...#...","..#.#..",".#...#.","#.....#","...#...","...#...",".#####."],
"Push": ["#..#...","#...#..","#....#.","#.....#","#....#.","#...#..","#..#..."],
"Turn": ["..###..",".#...#.","#.....#","#..#..#","#......",".#...#.","..###.."],
"Heat": ["...#...","..##...",".#..#..","#....#.","#.....#",".#.#.#.","..###.."],
"Light":["...#...","...#...","..#.#..","##...##","..#.#..","...#...","...#..."],
"Hold": ["##...##","#.....#","...#...","..#.#..","...#...","#.....#","##...##"],
"Call": ["#.....#",".#...#.","..#.#..","...#...","...#...",".......","..###.."],
"Guard":["#######","#.....#","#..#..#","#..#..#",".#...#.","..#.#..","...#..."]}
def carve(g,sign,glow,r,x0=4,y0=4,halo=True):
    pts={(x0+x,y0+y) for y,row in enumerate(S[sign]) for x,c in enumerate(row) if c=="#"}
    for x,y in pts:
        if not pts&{(x-1,y+1),(x,y+1),(x+1,y+1)} and y+1<16: g[y+1][x]=r[4]
        if not pts&{(x-1,y-1),(x,y-1),(x+1,y-1)} and y>0: g[y-1][x]=r[0]
    for x,y in pts: g[y][x]=r[0] if glow is None else glow[3]
    if glow: 
        for x,y in pts:
            if sum((x+a,y+b) in pts for a,b in((1,0),(-1,0),(0,1),(0,-1),(1,1),(-1,-1),(1,-1),(-1,1)))>=3: g[y][x]=glow[4]
            if sum((x+a,y+b) in pts for a,b in((1,0),(-1,0),(0,1),(0,-1),(1,1),(-1,-1),(1,-1),(-1,1)))<=1: g[y][x]=glow[2]
    return g
def img(g,k):
    i=Image.new("RGB",(16,16)); i.putdata([p for row in g for p in row]); return i.resize((16*k,16*k),0)
BG=(38,40,48); FG=(236,238,244); SUB=(172,178,192)
def board(cells,out,cols,k=11,cap=1):
    w=16*k; gx=34; top=26; lh=20; rows=-(-len(cells)//cols); ch=w+18+lh*(1+cap)+22
    im=Image.new("RGB",(cols*(w+gx)+gx,rows*ch+top),BG); d=ImageDraw.Draw(im); b=ImageFont.truetype(BOLD,17); t=ImageFont.truetype(REG,14)
    for n,(g,name,sub) in enumerate(cells):
        x=gx+(n%cols)*(w+gx); y=top+(n//cols)*ch; im.paste(img(g,k),(x,y)); d.text((x,y+w+10),name,font=b,fill=FG)
        for j,l in enumerate(sub.split("\n")): d.text((x,y+w+34+j*18),l,font=t,fill=SUB)
    im.save(out); print(out,im.size)
if __name__=="__main__":
    st=lambda s=1:noise(STONE,s)
    board([(carve(st(),"Lift",VIO,STONE),"Stone","tables, golems, pillars"),
      (carve(bevel(noise(IRON,2,2),IRON),"Lift",VIO,IRON),"Dark iron","frames, plates, cages"),
      (carve(planks(),"Lift",VIO,WOOD),"Dark wood","hulls, handles, tables"),
      (carve(bevel(noise(BRASS,4,2),BRASS,False),"Lift",VIO,[BRASS[0]]+BRASS[1:]),"Brass","trim, rims, hinges"),
      (carve(bevel(noise(DEEP,6,2),DEEP,False),"Lift",TEAL,DEEP),"Deepslate","old ruins, sentinels")],"materials.png",5)
    board([(carve(st(i+1),n,VIO,STONE),n,s) for i,(n,s) in enumerate([("Lift","takes the weight away"),("Push","moves it forward"),("Turn","spins a wheel"),("Heat","warms, melts, cooks"),("Light","shines"),("Hold","keeps it in place"),("Call","wakes it from afar"),("Guard","stops what hits it")])],"runes8.png",4)
    many=st(3)
    cols=[h("#ff3df0"),h("#39ff14"),h("#00e5ff"),h("#ffe600")]
    neon=[[h("#0a0a12")]*16 for _ in range(16)]
    for i in range(1,15):
        neon[1][i]=neon[14][i]=cols[0]; neon[i][1]=neon[i][14]=cols[2]
    for y,row in enumerate(S["Lift"]):
        for x,c in enumerate(row):
            if c=="#": neon[4+y][4+x]=cols[1]
    for i in range(3,13): neon[12][i]=cols[3]
    flat=st(1)
    board([(carve(st(),"Lift",None,STONE),"Asleep","no power: a dark groove"),
      (carve(st(),"Lift",VIO,STONE),"Awake","one color, thin lines"),
      (carve(st(),"Lift",[h(x) for x in("#1f1436","#2c1955","#3f2570","#5a3494","#7d52c3")],STONE),"Fading","low on power: dimmer"),
      (neon,"Wrong","neon, no stone left")],"states.png",4)
