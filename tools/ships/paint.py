"""The painter for every rune machine, look C, "dark and carved" (John, January 1, 2027): dark oak, near black iron, copper, deepslate, a faded dye on a little cloth.
Made the way Minecraft's own blocks are: short uneven strokes, five or six close tones, hardly any light painted in. looks(name) gives the two functions Ship.paint wants."""
import math, random, functools
from model import INKS, LIT, SIGNS, WOKEN, place
from kit import GLOW, LIGHT, noise, rgb
hx=lambda s:[rgb(k) for k in s.split()]
@functools.lru_cache(None)
def h(*k): return random.Random(":".join(map(str,k))).random()
def run(a,c,seed,lo=2,hi=4):
    """Minecraft's wood and wool: short strokes along a line, each line cut in its own places."""
    L=lo+int(h(seed,c,"l")*(hi-lo+1)); return h(seed,c,math.floor((a+h(seed,c,"o")*9)/L))
def mix(a,b,t): return tuple(round(p*(1-t)+q*t) for p,q in zip(a,b))
K = dict(plank=hx("#1d1208 #2b1c0e #3b2713 #473018 #53391e #614526"), beam=hx("#1a1109 #271a0e #362515 #43301c #513b25 #664d33"), iron=hx("#17181d #22242a #2e3038 #3b3d45 #4b4d54 #64666c"),
         copper=hx("#40200f #633218 #874a26 #a86238 #c27d4e #d99c6c"), stone=hx("#25252b #33333a #424249 #515157 #646468 #7a7a7c"))
CLOTH=hx("#6d5433 #8a6e45 #a28655 #b69a68 #c7ad7b #d8c294"); LEATHER=hx("#2b1a10 #3c2517 #4e311f #5f3e28 #704b31 #835a3c"); HEMP=hx("#4a3820 #66502f #806640 #9a7e53 #b3986b #c6ae82")
FIRE=hx("#c8480f #f0761d #ffb13d #fff0b8"); GEM=hx("#4f3190 #6a45ab #8a5fd0 #b17df0 #d7b2ff #f7ecff")
DYES={"rune_plane":"#233a2a #30503a #40664a #527d5a #68946e #84ab86","rune_airship":"#3f1715 #5a211d #762e27 #8f3e33 #a55446 #bb7160","rune_raft":"#1b2f45 #27435f #365a7b #487293 #618aa8 #82a5bd",
 "rune_sling":"#34192f #4b2643 #623558 #79486d #906085 #aa7f9e","rune_lift":"#4d220f #6d3317 #8e4721 #aa5c2d #c07642 #d3965f","rune_drill":"#353b14 #4a521d #616a28 #788236 #8f9949 #a9b166","rune_roadster":"#14373a #1e4d50 #2b6667 #3b7e7d #549593 #77afab","rune_ballista":"#46320f #624716 #82601f #a07a2c #b8933f #cfae5c"}
WRAPS={("rune_plane",(7,6,14)):(6,10),("rune_airship",(3,36,3)):(13,17),("rune_airship",(3,13,4)):(5,9),("rune_sling",(3,3,24)):(6,10),("rune_lift",(4,38,4)):(18,23),("rune_lift",(32,2,2)):(13,19)}
def looks(machine):
    dye=[mix(c,rgb("#5a4630"),.195) for c in hx(DYES.get(machine, DYES["rune_plane"]))]      # the forge has no cloth
    def pick(ramp,i): return ramp[max(0,min(len(ramp)-1,int(round(i))))]
    def weave(ramp,x,y,key,mid=3):                                 # wool: wavy rows, two near tones, now and then a darker stitch
        v=run(x+(y//2%2)*2,y,key,2,3); return pick(ramp,mid+(1 if v>.62 else 0 if v>.22 else -1)-(1 if y%4==3 and v<.5 else 0))
    def wrap(turn,c,wide,key,n):                                   # rags or rope wound round a beam: uneven ends, one turn a pixel, a shadow where it goes round
        if turn in (0,n-1) and h(key,c,turn)<.3: return None
        return pick(dye,3-(turn%2)+(1 if run(c,turn,key,1,2)>.7 else 0)-(1 if c==wide-1 or h(key,c,turn,"d")<.18 else 0))
    def boards(a,c,n,wide,key,ramp,P,up):
        rows=max(1,round(wide/4)) if up else None
        if up: r=int(c*rows/wide); top=math.ceil(r*wide/rows); deep=math.ceil((r+1)*wide/rows)-top; i=c-top
        else: r=math.floor(P[1]/4); deep=4; i=3-math.floor(P[1])%4
        v=run(a,(r,i),key,2,5); tint=-1 if h(key,r,"old")<.22 else 0
        cut=int(3+h(key,r,"cut")*max(1,n-6)) if n>10 else -9
        if i==deep-1 and (c<wide-1): return pick(ramp,0 if v<.55 else 1)
        if a==cut: return pick(ramp,1 if i else 2)
        if abs(a-cut) in (1,2) and (a-cut)==(2 if r%2 else -2) and i==deep//2-1: return K["iron"][1]
        t=2 if v<.16 else 3 if v<.52 else 4 if v<.86 else 5
        return pick(ramp,t+tint+(0 if i else .3))
    def wood(m,key,f,x,y,w,hh):
        box=m.cubes[key]; s=tuple(box["s"]); L=max(range(3),key=lambda i:s[i]); L=L if L!=1 or min(s)<7 else (0 if s[0]>s[2] else 2); P=place(box,f,x,y)
        ax={"up":(0,2),"down":(0,2),"north":(0,1),"south":(0,1),"east":(2,1),"west":(2,1)}[f]; k=box.get("like") or key
        if box["bone"]=="helm" and f in("north","south"): return pick(K["beam"],1) if math.hypot(P[0],P[1]-30)<2.2 else pick(K["plank"],4+(h(k,x,y)>.6))
        if L not in ax and max(w,hh)<8:                             # sawn across: bark, then rings
            d=min(x,y,w-1-x,hh-1-y)
            return pick(K["beam"],0 if h(k,x,y)<.5 else 1) if d==0 and min(w,hh)>3 else pick(K["plank"],(5 if d%2 else 3)-(h(k,x,y,"r")<.25))
        a,c,n,wide=(x,y,w,hh) if ax[0]==L or L not in ax else (y,x,hh,w)
        al=math.floor(P[L]-box["o"][L]); lo,hi=WRAPS.get((machine,s),(0,0))
        if lo<=al<hi:
            q=wrap(al-lo,c,wide,k,hi-lo)
            if q: return q
        log=machine=="rune_raft" and s[:2]==(7,7)
        if log:                                                     # bark: long grooves
            v=run(a,c,k+f,3,7); return pick(K["beam"],0 if v<.24 else 2 if v<.62 else 3 if v<.9 else 5)
        if sorted(s)[1]<8 or wide<4:                                # a hewn beam: strokes along it, worn light on its corners here and there
            v=run(a,c,k+f,2,6); t=1.6 if v<.25 else 2.6 if v<.62 else 3.5 if v<.92 else 4.4
            if c==0 and wide>1: t+=1.3 if run(a,"rim",k+f,2,5)>.35 else 0
            if c==wide-1 and wide>2: t-=1.2
            if L==1 and wide==4 and n>20:                      # a wave cut with a knife, down its middle
                t=min(max(t,2),3)
                if c==1+(a//5)%2: return pick(K["beam"],1)
                if c==2+(a//5)%2 and c<3: return pick(K["beam"],3.6)
            return pick(K["beam"],t)
        return boards(a,c,n,wide,k+f,K["plank"],P,f in("up","down"))
    def iron(k,f,x,y,w,hh,s,edge,turns=False):
        tl,br=x==0 or y==0 or turns and edge==0,(x==w-1 or y==hh-1) and not turns; big=min(w,hh)>6; n=noise(x,y*1.4,3.2,k+f)*(.35 if big else .8)+(run(x,y,k+f,3,6) if w>=hh else run(y,x,k+f,3,6))*(.65 if big else .2)
        t=1.4 if n<.33 else 2.2 if n<.52 else 3 if n<.70 else 3.8
        if min(w,hh)>20 and (x in(w//2,) or y==hh//2): return pick(K["iron"],0)
        if tl and min(w,hh)>1: t+=1.2 if run(x+y,"rim",k+f,2,4)>.3 else 0
        elif br and min(w,hh)>2: t-=1.4
        if turns and min(w,hh)>2: return pick(K["iron"],4.4-(run(x+y,"rim",k+f,2,4)<.3) if edge==0 else 1 if edge==1 else 2.2+(n>.55))      # the bit: every step has a worn cutting edge
        long,c,n_,wide=(x,y,w,hh) if w>=hh else (y,x,hh,w)
        riv=lambda q,r:(min(w,hh)>=7 and min(q,w-1-q)==1 and min(r,hh-1-r)==1) or (f!="up" and wide in(3,4) and n_>11 and (r if w>=hh else q)==1 and (q if w>=hh else r)%12==5)
        if riv(x,y): return pick(K["iron"],5)
        if y and riv(x,y-1): return pick(K["iron"],0)
        if big and not turns:
            if (y>1 and riv(x,y-2) or y==hh-2) and h(k,f,x,y,"rust")<.22: return rgb("#5a3522")
            i,j=x%5,y%5; dent=edge>1 and h(k,f,x//5,y//5,"dent")<.3
            if dent and (i,j)==(1,1): return pick(K["iron"],4)
            if dent and (i,j)==(2,2): return pick(K["iron"],1)
        return pick(K["iron"],t)
    def shader(m,glow,flame=1):
        def col(mat,key,f,x,y,w,hh):
            box=m.cubes[key]; s=tuple(box["s"]); k=box.get("like") or key; edge=min(x,y,w-1-x,hh-1-y); tl,br=x==0 or y==0,x==w-1 or y==hh-1
            if mat=="chest":
                if f=="up" and edge>0: return pick(K["beam"],0 if y>1 else 1)
                mat="wood"
            if mat=="wood": return wood(m,key,f,x,y,w,hh)
            if mat=="crystal":                                       # broken amethyst: slanted chips, light from the left, a few sparks
                u=(x+.5)/w; d=(x+y*2+int(h(k)*7))//3; v=h(k,f,d,x*3//max(1,w)); t=(3.6 if u<.34 else 2.7 if u<.7 else 1.5)+(1 if v>.72 else -1 if v<.25 else 0)-(1 if y>hh*.75 else 0)
                if f=="up": t=(4 if x+y<(w+hh)/2-.5 else 3)-(h(k,x,y)<.3)
                elif min(w,hh)>3 and (x+y-int(h(k,f,"crack")*hh*.6)) in(3,4) and y%3: t=1      # one slanted crack
                if not glow: t=min(t-1,3)
                elif t<3: t+=.3
                if x==0 and f!="up" and h(k,f,y)>.45: t+=1
                if t>=4.5 and h(k,f,x,y,"spark")>.3: t=4                # white only as single sparks
                return pick(GEM,t)+((GLOW,) if glow else ())
            if ":" in mat or mat=="stone":
                n=noise(x,y,2.6,k+f)*.75+run(x,y,k+f,2,3)*.25; t=1 if n<.27 else 2 if n<.46 else 3 if n<.66 else 4
                leak=0
                if mat=="stone" and min(w,hh)>=16:                   # deepslate bricks: uneven courses, chipped corners
                    row=y//5; j=y%5; q=(x+(4 if row%2 else 0)+int(h(k,f,row)*3)); i=q%8; b=(row,q//8)
                    t+=-1 if h(k,f,b,"old")<.17 else 0
                    if j==4 or i==7: t=0 if h(k,f,x,y)<.7 else 1
                    elif j==0 and run(x,y,k+f,2,4)>.35: t=4
                    elif i in(0,6) and j==3 and h(k,f,b,i)<.25: t=1
                if ":" in mat:
                    name,face=mat.split(":"); size=2 if name[-1]=="2" else 1; sign=SIGNS[name[:4]]
                    if f==face or face=="out" and f in("east","west"):
                        a,b,W,H=(x,hh-1-y,w,hh) if f=="up" and name[:4]=="lift" else (y,x,hh,w) if f=="up" else (x,hh-1-y,w,hh) if f=="down" else (x,y,w,hh)
                        at=lambda a,b:(lambda q,r:sign[r][q] if 0<=q<7 and 0<=r<7 else ".")((a-(W-7*size)//2)//size,(b-(H-7*size)//2)//size)
                        on=glow==LIT or glow==WOKEN and name[:4] in("push","turn","heat"); ink=at(a,b)
                        if ink!=".": return rgb(INKS[ink])+(GLOW,) if on else rgb("#3a2b57" if ink=="c" else "#1a181f")
                        small=min(w,hh)<7*size+4
                        if small and edge==0: return iron(k,f,x,y,w,hh,s,edge)
                        near=min((max(abs(i),abs(j)) for i in(-2,-1,0,1,2) for j in(-2,-1,0,1,2) if at(a+i,b+j)!="."),default=9)
                        if near<9:
                            t=min(t,3)
                            if not on: t=5 if at(a,b-1)!="." and name[:4]!="heat" else 2      # cut into the stone: a light lip under each stroke (the flame is too tight for that)
                            elif at(a,b+1)!=".": t=0
                            elif at(a,b-1)!=".": t=4
                            if on: leak=.42 if near==1 else .16
                        if edge==1 and not small: t=.6 if (x==1 or y==1) else 4
                if edge==0: t=(4.3 if tl else 1.4 if br else t) if run(x+y,"rim",k+f,2,4)>.22 else t-1
                if k=="roll": t+=1.2      # worn lighter than the iron that holds them
                c=pick(K["stone"],t)
                return mix(c,rgb("#9a62e0"),leak)
            if mat=="glass":                                         # as Minecraft's: nothing but a few light streaks in an iron frame
                if edge==0 or x in(w//2-1,w//2) or f not in("north","south"): return iron(k,f,x,y,w,hh,s,edge)
                q=x%(w//2); return rgb("#c4d8dc") if f=="north" and (q+y==5 and y<4 or q+y==12 and y>3) else (0,0,0,0)
            if mat=="iron":
                lo,hi=WRAPS.get((machine,s),(0,0)); al=math.floor(place(box,f,x,y)[1]-box["o"][1])
                if lo<=al<hi and f not in("up","down"):
                    q=wrap(al-lo,x,w,k,hi-lo)
                    if q: return q
                return iron(k,f,x,y,w,hh,s,edge,box["bone"]=="bit")
            if mat=="fire" and glow:                                 # tongues of flame, hottest at the foot
                u=x/max(1,w-1); tip=min(hh*(.1+3.2*abs(u-(.36,.44,.30)[flame-1])**1.1),hh*((.38,.28,.5)[flame-1]+3.5*abs(u-(.72,.68,.76)[flame-1])),hh*(.5+5*abs(u-.06)))+(h(k,x,"tip") if flame==1 else h(k,x,"tip",flame)*2.2)      # three tongues, one tall
                tip=min(tip,hh-2+h(k,x,"foot",flame))
                if y<tip: return pick(FIRE,1)+(GLOW,) if h(k,x,y,"ember",flame)<.05 else pick(K["iron"],0)
                return pick(FIRE,(y-tip)/max(1,hh-tip)*3+1.3*h(k,x,y//2,flame)-.6+(y==hh-1 and h(k,x,"white",flame)<.35))+(GLOW,)
            if mat in("fire","soot"): return pick(K["iron"],(1 if h(k,x//2,y)>.6 else 0) if mat=="soot" or y<hh-3 else 2 if h(k,x//2,y)>.5 else 1)      # burnt black, ash at the foot
            if mat=="brass":                                         # old brass: slanted sheen, dull in the corners
                v=h(k,f,(x+y+int(h(k,f)*5))//2); t=2 if v<.3 else 3 if v<.75 else 4
                small=max(w,hh)<=5; old=small and min(w,hh)>2 and f!="up" and h(k,"old")<.5
                if small: t=3+(h(k,f,x,y)>.75)
                if old and y==hh-1 and h(k,f,x,y,"green")<.55: return rgb("#4a7360" if x%2 else "#5f8f72")      # green where the rain stays
                if tl and run(x+y,"rim",k+f,2,4)>.25: t+=1
                if br and box["bone"]!="bit": t-=1.3
                return pick(K["copper"],t)
            if mat=="rope": q=(y+"nesw".find(f[0]))%4; return pick(dye if hh>12 and y>=hh-5 else HEMP,(3.4 if q%2 else 2.3)+(h(k,x,y)>.7))
            if s==(8,8,3): return wrap(1+(y if w>hh else x),x if w>hh else y,max(w,hh),k+f,99)
            if min(w,hh)<5: return pick(LEATHER,(3.6 if y==0 else 2 if y==hh-1 else 3)+(run(x,y,k+f,1,3)>.6)-.5)      # a grip, or the side of a cushion
            if y==hh-1 and w//2<=x<w//2+3: return pick(dye,2)            # the blanket hangs over the edge
            if edge==0: return pick(LEATHER,(4 if tl else 2)-(run(x+y,"rim",k+f,1,3)<.3))      # a leather cushion with a woollen blanket on it
            if edge==1: return pick(dye,4-(h(k,x,y)<.3) if x==1 or y==1 else 1)
            return weave(dye,x,y,k+f)
        def paint(mat,key,f,x,y,w,hh):
            c=col(mat,key,f,x,y,w,hh); k=1+LIGHT[f]*(0 if m.cubes[key]["bone"][:6]=="roller" or m.cubes[key]["bone"] in("bit","front_l","front_r","back") else .55 if len(c)<4 else .2)
            return tuple(min(255,int(v*k)) for v in c[:3])+c[3:]
        return paint
    def cloth(mat,key,x,y,w,hh):
        bark,C=K["beam"],CLOTH
        if mat[:4] in("wing","tail"):
            s,c=(x if mat[-1]=="l" else w-1-x),hh-1-y; u=(s+.5)/w; front=0 if u<.9 else (u-.9)*22; back=hh*(.40+.60*math.sin(math.pi*(.10+.74*u)))-(max(0,u-.9)*25)
            if h(key,s,"fray")<.25: back-=1
            if not front<=c<back: return None
            vein=math.floor(hh*.36); cell=s%7 if c<vein else s%5
            if c<front+1: return pick(bark,4+(run(s,0,key)>.6))
            if c==vein or cell==(3 if c<vein else 2): return pick(bark,2+(run(s+c,1,key)>.5))
            first,step=(3,7) if c<vein else (2,5); pane=first+step*(math.floor((s-first)/step)+.5); v=run(s,c,key,1,3); t=3.4+(v>.6)-(v<.25)-1.2*(cell==(4 if c<vein else 3))-.8*(c>=back-1)
            return pick(dye,t) if mat[:4]=="wing" and .58<pane/w<.90 else pick(C,t)
        s,c=hh-1-y+(hh if key.startswith("top") else 0),x; u=(s+.5)/(2*hh); q=s/10-math.floor(s/10)
        lead=8.4*max(0,u-.5)+max(0,u-.92)*90; back=w*(.74+.26*math.sin(math.pi*min(1,.12+.80*u))-.34*max(0,u-.55)**1.2)-max(0,u-.92)*90-3*math.sin(math.pi*q)
        if h(key,s,"fray")<.3: back-=1
        if not lead<=c<back: return None
        if s%10==0 or s==2*hh-1 or c<lead+1: return pick(bark,3+(run(c,s,key)>.5))
        v=run(c,s,key,2,4); t=3.3+(v>.62)-(v<.22)-1.3*(s%10>8)-.6*(s%10==1)-1.2*c/w+(1 if noise(c,s,9,"sail")>.6 else 0)
        if 21<s<29 and 22<c<31:                                       # a patch, sewn on
            if s in(22,28) or c in(23,30): return pick(HEMP,1 if (s+c)%2 else 3)
            return pick(HEMP,3+(v>.6))
        if c>=back-1: t-=1.4
        return pick(dye,t) if 31<s<40 or 51<s else pick(C,t)
    return shader,cloth
