import v2; from v2 import *; K=dict(D); D.clear()
R2=lambda u,v,a,b,h,r=3:(min(v-a,b-v)>=0 and abs(u)<=h-max(0,r-min(v-a,b-v))*1.3)
def pose(fill,fv,toast=False,h=9,v0=6,over=None,face=9,bot=3,hf=0):
    """sandwich lying like Minecraft's bread: the slice's face at the upper left, filling and lower slice at the lower right. fill(u,k): k=0.. row of the filling"""
    f0=v0+face+2; b0=f0+1+fv
    pal=("6","5","4") if toast else ("e","d","c")
    def fn(u,v,x,y):
        k=v-f0-1
        if over:
            c=over(u,k)
            if c: return c
        if 0<=k<fv and abs(u)<=h+hf: return fill(u,k)
        if not R2(u,v,v0,b0+bot-1,h+.5,2): return None
        if v>=b0:
            t=v-b0; return "3" if t==0 and bot>2 else ("2" if u<4 else "1") if t==bot-1 else "2" if t==0 else (pal[1] if u<3 else pal[2]) if abs(u)<h-2 else "2"
        if v==f0: return "2"
        if v<=v0+1 or abs(u)>h-1.5 or not R2(u,v,v0+2,40,h-1.5,1): return "2"
        if (v<=v0+3 and u<3) or (v<=v0+5 and u<-3): return pal[0]
        if u>4 or v>=f0-1 : return pal[2]
        return pal[1]
    return fn
def ch_over(u,k):
    if k<1: return None
    lim=7-abs(u+0)*.8
    if k<=lim and k>=2: return "p" if k>=lim-.8 and u>-1 else "q" if (u>2 or k>=lim-1) else "r" if k>2 or u>-1 else "s"
dg("cheese",pose(lambda u,k:"s" if u<-3 and k==0 else "r" if u<4 else "q",2,over=ch_over))
def corn(u,v,x,y):
    h=9
    if not R2(u,v,6,22,h+.5,2): return None
    if v==22: return "2" if u<3 else "1"
    if v==21: return "3"
    if v in(9,10,11,12) and -3<=u<=2: return "x" if v==12 or u==2 else "z" if v<=10 and u<=0 else "y"
    if v>=15:
        if u>7: return "g"
        s={(8,9):"v",(5,11):"h",(10,8):"h",(12,5):"v",(7,12):"h",(13,6):"h",(4,14):"v",(9,11):"h",(11,8):"h",(11,5):"h",(6,13):"v"}.get((x,y))
        return s or ("u" if v<=19 else "h")
    if v<=7 or v==14 or abs(u)>7.5: return "2"
    if v<=9 and u<2: return "5"
    return "3" if u>5 or v==13 else "4"
dg("corn",corn)
# cut side view, lying the same way
def cut(fill,fv,h=8,v0=6,ext=(),top=2):
    a=v0+top+2; b=a+fv
    def fn(u,v,x,y):
        k=v-a
        if 0<=k<fv: return fill(u,k) if abs(u)<=h+(ext[k] if k<len(ext) else 0) else None
        if v<v0 or v>b+3 or abs(u)>h-(1.5 if v in(v0,b+3) else 0): return None
        if v in(v0,a-1,b): return "3"
        if v==b+3: return "2" if u<0 else "1"
        return "3" if abs(u)>h-2 else ("e" if u<2 else "d") if v<a else ("d" if u<2 else "c")
    return fn
def bltfill(u,k):
    if k==0: return "z" if u in(-4,2,3) else "J"
    if k==1: return "I" if (u//3)%3 else "H"
    if k<=3: return "I" if (u+9)%7==0 else ("W" if k==2 and (u+9)%7==2 else "V" if k==2 and u<5 else "U")
    q=(u+k*2)%8
    if k==4: return "O" if q in(0,1) else "N"
    if k==5: return "R" if q in(0,1,2) else "M"
    return "L"
dg("bltB",cut(bltfill,7,ext=(1,1,0,0,3,3,2)))
def bltpose(u,k): 
    if k==0: return "J" if (u//3)%2 else "I"
    if k==1: return "V" if (u+9)%7 else "I"
    q=(u+k*2)%8
    return ("O" if q<2 else "N") if k==2 else ("R" if q<3 else "M")
dg("bltC",pose(bltpose,4,toast=True,face=8,hf=2))
def ff(u,k):
    if k==0: return "z" if (u//3)%2 else "J"
    if k==1: return "I" if (u//4)%3 else "H"
    k-=2
    if abs(u)>=10: return "@"
    q=(u*3+(k+13)*5)%11
    return ("%" if q<6 else "$") if k<=1 else ("!" if q<4 else "@") if k==5 else "@" if q==3 else "#" if k>=4 or q==7 else "$"
dg("fishB",cut(ff,8,ext=(1,1,2,3,3,3,3,2)))
def fp(u,k): return ("J" if (u//3)%2 else "z") if k==0 else "I" if k==1 and u<6 else "H" if k==1 else ("%" if (u//2)%3 else "$") if k==2 else ("$" if (u//2)%3 else "#") if k==3 else ("@" if (u//2)%3 else "#")
dg("fishC",pose(fp,5,toast=True,face=8,hf=2,v0=5))
def sf(u,k):
    if k==0: return "s" if u<1 else "r"
    if k in(1,2) and (u//3)%2==0: return "r" if k==1 else "q"
    if k==7 : return "8" if (u//2)%3 else "0"
    if k==6 or abs(u)>=10: return "j"
    if k in(1,2): return "l" if u<4 else "k"
    if k in(3,4): return "n" if k==3 and (u//2)%3 else "m"
    return "k"
dg("steakB",cut(sf,8,ext=(0,1,2,3,3,3,2,0)))
def sp(u,k): 
    if k==0: return "s" if u<2 else "r"
    if k==1: return "r" if (u//3)%2 else ("l" if u<4 else "k")
    if k==4: return "j"
    return ("k" if (u//2)%3==0 else "l") if k==2 else ("j" if (u//2)%3==1 else "k")
dg("steakC",pose(sp,5,toast=True,face=8,hf=2,v0=5))
d("bltA","""
.......b........
.......b........
..333333333332..
..3eeedeeddd32..
..333333333322..
.VWVUJJVWVUzNRL.
JIVUzNRNMVUJIML.
.INRNMMMNRNIIH..
..333333333332..
..3eeddedddc32..
..333333333332..
..3eddedddcc32..
.NzVWVUJJVWVIH..
NRNMJJIIIJUUIHL.
.MM3333333332...
..3deddeddc331..
""")
D["bltD"]=K["blt2"]
d("fishA","""
................
................
.....222222.....
...2256655222...
..225665555442..
..256555554442..
..255555544432..
..333333333332..
.JzzJJIzzzJIzHG.
JIIzIIJIIzIIIIHG
@$%%$$%$%$$$#$@!
@%$$#$$$##$#@##!
@#$#@$#$@#$@#@@!
.!@@!@@@!@@@!!!.
..344444444321..
...2222222222...
""")
d("fishD","""
................
................
.....222222.....
...2256655222...
..225665555442..
..256555554442..
..233333333332..
..JIIJJIIJIIHG&&
.&////////*/*&/&
&/X/*/**/*/***/.
&//***********&.
.&&*&**&**&**&*&
..34&&&&&&&&2.&&
..344444444321..
...2222222222...
""")
d("steakA","""
................
................
..333333333332..
..3eeedeeddd32..
..3eddeddddc32..
..333333333322..
..8088088808800.
.ssrssrrssrrrqq.
jlsrllrrllsrkqkj
jklrkllklkrkklkj
jnmnnmmnnmmnmkkj
jmnmmmnmmmmmkkkj
.jjjkjjjjkjjjjj.
..333333333332..
..3deddedddc32..
..222222222221..
""")
for n in("bltB","fishB","steakB"):                      # a crust pixel that hangs on by one side only goes
    for _ in range(2):
        g=D[n]; at=lambda x,y:g[y][x] if 0<=x<16 and 0<=y<16 else "."
        D[n]=["".join("." if at(x,y) in "123" and sum(at(x+a,y+b)!="." for a,b in((1,0),(-1,0),(0,1),(0,-1)))<2 else at(x,y) for x in range(16)) for y in range(16)]
if __name__=="__main__":
    O="cheese corn bltA bltB bltC bltD fishA fishB fishC fishD steakA steakB steakC".split(); look(O,"v3.png",5,14)
    for n in O: print(n, sum(c!="." for r in D[n] for c in r))
