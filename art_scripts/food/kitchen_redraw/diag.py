from lib import *; import final; LAST=dict(D); D.clear()
def slab(n, layers, half, rnd=2, v0=None, cu=0, ragged=None):
    """a slab lying like Minecraft's bread. layers: (char or f(u,v), width in v = x+y), upper left to lower right; half: half length; cu: shift along the axis"""
    tot=sum(w for _,w in layers); v0=v0 if v0 is not None else 15-tot//2+ (0 if tot%2 else 1); g=[["."]*16 for _ in range(16)]
    for y in range(16):
        for x in range(16):
            v=x+y-v0; u=x-y-cu
            if not 0<=v<tot: continue
            a=0
            for i,(c,w) in enumerate(layers):
                if a<=v<a+w: break
                a+=w
            edge=min(v,tot-1-v); h=half-max(0,rnd*1.0-edge)*1.6+(ragged or {}).get(i,0)
            if abs(u)>h: continue
            g[y][x]=c(u,v-a) if callable(c) else c
    D[n]=["".join(r) for r in g]
def face(hi,mid,lo): return lambda u,v: hi if (v<2 and u<4) else lo if u>6 or v>5 else mid
if __name__=="__main__":
    slab("cheese1",[("2",2),(face("e","d","c"),7),("2",2),("r",2),("c",1),("2",2)],10,3)
    slab("corn1",[("2",1),(face("5","4","3"),6),("2",1),("u",5),("f",1)],10,3)
    slab("blt3",[("3",1),("e",2),("3",1),("J",2),("V",2),("N",3),("3",1),("d",2),("2",1)],9,1,ragged={3:2,5:3})
    slab("fish4",[("3",1),("e",2),("3",1),("J",2),("$",5),("3",1),("d",2),("2",1)],9,1,ragged={3:1,4:3})
    for n in D: print(n); print("\n".join(D[n]))
    look(list(D),"diag.png",4)
