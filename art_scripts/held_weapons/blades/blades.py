"""0.55.0: the held models, holds, wind-ups and swings of the hammer, the sabre and the great axe, wood to netherite; and the daggers' wind-up.
python3 blades.py  -> pack/resource_pack (holds.py first: it writes the casters', daggers' and player files this builds on).
Then always run unkey.py: it turns the keyed swings into formulas (0.58.0, John saw the keyed ones at "2fps").
Sabre and axe: first person = John's picks in fp3.py (3 at .35 s, 2 at .65 s), third person = motion.py. Hammer: both hands like the scythe, its own overhead blow (.9 s)."""
import sys,json,shutil;import holds;from holds import *
import fp3,scythe_pose as S
from build_pack import *
from posekit import *
import motion as MO
assert '/tmp/work/z3/' in str(B.OUT);OUT=B.OUT
ART=Path(__file__).resolve().parent;MATS=['wooden','stone','copper','iron','golden','diamond','netherite']
W=MO.W;PICK={'sabre':2,'axe':1};ITEM={'sabre':'sabre','axe':'great_axe'}
n=60;T_=[i/n for i in range(n+1)];KT=[f'{t:.4g}' if t not in(0,1) else f'{int(t)}.0' for t in T_]
def first(M,size,near):
    """the game's item matrix -> bone position and rotation of our model, whose origin is the grip pixel (a sword's, 3.5 | 12.5)"""
    k=size/.68;o=lambda v:np.array([v[0],v[1],-v[2]]);r=M[:3,:3]/.68;s=2**-.5
    p=16*k*o((M@np.array([3.5/16,3.5/16,.5,1]))[:3]);d,b=o(r@[s,s,0]),o(r@[s,-s,0])
    return hang(FP_ITEM,view(p),np.eye(3))[0],euler(FP_ITEM[0].T@weapon(view(d)-[0,24,0],view(b)-[0,24,0]),near)
def fkeys(fn,size,Ts):
    near=(0,0,0);out=[]
    for t in Ts:p,near=first(fn(t),size,near);out.append(dict(pos=p,rot=near))
    return out
# wound up for a held scroll: the hand a little higher and nearer, the head tipped back
CF={'sabre':dict(a=9,b=-7,c=0,x=-.10,y=.07,z=-.10),'axe':dict(a=9,b=-6,c=0,x=-.11,y=.05,z=-.12)}
def shown(k):
    """the turn that shows as much of the flat side as at rest"""
    return min(range(-90,91),key=lambda c:abs(flat(spec(at_(**dict(k,c=c)),1))*np.sign(REF)-.68)+abs(c)*1e-4)
# ---- the hammer. Third: body yaw, waist pitch, waist roll, right arm az el, left arm az el, where the flat face points (right, up, back). First: right fist, left fist, the face (right, up, ahead)
def face(p,first=False):
    """the face's direction of one of the scythe's rest poses, which are written as a roll"""
    if first:d=view(np.array(p[:3],float))-view(np.array(p[3:6],float));b=side(d,p[6]);return [-b[0],b[1],b[2]]
    R,L=arm(p[3],p[4],HR),arm(p[5],p[6],HL);return list(side(SR+R@HR-SL-L@HL,p[7]))
H0=S.HOLD[:7]+face(S.HOLD);F0=S.FH[:6]+face(S.FH,True)
HT=[(0,H0),(.16,[-16,-3,0, 14,24, 40,-10, -.3,-.1,-1]),(.29,[-12,-9,0, -14,64, 44,20, -.1,.35,-1]),(.35,[-10,-8,0, -18,62, 46,18, -.1,.3,-1]),(.43,[2,8,0, -26,10, 60,-28, -.1,-.8,-.7]),(.48,[10,22,0, -31,-34, 72,-46, -.1,-1,0]),(.60,[11,24,0, -31,-37, 72,-48, -.1,-1,0]),(.80,[9,8,0, -20,-22, 46,-60, -.3,-.9,-.3]),(1,H0)]
HF=[(0,F0),(.16,[12,-4,14, 9.5,-10.5,12.5, -.9,.1,.5]),(.29,[10,-.5,13, 9,-8,13, -.75,.15,.7]),(.35,[9.5,-.8,13.5, 8.8,-8.2,13, -.75,.15,.7]),(.43,[5,-4.5,17, 7.5,-10.5,11, -.62,-.6,.3]),(.48,[2.6,-8.6,18, 7,-12.6,11, -.62,-.78,0]),(.60,[2.6,-9.2,17.8, 7,-13,11, -.62,-.78,0]),(.80,[9,-10.5,16.5, 8,-14,12.5, -.8,-.3,.2]),(1,F0)]
def third_(p):
    by,wp,wr,ra,re,la,le=p[:7];R,L=arm(ra,re,HR),arm(la,le,HL);d=SR+R@HR-SL-L@HL
    return dict(body=np.array([wp,-by,wr]),R=R,L=L,lean=R.T@weapon(d,np.array(p[7:10])),dist=np.linalg.norm(d))
def first_(p):
    h1,h2=np.array(p[:3]),np.array(p[3:6]);R,sr=S.fparm(h1,S.AR,HR);L,sl=S.fparm(h2,S.AL,HL);d=view(h1)-view(h2)
    return dict(R=R,L=L,pr=FL*(sr-SR),pl=FL*(sl-SL),lean=R.T@weapon(d,view(np.array(p[6:9]))-[0,24,0]),dist=np.linalg.norm(d))
def hammer_data():
    th,fi,near=[],[],{}
    def E(k,M_):near[k]=euler(M_,near.get(k,SC0[k]));return near[k]
    q3,q1=B.SC['third'][0],B.SC['first'][0];SC0=dict(R=q3['R'],L=q3['L'],l=q3['lean'],R1=q1['R'],L1=q1['L'],l1=q1['lean'])
    for t in T_:
        s=third_(smooth(HT,t));th.append(dict(body=(0,s['body'][1],0),waist=(s['body'][0],0,s['body'][2]),head=(0,-s['body'][1],0),R=E('R',s['R']),L=E('L',s['L']),lean=E('l',s['lean']),dist=s['dist']))
        s=first_(smooth(HF,t));fi.append(dict(R=E('R1',s['R']),L=E('L1',s['L']),pr=s['pr'],pl=s['pl'],lean=E('l1',s['lean']),dist=s['dist']))
    return th,fi
q=lambda k:f"query.equipped_item_any_tag('slot.weapon.mainhand', '{NS}:swing_{k}')"
def lerp(v,t):return MO.lerp(T_,v,t)
def main():
    P=json.loads((OUT/'animations/player_held_weapons.animation.json').read_text());A=P['animations'];an={}
    data={k:MO.sample(w,T_)[0] for k,w in W.items()};H3,H1=hammer_data();K=['sabre','axe','hammer']
    ANY="query.equipped_item_any_tag('slot.weapon.mainhand', "+", ".join(f"'{NS}:swing_{k}'" for k in W)+")"
    def wrap(ch,f,ks=K):
        for t,v in ch.items():
            for ax in range(3):
                e=str(v[ax])
                for k in ks:
                    x=MO.fx(f(k,float(t))[ax]);e=f"{q(k)} ? {'('+x+')' if x[0]=='-' else x} : ({e})"
                v[ax]=e
    ro=A['animation.player.attack.rotations']['bones'];g=lambda n_,t:lerp([np.array(x[n_],float) for x in H3],t);at=lambda k,f,t:lerp([f(x) for x in data[k]],t)
    wrap(ro['waist']['rotation'],lambda k,t:g('waist',t) if k=='hammer' else np.array([at(k,lambda x:x['pitch'],t),0,0]))
    wrap(ro['body']['rotation'],lambda k,t:g('body',t) if k=='hammer' else np.array([0,-at(k,lambda x:x['yaw'],t),0]))
    wrap(ro['head']['rotation'],lambda k,t:g('head',t) if k=='hammer' else np.array([0,at(k,lambda x:x['yaw'],t),0]))
    wrap(ro['rightarm']['rotation'],lambda k,t:g('R',t) if k=='hammer' else at(k,lambda x:np.array(x['R'],float),t)*MO.WIN(t))
    wrap(ro['leftarm']['rotation'],lambda k,t:g('L',t) if k=='hammer' else np.zeros(3))
    s3=lambda c:f"math.pow({c}, 2.0) * (3.0 - 2.0 * {c})"
    w1,w2=(f"math.clamp({x}, 0.0, 1.0)" for x in("variable.attack_time * 9.0","(1.0 - variable.attack_time) * 3.2"))
    r=A['animation.player.attack.positions']['bones']['rightarm']['rotation'];r[:]=[f"({ANY} && variable.attack_time > 0.0) ? (-this * {s3(w1)} * {s3(w2)}) : ({e})" for e in r]
    for b in A['animation.player.first_person.attack_rotation']['bones'].values():
        for c in b:b[c]=[f"{ANY} ? 0.0 : ({e})" for e in b[c]]
    eh=A['animation.player.first_person.empty_hand']['bones']
    for c,ch in eh['rightarm'].items():
        z=[str(x) for x in ch['0.0']]
        for t,v in ch.items():ch[t]=[f"{ANY} ? ({a}) : ({x})" for a,x in zip(z,v)]
    for b,(p,r) in {'rightarm':('pr','R'),'leftarm':('pl','L')}.items():
        wrap(eh[b]['position'],lambda k,t:lerp([np.array(x[p],float) for x in H1],t),['hammer']);wrap(eh[b]['rotation'],lambda k,t:lerp([np.array(x[r],float) for x in H1],t),['hammer'])
    J('animations/player_held_weapons.animation.json',P)
    held={"position":R_(np.array([0,24,0])+HAND)}
    for k,w in W.items():
        th=data[k];a=f'animation.{NS}.{ITEM[k]}';sz=w['scale'];fn=fp3.VER[k]['v'][PICK[k]][1];fi=fkeys(fn,sz,T_);assert abs(fp3.VER[k]['secs']-w['secs'])<1e-9
        an[a+'.hold_third']={"loop":True,"bones":{"held":held,"pose":{"rotation":R_(MO.hold3(w))}}}
        an[a+'.hold_first']={"loop":True,"bones":{"held":{"position":R_(fi[0]['pos'])},"pose":{"rotation":R_(fi[0]['rot'])}}}
        p,c=B.POSES['blade']['ct'];an[a+'.charge_third']={"loop":True,"bones":{"held":{"position":R_(p)},"pose":{"rotation":R_(euler(rot(c),MO.hold3(w)))}}}
        p,c=first(at_(**dict(CF[k],c=shown(CF[k]))),sz,fi[0]['rot']);an[a+'.charge_first']={"loop":True,"bones":{"held":{"position":R_(p)},"pose":{"rotation":[f"{x} + math.sin(query.life_time * 1100.0) * 0.7" if i==0 else x for i,x in enumerate(R_(c))]}}}
        h=rot(MO.hold3(w));near=MO.hold3(w);L=[]
        for t,x in zip(T_,th):near=euler(MO.slerp(h,rot(x['lean']),MO.WIN(t)),near);L.append(near)
        an[a+'.swing_third']={"loop":True,"animation_length":1.0,"anim_time_update":"variable.swing","bones":{"held":held,"pose":{"rotation":{t:R_(x) for t,x in zip(KT,L)}}}}
        an[a+'.swing_first']={"loop":True,"animation_length":1.0,"anim_time_update":"variable.swing","bones":{"held":{"position":{t:R_(x['pos']) for t,x in zip(KT,fi)}},"pose":{"rotation":{t:R_(x['rot']) for t,x in zip(KT,fi)}}}}
        an[a+'.size']={"loop":True,"bones":{"twirl":{"scale":sz}}}
        it=ITEM[k];J(f'models/entity/held_{it}.geo.json',icon_geo(f'geometry.{NS}.held_{it}',icon_mesh(w['grip'],(1,-1)),w['size']))
        nm=('hold_third','hold_first','charge_third','charge_first','swing_third','swing_first','size')
        S_="(1.0 - variable.swinging)";W_=["size",{"hold_third":f"{A3} * {S_} * (1.0 - variable.ease)"},{"hold_first":f"{A1} * {S_} * (1.0 - variable.ease)"},{"charge_third":f"{A3} * {S_} * variable.ease"},{"charge_first":f"{A1} * {S_} * variable.ease"},{"swing_third":f"{A3} * variable.swinging"},{"swing_first":f"{A1} * variable.swinging"}]
        for m in MATS:
            i=f'{m}_{it}';t=OUT/f'textures/entity/held/{i}.png';t.parent.mkdir(parents=True,exist_ok=True);shutil.copy(ART/w['dir']/f"{w['dir']}_{m}.png",t)
            attachable(i,f'geometry.{NS}.held_{it}',f'textures/entity/held/{i}',{x:f'{a}.{x}' for x in nm},W_,VARS,SWING+RAISE)
    # the hammer: the scythe's hold and wind-up, its own blow
    a=f'animation.{NS}.hammer';sc=json.loads((OUT/'animations/scythe.animation.json').read_text())['animations'];nm=('hold_third','hold_first','channel_third','channel_first','swing_third','swing_first')
    for v,D_,hh in(('third',H3,HAND),('first',H1,HAND1)):
        x=json.loads(json.dumps(sc[f'animation.{NS}.scythe.swing_{v}']));x['bones']['lean']['rotation']={t:R_(y['lean']) for t,y in zip(KT,D_)};an[f'{a}.swing_{v}']=x
    n_={x:f"animation.{NS}.{'hammer' if x[:5]=='swing' else 'scythe'}.{x}" for x in nm};W_=json.loads((OUT/'attachables/scythe.json').read_text())["minecraft:attachable"]["description"]["scripts"]["animate"]
    for m in MATS:
        i=f'{m}_hammer';t=OUT/f'textures/entity/held/{i}.png'
        Image.open(ART/'hammer'/f'beak_{m}.png').convert('RGBA').save(t)
        attachable(i,f'geometry.{NS}.held_long',f'textures/entity/held/{i}',n_,W_,VARS,SWING+RAISE)
    J('animations/new_weapons.animation.json',{"format_version":"1.10.0","animations":an})
    # the daggers wind up too: the fist comes up and back
    a=f'animation.{NS}.dagger.charge';hw=json.loads((OUT/'animations/held_weapons.animation.json').read_text())
    hw['animations'][a+'_first']={"loop":True,"bones":{"held":{"position":["1.2 * variable.ease","1.6 * variable.ease","variable.ease * (1.5 + math.sin(query.life_time * 1100.0) * 0.12)"]}}}
    J('animations/held_weapons.animation.json',hw)
    for i in DAGGERS:
        f=OUT/f'attachables/{i}.json';d=json.loads(f.read_text());s=d["minecraft:attachable"]["description"];s["animations"]["charge_first"]=a+'_first';c=s["scripts"]
        c["initialize"]+=[x for x in VARS if 'swing' not in x];c["pre_animation"]+=RAISE;c["animate"].append({"charge_first":f"{A1} * (1.0 - variable.swinging)"});J(f'attachables/{i}.json',d)
    return H3,H1
VARS=["variable.swing = 0.0;","variable.swinging = 0.0;","variable.raise = 0.0;","variable.since = -1.0;","variable.up = 0.0;","variable.ease = 0.0;"]
SWING=["variable.swing = c.owning_entity->v.attack_time;","variable.swinging = (variable.swing > 0.0 && variable.swing < 1.0) ? 1.0 : 0.0;"]
def at_(a=0,b=0,c=0,x=0,y=0,z=0):return fp3.T(*(fp3.PIV+[x,y,z]))@fp3.R('z',a)@fp3.R('x',-b)@fp3.R('y',c)@fp3.T(*-fp3.PIV)@fp3.REST
if __name__=='__main__':
    holds.apply();B.main();H3,H1=main()
    print('hands apart, third',[round(float(x['dist']),1) for x in H3[::4]],'first',[round(float(x['dist']),1) for x in H1[::4]])
