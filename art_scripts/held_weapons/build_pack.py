"""Writes the staging resource pack weapons_v1/pack: models, attachables, their animations, and the overrides of four of the game's own player animations.
Run: python3 build_pack.py"""
import json,math,shutil,sys;from pathlib import Path;import numpy as np;from PIL import Image
from sim import rot,euler,FL,Player,SRC,V,vanilla;from posekit import *;import scythe_pose as S;from scythe_pose import view,fparm;from models3d import M as MODELS
OUT=Path('weapons_v1/pack/resource_pack');NS='mcrpg'
R_=lambda a,n=2:[round(float(x),n)+0. for x in a]
def J(p,d):p=OUT/p;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(d,indent=1),encoding='utf8')
# ------------------------------------------------------------------ who holds what
SCYTHES=['wooden_scythe','stone_scythe','copper_scythe','scythe','golden_scythe','diamond_scythe','netherite_scythe','harvest_scythe','wardens_rib']
DAGGERS=['wooden_dagger','stone_dagger','copper_dagger','dagger','golden_dagger','diamond_dagger','netherite_dagger']
WANDS=[k for k in MODELS if k.startswith('wand')];SCEPTRES=[k for k in MODELS if k.startswith('sceptre')];STAFFS=[k for k in MODELS if k not in WANDS+SCEPTRES]
KINDS={'wand':WANDS,'sceptre':SCEPTRES,'staff':STAFFS,'guitar':['guitar'],'flute':['flute'],'drum':['drum'],'harp':['harp'],'horn':['horn'],'book':['evoker_grimoire'],'censer':['plague_censer'],'bell':['sanctified_bell'],'blade':[]}
TAGS={**{k:'two_handed' for k in SCYTHES},**{k:'reverse_grip' for k in DAGGERS},**{i:'cast_'+k for k,L in KINDS.items() for i in L}}
KIND_NO={k:i+1 for i,k in enumerate(KINDS)}
tag=lambda t:f"query.equipped_item_any_tag('slot.weapon.mainhand', '{NS}:{t}')"
TWO=f"({tag('two_handed')} && !query.is_swimming && !query.is_gliding && !query.is_crawling && !query.is_sleeping)";DAG=tag('reverse_grip')
CASTER="("+f"query.equipped_item_any_tag('slot.weapon.mainhand', "+", ".join(f"'{NS}:cast_{k}'" for k in KINDS)+"))"
# ------------------------------------------------------------------ player poses of the vanilla idle, to hang things from
def bones(arm_r,first):
    """matrix of the right item for the vanilla pose (third person: arm turned by arm_r; first person: the fixed hand)"""
    from sim import Geo;g=G
    if first:
        P=Player('',());P.step(0,first=True);P.e['query.life_time']=0;return P.M['rightitem']
    return g.place({"rightarm":{"rotation":arm_r}})['rightitem']
FP_ITEM=bones(None,True);VAN_ARM=(-18,0,3)
HAND1=np.array([0,-2.,0])                   # the same in first person, where the game already moves the item 1 back
HAND=np.array([0,-2.,-1])                    # file offset from the item pivot (y 15) down to the middle of the fist
def hang(MT,point,W):
    """held position and pose rotation so that the grip is at the world point with world matrix W"""
    m,T=MT;p=FL*(m.T@(point-T));return p+np.array([0,24,0]),euler(m.T@W)
# ------------------------------------------------------------------ icon meshes
def icon_mesh(grip,head,tex='default'):
    """texture_meshes entry: the icon's direction `head` (x right, y down) ends up along -z, what is clockwise of it along -y, the grip pixel at 0"""
    h=np.array(head,float);h/=np.linalg.norm(h);s=np.array([-h[1],h[0]]);a=FL*np.array([h[0],0,h[1]]);b=FL*np.array([s[0],0,s[1]])
    A=frame(a,b,np.cross(a,b));B=frame(np.array([0,0,-1.]),np.array([0,-1.,0]),np.array([-1.,0,0]));r=euler(B@A.T)
    return {"local_pivot":[grip[0],.5,grip[1]],"rotation":R_(r,3),"use_pixel_depth":False,"texture":tex}
VOXELS=False                                 # John, Dec 24: "make the new 3d models Minecraft like the spear and the scythe". True builds the cube models instead
from pixel_long import long
def icon_geo(gid,mesh,size=16):
    return {"format_version":"1.16.0","minecraft:geometry":[{"description":{"identifier":gid,"texture_width":size,"texture_height":size,"visible_bounds_width":5,"visible_bounds_height":5,"visible_bounds_offset":[0,1,0]},"bones":[{"name":"held","binding":"q.item_slot_to_bone_name(c.item_slot)","pivot":[0,0,0]},{"name":"pose","parent":"held","pivot":[0,0,0]},{"name":"twirl","parent":"pose","pivot":[0,0,0]},{"name":"model","parent":"twirl","pivot":[0,0,0],"texture_meshes":[mesh]}]}]}
ICON={ # kind: grip pixel, direction in the icon that is "up" (away from the hand)
 'dagger':((5.2,11.8),(1,-1)),'guitar':((5.5,12.5),(1,-1)),'flute':((8,8),(1,-1)),'horn':((7.5,10),(1,-1)),'drum':((8,10.5),(0,-1)),'harp':((3.2,9),(0,-1)),'evoker_grimoire':((8,9),(0,-1)),'plague_censer':((8,2),(0,-1)),'sanctified_bell':((8,3),(0,-1))}
# ------------------------------------------------------------------ casting: hold and cast poses. d = where the head points, b = where the art's front (3D) or the icon's right side points
D=lambda *a:U(np.array(a,float))
IDLE=G.place({"rightarm":{"rotation":VAN_ARM}})['rightitem']
def fist(MT):m,T=MT;return T+m@(FL*HAND)
CAST={
# hold third (d,b,offset) | cast third: right arm, left arm, d, b, offset | hold first: point, d, b | cast first: point, d, b | size
'wand':dict(ht=(D(0,.72,-.7),D(0,.7,.72)),r=(4,16),l=None,ct=(D(-.05,.86,-.5),D(0,.5,.86)),hf=((10.5,-8.8,14),D(-.5,.8,.3),None),cf=((9,-7.4,15.5),D(-.34,.9,.24),None),size=.9),
'sceptre':dict(ht=(D(0,.78,-.62),D(0,.62,.78)),r=(16,46),l=(-24,-18),ct=(D(0,1,-.12),D(0,.1,1)),hf=((11,-9.6,15.5),D(-.46,.82,.3),None),cf=((8.6,-9,18),D(-.24,.95,.2),None),size=.9),
'staff':dict(ht=(D(0,1,-.1),D(0,.1,1)),r=(-27,8),l=(40,-32),ct=None,hf=((13.6,-11.5,17),D(-.36,.9,.22),None),cf=((10,-11.5,20),D(-.2,.95,.25),None),size=.85),
'guitar':dict(ht=(D(-.1,.75,-.65),D(0,-.6,-.7)),r=(-4,-50),l=(-28,-22),ct=(D(-13.4,4.2,-1.2),D(-.3,-.95,.05)),hf=((9,-8.5,15),D(-.25,.75,.5),D(-.6,-.5,.3)),cf=((5,-9.6,15),D(-.95,.24,.12),D(-.34,-.93,.1)),size=1.15),
'flute':dict(ht=(D(0,.6,-.8),D(0,-.8,-.6)),r=(42,20),l=(47,19),ct=(D(1,.03,-.12),D(0,-1,0)),hf=((8.5,-7.5,14),D(-.3,.75,.5),D(0,-.5,.8)),cf=((4.5,-5.6,11.5),D(.97,-.06,.2),D(0,-1,0)),size=.95),
'drum':dict(ht=(D(0,1,-.05),D(0,0,-1)),r=(-28,-46),l=(18,-34),ct=(D(0,.96,-.25),D(1,0,0)),hf=((9.5,-8,15),D(-.05,1,.1),D(1,0,.3)),cf=((3,-9.6,14.5),D(0,.9,.42),D(1,0,0)),size=1.0),
'harp':dict(ht=(D(0,1,-.1),D(0,0,-1)),r=(6,-38),l=(38,-14),ct=(D(0,1,-.06),D(-.5,0,-.86)),hf=((9.5,-7.5,15),D(-.05,1,.1),D(-.5,0,.85)),cf=((5.5,-7.4,14),D(0,1,.05),D(-.85,0,.5)),size=1.05),
'horn':dict(ht=(D(0,.55,-.83),D(0,-.83,-.55)),r=(-36,12),l=None,ct=(D(.1,.42,-.9),D(.1,-.9,-.42)),hf=((8.5,-7.5,14),D(-.3,.7,.6),D(0,-.6,.7)),cf=((3.4,-6.6,14),D(-.42,.5,.75),D(.75,.55,.05)),size=1.0),
'book':dict(ht=(D(0,.9,-.3),D(.1,.3,.9)),r=(-10,-24),l=(26,-12),ct=(D(0,.9,.42),D(1,0,0)),hf=((9,-7.2,14.5),D(-.1,.95,.25),D(.95,0,.3)),cf=((3.8,-7.6,16),D(0,.75,.66),D(1,0,0)),size=.9,lift=4.5),
'censer':dict(ht=(D(0,1,0),D(0,0,-1)),r=(6,4),l=None,ct=(D(0,1,0),D(1,0,0)),hf=((8.6,-1.8,15),D(0,1,0),D(1,0,.35)),cf=((5.6,1.2,15.5),D(0,1,0),D(1,0,.1)),size=.95),
'bell':dict(ht=(D(0,1,0),D(0,0,-1)),r=(8,34),l=None,ct=(D(0,1,0),D(1,0,0)),hf=((8.6,-2.8,14.5),D(0,1,0),D(1,0,.35)),cf=((5.8,1.8,15),D(0,1,0),D(1,0,.1)),size=.9),
# 0.55.0: sabre, great axe and daggers wind up for a held scroll: the arm goes up and back
'blade':dict(ht=(D(0,.45,-.9),D(0,-.9,-.45)),r=(38,52),l=None,ct=(D(.1,.75,.65),D(0,-.65,.75)),hf=((10.5,-8.8,14),D(-.5,.8,.3),None),cf=((9,-7.4,15.5),D(-.34,.9,.24),None),size=.95)}
T="query.life_time";sn=lambda a,f,p=0:f"math.sin({T} * {f}{f' + {p}' if p else ''}) * {a}"
# what the item does while cast (added to the twirl bone) and what the arms do
LOOP={'wand':dict(rot=[sn(17,760),sn(17,760,90),0],pos=[0,0,0],arm=[sn(5,760),sn(5,760,90),0],arml=None),
 'sceptre':dict(rot=[sn(3,200),0,sn(24,170)],pos=[0,0,sn(-.7,170)],arm=[sn(3,170),0,0],arml=[sn(3,170,60),0,0]),
 'staff':dict(rot=[sn(7,300),sn(7,300,90),0],pos=[0,0,0],arm=[sn(3,300),0,0],arml=[sn(3,300),0,0]),
 'guitar':dict(rot=[0,sn(1.2,860),0],pos=[0,0,0],arm=None,arml=[sn(4,430),0,sn(10,860)]),
 'flute':dict(rot=[sn(3,190),sn(2,140),0],pos=[0,0,0],arm=[sn(2,190),0,0],arml=[sn(2,190,40),0,sn(2,700)]),
 'drum':dict(rot=[sn(2,760),0,0],pos=[0,sn(.25,1520),0],arm=None,arml=[f"-math.abs(math.sin({T} * 760.0)) * 30.0 + 10.0",0,0]),
 'harp':dict(rot=[sn(2,170),0,0],pos=[0,0,0],arm=None,arml=[sn(9,560),sn(7,280),0]),
 'horn':dict(rot=[f"{sn(2.5,1100)} - 4.0",0,0],pos=[0,0,sn(.15,1300)],arm=[f"-5.0 + {sn(2,260)}",0,0],arml=None),
 'book':dict(rot=[sn(5,150),sn(9,110),0],pos=[0,0,sn(-.8,190)],arm=[sn(2,190),0,0],arml=[sn(5,190,50),sn(9,190),0]),
 'censer':dict(rot=[0,sn(30,330),0],pos=[0,0,0],arm=[sn(3,330),sn(5,330),0],arml=None),
 'bell':dict(rot=[0,sn(34,900),0],pos=[0,0,0],arm=[0,sn(6,900),0],arml=None),
 'blade':dict(rot=[0,0,0],pos=[0,0,0],arm=[sn(1.5,1100),0,0],arml=None)}
ARMS={}
def solve():
    out={}
    for k,c in CAST.items():
        d,b=c['ht'];h={}
        h['ht']=hang(IDLE,fist(IDLE),weapon(d,b))
        R=arm(*c['r'],HR);mt=G.place({"rightarm":{"rotation":euler(R,VAN_ARM)}})['rightitem'];L=arm(*c['l'],HL) if c['l'] else None
        if c['ct'] is None:dd=(SR+R@HR)-(SL+L@HL);cd,cb=dd,(0,0,-1.)
        else:cd,cb=c['ct']
        if k=='staff':cb=(0,0,1.)
        h['ct']=hang(mt,fist(mt)+np.array([0,c.get('lift',0),0]),weapon(cd,cb))
        for n in('hf','cf'):
            p,d,b=c[n]
            if b is None:b=(d[1],-d[0],0)              # flat side to the eye, as the picture is drawn
            h[n]=hang(FP_ITEM,view(np.array(p,float)),weapon(view(d)-[0,24,0],view(b)-[0,24,0]))
        # keep the two rotations of a pair on the short way round
        for a,z in(('ht','ct'),('hf','cf')):
            from sim import rot as rr;h[z]=(h[z][0],euler(rr(h[z][1]),h[a][1]))
        ARMS[k]=(euler(R,VAN_ARM),euler(L,(0,0,-3)) if L is not None else None);out[k]=h
    return out
POSES=solve()
# ------------------------------------------------------------------ attachables
mul=lambda e,w:0 if e==0 else f"({e}) * {w}"
def attachable(item,geo,tex,anims,animate,init=(),pre=(),mat=("entity_alphatest","entity_alphatest_glint")):
    J(f'attachables/{item}.json',{"format_version":"1.10.0","minecraft:attachable":{"description":{"identifier":f"{NS}:{item}","materials":{"default":mat[0],"enchanted":mat[1]},"textures":{"default":tex,"enchanted":"textures/misc/enchanted_item_glint"},"geometry":{"default":geo},"animations":anims,"scripts":{"initialize":list(init),"pre_animation":list(pre),"animate":animate},"render_controllers":["controller.render.item_default"]}}})
# A held cast in rounds, the same as main.js: 1.5 s raised, then down and a rest of .6 s, then again from the start (John, Dec 24: "the animation cuts to 85% finished").
# The start of the press is remembered, so it doesn't matter how often a frame runs this.
def rounds(p):return f"variable.{p}since = (query.main_hand_item_use_duration > 0.0) ? ((variable.{p}since ?? -1.0) < 0.0 ? query.life_time : variable.{p}since) : -1.0; variable.{p}up = (variable.{p}since >= 0.0 && math.mod(query.life_time - variable.{p}since, 2.1) < 1.5) ? 1.0 : 0.0;"
RAISE=[*[x.strip()+";" for x in rounds("").split(";") if x.strip()],"variable.raise = math.clamp(variable.raise + (variable.up > 0.0 ? 5.0 : -5.0) * query.delta_time, 0.0, 1.0);","variable.ease = variable.raise * variable.raise * (3.0 - 2.0 * variable.raise);"]
A3,A1="(c.is_first_person ? 0.0 : 1.0)","(c.is_first_person ? 1.0 : 0.0)"
def casters(an):
    for k,h in POSES.items():
        a=f'animation.{NS}.held.{k}';z=CAST[k]['size'];lp=LOOP[k]
        for n,(p,r) in h.items():
            an[f'{a}.{n}']={"loop":True,"bones":{"held":{"position":R_(p)},"pose":{"rotation":R_(r)}}}
        an[f'{a}.loop']={"loop":True,"bones":{"twirl":{"rotation":lp['rot'],"position":lp['pos']}}}
        an[f'{a}.size']={"loop":True,"bones":{"twirl":{"scale":z}}}
    # the living parts of the 3D heads: a slow float at rest, fast while casting
    sp="variable.spin"
    an[f'animation.{NS}.held.glow']={"loop":True,"bones":{"glow_gem":{"rotation":[0,sp,0],"position":[0,"math.sin(query.life_time * 120.0) * 0.35 + variable.ease * 0.6",0]},"glow_star":{"rotation":[0,sp,0]},"glow_sun":{"rotation":[0,0,sp]},
       "glow_bolt":{"rotation":[0,f"math.sin({sp} * 2.0) * 12.0",0],"scale":["1.0 + math.sin(query.life_time * 900.0) * 0.04 * (1.0 + variable.ease)"]*3},
       "glow_fire":{"rotation":[0,"math.sin(query.life_time * 260.0) * 6.0","math.sin(query.life_time * 330.0) * 3.0"],"scale":["1.0 + math.sin(query.life_time * 700.0) * 0.05","1.0 + math.sin(query.life_time * 540.0) * 0.10 + variable.ease * 0.22","1.0 + math.sin(query.life_time * 610.0 + 60.0) * 0.05"]}}}
    an[f'animation.{NS}.held.crystals']={"loop":True,"bones":{"glow_gem":{"scale":["1.0 + variable.ease * (0.06 + math.sin(query.life_time * 800.0) * 0.03)"]*3}}}
    for k,L in KINDS.items():
        a=f'animation.{NS}.held.{k}';A={"hold_third":a+'.ht',"cast_third":a+'.ct',"hold_first":a+'.hf',"cast_first":a+'.cf',"loop":a+'.loop',"size":a+'.size'}
        W=["size",{"hold_third":f"{A3} * (1.0 - variable.ease)"},{"cast_third":f"{A3} * variable.ease"},{"hold_first":f"{A1} * (1.0 - variable.ease)"},{"cast_first":f"{A1} * variable.ease"},{"loop":"variable.ease"}]
        for i in L:
            if i in MODELS and not VOXELS:
                t=OUT/f'textures/entity/held/{i}.png';t.parent.mkdir(parents=True,exist_ok=True);long(i).save(t);g_={'wand':14.5,'sceptre':17,'staff':18.5}[k]
                gid=f'geometry.{NS}.held.{k}';J(f'models/entity/held_{k}.geo.json',icon_geo(gid,icon_mesh((g_,g_),(-1,-1)),32));attachable(i,gid,f'textures/entity/held/{i}',A,W,['variable.raise = 0.0;','variable.since = -1.0;','variable.up = 0.0;','variable.ease = 0.0;'],RAISE)
            elif i in MODELS:
                v=MODELS[i]();g,im=v.build(f'geometry.{NS}.held.{i}');J(f'models/entity/held_{i}.geo.json',g);t=OUT/f'textures/entity/held/{i}.png';t.parent.mkdir(parents=True,exist_ok=True)
                fixed=i in('wand_amethyst','sceptre_amethyst');glow=[b for b in v.b if b.startswith(('glow','gem'))]
                gl(v,g,im);im.save(t);an_='animation.'+NS+'.held.'+('crystals' if fixed else 'glow')
                attachable(i,f'geometry.{NS}.held.{i}',f'textures/entity/held/{i}',{**A,"living":an_},W+["living"],["variable.raise = 0.0;","variable.since = -1.0;","variable.up = 0.0;","variable.ease = 0.0;","variable.spin = 0.0;"],RAISE+["variable.spin = math.mod(variable.spin + query.delta_time * (40.0 + 500.0 * variable.ease), 360.0);"],("entity_emissive_alpha","entity_alphatest_glint"))
            else:
                J(f'models/entity/held_{i}.geo.json',icon_geo(f'geometry.{NS}.held.{i}',icon_mesh(*ICON[i])))
                attachable(i,f'geometry.{NS}.held.{i}',f'textures/items/{NS}_{i}',A,W,["variable.raise = 0.0;","variable.since = -1.0;","variable.up = 0.0;","variable.ease = 0.0;"],RAISE)
# ------------------------------------------------------------------ scythe
TIMES=[0,.05,.10,.14,.17,.21,.25,.29,.33,.37,.41,.45,.49,.53,.58,.64,.70,.76,.82,.88,.94,1]
def scythe_data():
    out={'third':[],'first':[]};near={}
    def E(k,M_):near[k]=euler(M_,near.get(k,(0,0,0)));return near[k]
    for t in TIMES:
        s=S.third(smooth(S.SW,t));out['third'].append(dict(body=(0,s['body'][1],0),waist=(s['body'][0],0,s['body'][2]),head=(0,-s['body'][1],0),R=E('R',s['R']),L=E('L',s['L']),lean=E('l',s['lean'])))
    for t in TIMES:
        s=S.first(smooth(S.FS,t));out['first'].append(dict(R=E('R1',s['R']),L=E('L1',s['L']),pr=s['pr'],pl=s['pl'],lean=E('l1',s['lean'])))
    def rel(p,q0):return {k:(euler(rot(v),q0[k]) if k in('R','L','lean') else v) for k,v in p.items()}
    # the last key must be the first pose again, also as numbers
    s=S.third(S.CHAN);c3=dict(body=(0,s['body'][1],0),waist=(s['body'][0],0,s['body'][2]),head=(0,-s['body'][1],0),R=euler(s['R'],out['third'][0]['R']),L=euler(s['L'],out['third'][0]['L']),lean=euler(s['lean'],out['third'][0]['lean']))
    s=S.first(S.FC);c1=dict(R=euler(s['R'],out['first'][0]['R']),L=euler(s['L'],out['first'][0]['L']),pr=s['pr'],pl=s['pl'],lean=euler(s['lean'],out['first'][0]['lean']))
    return out,c3,c1
TIMES=[WS(t) for t in TIMES];SC,SC3,SC1=scythe_data()
def gl(v,g,im):
    """the living parts shine in the dark: their pixels get the low alpha that John's own mobs use for it (24)"""
    if v.item in('sceptre_golden','wand_storm') and False:return
    for b in g["minecraft:geometry"][0]["bones"]:
        if b["name"].startswith(('glow','gem')):
            for c in b["cubes"]:
                for u in c["uv"].values():
                    (x,y),(w,h)=u["uv"],u["uv_size"]
                    for i in range(w):
                        for j in range(h):q=im.getpixel((x+i,y+j));im.putpixel((x+i,y+j),q[:3]+(24,))
KT=[f'{t:.4g}' if t not in(0,1) else f'{t}.0' for t in TIMES]
def scythe(an):
    p=["variable.swing = c.owning_entity->v.attack_time;","variable.swinging = (variable.swing > 0.0 && variable.swing < 1.0) ? 1.0 : 0.0;"]+RAISE
    a=f'animation.{NS}.scythe';held=lambda v='third':{"position":R_(np.array([0,24,0])+(HAND if v=='third' else HAND1))};mesh={"position":[0,0,-27.577]}
    for v,c in(('third',SC3),('first',SC1)):
        q=SC[v];an[f'{a}.hold_{v}']={"loop":True,"bones":{"held":held(v),"lean":{"rotation":R_(q[0]['lean'])},"mesh":mesh}}
        l=R_(c['lean']);an[f'{a}.channel_{v}']={"loop":True,"bones":{"held":held(v),"lean":{"rotation":l},"mesh":mesh}}
        an[f'{a}.swing_{v}']={"loop":True,"animation_length":1.0,"anim_time_update":"variable.swing","bones":{"held":held(v),"lean":{"rotation":{k:R_(x['lean']) for k,x in zip(KT,q)}},"mesh":mesh}}
    n={x:f'{a}.{x}' for x in('hold_third','hold_first','channel_third','channel_first','swing_third','swing_first')}
    w=[{"hold_third":f"{A3} * (1.0 - variable.swinging) * (1.0 - variable.ease)"},{"hold_first":f"{A1} * (1.0 - variable.swinging) * (1.0 - variable.ease)"},{"channel_third":f"{A3} * (1.0 - variable.swinging) * variable.ease"},{"channel_first":f"{A1} * (1.0 - variable.swinging) * variable.ease"},{"swing_third":f"{A3} * variable.swinging"},{"swing_first":f"{A1} * variable.swinging"}]
    for i in SCYTHES:attachable(i,f'geometry.{NS}.held_long',f'textures/entity/scythe/{i}',n,w,["variable.swing = 0.0;","variable.swinging = 0.0;","variable.raise = 0.0;","variable.since = -1.0;","variable.up = 0.0;","variable.ease = 0.0;"],p)
# ------------------------------------------------------------------ dagger, held backwards
# third person keys: time, body yaw, waist pitch, right arm azimuth and elevation, palm turned down (degrees), twirl
DK=[(0,0,0,0,-72,0,0),(.16,-30,0,64,-4,70,45),(.23,-22,3,50,-6,88,52),(.36,14,6,-14,-10,92,55),(.46,30,5,-44,-12,92,55),(.60,26,2,-46,-26,70,130),(.80,8,0,-14,-52,20,290),(1,0,0,0,-72,0,360)]
DK=[(WD(k[0]),)+tuple(k[1:]) for k in DK];DT=[WD(t) for t in[0,.05,.10,.14,.18,.22,.26,.30,.34,.38,.42,.46,.52,.58,.66,.74,.82,.90,1]]
DKT=[f'{t:.4g}' if t not in(0,1) else f'{t}.0' for t in DT]
a_=math.radians(24);LEAN_T=frame(np.array([1.,0,0]),np.array([1.,0,0]),np.array([1.,0,0]))
DAG_LEAN=weapon((0,math.sin(a_),math.cos(a_)),(0,-math.cos(a_),math.sin(a_)))       # in the arm: blade back along the forearm, edge away from it
# first person keys: time, fist (right, up, ahead), blade direction, edge direction, twirl
FD0=((8.4,-3.6,14.5),(-.66,-.5,.5),(-.5,.3,.8),0)
FDK=[(0,)+FD0,(.15,(13.5,-2.6,11.5),(-.45,.12,.88),(-.6,.55,-.3),0),(.22,(11.5,-2.8,13),(-.6,.05,.8),(-.3,.62,-.2),0),(.35,(2.5,-3.4,16),(-.95,-.02,.32),(.1,.6,.8),0),(.46,(-7.5,-4.4,13.5),(-.93,-.12,-.3),(-.1,.55,.8),-8),(.60,(-6,-8.5,12.5),(-.8,-.3,.4),(-.3,.4,.8),-90),(.80,(4.5,-6.4,13.8),(-.7,-.45,.5),(-.45,.35,.8),-290),(1,)+FD0[:3]+(-360,)]
FDK=[(WD(k[0]),)+tuple(k[1:]) for k in FDK]
FD0R=np.array([14.,-20,3])
def dagger_data():
    th=[];fi=[];nr=VAN_ARM;n2=(0,0,0);n3=(0,0,0);base=euler(DAG_LEAN)
    for t in DT:
        k=smooth([(x[0],x[1:]) for x in DK],t);R=arm(k[2],k[3],HR);nr=euler(R,nr);w=min(1,t*9)*min(1,(1-t)*5) ;th.append(dict(yaw=k[0],pitch=k[1],R=nr,roll=k[4],spin=k[5],w=w*w*(3-2*w)))
    for t in DT:
        k=smooth([(x[0],np.concatenate([x[1],x[2],x[3],[x[4]]])) for x in FDK],t);h,d,b=k[:3],U(k[3:6]),k[6:9]
        R,sr=fparm(h,np.array([9.8+.5*h[0],-20,3]),HR);n2=euler(R,n2);W=weapon(view(d)-[0,24,0],view(b)-[0,24,0]);n3=euler(R.T@W,n3);fi.append(dict(R=n2,pr=FL*(sr-SR),lean=n3,spin=k[9]))
    return th,fi,base
DA3,DA1,DBASE=dagger_data()
def dagger(an):
    a=f'animation.{NS}.dagger';J('models/entity/held_dagger.geo.json',{"format_version":"1.16.0","minecraft:geometry":[{"description":{"identifier":f"geometry.{NS}.held_dagger","texture_width":16,"texture_height":16,"visible_bounds_width":4,"visible_bounds_height":4,"visible_bounds_offset":[0,1,0]},"bones":[{"name":"held","binding":"q.item_slot_to_bone_name(c.item_slot)","pivot":[0,0,0]},{"name":"roll","parent":"held","pivot":[0,0,0]},{"name":"lean","parent":"roll","pivot":[0,0,0]},{"name":"spin","parent":"lean","pivot":[0,0,0]},{"name":"mesh","parent":"spin","pivot":[0,0,0],"texture_meshes":[icon_mesh(*ICON['dagger'])]}]}]})
    held={"position":R_(np.array([0,24,0])+HAND)};held1={"position":R_(np.array([0,24,0])+HAND1)}
    an[a+'.hold_third']={"loop":True,"bones":{"held":held,"lean":{"rotation":R_(DBASE)}}}
    an[a+'.hold_first']={"loop":True,"bones":{"held":held1,"lean":{"rotation":R_(DA1[0]['lean'])}}}
    an[a+'.swing_third']={"loop":True,"animation_length":1.0,"anim_time_update":"variable.swing","bones":{"held":held,"roll":{"rotation":{k:[0,round(x['roll'],2),0] for k,x in zip(DKT,DA3)}},"lean":{"rotation":R_(DBASE)},"spin":{"rotation":{k:[round(x['spin'],2),0,0] for k,x in zip(DKT,DA3)}}}}
    an[a+'.swing_first']={"loop":True,"animation_length":1.0,"anim_time_update":"variable.swing","bones":{"held":held1,"lean":{"rotation":{k:R_(x['lean']) for k,x in zip(DKT,DA1)}},"spin":{"rotation":{k:[round(x['spin'],2),0,0] for k,x in zip(DKT,DA1)}}}}
    an[a+'.draw']={"loop":True,"bones":{"spin":{"rotation":["-360.0 * math.pow(1.0 - variable.draw, 2.0)",0,0]}}}
    n={x:f'{a}.{x}' for x in('hold_third','hold_first','swing_third','swing_first','draw')}
    w=[{"hold_third":f"{A3} * (1.0 - variable.swinging)"},{"hold_first":f"{A1} * (1.0 - variable.swinging)"},{"swing_third":f"{A3} * variable.swinging"},{"swing_first":f"{A1} * variable.swinging"},{"draw":"1.0 - variable.swinging"}]
    for i in DAGGERS:attachable(i,f'geometry.{NS}.held_dagger',f'textures/items/{NS}_{i}',n,w,["variable.swing = 0.0;","variable.swinging = 0.0;","variable.draw = 0.0;"],["variable.swing = c.owning_entity->v.attack_time;","variable.swinging = (variable.swing > 0.0 && variable.swing < 1.0) ? 1.0 : 0.0;","variable.draw = math.min(variable.draw + query.delta_time * 2.2, 1.0);"])
# ------------------------------------------------------------------ the player
def player():
    va=vanilla()['a'];P={};f=lambda x:f"{round(float(x),2)+0.:g}" if '.' in f"{round(float(x),2)+0.:g}" else f"{round(float(x),2)+0.:g}.0"
    par=lambda e:f"({e})"
    # 1. no more eating pose while one of our items is held (it stays for food and everything else)
    u=va['animation.humanoid.use_item_progress'];P['animation.humanoid.use_item_progress']={"loop":True,"bones":{"rightarm":{"rotation":[f"({TWO} || {CASTER}) ? 0.0 : {par(e)}" for e in u['bones']['rightarm']['rotation']]}}}
    P['animation.humanoid.use_item_progress']["bones"]["rightarm"]["rotation"]=[e.replace(TWO,tag('two_handed')) for e in P['animation.humanoid.use_item_progress']["bones"]["rightarm"]["rotation"]]
    # 2. attack.positions plays all the time, last but one: clear what the arms did, put in the casting poses
    E="(variable.mcrpg_ease ?? 0.0)";KN="(variable.mcrpg_kind ?? 0.0)"
    kind="0.0"
    for k in reversed(KIND_NO):kind=f"({tag('cast_'+k)} ? {KIND_NO[k]}.0 : {kind})"
    upd=rounds("mcrpg_")+" variable.mcrpg_raise = math.clamp((variable.mcrpg_raise ?? 0.0) + (variable.mcrpg_up > 0.0 ? 5.0 : -5.0) * query.delta_time, 0.0, 1.0); variable.mcrpg_ease = variable.mcrpg_raise * variable.mcrpg_raise * (3.0 - 2.0 * variable.mcrpg_raise);"
    DW="(math.clamp(variable.attack_time * 9.0, 0.0, 1.0) * math.clamp((1.0 - variable.attack_time) * 5.0, 0.0, 1.0))"
    def armch(side,ax):
        i=0 if side=='R' else 1;h=SC['third'][0][side][ax];c=SC3[side][ax];lp='arm' if side=='R' else 'arml'
        two=f"-this + (variable.attack_time > 0.0 ? 0.0 : {E} * {par(f(c-h))}{f' + {E} * math.sin(query.life_time * 1300.0) * 0.6' if ax==0 else f' + math.sin(query.life_time * 90.0) * 0.8' if False else ''})"
        chain="this"
        for k in reversed(KIND_NO):
            t=ARMS[k][i]
            if t is None:continue
            l=LOOP[k][lp];e=f(t[ax])+(f" + {l[ax]}" if l and l[ax]!=0 else '');chain=f"({KN} == {KIND_NO[k]}.0 ? {e} : {chain})"
        cast=f"({E} > 0.0 && {KN} > 0.0 ? {E} * ({chain} - this) : 0.0)"
        dag=f"({DAG} && variable.attack_time > 0.0 ? -this * {DW} : {cast})" if side=='R' else cast
        return f"{TWO} ? ({two}) : {dag}"
    bod=lambda ax,q:f"{TWO} ? ((variable.attack_time > 0.0) ? 0.0 : {E} * {par(f(SC3[q][ax]-SC['third'][0][q][ax]))}) : 0.0"
    P['animation.player.attack.positions']={"loop":True,"bones":{"head":{"rotation":[f"{upd} variable.mcrpg_kind = {kind}; return 0.0;",bod(1,'head'),0.0]},"body":{"rotation":[0.0,bod(1,'body'),0.0]},"waist":{"rotation":[bod(0,'waist'),0.0,0.0]},
        "rightarm":{"rotation":[armch('R',x) for x in range(3)]},"leftarm":{"rotation":[armch('L',x) for x in range(3)]}}}
    # 3. attack.rotations plays all the time, last: our swings on their keys, the vanilla one for everything else
    w=va['animation.player.attack.rotations']['bones'];van=lambda b,ax:(w.get(b,{}).get('rotation',[0.,0.,0.])[ax])
    keys=sorted(set(TIMES)|set(DT));KS=[f'{t:.4g}' if t not in(0,1) else f'{t}.0' for t in keys]
    def at(T_,vals,t):
        i=max(j for j in range(len(T_)) if T_[j]<=t+1e-9);
        if i==len(T_)-1:return np.array(vals[-1],float)
        g=(t-T_[i])/(T_[i+1]-T_[i]);return np.array(vals[i],float)*(1-g)+np.array(vals[i+1],float)*g
    def ch(b,two,dag):
        def one(t):
            r=[]
            for ax in range(3):
                x=van(b,ax);x=par(x) if isinstance(x,str) else f(x);a=f(two(t)[ax]) if two else '0.0'
                d=f"({DAG} ? {f(dag(t)[ax])} : {x})" if dag else (f"({DAG} ? 0.0 : {x})" if x!='0.0' else x)
                r.append(f"{TWO} ? {par(a)} : {d}" if (a!=d or b=='x') else a)
            return r
        return {k:one(t) for k,t in zip(KS,keys)}
    q=SC['third'];g=lambda n:(lambda t:at(TIMES,[x[n] for x in q],t))
    dw=lambda t:float(at(DT,[[x['w']] for x in DA3],t)[0]);dR=lambda t:at(DT,[np.array(x['R'])*1. for x in DA3],t)
    # the dagger's arm is weighted by the same window that clears the arm
    win=lambda t:min(1,t*9)*min(1,(1-t)*5)
    P['animation.player.attack.rotations']={"loop":True,"animation_length":1.0,"anim_time_update":"variable.attack_time","bones":{
        "waist":{"rotation":ch('waist',g('waist'),lambda t:(at(DT,[[x['pitch'],0,0] for x in DA3],t)))},
        "body":{"rotation":ch('body',g('body'),lambda t:(at(DT,[[0,-x['yaw'],0] for x in DA3],t)))},
        "head":{"rotation":ch('head',g('head'),lambda t:(at(DT,[[0,x['yaw'],0] for x in DA3],t)))},
        "rightarm":{"rotation":ch('rightarm',g('R'),lambda t:dR(t)*win(t))},"leftarm":{"rotation":ch('leftarm',g('L'),lambda t:(0,0,0))}}}
    # 4. inventory doll: the same two-handed hold
    u=va['animation.player.look_at_target.ui'];u=json.loads(json.dumps(u));h=SC['third'][0]
    for b,s in(('rightarm','R'),('leftarm','L')):u['bones'][b]={"rotation":[f"{tag('two_handed')} ? {par(f(h[s][ax])+' - this')} : 0.0" for ax in range(3)]}
    P['animation.player.look_at_target.ui']=u
    # 5. first person: the fists of the two-handed and backward grips; everything else keeps the vanilla numbers
    TW,DG=tag('two_handed'),DAG
    bb=json.loads(json.dumps(va['animation.player.first_person.breathing_bob']));y=bb['bones']['rightitem']['position'];bb['bones']['rightitem']['position']=[f"{upd} return {y[0]};",f"({TW} || {DG}) ? 0.0 : ({y[1]})",y[2]];P['animation.player.first_person.breathing_bob']=bb
    sw=json.loads(json.dumps(va['animation.player.first_person.swap_item']));q1=SC['first'][0]
    for b,r,p in(('rightarm','R','pr'),('leftarm','L','pl')):
        o=sw['bones'][b]['position'];E1=f"(variable.attack_time > 0.0 ? 0.0 : {E})";bob="math.sin(query.life_time * 90.0) * 0.12"
        drop="-10.0 * (1.0 - variable.player_arm_height)"
        sw['bones'][b]={"position":[f"{TW} ? {E1} * {par(f(SC1[p][ax]-q1[p][ax]))}{(' + '+drop+' + '+bob) if ax==1 else ''} : ({o[ax]})" for ax in range(3)],"rotation":[f"{TW} ? {E1} * ({f(SC1[r][ax]-q1[r][ax])}{' + math.sin(query.life_time * 1300.0) * 0.5' if ax==0 else ''}) : 0.0" for ax in range(3)]}
    P['animation.player.first_person.swap_item']=sw
    ar=json.loads(json.dumps(va['animation.player.first_person.attack_rotation']))
    for b in ar['bones'].values():
        for c in b:b[c]=[f"({TW} || {DG}) ? 0.0 : ({e})" for e in b[c]]
    P['animation.player.first_person.attack_rotation']=ar
    eh=va['animation.player.first_person.empty_hand']['bones'];F1=SC['first']
    def k5(vals_two,vals_dag,van_):
        out={}
        for k,t in zip(KS,keys):
            a=at(TIMES,vals_two,t);d=at(DT,vals_dag,t) if vals_dag is not None else None;out[k]=[f"{TW} ? {par(f(a[x]))} : "+(f"({DG} ? {par(f(d[x]))} : ({van_[x]}))" if d is not None else f"({van_[x]})") for x in range(3)]
        return out
    P['animation.player.first_person.empty_hand']={"loop":True,"animation_length":1.0,"anim_time_update":"variable.attack_time","bones":{
        "rightarm":{"position":k5([x['pr'] for x in F1],[x['pr'] for x in DA1],eh['rightarm']['position']),"rotation":k5([x['R'] for x in F1],[x['R'] for x in DA1],eh['rightarm']['rotation'])},
        "leftarm":{"position":k5([x['pl'] for x in F1],None,[0.,0.,0.]),"rotation":k5([x['L'] for x in F1],None,[0.,0.,0.])},"rightitem":eh['rightitem']}}
    J('animations/player_held_weapons.animation.json',{"format_version":"1.10.0","animations":P})
    rc=json.loads(json.dumps(vanilla()['r']['controller.render.player.first_person']))
    for pv in rc['part_visibility']:
        for n,e in pv.items():
            if n=='*':continue
            e=e.replace('v.mainhand_map_or_photo','(v.mainhand_map_or_photo ?? 0.0)').replace('v.offhand_map_or_photo','(v.offhand_map_or_photo ?? 0.0)').replace('v.two_handed_map','(v.two_handed_map ?? 0.0)')
            pv[n]=f"{TW} || {DG} || ({e})" if n.startswith('right') else f"{TW} || (!{CASTER} && ({e}))"
    J('render_controllers/player_held_weapons.render_controllers.json',{"format_version":"1.8.0","render_controllers":{"controller.render.player.first_person":rc}})
def main():
    if OUT.exists():shutil.rmtree(OUT)
    an={};casters(an);dagger(an);J('animations/held_weapons.animation.json',{"format_version":"1.10.0","animations":an});sc={};scythe(sc);J('animations/scythe.animation.json',{"format_version":"1.10.0","animations":sc});player()
    json.dump(TAGS,open(OUT.parent/'tags.json','w'),indent=1);print(sum(1 for f in OUT.rglob('*') if f.is_file()),'files')
if __name__=='__main__':main()
