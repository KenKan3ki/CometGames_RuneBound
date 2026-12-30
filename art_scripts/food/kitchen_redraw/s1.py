import i2,math; from i2 import *; K=dict(D); D.clear()
U0,RU,RV=-4.8,4.6,8.1; KN={(4,7),(6,10),(2,9),(4,12)}
def arc(v): return U0+RU*math.sqrt(max(0,1-((v-15)/RV)**2))
def body(stripes,dark="κ",hi="ξ",wide=2,low=20,corn=(),rim="κ",crust="νμλ"):
    def f(u,v,x,y,ul,lr):
        if ul: return rim
        if lr: return "κ"
        s=u-arc(v)                                        # distance from the cut end, measured along the loaf: a stripe keeps the cut end's curve
        for a in stripes:
            if a<=s<a+wide and v<=low: return dark
            if a+wide<=s<a+wide+2 and v<=13 and hi: return hi
        if (x,y) in corn: return "φ"
        if (x-1,y) in corn: return "χ"
        return crust[0] if v<=11 else crust[1] if v<=17 else crust[2]
    return f
def mk(n,b): dg(n,lf(CR,b,hu=12.3,rv=RV,ru=RU,u0=U0,k=KN)); prune(n)
mk("s1",body((3,7.5)))
mk("s2",body((3,7.5),corn={(9,4),(11,3),(8,7),(12,6)},rim="λ",crust="ννμ"))
mk("s3",body((2,5.2,8.4),dark="κ",hi=None,wide=1.7))
mk("s4",body((3,7.5),dark="λ",hi="ξ",rim="λ",crust="ννμ"))
if __name__=="__main__":
    look([("bread",Image.open("/home/user/van/bread.png").convert("RGBA"))]+list(D),"s1.png",3,18)
