import n1; from n1 import *; K=dict(D); D.clear()
def loaf2(top,bot,fill,ends=1,ur=12.3,vr=8.6):
    def fn(u,v,x,y):
        if top<=v<bot: return fill(u,v-top) if sup(u,v,ur+ends,vr) else None
        if not sup(u,v,ur,vr): return None
        out=lambda a,b:not sup(u+a,v+b,ur,vr); ul=out(-1,-1) or out(1,-1); lr=out(1,1) or out(-1,1)
        if v<top:
            if ul: return "β"
            if (u-v+40)%8==0 and v<top-1: return "β"
            return "ε" if v<=10 and u<3 else "γ" if v==top-1 or u>6 else "δ"
        return "α" if lr or u>9 else "ε" if v==bot and u<6 else "δ" if v==bot else "γ" if v<bot+3 else "β"
    return fn
def dr(u,v,x,y):
    base=loaf2(14,18,lambda u,k:"s" if (k<2 and u<3) or k==0 else "q" if u>8 or k==3 else "r",ends=1.5)
    for c,l in ((-5,2),(2,4)):
        if u in(c,c+1,c+2) and 17<=v<17+l+(u==c+1): return "r" if v<17+l-1 else "q"
    return base(u,v,x,y)
dg("cheese1",dr); D["cheese2"]=K["cheese2"]
def ch3(u,v,x,y):
    L=9
    if v<6 or v>24 or abs(u)>L+1: return None
    if 12<=v<=17:
        lim=L+1-(v in(12,17))
        if abs(u)<=lim: return "t" if v==13 and -7<=u<=-3 else "s" if v<=14 and u<4 else "q" if v==17 or u>=8 else "r"
        return None
    if abs(u)>L-(2 if v in(6,24) else 0): return None
    if v in(18,19,20) and u in(-3,-2,-1,4,5): 
        lim={-3:18,-2:20,-1:19,4:19,5:18}[u]
        if v<=lim: return "q" if v==lim else "r"
    if v==6: return "2"
    if v==7: return "3"
    if v==11 or v==18: return "3"
    if v<=10: return "3" if abs(u)>L-2 else "e" if u<2 else "d"
    if v>=23: return "2" if v==23 or u<0 else "1"
    if v==22: return "3"
    return "3" if abs(u)>L-2 else "d" if u<1 else "c"
dg("cheese3",ch3)
SP={(7,7),(5,9),(10,6),(3,12),(8,11),(6,13),(11,9),(12,6),(9,4),(5,14),(10,11),(4,10)}
def crumb(u,v,x,y,kern):
    if (x,y) in kern: return "φ"
    if (x-1,y) in kern: return "χ"
    if (x,y) in SP: return "ρ"
    if (x,y-1) in SP: return "υ"
    return "τ" if v<15 or u<-4 else "σ"
def cloaf(u,v,x,y):
    if not sup(u,v,12.3,8.6): return None
    out=lambda a,b:not sup(u+a,v+b,12.3,8.6); e=-2+int(((v-15)/8.6)**2*-3)
    if u<=e:
        if u>=e-1: return "λ" if v<18 else "κ"
        if out(-1,-1) or out(-1,1) or out(1,1): return "λ" if v<17 else "κ"
        return crumb(u,v,x,y,{(3,9),(5,12),(2,12)})
    if out(1,-1) or out(-1,-1): return "λ"
    if out(1,1) or out(-1,1): return "κ"
    if (x,y) in((8,4),(9,5),(9,6),(12,6),(11,7),(11,8),(8,9)): return "λ"
    if (x,y) in((10,3),(7,6),(10,9)): return "φ"
    return "ξ" if v<=11 and u<5 else "ν" if v<=14 and u<8 else "μ"
dg("corn1",cloaf)
def cslice(u,v,x,y):
    L=10
    if v<7 or v>22 or abs(u)>L-(2 if v in(7,22) else 1 if v in(8,21) else 0): return None
    if v==7: return "λ"
    if v<=9: return "ξ" if u<0 else "ν" if u<6 else "μ"
    if v==10: return "μ"
    if v>=21: return "κ"
    if v==20 or abs(u)>=9: return "λ" if u<9 else "κ"
    return crumb(u,v,x,y,{(5,8),(9,5),(4,11),(8,9),(11,6),(7,12),(11,3)})
dg("corn2",cslice)
def wedge(u,v,x,y):
    if u<-12 or u>9: return None
    w=(u+13)*.4; a=14.5-w*1.15; b=14.5+w*.4; c=b+5.2
    if v<a or v>c: return None
    if v<=b:
        if v<a+1.2 or u>=9: return "λ"
        if (x,y) in((8,5),(8,6),(9,7),(6,9),(10,4),(7,7)): return "λ"
        if (x,y) in((10,5),(7,9)): return "φ"
        return "μ" if v>b-1 or u>6 else "ξ" if v<a+3.2 and u<4 else "ν"
    if v>c-1.3 or u>=9: return "κ"
    return crumb(u,v,x,y,{(6,12),(11,8),(9,9)})
dg("corn3",wedge)
def square(u,v,x,y):
    h=9
    if v<5 or v>22 or abs(u)>h-(2 if v in(5,22) else 1 if v==21 else 0): return None
    if v<=15:
        if abs(u+0)<=2 and 8<=v<=11: return "x" if v==11 or u==2 else "z" if v<=9 and u<=0 else "y"
        if (u,v) in((-1,12),(0,13),(-1,14),(3,10),(-3,11)): return "y"
        if v==5 or abs(u)>=8: return "λ"
        if (x,y) in((8,2),(9,3),(4,7),(5,9),(4,10),(11,4)): return "λ"
        if (x,y) in((10,5),(3,8)): return "φ"
        return "μ" if v>=14 or u>5 else "ξ" if v<=8 and u<2 else "ν"
    if v>=21: return "κ"
    if abs(u)>=9: return "λ" if u<0 else "κ"
    return crumb(u,v,x,y,{(6,11),(10,8),(12,5)})
dg("corn4",square)
D["fish1"]=K["fish1"]; D["fish2"]=K["fish2"]
d("fish3","""
................
.....33333......
...336665533....
..36665555443...
..36555554443...
..33344444332...
..JzJJIzJJIzIH..
.JIzzIIzzIIzzIG.
@$%%$%%$%%$%$$#@
@%$$%$#$%$$#$$#!
@$#$$%$$#$$#$##!
!@@#@@@#@@@#@@!!
..444444444433..
..344444444332..
...2222222222...
""")
def ff4(u,k):
    if k==0: return "J" if (u//3)%3 else "z"
    if k==1: return "z" if (u//3)%3==1 else "I"
    if k==6: return "@"
    q=(u*3+k*4)%11
    return "%" if k<=3 and q<5 else "@" if q==7 else "$" if k<=4 else "#"
dg("fish4",loaf2(12,19,ff4,ends=2.5))
D["steak1"]=K["steak1"]; D["steak2"]=K["steak2"]
def sf(u,k):
    if k==0: return "s" if u<1 else "r"
    q=(u+20)%6
    if k==1: return "r" if q in(0,1) else "l"
    if k==6: return "j"
    if q==5: return "j"
    return "l" if q==0 else "n" if q in(1,2) and k<5 else "m" if q==3 and k<5 else "k"
dg("steak3",loaf2(12,19,sf,ends=2.5))
D["steak4"]=K["steak4"]
if __name__=="__main__": look(list(D),"n2.png",5,14)
