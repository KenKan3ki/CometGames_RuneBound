"""Voxel models at one texture pixel per unit, colours taken from John's own icons. y runs up the shaft, the art faces -z (away from the player) and is the same from behind."""
import math,json;from pathlib import Path;from PIL import Image
ICON=Path('resource_pack/textures/items')
_i={}
def C(item,x,y):
    if item not in _i:_i[item]=Image.open(ICON/f'mcrpg_{item}.png').convert('RGBA')
    im=_i[item];p=im.getpixel((x,y))
    if p[3]<10:p=min(((i-x)**2+(j-y)**2,im.getpixel((i,j))) for i in range(16) for j in range(16) if im.getpixel((i,j))[3]>9)[1]     # nearest painted pixel
    return p[:3]
class Vox:
    def __init__(s,item):s.item=item;s.b={'model':dict(parent='turn',pivot=(0,0,0),rot=(0,0,0),v={})};s.grip=4
    def c(s,x,y):return C(s.item,x,y)
    def bone(s,n,pivot,rot=(0,0,0),parent='model'):s.b[n]=dict(parent=parent,pivot=pivot,rot=rot,v={});return n
    def put(s,x,y,z,col,bone='model'):s.b[bone]['v'][(x,y,z)]=col
    def shaft(s,length,rows,y0=0,stretch=None,caps=True):
        """2x2 shaft; the colours follow the icon's handle, row by row from the butt: lit, middle, dark"""
        for y in range(length):
            k=min(rows-1,int(y*rows/length));q=[]
            for dx in(-1,0,1):
                q.append(s.c(max(0,k+dx),15-k))
            m=q[1] or q[0];a,b,c=q[0] or m,m,q[2] or m
            for x,z,col in((-1,-1,a),(0,-1,b),(-1,0,b),(0,0,c)):s.put(x,y0+y,z,col)
    def ring(s,y,r,cols,bone='model',h=1):
        """square collar 2r wide; cols: lit, middle, dark"""
        for j in range(h):
            for x in range(-r,r):
                for z in range(-r,r):
                    if r>1 and abs(x+.5)>r-.6 and abs(z+.5)>r-.6 and r>2:continue
                    s.put(x,y+j,z,cols[0] if x<0 and z<0 else cols[2] if x>=0 and z>=0 else cols[1],bone)
    def art(s,rows,key,x0,ytop,bone='model'):
        """rows from the top; key: letter -> (colour, half depth[, back shift]). A cell fills z from -d to d-1."""
        for j,r in enumerate(rows):
            for i,ch in enumerate(r):
                if ch in ' .':continue
                k=key[ch];col,d=k[0],k[1];z0=k[2] if len(k)>2 else 0
                for z in range(-d,d):s.put(x0+i,ytop-j,z+z0,col,bone)
    def orb(s,cx,cy,cz,r,ramp,bone,squash=1):
        """ball with a shine at the upper left and shade at the lower right; ramp light to dark"""
        R=math.ceil(r)
        for x in range(-R-1,R+1):
            for y in range(-R-1,R+1):
                for z in range(-R-1,R+1):
                    a,b,c=x+.5,(y+.5)/squash,z+.5
                    if a*a+b*b+c*c<=r*r+.01:
                        t=(-a*.75+b*.9-abs(c)*.15)/r*.5+.5;i=min(len(ramp)-1,max(0,int((1-t)*len(ramp))));s.put(cx+x,cy+y,cz+z,ramp[i],bone)
    def spike(s,bone,x,y,z,h,ramp,w=2,tip=2):
        """crystal round the axis (x,z): w wide (4 -> 2, 3 -> 1, 2 -> 2 at the tip), lit from the left, one shiny edge. For odd w the axis is a cell centre."""
        for j in range(h):
            q=w if j<h-tip else max(1,w-2) if w>2 else w;o=q//2
            for i in range(q):
                for k in range(q):
                    t=(i/(q-1)*.62+k/(q-1)*.18 if q>1 else .1)+(.22 if j<2 else 0);n=min(len(ramp)-1,int(t*len(ramp)))
                    if i==0 and k==0 and j in(h-tip-1,h-tip-2):n=0
                    elif n==0:n=1
                    s.put(x-o+i,y+j,z-o+k,ramp[n],bone)
    # ---- output
    def boxes(s,v):
        left=set(v);out=[]
        for p in sorted(v,key=lambda p:(p[1],p[2],p[0])):
            if p not in left:continue
            x,y,z=p;w=h=d=1
            while (x+w,y,z) in left:w+=1
            while all((x+i,y,z+d) in left for i in range(w)):d+=1
            while all((x+i,y+h,z+k) in left for i in range(w) for k in range(d)):h+=1
            for i in range(w):
                for j in range(h):
                    for k in range(d):left.discard((x+i,y+j,z+k))
            out.append((x,y,z,w,h,d))
        return out
    def build(s,geo_id):
        """-> geometry json, texture. The grip ends up at (0,0,0)."""
        still=s.b['model']['v'];s.hit=[]
        for n,b in s.b.items():
            if n!='model' and not any(b['rot']) and b['parent']=='model':
                for p in set(b['v'])&set(still):s.hit.append((n,p));del still[p]
        rects={};cubes={}
        for n,b in s.b.items():
            v=b['v'];cl=[]
            for x,y,z,w,h,d in s.boxes(v):
                F={}
                # file x is mirrored against world x: the art is written as seen from behind the player's hand (x to the right), so world x -> file -x
                def face(name,cells,W,H,hid):
                    if all(q in v for q in hid):return
                    px=tuple(v[q] for q in cells);F[name]=(W,H,px,n.startswith(('glow','gem')));rects.setdefault(F[name],None)
                X=range(x,x+w);Y=range(y+h-1,y-1,-1);Z=range(z,z+d)
                # viewed from outside, left to right, top to bottom
                face('north',[(i,j,z) for j in Y for i in reversed(X)],w,h,[(i,j,z-1) for j in Y for i in X])
                face('south',[(i,j,z+d-1) for j in Y for i in X],w,h,[(i,j,z+d) for j in Y for i in X])
                face('Rside',[(x+w-1,j,k) for j in Y for k in reversed(Z)],d,h,[(x+w,j,k) for j in Y for k in Z])
                face('Lside',[(x,j,k) for j in Y for k in Z],d,h,[(x-1,j,k) for j in Y for k in Z])
                face('up',[(i,y+h-1,k) for k in Z for i in X],w,d,[(i,y+h,k) for k in Z for i in X])
                face('down',[(i,y,k) for k in Z for i in X],w,d,[(i,y-1,k) for k in Z for i in X])
                cl.append(((x,y,z,w,h,d),F))
            cubes[n]=cl
        # pack
        order=sorted(rects,key=lambda r:(-r[1],-r[0]));S=32
        while 1:
            x=y=row=0;ok=True;pos={}
            for r in order:
                W,H=r[:2]
                if x+W>S:x=0;y+=row;row=0
                if y+H>S:ok=False;break
                pos[r]=(x,y);x+=W;row=max(row,H)
            if ok:break
            S*=2
        im=Image.new('RGBA',(S,S))
        for (W,H,px,_),(x,y) in pos.items():
            for i,c in enumerate(px):im.putpixel((x+i%W,y+i//W),tuple(c)+(255,))
        g=s.grip;bones=[{"name":"held","binding":"q.item_slot_to_bone_name(c.item_slot)","pivot":[0,0,0]},{"name":"pose","parent":"held","pivot":[0,0,0]},{"name":"twirl","parent":"pose","pivot":[0,0,0]},{"name":"turn","parent":"twirl","pivot":[0,0,0],"rotation":[90,0,0]}]
        for n,b in s.b.items():
            p=b['pivot'];cl=[]
            for (x,y,z,w,h,d),F in cubes[n]:
                uv={}
                for f,r in F.items():
                    # world right is file left: a face on the world right (Rside) is the file face 'west' seen from there
                    nm={'Rside':'west','Lside':'east'}.get(f,f);u,v=pos[r];uv[nm]={"uv":[u,v],"uv_size":[r[0],r[1]]}
                cl.append({"origin":[-(x+w),y-g,z],"size":[w,h,d],"uv":uv})
            q={"name":n,"parent":b['parent'],"pivot":[-p[0],p[1]-g,p[2]],"cubes":cl}
            if any(b['rot']):q["rotation"]=[b['rot'][0],b['rot'][1],b['rot'][2]]
            bones.append(q)
        return {"format_version":"1.16.0","minecraft:geometry":[{"description":{"identifier":geo_id,"texture_width":S,"texture_height":S,"visible_bounds_width":5,"visible_bounds_height":5,"visible_bounds_offset":[0,1,0]},"bones":bones}]},im
