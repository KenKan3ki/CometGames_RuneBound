from lib import *; import v3; BLT2=v3.K["blt2"]; from v2 import dg; D.clear()
P.update(dict(zip("αβγδε","#5b3a10 #8b5d1a #b47f2a #cf9d40 #e8c475".split())))     # a loaf like Minecraft's bread
P.update(dict(zip("κλμνξ","#7a4512 #b06a20 #d39237 #e6b257 #f4d488".split())))     # corn bread crust, orange gold
P.update(dict(zip("ρστυ","#b98a42 #d6aa5c #e6c37c #f3dca4".split())))               # corn bread crumb, tan
P.update(dict(zip("φχ","#f6bd1e #ffe04a".split())))                                 # corn kernel
P.update({";":"#fbf4e2",":":"#ddd0b4"})                                            # white fish
def sup(u,v,ur,vr,vc=15,p=2.6): return abs(u/ur)**p+abs((v-vc)/vr)**p<=1
def loaf(top,bot,fill,ends=1,ur=12.3,vr=8.6):
    def fn(u,v,x,y):
        if top<=v<bot:
            return fill(u,v-top) if sup(u,v,ur+ends,vr) else None
        if not sup(u,v,ur,vr): return None
        out=lambda a,b:not sup(u+a,v+b,ur,vr)
        ul=out(-1,-1) or out(1,-1); lr=out(1,1) or out(-1,1)
        if v<top:
            if ul: return "β"
            if v==top-1: return "γ"
            s=(u-v+40)%7                                    # the baker's cuts across the crust
            if s in(0,): return "β" if v>9 else "γ"
            return "ε" if v<=10 and u<4 else "δ" if u<7 else "γ"
        return "α" if lr or u>9 else "β" if v>=bot+3 else "γ" if v>bot else "ε"
    return fn
# ---- cheese
def gch(u,k):
    if k==0: return "s" if u<2 else "r"
    if k==1: return "t" if u in(-6,-5) else "s" if u<-1 else "r"
    return "r" if u<3 else "q"
def drips(base,row,cols):                                   # melted cheese that runs over the lower half
    def fn(u,v,x,y):
        for c,l in cols:
            if u in(c,c+1) and row<=v<=row+l: return "q" if v>=row+l-1 else "r"
        return base(u,v,x,y)
    return fn
dg("cheese1",drips(loaf(14,17,gch),17,[(-6,2),(0,4),(5,2)]))
def tri(u,v,x,y):
    if x<1 or y<1: return None
    if v<=14 and x+y<=14:
        if x==1 or y==1: return "2"
        g=(u+30)%5==0
        if x==2 or y==2: return "3" if g else "5"
        return "3" if g and 5<v else "4" if v>=12 else "5" if v>=8 else "6" if (x+y)%3 else "5"
    if v==15 and abs(u)<=13: return "2"
    if v in(16,17,18) and abs(u)<=13-(v==18): return "s" if v==16 and u<2 else "r" if v<18 or u<0 else "q"
    if v==19 and abs(u)<=11: return "r" if u in(-5,-3,3) else "3"
    if v in(20,21) and u in(-4,3): return "q"
    if v==20 and abs(u)<=10: return "2" if u<0 else "1"
    return None
dg("cheese2",tri)
def cutt(u,v,x,y,L=8):
    if v<6 or v>24 or abs(u)>L-(1.5 if v in(6,24) else 0): return None
    if v in(6,10): return "3" if v==6 else "4"
    if v<10: return "3" if abs(u)>L-2 else "6" if v==7 and u<2 else ("e" if u<2 else "d")
    if v<=15: return None
    if v==20: return "4"
    if v>=23: return "2" if v==23 or u<0 else "1"
    return "3" if abs(u)>L-2 else "d" if u<2 else "c"
def ch2(u,v,x,y):
    if 11<=v<=15 and abs(u)<=9: return "s" if v<=12 and u<3 else "q" if v==15 or u>=8 else "r"
    if 16<=v<=19 and abs(u)<=8:
        long={-6:18,-5:17,-1:19,0:20,1:19,5:17,6:18}.get(u,16)
        if v<=long: return "q" if v==long else "r"
        w=v+1
    return cutt(u,v+1 if v>=16 else v,x,y) if v<24 else None
dg("cheese3",ch2)
def pull(u,v,x,y):
    if -3<=u<=3:
        if v in(13,) : return "s" if abs(u)>1 else "r"
        if v==15 and abs(u)>=2 or v==16 and abs(u)<=1: return "r"
        if v==17 and abs(u)==3 or v==18 and abs(u)==2 or v==19 and abs(u)<=1: return "q"
        return None
    if abs(u)>12 or v<8 or v>23: return None
    if abs(u)>=11 and v in(8,9,22,23): return None
    if v in(13,14,15,16,17): return ("s" if v<15 else "r" if v<17 else "q") if abs(u)<=11 else "q"
    if v==8 or abs(u)>=11: return "2" if u<0 or v<18 else "1"
    if abs(u)==4: return "e" if v<18 else "d"
    if v<=12: return "2" if v==12 else "6" if v<=9 and u<0 else "5" if u<0 else "4"
    return "2" if v>=22 else "4" if v>=19 else "3"
dg("cheese4",pull)
# ---- corn bread
KERN={(6,8),(9,6),(4,11),(8,10),(11,7),(5,6),(3,13),(12,4),(7,12),(10,9)}
def cr(u,v,x,y):
    if (x,y) in KERN: return "φ"
    if (x-1,y) in KERN: return "χ"
    h=(x*7+y*11+x*y)%9
    return "υ" if h<2 else "ρ" if h==4 else "τ" if h<7 else "σ"
def cloaf(u,v,x,y):
    if not sup(u,v,12.3,8.6): return None
    out=lambda a,b:not sup(u+a,v+b,12.3,8.6)
    if u<=-4-abs(v-15)*.0:                                   # cut end
        if out(-1,-1) or out(-1,1) or out(1,-1) and v<12 or u==-4: return "λ" if v<17 else "κ"
        return cr(u,v,x,y)
    if out(1,-1) or out(-1,-1): return "λ"
    if out(1,1) or out(-1,1): return "κ"
    if (u,v) in((-2,11),(-1,12),(0,13),(1,12),(2,13),(4,11),(5,12),(6,13),(6,15)): return "λ"
    return "ξ" if v<=11 and u<5 else "ν" if v<=14 and u<8 else "μ" if v<=18 else "λ"
dg("corn1",cloaf)
def cslice(u,v,x,y):
    L=10
    if v<7 or v>22 or abs(u)>L-(2 if v in(7,22) else .5 if v in(8,21) else 0): return None
    if v<=9: return "ν" if v==8 and u<4 else "λ" if v==7 else "μ"
    if v>=21: return "κ"
    if v==20 or u>=10: return "λ"
    if u<=-10: return "λ"
    return cr(u,v,x,y)
dg("corn2",cslice)
def wedge(u,v,x,y):
    if u<-12 or u>9: return None
    w=(u+13)*.36; a=15-w*1.25; b=15+w*.35; c=b+4.6
    if v<a or v>c: return None
    if u>=8: return "λ" if v<=b else "κ"
    if v<=b:
        if v<a+1.2: return "λ"
        if v>b-1: return "μ"
        if (u,v) in((0,14),(1,13),(2,12),(3,13),(-3,14),(-4,13),(5,12),(6,11),(5,14)): return "λ"
        return "ξ" if v<a+3.5 and u<4 else "ν"
    if v>c-1.3: return "κ"
    return cr(u,v,x,y)
dg("corn3",wedge)
# ---- front view, the same bread as BLT 2
def front(n,fill,pick=False):
    f=[q for q in fill.strip("\n").split("\n")]; assert len(f)==6,(n,len(f)); r=BLT2[:7]+f+BLT2[13:]
    if not pick: r[1]=r[2]="."*16
    d(n,"\n".join(r))
front("fish1",""".JzzJIIzzJIzzIH.
JIIJIIzIIJIIzIHG
.@$%%$%%$%$$$#@.
@$;;:;;;:;;:;:#@
@#:;;:;;;:;;:;#!
.!@@#@@#@@@#@!!.""")
front("fish2",""".JIIJJIIJJIIJIH.
JzIIzzJIIzzJIzzG
.@%%$@@%%$@@%$@.
@%;;;#@;;;#@;;;!
@$;:;#@:;;#@;:#!
.@##@!@##@!@#@!.""")
d("fish3","""
................
.....33333......
...336665533....
..36665555543...
.3666555555443..
.3655555554443..
.33344444443332.
..zJJzzzJIzzJIH.
JJzIIzzIIIzIIIHG
@%$%%$%$%%$%$$#!
@$%$#%$$#$$##$@!
.@@!@@@!@@!@@!!.
..44444444444...
..3444444444432.
...2222222222...
""")
def ff4(u,k):
    if k==0: return "z" if (u//3)%3 else "J"
    if k==1: return "I" if (u//2)%3 else "H"
    q=(u*3+k*5)%7
    return "%" if k==2 and q<5 else "$" if k<=3 and q else "@" if k==5 else "#"
dg("fish4",loaf(13,19,ff4,ends=2.5))
front("steak1","""..08880880880...
.srssrrsssrrsrq.
.jllkjllkjllkkj.
jlnnmjlnnmjlnmkj
jkmnmjkmnmjkmmkj
.jjkjjjjkjjjkjj.""")
d("steak2","""
................
....33333333....
..3355566555333.
.34565555555443.
.35555455554443.
.33333333333332.
..sssrssrrssrr..
.jssrkssrkkrqkj.
jllsrjlkrjlkkjkj
jlkkjllkjlkkjkkj
jkkjkkkjkkkjkkjj
.jjjjjjjjjjjjjj.
..80888088808...
.34444444444432.
..2333333333322.
................
""")
def sf(u,k):
    if k==0: return "s" if u<1 else "r"
    q=(u+20)%6
    if k==1 and q in(0,1): return "r"
    if k==5: return "j"
    if q==5: return "j"
    return "l" if k==1 or q==0 else "n" if k in(2,3) and q in(1,2) else "m" if k in(2,3) and q==3 else "k"
dg("steak3",loaf(13,19,sf,ends=2.5))
def openf(u,v,x,y):
    if 11<=v<=20 and -9<=u<=8:
        q=(u+9)%6; w=(u+9)//6
        a=11+(w%2); b=19+(w%2)
        if a<=v<=b:
            if q==5 or v==b or v==a and q in(0,4): return "j"
            if q==0 or v==a: return "l"
            if v==b-1 or q==4: return "k"
            return "n" if q in(1,2) else "m"
    if not (sup(u,v,11,9.6,15,4)): return None
    if not sup(u-1,v-1,11,9.6,15,4) or not sup(u+1,v-1,11,9.6,15,4): return "3"
    if not sup(u+1,v+1,11,9.6,15,4) or not sup(u-1,v+1,11,9.6,15,4): return "1" if v>16 else "2"
    if v in(9,10): return "s" if (u//2)%3 else "8"
    return "6" if v<=8 and u<2 else "5" if v<11 else "8" if v>=20 and (u//2)%3==0 else "4"
dg("steak4",openf)
if __name__=="__main__":
    look(list(D),"n1.png",5,14)
    for n in D: print(n,sum(c!="." for r in D[n] for c in r),end="; ")
