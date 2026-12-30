import n3; from n3 import *; K=dict(D); D.clear()
def grilled(a,layers,lines=(),hw=12,over=None,corner=2):
    """half a grilled cheese: the toast's face at the upper left, the cut edge along the diagonal. layers: (char or f(u), half width) from v=a+1"""
    def fn(u,v,x,y):
        if over:
            c=over(u,v)
            if c: return c
        if x<1 or y<1: return None
        if v<=a:
            if (x-1)+(y-1)<corner-1: return None
            if x==1 or y==1 or (x-1)+(y-1)==corner-1: return "2"
            if u in lines: return "3"
            if v==a: return "3" if not lines else "4"
            if x+y<=6: return "6" if (x,y) in((2,3),(3,2),(3,3),(2,4),(4,2)) else "5"
            return "6" if (x==2 and y<=6) or (y==2 and x<=6) else "5" if v<=a-3 else "4"
        k=v-a-1
        if k<len(layers):
            c,h=layers[k]
            if abs(u)<=h: return c(u) if callable(c) else c
    return fn
L=lambda a,b,c=99:(lambda u:"s" if u<a else "r" if u<b else "q")
dg("cheeseA",grilled(12,[("2",12),(L(3,9),13),(L(-1,8),13),(lambda u:"r" if u<4 else "q",13),("q",12),("4",11),(lambda u:"2" if u<0 else "1",10)],lines=(-6,-5,0,1,6,7)))
def ooze(u,v):
    for c,l,w in ((-7,3,1),(-1,5,2),(6,2,1)):
        if c<=u<=c+w and 17<=v<=17+l-(abs(u-c-w/2)>w/2-.1 and w>1): return "q" if v>=17+l-1 else "r" if u>c else "s"
dg("cheeseB",grilled(13,[("2",13),(L(4,9),13),(L(0,8),13),(lambda u:"r" if u<3 else "q",13),("4",12),(lambda u:"2" if u<0 else "1",10)],over=ooze))
dg("cheeseC",grilled(10,[("2",11),(lambda u:"e" if u<3 else "d",12),(L(5,99),13),(L(2,9),13),(L(-3,7),13),(lambda u:"r" if u<0 else "q",12),(lambda u:"d" if u<4 else "c",11),(lambda u:"2" if u<0 else "1",10)],lines=(-5,-4,1,2,7,8)))
def lf(cut,body,hu=11.8,u0=-5.5,rv=7.6,ru=4.6,k=(),gap=False):
    def fn(u,v,x,y):
        e=((u-u0)/ru)**2+((v-15)/rv)**2
        if e<=1:
            r=((u-u0)/(ru-1.1))**2+((v-15)/(rv-1.3))**2
            if r>1: return "κ" if v>17 or u>u0 else "λ"
            if (x,y) in k: return "φ"
            if (x-1,y) in k: return "χ"
            return cut(u,v,x,y)
        if u<u0+(2.5 if gap else 0): return None
        def ins(u,v): return abs((max(u,0))/hu)**2.6+abs((v-15)/rv)**2.6<=1
        if not ins(u,v): return None
        ul=not ins(u-1,v-1) or not ins(u+1,v-1); lr=not ins(u+1,v+1) or not ins(u-1,v+1)
        return body(u,v,x,y,ul,lr)
    return fn
CR=lambda u,v,x,y:"υ" if v<=11 else "τ" if v<=17 else "σ"
def b1(u,v,x,y,ul,lr):
    if ul: return "κ"
    if lr: return "κ"
    if u-v in(-12,-4) and v<16: return "κ"
    if u-v in(-10,-2) and v<13: return "ξ"
    return "ν" if v<=11 else "μ" if v<=16 else "λ"
dg("cornA",lf(CR,b1,k={(3,8),(5,10),(2,12),(5,13),(6,8)}))
def b2(u,v,x,y,ul,lr):
    if ul: return "λ"
    if lr: return "κ"
    if (x,y) in((8,4),(9,4),(9,5),(10,5),(11,5),(8,7),(9,8),(12,3)): return "λ"
    if (x,y) in((10,3),(12,6),(7,5)): return "φ"
    if (x-1,y) in((10,3),(12,6),(7,5)): return "χ"
    return "ξ" if v<=10 and u<6 else "ν" if v<=14 else "μ" if v<=18 else "λ"
dg("cornB",lf(CR,b2,k={(3,8),(5,10),(2,12),(5,13),(6,8)}))
def sl(u,v,x,y):                                          # one slice cut off and lying in front of the loaf
    for (u0,front) in ((-8,1),(-1,0)):
        e=((u-u0)/4.2)**2+((v-15.5+(0 if front else .5))/7)**2
        if e<=1:
            if ((u-u0)/3.1)**2+((v-15.5+(0 if front else .5))/5.7)**2>1: return "κ" if v>17 or (u>u0 and front) else "λ"
            if (x,y) in((2,10),(4,11),(3,13),(5,9),(7,6),(8,9),(7,10)): return "φ"
            if (x-1,y) in((2,10),(4,11),(3,13),(5,9),(7,6),(8,9),(7,10)): return "χ"
            return CR(u,v,x,y)
        if front and ((u-u0-1.6)/4.2)**2+((v-15.5)/7)**2<=1: return "κ"
    if u>=-1:
        ins=lambda u,v:abs(max(u,0)/12)**2.6+abs((v-15)/7)**2.6<=1
        if ins(u,v):
            ul=not ins(u-1,v-1) or not ins(u+1,v-1); lr=not ins(u+1,v+1) or not ins(u-1,v+1)
            if ul or lr: return "κ"
            if u-v==-6 and v<16: return "κ"
            return "ν" if v<=11 else "μ" if v<=16 else "λ"
dg("cornC",sl)
if __name__=="__main__":
    D["c2"]=K["cheese2"]; D["c4"]=K["corn1"]
    look("c2 cheeseA cheeseB cheeseC c4 cornA cornB cornC".split(),"i1.png",4,18)
