# Three lutes for John to pick from, 16x16, in the guitar's own colors. The held model is a mesh of the icon, so the icon is all it needs.
import math, sys
from PIL import Image
W=dict(o1="#6b3818",o2="#4a2410",l="#f3c88a",a="#d99a56",b="#bb7638",c="#96562a",s="#f2ead2",n="#2f1a10",k="#1f100a",g="#e9b115",h="#2a140a",G="#fad64a",r="#7a4020",P="#fbe3b4")
def hx(c): return tuple(int(c[i:i+2],16) for i in(1,3,5))+(255,)
def body(R,L,cx,cy,p=.85,ribs=False,pale=False):
    m={}
    for y in range(16):
        for x in range(16):
            t=((x-cx)-(y-cy))/math.sqrt(2); s=((x-cx)+(y-cy))/math.sqrt(2)
            w=math.sqrt(max(0,R*R-t*t)) if t<0 else R*max(0,1-(t/L))**p
            if t>=-R and t<=L and abs(s)<=w: m[x,y]=(t,s)
    out={}
    for (x,y),(t,s) in m.items():
        edge=[(a,b) for a,b in((-1,0),(1,0),(0,-1),(0,1)) if (x+a,y+b) not in m]
        if edge: out[x,y]="o1" if any(a<0 or b<0 for a,b in edge) and s<R*.55 else "o2"
        elif ribs: out[x,y]="abcb"[int(math.floor((s+R)/1.15))%4]
        else:
            q=s-t*.35; out[x,y]="l" if q<-1.6 else "a" if q<.5 else "b" if q<2 else "c"
    return out
def put(d,pts,k):
    for p in pts: d[p]=k
def lute_a():   # classic: big teardrop, round rose, pegbox bent back
    d=body(4.6,8.2,5.4,9.6)
    put(d,[(10,5),(11,4),(12,3)],"s"); put(d,[(9,5),(10,4),(11,3),(12,2)],"n"); put(d,[(11,5),(12,4),(10,6)],"k")
    put(d,[(7,7),(8,7),(7,8),(8,8)],"h"); put(d,[(9,6)],"s"); put(d,[(4,11),(5,12)],"s");
    put(d,[(11,1),(10,1),(9,0)],"n"); put(d,[(12,1),(11,2)],"k"); put(d,[(10,0),(10,2),(12,0)],"g"); return d
def lute_b():   # pale top on a dark round bowl, gold rose, straight dark head
    d=body(4.6,7.6,5.2,9.8); near={p for p in d if d[p] in("o1","o2")}
    for (x,y),k in list(d.items()):
        if (x,y) in near: d[x,y]="n" if k=="o2" else "r"
        elif (x+1,y) in near or (x,y+1) in near: d[x,y]="c"
        else: d[x,y]="P" if k=="l" else "l" if k in"ab" else "a"
    put(d,[(10,5),(11,4),(12,3),(13,2)],"s"); put(d,[(9,5),(10,4),(11,3),(12,2)],"n"); put(d,[(11,5),(12,4),(13,3),(14,2),(10,6)],"k")
    put(d,[(13,1),(14,1),(15,1),(14,0)],"n"); put(d,[(13,0),(15,0),(12,1),(15,2)],"g")
    put(d,[(7,7),(6,8),(8,8),(7,9)],"h"); put(d,[(7,8)],"g"); put(d,[(9,6),(8,7)],"s"); put(d,[(3,10),(4,11),(5,12)],"r"); return d
def lute_c():   # small round folk lute with a long neck and a carved scroll head
    d=body(3.9,6.0,4.6,10.4,p=.7)
    put(d,[(8,7),(9,6),(10,5),(11,4),(12,3)],"s"); put(d,[(8,6),(9,5),(10,4),(11,3)],"n"); put(d,[(9,7),(10,6),(11,5),(12,4),(13,3)],"k")
    put(d,[(6,8),(7,9),(6,9),(5,9),(6,10)],"h"); put(d,[(6,9)],"g"); put(d,[(12,2),(13,2),(13,1),(12,0),(11,1),(12,1)],"n"); put(d,[(12,1)],"a"); put(d,[(10,2),(14,2),(14,0)],"g"); put(d,[(3,11),(4,12)],"s"); return d
def img(d):
    i=Image.new("RGBA",(16,16))
    for (x,y),k in d.items():
        if 0<=x<16 and 0<=y<16: i.putpixel((x,y),hx(W[k]))
    return i
if __name__=="__main__":
    I=Image.open("../../../resource_pack/textures/items/mcrpg_guitar.png").convert("RGBA")
    ims=[I]+[img(f()) for f in(lute_a,lute_b,lute_c)]
    for n,i in zip("abc",ims[1:]): i.save(f"lute_{n}.png")
    o=Image.new("RGB",(4*340,430),(139,139,139))
    for k,i in enumerate(ims):
        b=i.resize((320,320),0); o.paste(b,(k*340+10,10),b); s=i.resize((48,48),0); o.paste(s,(k*340+60,350),s); s=i.resize((32,32),0); o.paste(s,(k*340+130,358),s)
    o.save("lutes.png")
