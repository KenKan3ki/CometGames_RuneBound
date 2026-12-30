"""The 20 casting weapons as 3D models. Sizes: wands about 1 block, sceptres 1.3, staffs 2.2."""
from voxkit import Vox
M={}
def model(f):M[f.__name__]=f;return f
def new(n,kind,rows):
    v=Vox(n);v.kind=kind;L={'wand':11,'sceptre':14,'staff':25}[kind];v.shaft(L,rows);v.grip={'wand':3,'sceptre':4,'staff':13}[kind];v.top=L;return v
@model
def wand():
    v=new('wand','wand',8);c=v.c;G=[c(10,2),c(9,3),c(8,5)];t=v.top;v.ring(t-1,2,G)
    for x,z in((-3,-1),(-3,0),(2,-1),(2,0),(-1,-3),(0,-3),(-1,2),(0,2)):
        for y in range(4):
            if y==0 or True:v.put(x,t+y-1,z,G[0] if y==3 else G[1] if (x<0 or z<0) else G[2])
    v.bone('glow_gem',(0,t+4,0));R=[c(10,3),c(12,3),c(13,2),c(9,4),c(11,5)]
    v.orb(0,t+3,0,2.2,R,'glow_gem',1.25)
    for x,z,q in((-1,-1,0),(0,-1,1),(-1,0,1),(0,0,2)):v.put(x,t+6,z,R[q],'glow_gem')
    return v
@model
def wand_amethyst():
    v=new('wand_amethyst','wand',8);c=v.c;t=v.top;v.ring(t-2,2,[c(7,8),c(6,9),c(7,9)],h=1);v.ring(t-1,2,[c(8,7),c(7,6),c(8,8)])
    R=[c(12,2),c(13,3),c(11,5),c(9,5),c(10,6)]
    v.bone('glow_gem',(0,t,0));v.spike('glow_gem',0,t,0,10,R,4,3)
    for n,p,r,h in(('gem_a',(-1,t,0),(0,0,-40),7),('gem_b',(1,t,0),(0,0,46),6),('gem_c',(0,t,-1),(-42,0,0),6),('gem_d',(0,t,1),(42,0,0),5)):
        v.bone(n,p,r,'glow_gem');v.spike(n,p[0],t,p[2],h,R,2,1)
    return v
def flame(v,bone,t,w,h,R):
    """a flame: broad low, licking up to points, hottest inside and low"""
    import math
    for x in range(-w,w):
        for z in range(-w,w):
            r=math.hypot(x+.5,z+.5);top=h*(1-r/(w+.6))+{0:1.5,1:-1,2:.5}[(x*2+z*3)%3];bot=max(0,int(r-1.6))
            for y in range(bot,max(bot+1,int(top))):
                if r>w+.1:continue
                q=r/(w+.3)*.62+y/h*.5;v.put(x,t+y,z,R[min(len(R)-1,int(q*len(R)))],bone)
@model
def wand_blaze():
    v=new('wand_blaze','wand',9);c=v.c;t=v.top;v.ring(t-1,2,[c(8,7),c(7,8),c(8,8)])
    v.bone('glow_fire',(0,t,0));flame(v,'glow_fire',t,3,8,[c(10,5),c(10,4),c(10,3),c(12,6),c(9,1),c(14,4)]);return v
@model
def wand_bone():
    v=new('wand_bone','wand',7);c=v.c;t=v.top;W,L,D,S,K,E,E2=c(10,4),c(11,4),c(8,8),c(7,6),c(8,6),c(9,7),c(9,6);H=[c(6,0),c(5,0),c(5,1)]
    v.ring(t-1,2,[c(6,9),c(7,8),c(7,9)]);b=v.bone('skull',(0,t,0),(0,192,0));V=v.b[b]['v']      # looks back over the holder's shoulder, a little to the left
    for y in range(6):
        for x in range(-3,3):
            for z in range(-2,3):
                if (y in(0,5) and (x in(-3,2) or z==2)) or (y<2 and x in(-3,2)):continue
                v.put(x,t+y,z,S if z==2 else W if y>=4 or (x<0 and y>2) else L if y>1 else D,b)
    for x in range(-2,2):
        for y in range(0,3):
            for z in(-4,-3):
                if y==2 and z==-4:continue
                v.put(x,t+y,z,W if y==2 else L if x<0 else D,b)
    for x in(-1,0):v.put(x,t+1,-4,K,b)
    for x in(-2,0):v.put(x,t,-4,K,b)
    v.bone('glow_eyes',(0,t+3,-2),parent=b)
    for x in(-3,2):v.put(x,t+3,-2,K,b);v.put(x,t+2,-2,K,b)
    for x in(-2,1):
        for y,q in((3,E),(2,E2)):V.pop((x,t+y,-2),None);v.put(x,t+y,-2,q,'glow_eyes')
    for sgn in(-1,1):
        for i,(x,y) in enumerate(((3,4),(4,5),(5,6),(5,7),(6,8),(6,9),(7,10))):
            X=x if sgn>0 else -x-1
            for z in((0,1) if i<4 else (0,)):v.put(X,t+y,z,H[i%3],b)
            if i<5:v.put(X-sgn,t+y,0,H[(i+1)%3],b)
    return v
@model
def wand_ender():
    v=new('wand_ender','wand',9);c=v.c;t=v.top;P=[c(10,1),c(9,6),c(9,1),c(13,7)];v.ring(t-1,2,[P[0],P[1],P[3]])
    key={'a':(P[0],1),'b':(P[1],1),'c':(P[2],1),'d':(P[3],1)}
    v.art(["..aab...","...bcc..","....cd..","a.......","b.......","bc....d.","bc....dd","abb..ccd",".bbccdd.","..bccd.."],key,-4,t+9)
    for z,q in((-3,0),(-2,1),(1,1),(2,3)):
        for y in((0,1) if z in(-2,1) else (1,2)):v.put(-1,t+y,z,P[q]);v.put(0,t+y,z,P[(q+1)%4])
    R=[c(11,3),c(12,2),c(13,3),c(12,5),c(10,3),c(10,5)];v.bone('glow_gem',(0,t+5,0));v.orb(0,t+5,0,2.4,R,'glow_gem')
    for y in(-1,0):
        for z in(-3,2):v.put(-1,t+5+y,z,c(12,3),'glow_gem');v.put(0,t+5+y,z,c(12,4),'glow_gem')
    for y in(-2,1):
        for z in(-3,2):v.put(-1,t+5+y,z,R[0],'glow_gem');v.put(0,t+5+y,z,R[2],'glow_gem')
    return v
@model
def wand_frost():
    v=new('wand_frost','wand',7);c=v.c;t=v.top;W,A,B,D,E=c(10,4),c(8,5),c(7,5),c(13,5),c(6,5);v.ring(t-2,2,[c(5,10),c(5,9),c(6,10)]);v.ring(t-1,2,[c(7,8),c(6,8),c(6,9)])
    cy=t+6;b=v.bone('glow_gem',(0,cy,0));f=lambda i,s:i if s>0 else -i-1;col=[W,W,A,B,B,E]
    for x in(-1,0):
        for y in(-1,0):
            for z in(-1,0):v.put(x,cy+y,z,W,b)
    for s in(-1,1):
        for i in range(1,6):
            for k in(-1,0):
                for z in((-1,0) if i<4 else (0,) if k else (-1,)):v.put(f(i,s),cy+k,z,col[i],b);v.put(k,cy+f(i,s),z,col[i],b)
            if i<4:v.put(-1,cy-1,f(i,s),col[i+1],b);v.put(0,cy,f(i,s),col[i+1],b)
        for u in(-1,1):
            for i in(1,2,3,4):v.put(f(i,s),cy+f(i,u),-1 if i%2 else 0,[W,A,A,B,D][i],b)
            v.put(f(1,s),cy+f(1,u),0,A,b)
            v.put(f(4,s),cy+f(1,u),-1,B,b);v.put(f(1,s),cy+f(4,u),-1,B,b)      # little side branches
    return v
@model
def wand_storm():
    v=new('wand_storm','wand',6);c=v.c;t=v.top;R=[c(6,8),c(7,8),c(7,10)];v.ring(t-1,2,[c(5,9),c(6,7),c(8,8)]);v.ring(t,3,R);v.ring(t+1,2,[c(7,7),c(5,8),c(8,9)]);v.ring(t+2,3,R);v.ring(t+3,2,[c(5,9),c(6,7),c(8,8)])
    v.bone('glow_bolt',(0,t+4,0));k={'w':(c(11,2),1),'y':(c(12,3),1),'o':(c(13,4),1),'d':(c(12,4) if False else c(11,4),1),'l':(c(9,6),1)}
    v.art(["....yo","...lyo","..lyo.",".lyo..","wwyyyo",".dowyo","...lyd","..lyd.",".lyd..",".wy...","ww...."],k,-3,t+14,'glow_bolt');return v
@model
def sceptre():
    v=new('sceptre','sceptre',8);c=v.c;t=v.top;G=[c(9,2),c(8,3),c(9,7)];v.ring(t-2,2,G);v.ring(t-1,3,[c(9,6),c(8,5),c(9,7)])
    for x,z in((-3,-3),(2,-3),(-3,2),(2,2)):
        for y in range(6):v.put(x,t+y,z,G[0] if y in(5,) else G[1] if x<0 else c(13,6))
    v.ring(t+6,3,[c(13,2),c(8,3),c(9,7)])
    for x,z in((-3,-3),(2,-3),(-3,2),(2,2)):v.put(x,t+6,z,G[1])
    v.ring(t+7,1,G)
    for y in(8,9,10):
        for x in(-2,-1,0,1):
            for z in((-1,0) if x in(-1,0) else (-1,0) if y==9 else ()):v.put(x,t+y,z,[c(14,0),c(14,1),c(15,1)][(x+2+z)%3 if y!=10 else 0])
    for x in(-1,0):
        for z in(-2,1):v.put(x,t+9,z,c(15,1))
    v.bone('glow_gem',(0,t+3,0));v.orb(0,t+3,0,2.6,[c(9,3),c(9,4),c(11,2),c(12,3),c(11,5),c(10,2)],'glow_gem');return v
@model
def sceptre_amethyst():
    v=new('sceptre_amethyst','sceptre',5);c=v.c;t=v.top;v.ring(t-3,2,[c(5,9),c(6,9),c(7,10)]);v.ring(t-2,2,[c(4,10),c(4,11),c(5,11)]);v.ring(t-1,3,[c(5,8),c(6,9),c(6,10)])
    R=[c(7,3),c(7,4),c(8,4),c(6,4),c(13,3)]
    v.bone('glow_gem',(0,t,0));v.spike('glow_gem',0,t-1,0,7,R,2,2)
    for n,p,r,h,w in(('gem_a',(-1,t,0),(0,0,-26),12,4),('gem_b',(1,t,0),(0,0,26),12,4),('gem_c',(0,t,-1),(-40,0,0),7,2),('gem_d',(0,t,1),(40,0,0),7,2),('gem_e',(-2,t,0),(0,0,-66),5,2),('gem_f',(2,t,0),(0,0,66),5,2)):
        v.bone(n,p,r,'glow_gem');v.spike(n,p[0],t-1,p[2],h,R,w,3 if w>2 else 1)
    return v
@model
def sceptre_bone():
    v=new('sceptre_bone','sceptre',6);c=v.c;t=v.top;W,L,D,S=c(7,2),c(9,2),c(11,1) if False else c(9,8),c(6,2);v.ring(t-7,2,[c(4,10),c(4,11),c(5,11)])
    key={'w':(W,2),'l':(L,2),'d':(D,2),'s':(S,1),'W':(W,1),'L':(L,1)}
    v.art([".sWs..sLs.","sWwLssLwlds"[:10],"WwwlssLwwl","Wwwld.wwld","sWwwl.wwld",".sWwwwwld.","..sWwwld..","...Wwwd..."],key,-5,t+7)
    for q in(-1,0):
        for y in(6,5,4,3):
            for z in range(-2,2):v.b['model']['v'].pop((q,t+y,z),None)
    v.bone('glow_gem',(0,t+7,0));v.orb(0,t+7,0,2.3,[c(10,4),c(11,4),c(10,5),c(9,4),c(12,4)],'glow_gem');return v
@model
def sceptre_golden():
    v=new('sceptre_golden','sceptre',9);c=v.c;t=v.top;v.ring(t-3,2,[c(6,9),c(5,9),c(6,10)]);v.ring(t-1,2,[c(8,6),c(7,7),c(8,8)]);cy=t+6
    v.ring(t,1,[c(9,6),c(8,7),c(8,8)]);v.bone('glow_sun',(0,cy,0));b='glow_sun';R=[c(11,3),c(10,4),c(11,2),c(12,4),c(13,4),c(9,3)];v.orb(0,cy,0,3.1,R,b)
    f=lambda i,s:i if s>0 else -i-1;q=[c(9,4),c(8,4),c(7,4),c(14,4)]
    for s in(-1,1):
        for i in(3,4,5,6):
            for k in(-1,0):
                for z in(-1,0):
                    if i==6 and (k or z):continue
                    v.put(f(i,s),cy+k,z,q[(i-3+(s>0))%4],b);v.put(k,cy+f(i,s),z,q[(i-3+(s<0))%4],b)
        for u in(-1,1):
            for i in(2,3,4):
                for z in(-1,0):
                    v.put(f(i,s),cy+f(i,u),z,q[(i+1)%4],b)
                    if i<4:v.put(f(i+1,s),cy+f(i,u),z,q[3],b)
    return v
@model
def sceptre_prismarine():
    v=new('sceptre_prismarine','sceptre',8);c=v.c;t=v.top;v.ring(t-2,2,[c(6,9),c(5,9),c(6,10)]);v.ring(t-1,2,[c(8,6),c(8,7),c(8,8)]);cy=t+4
    v.orb(0,cy,0,4.1,[c(10,2),c(9,3),c(13,3),c(8,5),c(10,6),c(7,8),c(13,2)],'model')
    v.bone('glow_eye',(0,cy,-3))
    for x in range(-2,2):
        for y in range(-2,2):
            if abs(x+.5)+abs(y+.5)<2.6:
                k=c(11,4) if x in(-1,0) and y in(-1,0) else c(10,4) if x<0 and y>=0 else c(11,3) if y>=0 or x<0 else c(12,5)
                for z in(-5,4):v.put(x,cy+y,z,k,'glow_eye')
    O=[c(8,0),c(6,4),c(8,1),c(11,0)];f=lambda i,s:i if s>0 else -i-1
    for s in(-1,1):
        for i in(4,5,6):
            v.put(f(i,s),cy,0,O[i%4]);v.put(f(i,s),cy,-1,O[(i+1)%4])
            if s>0:v.put(0,cy+i,0,O[i%4]);v.put(-1,cy+i,-1,O[(i+1)%4]);v.put(0,cy+i,-1,O[1]);v.put(-1,cy+i,0,O[0])
            if i<6:v.put(f(i,s),cy-1,0,O[2]);v.put(f(i,s),cy-1,-1,O[2])
        for u in(-1,1):
            for i in(2,3,4):
                v.put(f(i,s),cy+f(i,u),0,O[i%4]);v.put(f(i,s),cy+f(i,u),-1,O[0])
    return v
# ---------------------------------------------------------------- staffs
@model
def summoning_staff():
    v=new('summoning_staff','staff',8);c=v.c;t=v.top;a,b,d,e=c(7,6),c(9,2),c(10,1),c(8,1)
    k={'a':(a,1),'b':(b,1),'d':(d,1),'e':(e,1),'B':(b,2),'D':(d,2),'g':(c(7,1),1),'h':(c(7,2),1),'i':(c(6,1),1)}
    v.art([".be..........",".bd..........","gbd..........","hbde.........","ibbd.........",".abd.......e.",".abd......bd.",".abbd.....bd.","..abd....bbd.","..abbbbbbbd..","...aBBBBdd...","....aBBd.....","....eBDe....."],k,-6,t+11)
    for z in(-3,2):
        for x,y,q in((1,1,b),(1,2,d),(2,3,b)):v.put(x,t+y,z,q)
    for z in(-3,2):v.put(-3,t+2,z,a);v.put(-4,t+3,z,b)
    R=[c(13,2),c(12,3),c(12,4),c(14,3),c(13,5),c(14,1)];v.bone('glow_gem',(1,t+8,0));v.orb(1,t+8,0,2.6,R,'glow_gem')
    for x,y,z,q in((-7,8,0,1),(-7,8,-1,2),(-6,9,0,1),(-6,9,-1,0),(-5,9,0,2),(-4,12,0,0),(-3,12,-1,1),(-3,13,-1,2),(-4,12,-1,1)):v.put(x,t+y,z,[c(7,1),c(7,2),c(6,1)][q])
    return v
@model
def staff_amethyst():
    v=new('staff_amethyst','staff',8);c=v.c;t=v.top;a,b,d,e=c(8,2),c(7,5),c(8,6),c(14,5);v.ring(8,2,[c(3,11),c(3,12),c(4,12)],h=2)
    k={'a':(a,1),'b':(b,1),'d':(d,1),'e':(e,1),'E':(c(9,7),1)}
    v.art([".....aabb.","...aabbbbe","..aabb..be",".aab......","aab.......","ab........","ab........","ab.......e","ab......Ee","bbd....EEe",".bdd..EEe.","..bddEEe..","...bdEe..."],k,-5,t+12)
    v.bone('glow_gem',(1,t+6,0));R=[c(10,3),c(10,4),c(11,4),c(11,5),c(10,2),c(12,5)]
    v.orb(1,t+6,0,2.0,R,'glow_gem',1.7);return v
@model
def staff_archmage():
    v=new('staff_archmage','staff',8);c=v.c;t=v.top;H,Y,O,R=c(7,2),c(7,4),c(8,3),c(7,1);v.ring(t-9,2,[c(3,11),c(4,11),c(5,11)]);v.ring(0,2,[c(0,15),c(0,15),c(1,15)])
    k={'h':(H,1),'y':(Y,1),'o':(O,1),'r':(R,1),'d':(c(13,7),1),'Y':(Y,2),'O':(O,2),'e':(c(13,8),1)}
    v.art(["....rrh.....","..rhyo......",".rhyo.......",".hyo........","rhyo........","rhy.........","rhy........e","hyyo......eo","hyYo.....yod",".hYYoo.oyyod",".rhYYYYYyod.","..rhYYYood..","....rOOd...."],k,-6,t+12)
    B=[c(10,3),c(12,3),c(10,6),c(9,3),c(13,4)];v.bone('glow_gem',(1,t+7,0));v.orb(1,t+7,0,2.6,B,'glow_gem');return v
@model
def staff_blaze():
    v=new('staff_blaze','staff',8);c=v.c;t=v.top;K,K2,D=c(7,5),c(8,6),c(8,8);v.ring(t-1,2,[c(7,7),c(7,8),D])
    k={'k':(K,1),'q':(K2,1),'d':(D,1)}
    v.art(["k........k","kq......qk","kq......qk",".kq....qk.","..kqqqqk..","...kqqk..."],k,-5,t+5)
    for z,ys in((-5,(3,4,5)),(-4,(1,2,3)),(-3,(0,1)),(2,(0,1)),(3,(1,2,3)),(4,(3,4,5))):
        for y in ys:v.put(-1,t+y,z,K2);v.put(0,t+y,z,K)
    v.bone('glow_fire',(0,t+2,0));flame(v,'glow_fire',t+2,3,10,[c(11,4),c(12,3),c(10,3),c(9,3),c(9,1),c(14,4)]);return v
@model
def staff_bone():
    v=new('staff_bone','staff',8);c=v.c;t=v.top;W,L,M,D,S=c(9,1),c(7,4),c(8,6),c(9,7),c(14,5)
    k={'w':(W,1),'l':(L,1),'m':(M,1),'d':(D,1),'s':(S,1)}
    v.art([".....wwll..","...wwwl.ll.","..wwl....l.",".wwl.......","lwl........",".wl........","lwl........",".wl.......s","lwl......ds",".wlm....ddd",".llm...dd..","..lmmmdds..","....lmd...."],k,-6,t+12)
    v.bone('glow_gem',(1,t+7,0));v.orb(1,t+7,0,2.4,[c(11,4),c(11,3),c(11,2),c(9,3),c(10,2)],'glow_gem');return v
@model
def staff_golden():
    v=new('staff_golden','staff',8);c=v.c;t=v.top;H,Y,O,D=c(8,2),c(13,2),c(8,1),c(12,0);v.ring(t-6,2,[c(6,9),c(5,9),c(6,10)]);v.ring(t-1,2,[c(7,8),c(8,7),c(7,9)])
    k={'h':(H,1),'y':(Y,1),'o':(O,1),'d':(D,1)}
    v.art(["...hhyo...","..hooood..",".ho....od.",".h......d.","ho......do","ho......do",".h......d.",".yo....do.","..yooood..","...yood..."],k,-5,t+9)
    v.bone('glow_gem',(0,t+5,0));R=[c(10,3),c(11,3),c(10,4),c(11,4)];v.orb(0,t+5,0,1.8,R,'glow_gem',1.35);return v
@model
def star_staff():
    v=new('star_staff','staff',9);c=v.c;t=v.top;v.ring(t-1,2,[c(9,6),c(8,6),c(9,7)]);v.ring(t-2,2,[c(8,7),c(8,7),c(9,7)])
    cy=t+7;b=v.bone('glow_star',(0,cy,0));W,A,B,D,E=c(11,4),c(11,2),c(11,1),c(11,0),c(15,4)
    for x in range(-7,7):
        for y in range(-7,7):
            for z in range(-3,3):
                a,q,u=abs(x+.5),abs(y+.5),abs(z+.5);l,m=max(a,q),min(a,q)
                if m<=max(.6,3.4-l*.75) and u<=max(.6,3.1-l*.8-m*.35):
                    r=l+m*.8;v.put(x,cy+y,z,W if r<2.6 else A if r<3.8 else B if r<4.9 else D if r<6.1 else E,b)
    return v
@model
def storm_staff():
    v=new('storm_staff','staff',7);c=v.c;t=v.top;H,A,B,D=c(8,2),c(7,2),c(8,7),c(8,3);v.ring(t-2,2,[c(6,9),c(5,9),c(6,10)]);v.ring(0,2,[c(1,14),c(0,14),c(0,15)])
    k={'h':(H,1),'a':(A,1),'b':(B,1),'d':(D,1)}
    v.art(["....ab....","..aha.....",".ah.......",".hd.....a.","ad......bd","ad......bd",".hd....bd.",".ahd..bbd.","..ahabbd..","...abbd..."],k,-5,t+9)
    v.bone('glow_bolt',(0,t+5,0));q={'w':(c(11,2),1),'l':(c(10,3),1),'b':(c(12,2),1)}
    v.art(["..lwb","..wb.",".lwb.",".wwwb",".lwb.",".wb..","wb..."],q,-2,t+9,'glow_bolt');return v
