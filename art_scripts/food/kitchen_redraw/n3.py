import n2; from n2 import *; K=dict(D); D.clear()
def dr(u,v,x,y):
    base=loaf2(14,18,lambda u,k:"s" if (k<2 and u<3) or k==0 else "q" if u>8 or k==3 else "r",ends=1 if v<17 else 0)
    for c,l in ((-6,2),(1,4),(6,2)):
        if u in(c,c+1) and 18<=v<18+l: return "r" if v<17+l else "q"
    return base(u,v,x,y)
dg("cheese1",dr); 
def tr2(u,v,x,y):
    if v in(20,21): return "1" if v==20 and 0<=u<=10 else "2" if v==20 and -10<=u<0 else None
    if v==19 and u in(-5,3): return "q"
    return tri(u,v,x,y)
dg("cheese2",tr2); D["cheese3"]=K["cheese3"]
def cl(u,v,x,y):
    if not sup(u,v,12.3,8.6): return None
    out=lambda a,b:not sup(u+a,v+b,12.3,8.6); e=-1-int(((v-15)/8.6)**2*3)
    if u<=e:
        if u>=e-1: return "λ" if v<18 else "κ"
        if out(-1,-1) or out(-1,1) or out(1,1): return "λ" if v<17 else "κ"
        return crumb(u,v,x,y,{(3,8),(5,11),(2,12),(6,9)})
    if out(1,-1) or out(-1,-1): return "κ"
    if out(1,1) or out(-1,1): return "κ"
    if u-v in(-6,-14) and v<17: return "κ"
    if u-v in(-4,-12) and v<14 : return "ξ"
    return "ν" if v<=11 else "μ" if v<=17 else "λ"
dg("corn1",cl); D["corn2"]=K["corn2"]; D["corn3"]=K["corn3"]
def sq(u,v,x,y):
    h=9
    if v<5 or v>23 or abs(u)>h-(2 if v in(5,23) else 1 if v==22 else 0): return None
    if v<=14:
        if 4<=x<=7 and 4<=y<=6: return "x" if y==6 or x==7 else "z" if (x+y)<=9 else "y"
        if (x,y) in((4,7),(5,7),(5,8),(8,5)): return "y"
        if v==5 or abs(u)>=8: return "λ"
        if (x,y) in((9,3),(10,3),(2,8),(3,9),(8,2)): return "λ"
        return "μ" if v>=14 or u>5 else "ξ" if v<=7 and u<2 else "ν"
    if v==15: return "λ"
    if v>=22: return "κ"
    if abs(u)>=9: return "λ" if u<0 else "κ"
    return crumb(u,v,x,y,{(6,11),(10,8),(12,5),(8,11)})
dg("corn4",sq)
D["fish1"]=K["fish1"]; D["fish2"]=K["fish2"]
tr=str.maketrans("23456","κλμνξ")
F3=[r.translate(tr) for r in K["fish3"]]; D["fish3"]=F3
def ff4(u,k):
    if k==0: return "J" if (u//3)%3 else "z"
    if k==1: return "I" if (u//3)%3!=1 else "z"
    if k==2: return "%" if (u//2)%3 else "$"
    if k in(3,4): return "$" if abs(u)>=12 else ";" if (u+k*2)%5 else ":"
    return "#" if (u//2)%3 else "@"
dg("fish4",loaf2(12,18,ff4,ends=2))
for n in "steak1 steak2 steak3 steak4".split(): D[n]=K[n]
