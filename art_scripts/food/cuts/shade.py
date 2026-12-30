"""Shape first: one letter per part. The light then does the tones: part by part, light from the top left, the way the approved meats are toned.
0 dark edge bottom right, 1 lit edge top left, 2 shadow inside, 3 4 5 the form turning, 6 the wet highlight."""
from PIL import Image; from draw import R
def shade(rows, mats, put={}, soft=()):
    rows=[r.ljust(16,".") for r in rows.strip("\n").split("\n")]; rows+=["."*16]*(16-len(rows)); assert len(rows)==16 and all(len(r)==16 for r in rows),[(i,len(r)) for i,r in enumerate(rows) if len(r)!=16]
    g={(x,y):c for y,r in enumerate(rows) for x,c in enumerate(r) if c!="."}; im=Image.new("RGBA",(16,16)); T={}
    for c in set(g.values()):
        P=[p for p in g if g[p]==c]; mat,_,fix=mats[c].partition(":"); lo=min(x+y for x,y in P); hi=max(x+y for x,y in P); mid=lo+(hi-lo)*.3
        inner=[]
        for x,y in P:
            e=lambda dx,dy:(x+dx,y+dy) not in g
            if fix.endswith("!"): t=int(fix[:-1])
            elif e(1,0) or e(0,1): t=0 if not(e(-1,0) or e(0,-1)) or (x+y-lo)/(hi-lo+.01)>.45 else 1
            elif e(-1,0) or e(0,-1): t=1
            elif fix: t=int(fix)
            elif (e(2,0) or e(0,2) or e(1,1)) and (x+y-lo)/(hi-lo+.01)>.5: t=2
            else:
                u=(x+y-lo)/(hi-lo+.01); t=5 if u<.42 else 4 if u<.72 else 3
                if g.get((x+1,y),c)!=c and g.get((x,y+1),c)!=c: t=max(2,t-1)
                inner.append((abs(x+y-mid)+abs((x-y)-sum(a-b for a,b in P)/len(P))*.35,x,y))
            T[x,y]=(mat,t)
        if len(inner)>7 and not fix:
            _,x,y=min(inner)
            for q in ((x,y),(x+1,y-1)):
                if q in T and g[q]==c and T[q][1] in(4,5): T[q]=(mat,6)
    for p,v in put.items(): m,_,i=v.partition(":"); T[p]=(mats.get(m,m).partition(":")[0],int(i))
    for p,(m,t) in T.items():
        h=R[m][t]; im.putpixel(p,tuple(bytes.fromhex(h[1:]))+(255,))
    return im
