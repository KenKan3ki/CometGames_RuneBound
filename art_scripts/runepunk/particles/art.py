"""Draws the RunePunk particle textures. Greyscale: the particle tints them, so any glow color works. Lines are straight or 45 degrees, like the signs."""
import random, sys, os
from PIL import Image
from draw import S
OUT=sys.argv[1] if len(sys.argv)>1 else 'textures'; os.makedirs(OUT,exist_ok=True)
NAMES=list(S); HOT,MID,LOW,RIM=255,205,140,74
N8=[(a,b) for a in(-1,0,1) for b in(-1,0,1) if a or b]
def put(im,x,y,v,a=255):
    if 0<=x<im.width and 0<=y<im.height: im.putpixel((x,y),(v,v,v,a))
def cell(w,h=None): return Image.new('RGBA',(w,h or w))
gap=lambda px,x,y:sum((x+a,y+b) in px for a in(-1,0,1) for b in(-1,0,1))>3
def draw_px(px,size,rim=True):
    """px: {(x,y): grey}. A dark rim around it keeps it readable against a bright sky."""
    im=cell(size)
    if rim:   # only on the outside, and never in a gap between two lines: filled gaps turn a sign into a blob
        out,todo=set(),[(x,y) for x in range(-1,size+1) for y in(-1,size)]
        while todo:
            p=todo.pop()
            if p in out or p in px or not(-1<=p[0]<=size and -1<=p[1]<=size): continue
            out.add(p); todo+=[(p[0]+a,p[1]+b) for a,b in((1,0),(-1,0),(0,1),(0,-1))]
        for x,y in out:
            near=[(a,b) for a,b in((1,0),(-1,0),(0,1),(0,-1)) if (x+a,y+b) in px]
            if len(near)==1 or (len(near)==2 and near[0][0]!=-near[1][0] and not gap(px,x,y)): put(im,x,y,RIM)
    for (x,y),v in px.items(): put(im,x,y,v)
    return im
def order(name):
    """The sign's pixels in the order a chisel would cut them: along each stroke, from the bottom up."""
    pts={(x,y) for y,r in enumerate(S[name]) for x,c in enumerate(r) if c=='#'}; out=[]
    while pts:
        ends=[p for p in pts if sum((p[0]+a,p[1]+b) in pts for a,b in N8)<=1] or list(pts)
        p=max(ends,key=lambda q:(q[1],-q[0]))
        while p:
            out.append(p); pts.discard(p); near=[(p[0]+a,p[1]+b) for a,b in N8 if (p[0]+a,p[1]+b) in pts]
            p=min(near,key=lambda q:abs(q[0]-p[0])+abs(q[1]-p[1])) if near else None
    return out
def paste(sheet,im,cx,cy,s): sheet.paste(im,(cx*s,cy*s))
# signs: rows 0-7 cut into a face (no rim), rows 8-15 floating (rim), one row per sign, 8 frames
sg=cell(128,384); halo=cell(128,16)
for i,n in enumerate(NAMES):
    o=order(n); R=random.Random(i); loose=o[:]; R.shuffle(loose)
    for f in range(8):
        k=round(len(o)*(f+1)/8); new=o[max(0,k-3):k]
        paste(sg,draw_px({(x+4,y+4):(HOT if (x,y) in new or f==7 else MID) for x,y in o[:k]},16,False),f,i,16)
        keep=o if 1<=f<=4 else o[:len(o)*2//3] if f==0 else loose[:[0]*5 and 0 or round(len(o)*(.72,.42,.16)[f-5])]
        paste(sg,draw_px({(x+4,y+4):(HOT if f in(1,2) else MID if f<6 else LOW) for x,y in keep},16),f,8+i,16)
        left=[o,loose[:len(o)*2//3],loose[:len(o)*2//5],loose[:len(o)//6]][f%4]   # rows 16-23: frames 0-3 falling out of the cut, 4-7 gone wrong: halves that slip
        if f>=4: left=[(x+(1 if (y>3)==(f%2==0) else -1 if f>5 else 0),y) for x,y in o if (x*3+y*5+f)%(9-f//2)]
        paste(sg,draw_px({(x+4,y+4):(HOT if (x+y+f)%3 else MID) for x,y in left},16,False),f,16+i,16)
    P={(x+4,y+4) for x,y in o}
    for y in range(16):
        for x in range(16):
            d=min(max(abs(x-a),abs(y-b))+.5*min(abs(x-a),abs(y-b)) for a,b in P)
            if d<=3: put(halo,i*16+x,y,255,int((190,150,95,48)[min(3,int(d+.49))]))
sg.save(f'{OUT}/runepunk_signs.png'); halo.save(f'{OUT}/runepunk_halo.png')
# bits: 8 px cells
def rows(txt,key): return {(x,y):key[c] for y,r in enumerate(txt.split()) for x,c in enumerate(r) if c in key}
K={'#':HOT,'+':MID,'-':LOW,'o':RIM,'x':100}
bits=cell(64,64); B=lambda im,x,y:paste(bits,im,x,y,8)
def raw(txt): return draw_px(rows(txt,K),8,False)
chips=['........ ........ ...#+... ..#++-.. ..++--.. ...-x... ........ ........','........ ........ ..#.... ..#+... ..++-... ...-x.. ........ ........',
 '........ ........ ........ ..##+... .#++--.. ..-xx... ........ ........','........ ........ ...#.... ..#+-... ...-x... ........ ........ ........',
 '........ ....#... ...#+... ..#++... ..++-... ..-x.... ........ ........','........ ........ ........ ...#+... ...-x... ........ ........ ........',
 '........ ........ .##+.... .++--... ..-xx... ........ ........ ........','........ ........ ........ ..#+.... ..+-.... ........ ........ ........']
for i,c in enumerate(chips): B(raw(c),i,0)
sh=['...o.... ..o#o... ..o#o... ..o#+o.. .o##+o.. .o#+-o.. .o++-o.. ..ooo...','........ ........ ooo..... o##ooo.. .o#+++o. ..o--oo. ...oo... ........',
 '......o. ....oo#o ...o##o. ..o#+o.. ..o+-o.. .o+-o... .ooo.... ........','........ ...o.... ..o#o... ..o#+o.. .o#+-o.. ..o-o... ...o.... ........',
 '.oo..... o##oo... .o#++o.. ..o+++o. ...o+-o. ....o-o. .....o.. ........','........ ........ ...oo... ..o#+o.. ..o+-o.. ...oo... ........ ........',
 '....o... ...o#o.. ..o##o.. ..o#+o.. ...o+o.. ...o-o.. ....o... ........','........ .ooooo.. o##++-o. .o#+-o.. ..o+o... ...o.... ........ ........']
for i,c in enumerate(sh): B(raw(c),i,1)
st=['........ ........ .oooooo. o######o .oooooo. ........ ........ ........','...o.... ..o#o... ..o#o... ..o#o... ..o#o... ..o#o... ...o.... ........',
 '........ .....o.. ....o#o. ...o#o.. ..o#o... .o#o.... ..o..... ........','........ .o...... o#o..... .o#o.... ..o#o... ...o#o.. ....o... ........',
 '........ ..ooo... .o###o.. .o#oo... .o#o.... ..o..... ........ ........','........ ...o.... ..o#o... .o#o#o.. o#o.o#o. .o...o.. ........ ........',
 '........ ........ ..ooo... .o###o.. ..ooo... ........ ........ ........','........ ........ ....o... ...o#o.. ..o#o... ...o.... ........ ........']
for i,c in enumerate(st): B(raw(c),i,2)
du=['........ ........ ..o##o.. ..#++-.. ..++--.. ..o--o.. ........ ........','........ ........ ........ ..##+... ..++-... ..+--... ........ ........','........ ........ ........ ..#+.... ..+-.... ........ ........ ........']
for i in range(8): B(raw(du[(0,0,1,1,1,2,2,2)[i]]),i,3)
cr=[(3,0),(3,1),(4,1),(2,2),(3,2),(4,2),(2,3),(3,3),(4,3),(5,3),(2,4),(3,4),(4,4),(5,4),(2,5),(3,5),(4,5),(3,6),(4,6)]   # a small amethyst point, with light sliding over it
for i in range(8):
    B(draw_px({(x,y):(HOT if abs((x+y)-(i*1.5-1))<1.1 else MID if x<=3 else LOW) for x,y in cr},8,False),i,4)
em=['........ ...#.... ..##+... .##++-.. .#++-... ..+-.... ........ ........','........ ........ ...#+... ..##+... ..++-... ...-.... ........ ........','........ ........ ........ ...#+... ...+-... ........ ........ ........','........ ........ ........ ...#.... ........ ........ ........ ........']
for i in range(8): B(raw(em[(0,0,1,1,2,2,3,3)[i]]),i,5)   # ember: a small lick, no dark edge
tk=['........ ......#. .....##. ....##.. ...++... ..++.... .--..... ........','........ ........ .....#.. ....##.. ...++... ..--.... ........ ........','........ ........ ........ ....#... ...+.... ..-..... ........ ........','........ ........ ........ ....+... ...-.... ........ ........ ........']
for i in range(8): B(raw(tk[i//2]),i,6)
for i in range(8):   # mote: grows as it comes in
    r=(0,1,1,1,2,2,2,2)[i]; B(draw_px({(3+a,3+b):(HOT if (a,b)==(0,0) or r<2 else MID) for a in range(-2,3) for b in range(-2,3) if abs(a)+abs(b)<=r},8),i,7)
bits.save(f'{OUT}/runepunk_bits.png')
# wide: 32 px cells, 8 frames a row
wide=cell(256,256); W=lambda im,x,y:paste(wide,im,x,y,32)
def octa(x,y): X,Y=abs(x-15.5),abs(y-15.5); return max(X,Y,(X+Y)/1.45)
def ring(r,w=1): return {(x,y) for x in range(32) for y in range(32) if r-w<octa(x,y)<=r}
def rimmed(px,a=255,inside=0):
    im=draw_px(px,32)
    if inside:
        for y in range(32):
            for x in range(32):
                if im.getpixel((x,y))[3]==0 and octa(x,y)<inside: put(im,x,y,255,70)
    return im
lit=lambda pts,v=HOT:{p:v for p in pts}
for f in range(8):   # 0 wake: an octagon runs out from the sign, then only its flat sides are left, shorter and shorter
    r=(3.6,6.6,9,11,12.6,13.8,14.6,15.4)[f]; px=lit(ring(r,2.1 if f<4 else 1.1),HOT if f<4 else MID)
    if 0<f<4: px.update(lit(ring(r-3),LOW))
    if f>=4: half=(6.2,4.4,2.9,1.4)[f-4]; px={(x,y):v for (x,y),v in px.items() if min(abs(x-15.5),abs(y-15.5))<half or (f<6 and abs(abs(x-15.5)-abs(y-15.5))<half*.45)}
    W(rimmed(px),f,0)
def sign(n,ox,oy,k=1): return {(ox+x*k+i,oy+y*k+j) for y,r in enumerate(S[n]) for x,c in enumerate(r) if c=='#' for i in range(k) for j in range(k)}
for f in range(8):   # 1 guard: a plate lights up where it was hit, then goes out from the middle
    a=lit(ring(15,2.1)); g=sign('Guard',9,9,2); R=random.Random(4)
    if f==0: px={**lit({(x,y) for x in range(32) for y in range(32) if octa(x,y)<7.5})}; im=rimmed(px)
    elif f<4: px={**a,**lit(g,HOT)}; im=rimmed(px,inside=(13 if f<3 else 0))
    else:
        keep=(.8,.55,.3,.12)[f-4]; px={p:v for p,v in {**lit(a,MID),**lit(g,MID)}.items() if R.random()<1 and random.Random(p[0]//3*31+p[1]//3).random()<keep}; im=rimmed(px)
    W(im,f,1)
for f in range(8):   # 2 hold: four corners snap shut around the target
    r=(15,13,10,8,9,9,9,9)[f]; L=6 if f<2 else 5; px={}
    for sx in(-1,1):
        for sy in(-1,1):
            for t in range(2):
                for i in range(L):
                    for p in((r-t,r-i),(r-i,r-t)): px[(15+(sx>0)+sx*(p[0]),15+(sy>0)+sy*p[1])]=HOT if f in(2,3,4,6) else MID
    if f in(3,4,5): px.update({(x,y):HOT for x in range(32) for y in range(32) if abs(x-15.5)+abs(y-15.5)<=(5 if f==3 else 4)and abs(x-15.5)+abs(y-15.5)>(2.9 if f==3 else 1.9)})
    if f==7: px={p:LOW for p in px if (p[0]+p[1])%3}
    W(rimmed(px),f,2)
for f in range(8):   # 3 call: arcs walk out to both sides
    px={}
    for k in range(3):
        q=f-k*1.6
        if q<0 or q>5.2: continue
        r=4+q*2.3; px.update({(x,y):(HOT if q<2.5 else MID if q<4.2 else LOW) for x,y in ring(r,1.7 if q<3 else 1) if abs(y-15.5)<abs(x-15.5)*.95+.2})
    if f<4: px.update({(x,y):HOT for x in(15,16) for y in(15,16)})
    W(rimmed(px),f,3)
for f in range(8):   # 4 full: one clean star, straight rays first, then the corners
    a=(5,11,15,13,9,5,2,1)[f]; b=(2,5,8,10,9,6,3,0)[f]; px={}
    for i in range(a+1):
        for t in((0,1) if i<a*.55 else (0,)):
            for s in((1,0),(-1,0),(0,1),(0,-1)):
                for u in(15,16): px[(u+s[0]*i+(0 if s[0] else 0),u+s[1]*i)]=HOT if i<a*.7 else MID; px[((u if s[0] else 31-u)+s[0]*i,(31-u if s[0] else u)+s[1]*i)]=HOT if i<a*.7 else MID
    for i in range(max(0,b-3 if f>3 else 0),b+1):
        for sx in(-1,1):
            for sy in(-1,1): px[(15+(sx>0)+sx*i,15+(sy>0)+sy*i)]=MID
    if f>=5: px={p:v for p,v in px.items() if f<7 or octa(*p)<2}
    W(rimmed(px),f,4)
import math
for f in range(8):   # 5 turn: two arcs that chase each other, a quarter turn in 8 frames
    px={}
    for x,y in ring(14,2.1):
        ang=(math.degrees(math.atan2(y-15.5,x-15.5))-f*22.5)%180; 
        if ang>70: px[(x,y)]=HOT if ang>140 else MID if ang>100 else LOW
    for x,y in ring(9.4):
        ang=(math.degrees(math.atan2(y-15.5,x-15.5))-f*22.5-40)%180
        if ang>120: px[(x,y)]=MID
    W(rimmed(px),f,5)
for y in range(32):   # 6 lamp light: a stepped glow, soft edges are for photos
    for x in range(32):
        d=octa(x,y); a=0 if d>15.4 else 14 if d>12.5 else 30 if d>9.8 else 50 if d>7.2 else 76 if d>4.7 else 108 if d>2.4 else 140
        if a: put(wide,x,192+y,255,a)
for f in range(8):   # 7 push: an arrowhead left in the air, it opens and thins out (points right)
    o=(0,0,1,2,3,4,5,6)[f]; w=(3,3,3,2,2,1,1,1)[f]; px={}
    for i in range(0,11):
        for t in range(w):
            for s in(-1,1):
                if i>=o: px[(24-i-t,15+(s>0)+s*i)]=HOT if t==0 and f<4 else MID if f<6 else LOW
    W(rimmed(px),f,7)
wide.save(f'{OUT}/runepunk_wide.png')
# mark: the Lift plate on the ground, 48 px, 8 frames: cut corners run outwards from under the thing that floats
C=cell(384,48)
def o48(x,y): X,Y=abs(x-23.5),abs(y-23.5); return max(X,Y,(X+Y)/1.62)
for f in range(8):
    px={}
    for x in range(48):
        for y in range(48):
            d=o48(x,y); X,Y=abs(x-23.5),abs(y-23.5)
            for k in range(3):
                r=6+((k*8+f)%24)*.74
                if r-1.7<d<=r and abs(X-Y)<r*(.98 if k%2 else .9) and min(X,Y)>r*.22: px[(x,y)]=HOT if r<13 else MID if r<19 else LOW
    im=cell(48)
    for (x,y) in px:
        for p in((1,0),(-1,0),(0,1),(0,-1)):
            if (x+p[0],y+p[1]) not in px: put(im,x+p[0],y+p[1],RIM)
    for (x,y),v in px.items(): put(im,x,y,v)
    C.paste(im,(f*48,0))
C.save(f'{OUT}/runepunk_mark.png')
# thread: mana running from a crystal to a rune, 32x8 a piece, 8 frames, runs to the right. Two strands that cross at 45 degrees
T=cell(32,64)
for f in range(8):
    px={}
    for x in range(32):
        k=x%16; y=(0,0,0,0,0,0,1,2,3,3,3,3,3,3,2,1)[k]; q=(x-f*2)%16; v=HOT if q<3 else MID if q<6 else LOW
        for yy in(2+y,5-y): px[(x,yy)]=max(v,px.get((x,yy),0))
        if q in(0,1,2): px[(x,3)]=px[(x,4)]=HOT
    for (x,y) in px:
        for s in(-1,1):
            if (x,y+s) not in px and (y+s<=1 or y+s>=6): put(T,x,f*8+y+s,RIM)
    for (x,y),v in px.items(): put(T,x,f*8+y,v)
T.save(f'{OUT}/runepunk_thread.png')
if __name__=='__main__' and len(sys.argv)>2:
    im=Image.new('RGBA',(1560,1060),(70,80,96,255)); y=0
    for n,k,x,y in(('signs',3,0,0),('halo',3,0,780),('bits',6,400,0),('thread',6,400,400),('wide',3,790,0),('mark',2,790,790)):
        t=Image.open(f'{OUT}/runepunk_{n}.png'); t=t.resize((t.width*k,t.height*k),0); im.alpha_composite(t,(x,y))
    im.save(sys.argv[2])
