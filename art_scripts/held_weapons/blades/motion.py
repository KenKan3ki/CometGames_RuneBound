"""The sabre's quick slash and the double axe's heavy chop (0.53, preview): writes pack/resource_pack over the add-on, for the film.
One hand each. First person is the item alone, like the game's own swords; third person moves arm, waist and body.
All directions: x = player's right, y = up, -z = ahead (in the body's frame); first person: (right, up, ahead). `e` is where the sharp edge points.
The player's own swing files already have a key every few hundredths, so our motion is sampled on those keys and put in front of the old expressions."""
import json,sys,shutil;from pathlib import Path;import numpy as np
sys.path.insert(0,'/tmp/work/z3/tools')
import build_pack as B;from build_pack import *
OUT=B.OUT;ART=Path(__file__).resolve().parent
RP=Path('/tmp/z1/resource_pack');MATS=['wooden','stone','copper','iron','golden','diamond','netherite']
U_=lambda v:np.array(v,float)/np.linalg.norm(v)
REST3=(0,0,0,-72)
W={
'sabre':dict(dir='sabre',grip=(3.5,16.5),size=20,secs=.35,scale=.95,
 # time, body yaw, waist pitch, arm azimuth and elevation, where the blade points, where its edge points
 third=[(0,*REST3,(0,.45,-.9),(0,-.9,-.45)),(.13,-26,-3,58,22,(.5,.8,.25),(-.55,.1,-.8)),(.24,6,4,8,4,(.2,.25,-1),(-.75,-.65,0)),(.34,28,7,-36,-22,(-.75,-.25,-.75),(-.5,-.75,.5)),(.45,32,7,-41,-28,(-.9,-.42,-.35),(-.3,-.5,.8)),(.66,16,3,-14,-52,(-.42,-.05,-.9),(-.3,-.95,.2)),(1,*REST3,(0,.45,-.9),(0,-.9,-.45))],
 first=[(0,(10.5,-9.5,15.5),(-.3,.86,.45),(-1,-.25,.1)),(.11,(13,-6.5,16.5),(.25,.95,.15),(-.92,.25,.3)),(.2,(7.5,-6,17),(-.45,.68,.6),(-.85,-.5,-.05)),(.28,(-.5,-6.5,17),(-.88,.18,.45),(-.2,-.95,0)),(.40,(-9,-9,15.5),(-.93,-.28,.25),(.25,-.95,0)),(.48,(-9.5,-10.5,15),(-.9,-.25,.36),(.22,-.95,0)),(.66,(0,-13.5,15),(-.72,.42,.58),(-.6,-.75,-.1)),(.84,(8.8,-11,15.4),(-.38,.79,.5),(-1,-.35,.1)),(1,(10.5,-9.5,15.5),(-.3,.86,.45),(-1,-.25,.1))]),
'axe':dict(dir='axe',grip=(3.5,20.5),size=24,secs=.65,scale=.95,
 third=[(0,*REST3,(0,.45,-.9),(0,-.9,-.45)),(0.20,-16,-9,50,82,(.34,.62,.7),(-.1,.65,-.75)),(0.28,-6,2,26,58,(.14,.8,-.6),(-.1,-.6,-.8)),(0.37,10,17,-6,-4,(-.08,-.25,-.97),(0,-.97,.25)),(0.46,14,22,-12,-34,(-.15,-.62,-.77),(0,-.77,.62)),(0.57,13,20,-11,-37,(-.15,-.6,-.79),(0,-.79,.6)),(0.82,4,6,-3,-58,(0,.05,-1),(0,-1,-.05)),(1,*REST3,(0,.45,-.9),(0,-.9,-.45))],
 first=[(0,(11.5,-11,16.5),(-.24,.88,.42),(-1,-.2,.15)),(.17,(10.5,-5,17),(.04,.95,-.3),(-.5,.3,.82)),(.24,(8.5,-3,18),(-.12,.86,.5),(-.35,-.5,.8)),(.32,(5.5,-5,19),(-.22,.2,.95),(-.2,-.98,.12)),(.40,(3.8,-8,18.5),(-.24,-.1,.96),(-.28,-.94,-.15)),(.54,(3.8,-8.5,18.3),(-.24,-.08,.96),(-.28,-.94,-.13)),(.78,(9,-12,17),(-.27,.62,.72),(-.8,-.55,.15)),(1,(11.5,-11,16.5),(-.24,.88,.42),(-1,-.2,.15))])}
WIN=lambda t:(lambda w:w*w*(3-2*w))(min(1,t*9)*1.)*(lambda w:w*w*(3-2*w))(min(1,(1-t)*3.2))
def flat(ks):return [(k[0],np.concatenate([np.atleast_1d(np.array(x,float)) for x in k[1:]])) for k in ks]
def sample(w,T_):
    th=[];fi=[];nR=VAN_ARM;n3=n1=None
    for t in T_:
        k=smooth(flat(w['third']),t);yaw,pitch,az,el=k[:4];R=arm(az,el,HR);nR=euler(R,nR);L=R.T@weapon(U_(k[4:7]),-k[7:10]);n3=euler(L,n3 if n3 is not None else (0,0,0))
        th.append(dict(yaw=yaw,pitch=pitch,R=nR,lean=n3))
        k=smooth(flat(w['first']),t);d,e=U_(k[3:6]),k[6:9];p,_=hang(FP_ITEM,view(k[:3]),np.eye(3));r=FP_ITEM[0].T@weapon(view(d)-[0,24,0],-(view(e)-[0,24,0]));n1=euler(r,n1 if n1 is not None else (0,0,0));fi.append(dict(pos=p,rot=n1))
    return th,fi
fx=lambda x:f"{round(float(x),2)+0.:g}" if '.' in f"{round(float(x),2)+0.:g}" else f"{round(float(x),2)+0.:g}.0"
def lerp(T_,v,t):
    i=max(j for j in range(len(T_)) if T_[j]<=t+1e-9)
    if i==len(T_)-1:return np.array(v[-1],float)
    g=(t-T_[i])/(T_[i+1]-T_[i]);return np.array(v[i],float)*(1-g)+np.array(v[i+1],float)*g
def main():
    if OUT.exists():shutil.rmtree(OUT)
    P=json.loads((RP/'animations/player_held_weapons.animation.json').read_text());A=P['animations'];an={};n=60;T_=[i/n for i in range(n+1)];KT=[f'{t:.4g}' if t not in(0,1) else f'{int(t)}.0' for t in T_]
    ANY=f"query.equipped_item_any_tag('slot.weapon.mainhand', "+", ".join(f"'{NS}:swing_{k}'" for k in W)+")"
    data={k:sample(w,T_) for k,w in W.items()}
    q=lambda k:f"query.equipped_item_any_tag('slot.weapon.mainhand', '{NS}:swing_{k}')"
    def wrap(ch,f):
        """ch: {time: [x,y,z]}; f(kind, t) -> three numbers of ours at that time"""
        for t,v in ch.items():
            for ax in range(3):
                e=str(v[ax])
                for k in W:e=f"{q(k)} ? {fx(f(k,float(t))[ax])} : ({e})"
                v[ax]=e
    at=lambda k,v,t:lerp(T_,v(data[k][0]),t);ro=A['animation.player.attack.rotations']['bones']
    wrap(ro['waist']['rotation'],lambda k,t:np.array([at(k,lambda d:[x['pitch'] for x in d],t)*1.,0,0]))
    wrap(ro['body']['rotation'],lambda k,t:np.array([0,-at(k,lambda d:[x['yaw'] for x in d],t),0]))
    wrap(ro['head']['rotation'],lambda k,t:np.array([0,at(k,lambda d:[x['yaw'] for x in d],t),0]))
    wrap(ro['rightarm']['rotation'],lambda k,t:at(k,lambda d:[x['R'] for x in d],t)*WIN(t));wrap(ro['leftarm']['rotation'],lambda k,t:(0,0,0))
    # clear the arm's walk by the same window (attack.positions runs just before)
    s3=lambda c:f"math.pow({c}, 2.0) * (3.0 - 2.0 * {c})"
    w1,w2=(f"math.clamp({x}, 0.0, 1.0)" for x in("variable.attack_time * 9.0","(1.0 - variable.attack_time) * 3.2"))
    r=A['animation.player.attack.positions']['bones']['rightarm']['rotation'];r[:]=[f"({ANY} && variable.attack_time > 0.0) ? (-this * {s3(w1)} * {s3(w2)}) : ({e})" for e in r]
    # first person: the arm stays where it is, the item does the rest
    for b in A['animation.player.first_person.attack_rotation']['bones'].values():
        for c in b:b[c]=[f"{ANY} ? 0.0 : ({e})" for e in b[c]]
    for b in('rightarm',):
        for c,ch in A['animation.player.first_person.empty_hand']['bones'][b].items():
            z=[str(x) for x in ch['0.0']]
            for t,v in ch.items():ch[t]=[f"{ANY} ? ({a}) : ({x})" for a,x in zip(z,v)]
    J('animations/player_held_weapons.animation.json',P)
    held={"position":R_(np.array([0,24,0])+HAND)}
    for k,w in W.items():
        th,fi=data[k];a=f'animation.{NS}.{k}'
        an[a+'.hold_third']={"loop":True,"bones":{"held":held,"pose":{"rotation":R_(hold3(w))}}}
        an[a+'.hold_first']={"loop":True,"bones":{"held":{"position":R_(fi[0]['pos'])},"pose":{"rotation":R_(fi[0]['rot'])}}}
        # near rest the arm hangs as it does without a swing, so the blade's angle in the fist goes back to the resting one with it
        h=rot(hold3(w));near=hold3(w);L=[]
        for t,x in zip(T_,th):
            g=WIN(t);M=slerp(h,rot(x['lean']),g);near=euler(M,near);L.append(near)
        an[a+'.swing_third']={"loop":True,"animation_length":1.0,"anim_time_update":"variable.swing","bones":{"held":held,"pose":{"rotation":{t:R_(x) for t,x in zip(KT,L)}}}}
        an[a+'.swing_first']={"loop":True,"animation_length":1.0,"anim_time_update":"variable.swing","bones":{"held":{"position":{t:R_(x['pos']) for t,x in zip(KT,fi)}},"pose":{"rotation":{t:R_(x['rot']) for t,x in zip(KT,fi)}}}}
        an[a+'.size']={"loop":True,"bones":{"twirl":{"scale":w['scale']}}}
        J(f'models/entity/held_{k}.geo.json',icon_geo(f'geometry.{NS}.held_{k}',icon_mesh(w['grip'],(1,-1)),w['size']))
        n_={x:f'{a}.{x}' for x in('hold_third','hold_first','swing_third','swing_first','size')}
        W_=["size",{"hold_third":f"{A3} * (1.0 - variable.swinging)"},{"hold_first":f"{A1} * (1.0 - variable.swinging)"},{"swing_third":f"{A3} * variable.swinging"},{"swing_first":f"{A1} * variable.swinging"}]
        for m in MATS:
            i=f'{m}_{k}';t=OUT/f'textures/entity/held/{i}.png';t.parent.mkdir(parents=True,exist_ok=True);shutil.copy(ART/w['dir']/f"{w['dir']}_{m}.png",t)
            attachable(i,f'geometry.{NS}.held_{k}',f'textures/entity/held/{i}',n_,W_,["variable.swing = 0.0;","variable.swinging = 0.0;"],["variable.swing = c.owning_entity->v.attack_time;","variable.swinging = (variable.swing > 0.0 && variable.swing < 1.0) ? 1.0 : 0.0;"])
    J('animations/swings.animation.json',{"format_version":"1.10.0","animations":an});return data
def slerp(A_,B_,g):
    R=A_.T@B_;c=max(-1,min(1,(np.trace(R)-1)/2));an=math.acos(c)
    if an<1e-6:return A_
    ax=np.array([R[2,1]-R[1,2],R[0,2]-R[2,0],R[1,0]-R[0,1]])/(2*math.sin(an));K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);x=an*g;return A_@(np.eye(3)+math.sin(x)*K+(1-math.cos(x))*K@K)
def hold3(w):
    """in the fist at rest: the same angle to the world as key 0, with the arm as the game holds it"""
    k=w['third'][0];M=IDLE[0];return euler(M.T@weapon(U_(k[5]),-np.array(k[6],float)),(0,0,0))
if __name__=='__main__':main();print(sum(1 for f in OUT.rglob('*') if f.is_file()),'files')
