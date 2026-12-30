import i1; from i1 import *; K=dict(D); D.clear()
def prune(n):
    for _ in range(3):
        g=D[n]; at=lambda x,y:g[y][x] if 0<=x<16 and 0<=y<16 else "."
        D[n]=["".join("." if at(x,y)!="." and sum(at(x+a,y+b)!="." for a,b in((1,0),(-1,0),(0,1),(0,-1)))<2 else at(x,y) for x in range(16)) for y in range(16)]
D["cheeseA"]=K["cheeseA"]
base=grilled(13,[("2",13),(L(4,9),13),(L(0,8),13),(lambda u:"r" if u<3 else "q",13),("3",12),(lambda u:"2" if u<0 else "1",10)])
def cb(u,v,x,y):
    for xs,l in (((3,),2),((6,7),3),((10,),2),((13,),1)):   # the melted cheese hangs straight down over the lower slice
        if x in xs:
            y0=17-xs[0]; b=y0+l-(1 if x==7 else 0)
            if y0<=y<=b: return "q" if y==b else "s" if x==xs[0] and x<9 else "r"
    return base(u,v,x,y)
dg("cheeseB",cb)
dg("cheeseC",grilled(11,[("2",12),(lambda u:"e" if u<3 else "d",12),(L(3,9),13),(L(-1,8),13),(lambda u:"r" if u<0 else "q",12),(lambda u:"d" if u<4 else "c",11),(lambda u:"2" if u<0 else "1",10)],lines=(-5,-4,1,2,7,8)))
def bA(u,v,x,y,ul,lr):
    if ul or lr: return "κ"
    if u-v in(-12,-4) and v<17: return "κ"
    if u-v in(-10,-2) and v<14: return "ξ"
    return "ν" if v<=11 else "μ" if v<=16 else "λ"
dg("cornA",lf(CR,bA,hu=12.3,rv=8.1,ru=4.8,u0=-4.3,k={(4,7),(6,10),(2,10),(4,12)}))
dg("cornB",lf(CR,b2,hu=12.3,rv=8.1,ru=4.8,u0=-4.3,k={(4,7),(6,10),(2,10),(4,12)}))
def bC(u,v,x,y,ul,lr):
    if ul or lr: return "κ"
    if u-v in(-6,) and v<17: return "κ"
    if u-v in(-4,) and v<14: return "ξ"
    return "ν" if v<=11 else "μ" if v<=16 else "λ"
dg("cornC",lf(CR,bC,hu=12.3,rv=8.6,ru=7,u0=-3.5,k={(4,6),(7,7),(3,9),(6,10),(2,12),(5,13),(8,4),(8,9)}))
for n in list(D): prune(n)
if __name__=="__main__":
    look("cheeseA cheeseB cheeseC cornA cornB cornC".split(),"i2.png",3,18)
