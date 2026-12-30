"""Plays the real vanilla player (Mojang's bedrock-samples) with our pack on top, holding an item, and draws it.
Third person: any camera. First person: camera at (0,24,0) of the model looking +z (the body turns round that point with the view, so the camera must be there)."""
import json,math,sys,re;from pathlib import Path;import numpy as np;from PIL import Image
sys.path.insert(0,str(Path(__file__).parent))
from jc import load;from molang import ev,Env;import raster
V=Path('/home/claude/mojang/bedrock-samples/resource_pack');SRC=Path('resource_pack')
def rot(r):
    x,y,z=(math.radians(v) for v in(-r[0],-r[1],r[2]));cx,sx,cy,sy,cz,sz=math.cos(x),math.sin(x),math.cos(y),math.sin(y),math.cos(z),math.sin(z)
    return np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])
FL=np.array([-1.,1,1])
def euler(M,near=(0,0,0)):
    """rotation (x,y,z) with rot()==M, nearest to near."""
    y=math.asin(max(-1,min(1,-M[2,0])))
    if abs(M[2,0])<.999999: x=math.atan2(M[2,1],M[2,2]);z=math.atan2(M[1,0],M[0,0])
    else: x=math.atan2(-M[1,2],M[1,1]);z=0.
    a=np.degrees([-x,-y,z]);best=None
    for c in(a,np.array([a[0]+180,180-a[1],a[2]+180])):
        c=np.array([v+360*round((n-v)/360) for v,n in zip(c,near)]);d=np.abs(c-near).sum()
        if best is None or d<best[0]:best=(d,c)
    return best[1]
FACES={"up":((-1,1,-1),(1,0,0),(0,0,1)),"east":((-1,1,1),(0,0,-1),(0,-1,0)),"west":((1,1,-1),(0,0,1),(0,-1,0)),
 "down":((1,-1,-1),(-1,0,0),(0,0,1)),"south":((-1,1,1),(1,0,0),(0,-1,0)),"north":((1,1,-1),(-1,0,0),(0,-1,0))}
def box_uv(c):
    (u,v),(w,h,d)=c["uv"],[math.floor(s) for s in c["size"]]
    return {"north":(u+d,v+d,w,h),"south":(u+2*d+w,v+d,w,h),"east":(u,v+d,d,h),"west":(u+d+w,v+d,d,h),"up":(u+d,v,w,d),"down":(u+d+w,v+d,w,-d)}
def cube_quads(c,ti,em=False):
    """quads in bone space, relative to file origin, x flipped"""
    g=c.get("inflate",0);half=np.array([(s+2*g)/2 for s in c["size"]]);mid=FL*[o+s/2 for o,s in zip(c["origin"],c["size"])];R=np.eye(3)
    if c.get("rotation"):
        R=rot(c["rotation"]);cp=FL*c["pivot"] if "pivot" in c else mid;mid=cp+R@(mid-cp)
    uv=box_uv(c) if isinstance(c["uv"],list) else {f:(*o["uv"],*o["uv_size"]) for f,o in c["uv"].items()};out=[]
    for f,(u,v,w,h) in uv.items():
        a,e,r=(np.array(k)*half for k in FACES[f]);out.append((mid+R@a,R@e*2,R@r*2,(u,v,w,h),ti,em))
    return out
def mesh_quads(tm,im,ti):
    """a texture_meshes entry: pixel (x,y) is the cube (x..x+1, 0..1, y..y+1) moved by -local_pivot, turned, moved to position."""
    lp=np.array(tm.get("local_pivot",(0,0,0)),float);pos=np.array(tm.get("position",(0,0,0)),float);R=rot(tm.get("rotation",(0,0,0)));a=np.asarray(im.convert('RGBA'))[...,3]>25;H,W=a.shape;out=[]
    on=lambda x,y:0<=x<W and 0<=y<H and a[y,x]
    for y in range(H):
        for x in range(W):
            if not on(x,y):continue
            F={"up","down"}|{k for k,i,j in(("east",1,0),("west",-1,0),("north",0,-1),("south",0,1)) if not on(x+i,y+j)}
            for q in cube_quads({"origin":[x-lp[0],-lp[1],y-lp[2]],"size":[1,1,1],"uv":{f:{"uv":[x,y],"uv_size":[1,1]} for f in F}},ti):
                out.append((R@q[0]+FL*pos,R@q[1],R@q[2],q[3],q[4],q[5]))
    return out
class Geo:
    def __init__(s,g,texs,mainti=0,em=()):
        s.b={};s.q={}
        for b in g["bones"]:
            n=b["name"].lower();s.b[n]=dict(parent=(b.get("parent") or '').lower() or None,pivot=np.array(b.get("pivot",(0,0,0)),float),rotation=np.array(b.get("rotation",(0,0,0)),float),binding=b.get("binding"))
            qs=[]
            for c in b.get("cubes",[]): qs+=cube_quads(c,mainti,n in em)
            for t in b.get("texture_meshes",[]): qs+=mesh_quads(t,texs[mainti],mainti)
            s.q[n]=qs
    def place(s,pose,root=None):
        """matrices per bone. root: (M,T) for bound bones"""
        done={}
        def pl(n):
            if n in done:return done[n]
            b=s.b[n];p=pose.get(n,{});par=b["parent"] if b["parent"] in s.b else None
            if par: M,T=pl(par);base=FL*s.b[par]["pivot"]
            elif root is not None and b["binding"]: M,T=root;base=np.zeros(3)
            else: M,T=np.eye(3),np.zeros(3);base=np.zeros(3)
            r=b["rotation"]+np.array(p.get("rotation",(0,0,0)));sc=np.array(p.get("scale",(1,1,1)),float)
            done[n]=(M@rot(r)@np.diag(np.maximum(sc,1e-4)),M@(FL*b["pivot"]-base+FL*np.array(p.get("position",(0,0,0))))+T);return done[n]
        for n in s.b:pl(n)
        return done
def chan(ch,e,t,cur,scale=False):
    one=lambda v:[ev(c,e,cur[i]) for i,c in enumerate(v if isinstance(v,list) else [v]*3)]
    if not isinstance(ch,dict):return one(ch)
    ks=sorted(ch,key=float);ts=[float(k) for k in ks]
    val=lambda i,sd="post":(lambda k:one(k.get(sd,k.get("post"))) if isinstance(k,dict) else one(k))(ch[ks[i]])
    sm=lambda i:isinstance(ch[ks[i]],dict) and ch[ks[i]].get("lerp_mode")=="catmullrom"
    if t<=ts[0]:return val(0)
    if t>=ts[-1]:return val(-1)
    i=next(i for i in range(len(ts)-1) if t<=ts[i+1]);f=(t-ts[i])/(ts[i+1]-ts[i]);b,c=val(i),val(i+1,"pre")
    if not(sm(i) or sm(i+1)):return [x+(y-x)*f for x,y in zip(b,c)]
    a,d=val(max(i-1,0)),val(min(i+2,len(ts)-1))
    return [.5*(2*q+(r-p)*f+(2*p-5*q+4*r-s)*f*f+(3*q-p-3*r+s)*f**3) for p,q,r,s in zip(a,b,c,d)]
def apply(an,w,e,pose,t):
    if "anim_time_update" in an:t=ev(an["anim_time_update"],e)
    n=an.get("animation_length")
    if n:t=t%n if an.get("loop") is True else min(t,n)
    e["query.anim_time"]=t;ov=an.get("override_previous_animation") is True
    for b,cs in an.get("bones",{}).items():
        p=pose.setdefault(b.lower(),{"rotation":[0.]*3,"position":[0.]*3,"scale":[1.]*3})
        if ov and w>0:p.update(rotation=[0.]*3,position=[0.]*3)
        for k,ch in cs.items():
            if k not in p:continue
            v=chan(ch,e,t,p[k]);p[k]=[a*(1+(b_-1)*w) if k=="scale" else a+b_*w for a,b_ in zip(p[k],v)]
def anims(*dirs):
    out={}
    for d in dirs:
        for f in sorted(Path(d).glob('animations/*.json')):
            try:out.update(load(f).get('animations',{}))
            except Exception as x:print('skip',f,x)
    return out
def ctrls(*dirs):
    out={}
    for d in dirs:
        for f in sorted(Path(d).glob('animation_controllers/*.json')):out.update(load(f).get('animation_controllers',{}))
    return out
_c={}
def vanilla():
    if not _c:_c.update(a=anims(V),c=ctrls(V),p=load(V/'entity/player.entity.json')["minecraft:client_entity"]["description"],r=load(V/'render_controllers/player.render_controllers.json')["render_controllers"],g=load(V/'models/entity/humanoid.custom.geo.json')["minecraft:geometry"][0])
    return _c
class Player:
    """packs: resource packs applied over vanilla, later ones win (as in the game: same id replaces)."""
    def __init__(s,item,packs=(SRC,),tags=()):
        v=vanilla();s.a=dict(v['a']);s.ct=dict(v['c']);s.rc=dict(v['r'])
        for p in packs:
            s.a.update(anims(p));s.ct.update(ctrls(p))
            for f in Path(p).glob('render_controllers/*.json'):s.rc.update(load(f)["render_controllers"])
        s.d=v['p'];s.item=item;s.tags=set(tags);s.st={};s.e=Env()
        s.tex=[Image.open(V/'textures/entity/steve.png').convert('RGBA')]
        s.geo=Geo(v['g'],s.tex,0);s.at=None
        for p in reversed([Path(p) for p in packs]):
            for f in sorted(p.glob('attachables/*.json')):
                d=load(f)["minecraft:attachable"]["description"]
                if d["identifier"]==item:s.at=d;s.atp=p;break
            if s.at:break
        if s.at:
            t=s.at["textures"]["default"]
            f=next(q for q in [Path(p)/(t+'.png') for p in reversed(packs)]+[V/(t+'.png')] if q.exists());s.tex.append(Image.open(f).convert('RGBA'))
            gid=s.at["geometry"]["default"];g=None
            for p in [*reversed(packs),V]:
                for f in Path(p).glob('models/entity/*.json'):
                    if gid+'"' in f.read_text(errors='ignore'):
                        for q in load(f).get("minecraft:geometry",[]):
                            if q["description"]["identifier"]==gid:g=q
                if g:break
            em=[b["name"].lower() for b in g["bones"] if b["name"].lower().startswith("glow")]
            s.ag=Geo(g,s.tex,1,em);s.ae=Env();s.ae.owner=s.e;s.ast={}
            for l in s.at.get("scripts",{}).get("initialize",[]):ev(l,s.ae)
        m=max(max(i.size) for i in s.tex);s.texs=np.zeros((len(s.tex),m,m,4))
        for i,im in enumerate(s.tex):a=np.asarray(im)/255.;s.texs[i,:a.shape[0],:a.shape[1]]=a
        for l in s.d["scripts"]["initialize"]:ev(l,s.e)
    def ctrl(s,name,w,pose,e,an,store,t):
        c=s.ct[name];q=store.setdefault(name,dict(s=c.get("initial_state","default"),t=t,p=None));
        for tr in c["states"][q["s"]].get("transitions",[]):
            (to,co),=tr.items()
            if ev(co,e):q.update(p=(q["s"],t),s=to,t=t);break
        now=c["states"][q["s"]]
        for a in now.get("animations",[]):
            k,x=next(iter(a.items())) if isinstance(a,dict) else (a,1.0);w2=w*ev(x,e)
            if w2:s.play(an[k],w2,pose,e,an,store,t-0)
    def play(s,full,w,pose,e,an,store,t):
        if full in s.ct:s.ctrl(full,w,pose,e,an,store,t)
        elif full in s.a:apply(s.a[full],w,e,pose,t)
    def step(s,t,dt=.05,first=False,attack=0.,use=None,use_max=72000.,walk=0.,sneak=0.,look=(0.,0.),dist=0.):
        """attack 0..1; use: seconds the item has been in use, or None."""
        e=s.e;tick=20
        left=(use_max-use)*tick if use is not None else 0.
        su=min(1.,use/.2) if use is not None else 0.
        e.update({"query.life_time":t,"query.delta_time":dt,"query.is_alive":1.,"query.is_on_ground":1.,"query.frame_alpha":1.,"query.modified_move_speed":walk,"query.modified_distance_moved":dist,"query.walk_distance":dist*.4,"query.is_sneaking":sneak,
          "query.target_x_rotation":look[0],"query.target_y_rotation":look[1],"variable.attack_time":attack,"variable.gliding_speed_value":1.,"variable.is_holding_right":1.,"variable.is_holding_left":0.,"variable.is_first_person":float(first),"variable.is_paperdoll":0.,"variable.map_face_icon":0.,
          "variable.player_x_rotation":0.,"variable.is_using_vr":0.,"variable.bob_animation":1.,"variable.player_arm_height":1.,"context.player_offhand_arm_height":1.,"variable.short_arm_offset_right":0.,"variable.short_arm_offset_left":0.,"variable.swim_amount":0.,
          "variable.is_brandishing_spear":0.,"variable.is_holding_spyglass":0.,"variable.is_tooting_goat_horn":0.,"variable.is_using_brush":0.,"variable.damage_nearby_mobs":0.,"variable.use_item_startup_progress":su,"variable.use_item_interval_progress":(abs(math.sin(use*12)) if use is not None and su>=1 else 0.),
          "query.main_hand_item_use_duration":left,"query.main_hand_item_max_duration":use_max*tick,"query.get_equipped_item_name":lambda *a:'' if a and a[0] in(1.,'off_hand') else s.item.split(':')[-1],
          "query.is_item_name_any":lambda sl,*n:float(s.item in n),"query.equipped_item_any_tag":lambda sl,*n:float(bool(s.tags&set(n))),"query.get_default_bone_pivot":lambda b,i:float(s.geo.b[b]["pivot"][int(i)])})
        for l in s.d["scripts"]["pre_animation"]:
            if l.startswith("(v.melee_spear_equipped)"):break
            ev(l,e)
        pose={}
        for a in s.d["scripts"]["animate"]:s.play(s.d["animations"][a],1.,pose,e,s.d["animations"],s.st,t)
        if first:
            r=pose.setdefault("body",{"rotation":[0.]*3,"position":[0.]*3,"scale":[1.]*3})
        s.pose=pose;s.M=s.geo.place(pose);q=[]
        rc=s.rc["controller.render.player.first_person" if first else "controller.render.player.third_person"];vis={}
        e.setdefault("variable.helmet_layer_visible",1.)
        for pv in rc["part_visibility"]:
            for k,x in pv.items():
                b=ev(x,e) if isinstance(x,str) else float(x)
                for n in s.geo.b:
                    if k=="*" or k.lower()==n:vis[n]=b
        for n,qs in s.geo.q.items():
            if vis.get(n,1) and qs:q+=s._x(qs,s.M[n],s.geo.b[n]["pivot"])
        if s.at:
            ae=s.ae
            for k,x in e.items():
                if k.startswith("query."):ae[k]=x
            ae.update({"context.is_first_person":float(first),"context.item_slot":"main_hand","query.item_slot_to_bone_name":lambda *a:"rightitem"})
            sc=s.at["scripts"]
            for l in sc.get("pre_animation",[]):ev(l,ae)
            ap={}
            for a in sc["animate"]:
                k,x=next(iter(a.items())) if isinstance(a,dict) else (a,1.0);w=ev(x,ae)
                if w:s.play(s.at["animations"][k],w,ap,ae,s.at["animations"],s.ast,t)
            s.apose=ap;M,T=s.M["rightitem"];root=(M,T-M@np.array([0,24.,0]));s.AM=s.ag.place(ap,root)
            for n,qs in s.ag.q.items():
                if qs:q+=s._x(qs,s.AM[n],s.ag.b[n]["pivot"])
        s.q=q;return q
    @staticmethod
    def _x(qs,MT,piv):
        M,T=MT;p=FL*piv;return [(M@(o-p)+T,M@a,M@b,uv,ti,em) for o,a,b,uv,ti,em in qs]
    def shot(s,view=(1,-.12,1.6),W=300,H=380,centre=(0,19,0),span=52,**k):
        """view: direction the camera looks. The player faces -z, so (0,0,1) sees the face."""
        d=np.array(view,float);d/=np.linalg.norm(d);dist=140.;c=np.array(centre,float)
        return raster.draw(s.q,s.texs,c-d*dist,d,persp=2*math.degrees(math.atan(span/2/dist)),W=W,H=H,**k)
    def fp(s,W=480,H=300,fov=70,**k):
        im=raster.draw(s.q,s.texs,(0,24,0),(0,0,1),persp=fov,W=W,H=H,**k)
        from PIL import ImageDraw;d=ImageDraw.Draw(im);x,y=W//2,H//2;d.line((x-5,y,x+5,y),fill=(235,)*3);d.line((x,y-5,x,y+5),fill=(235,)*3);return im
