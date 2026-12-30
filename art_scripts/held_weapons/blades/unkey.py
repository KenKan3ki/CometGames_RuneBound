"""0.58.0: no swing runs on keyframes any more. Reads a pack whose swings are keyed on attack_time (0.57.0) and rewrites them as formulas of v.attack_time,
arm and weapon both on the player's own bones (the weapon's lean sits on rightitem, as Strawjack's Pitchfork does), so there is one clock.
John, Dec 30: the keyed ones "look like they're moving at 2fps"; the vanilla swing and the pitchfork, plain formulas, are smooth. Run it after blades.py.
python3 unkey.py <keyed resource_pack> <resource_pack to write into>"""
import sys,json;from pathlib import Path;import numpy as np
sys.path.insert(0,str(Path(__file__).parent/'tools'))
from sim import *
NS='mcrpg';IN,OUT=Path(sys.argv[1]),Path(sys.argv[2])
TG=lambda *k:"q.equipped_item_any_tag('slot.weapon.mainhand', "+", ".join(f"'{NS}:{x}'" for x in k)+")"
CL={'hammer':(['two_handed','swing_hammer'],'iron_hammer'),'sabre':(['swing_sabre'],'iron_sabre'),'axe':(['swing_axe'],'iron_great_axe'),'scythe':(['two_handed'],'scythe'),'dagger':(['reverse_grip'],'dagger')}
DRY="!query.is_swimming && !query.is_gliding && !query.is_crawling && !query.is_sleeping"
TS=np.linspace(0,1,241);A_='variable.attack_time';ROT,POS=.7,.08
def cut(y,tol):
    """fewest straight pieces that stay within tol of y"""
    keep={0,len(y)-1};todo=[(0,len(y)-1)]
    while todo:
        a,b=todo.pop();d=np.abs(y[a:b+1]-np.interp(TS[a:b+1],[TS[a],TS[b]],[y[a],y[b]]));i=a+int(d.argmax())
        if d.max()>tol:keep.add(i);todo+=[(a,i),(i,b)]
    k=sorted(keep);return TS[k],np.round(y[k],2)
num=lambda x:(lambda s:f"({s})" if s[0]=='-' else s)(f"{round(float(x),3)+0.:g}" if '.' in f"{round(float(x),3)+0.:g}" else f"{round(float(x),3)+0.:g}.0")
def formula(y,tol,v='v.attack_time'):
    """one straight line per piece, c + m * time, picked by a tree of comparisons: short, because the game reads these every frame"""
    k,p=cut(np.asarray(y,float),tol)
    if len(k)==2 and abs(p[0]-p[1])<.005:return num(p[0]),np.full(len(TS),p[0])
    def line(i):
        m=round(float((p[i+1]-p[i])/(k[i+1]-k[i])),1);c=round(float((p[i]+p[i+1]-m*(k[i]+k[i+1]))/2),2)+0.;return f"{c:.2f} {'+' if m>=0 else '-'} {abs(m):.1f}*{v}"
    def tree(a,b):
        if b-a==1:return line(a)
        m=(a+b)//2;return f"{v} < {k[m]:.3f} ? ({tree(a,m)}) : ({tree(m,b)})"
    return tree(0,len(k)-1),np.interp(TS,k,p)
def main():
    pf=json.loads((IN/'animations/player_held_weapons.animation.json').read_text());A=pf['animations'];va=vanilla()['a']
    TH,FI='animation.player.attack.rotations','animation.player.first_person.empty_hand'
    fx={TH:{},FI:{}}     # animation -> (bone, channel, axis) -> class -> formula
    spin=None
    for c,(tags,item) in CL.items():
        for an,first in((TH,False),(FI,True)):
            P=Player(f'{NS}:{item}',(IN,),tags=[f'{NS}:{x}' for x in tags]);n=len(TS);hold=None;arm={};lean=[];att=[]
            P.step(0,.01,first);P.step(.5,.6,first)       # the daggers' own draw twirl is over
            last=list(P.ag.b)[-1];H=P.AM[last];M0,T0=P.M['rightitem'];rest=lambda:(M0.T@H[0],M0.T@(H[1]-T0));L0=rest()
            for i,t in enumerate(TS):
                P.step(2+t,.004,first,attack=float(t));M,T=P.AM[last];sp=0.
                if c=='dagger' and not first:
                    sp=P.apose['spin']['rotation'][0];M=M@rot((sp,0,0)).T   # the full turn between the fingers stays on the item
                att.append(sp);lean.append((M,T,{k:[*v['rotation'],*v['position']] for k,v in P.pose.items()}))
                for b,cs in A[an]['bones'].items():
                    if b=='rightitem':continue
                    for ch,keys in cs.items():
                        for ax,y in enumerate(chan(keys,P.e,float(t),[0.]*3)):arm.setdefault((b,ch,ax),[]).append(y)
            fit={}
            for k,y in arm.items():
                e,f=formula(y,ROT if k[1]=='rotation' else POS);fx[an].setdefault(k,{})[c]=e;fit[k]=f
            if c=='dagger' and not first:att[-1]=360*round(att[-2]/360);spin=formula(att,2.,'variable.swing')[0]
            # the weapon: where rightitem has to be, on the arm as fitted, for the item at rest in it to be where the keyed one was
            rs,ps=[],[];near=None;g=P.geo
            for i,(M,T,po) in enumerate(lean):
                po={k:{'rotation':v[:3],'position':v[3:]} for k,v in po.items()};r0,p0=np.array(po.get('rightitem',{'rotation':[0]*3})['rotation'],float),np.array(po.get('rightitem',{'position':[0]*3})['position'],float)
                for (b,ch,ax),f in fit.items():po.setdefault(b,{'rotation':[0]*3,'position':[0]*3})[ch][ax]+=f[i]-arm[b,ch,ax][i]
                Ma,Ta=g.place(po)['rightarm'];Mw=M@np.linalg.inv(L0[0]);Tw=T-Mw@L0[1];R=Ma.T@Mw
                if near is None:near=r0
                near=euler(R,near);rs.append(near-r0)
                ps.append(FL*(Ma.T@(Tw-Ta))-(g.b['rightitem']['pivot']-g.b['rightarm']['pivot'])-p0)
            for ax in range(3):
                for ch,y,tol in(('rotation',rs,ROT),('position',ps,POS)):
                    z=np.array(y)[:,ax]
                    if np.abs(z).max()>tol:fx[an].setdefault(('rightitem',ch,ax),{})[c]=formula(z,tol)[0]
    for an in(TH,FI):
        th=an==TH;bones={}
        for (b,ch,ax),f in sorted(fx[an].items()):
            v=va[an]['bones'].get(b,{}).get(ch,[0.]*3)[ax];v=str(v);zero='0.0'
            add=b=='rightitem' and ch=='position' and not th       # vanilla's hand offset stays, the lean goes on top
            g=lambda c:f.get(c,'0.0')
            two=f"{TG('swing_hammer')} ? ({g('hammer')}) : ({g('scythe')})"
            if th:two=f"{TG('swing_hammer')} ? ({g('hammer')}) : (({DRY}) ? ({g('scythe')}) : ({v}))"
            e=f"{TG('two_handed')} ? ({two}) : ({TG('swing_sabre')} ? ({g('sabre')}) : ({TG('swing_axe')} ? ({g('axe')}) : ({g('dagger')})))"
            if all(g(c)==zero for c in CL) and v in('0','0.0'):e=0.0
            else:e=f"{TG('two_handed','swing_sabre','swing_axe','reverse_grip')} ? ({e}) : ({zero if add else v})"
            if add and e!=0.0:e=f"({v}) + ({e})"
            elif add:e=v
            bones.setdefault(b,{}).setdefault(ch,[0.,0.,0.])[ax]=e
        if not th:
            bones.setdefault('rightitem',{}).setdefault('position',list(va[an]['bones']['rightitem']['position']))
            for ax in range(3):
                if bones['rightitem']['position'][ax]==0.:bones['rightitem']['position'][ax]=va[an]['bones']['rightitem']['position'][ax]
        A[an]={"loop":True,"bones":bones}
    (OUT/'animations/player_held_weapons.animation.json').write_text(json.dumps(pf,indent=1))
    # the attachables: rest and wind-up only
    for f in('scythe','new_weapons','held_weapons'):
        d=json.loads((IN/f'animations/{f}.animation.json').read_text());a=d['animations']
        for k in [k for k in a if '.swing_' in k]:del a[k]
        if f=='held_weapons':a[f'animation.{NS}.dagger.twirl']={"loop":True,"bones":{"spin":{"rotation":[spin,0,0]}}}
        (OUT/f'animations/{f}.animation.json').write_text(json.dumps(d,indent=1))
    n=0
    for p in sorted((IN/'attachables').glob('*.json')):
        if 'variable.swinging' not in p.read_text():continue
        d=json.loads(p.read_text());s=d["minecraft:attachable"]["description"];c=s["scripts"];n+=1;dag='dagger' in s['geometry']['default']
        s['animations']={k:v for k,v in s['animations'].items() if not k.startswith('swing')}
        for k in('initialize','pre_animation'):c[k]=[x for x in c[k] if 'swinging' not in x and(dag or 'variable.swing ' not in x)]
        W=[]
        for x in c['animate']:
            if isinstance(x,dict):
                (k,e),=x.items()
                if k.startswith('swing'):continue
                e=e.replace(' * (1.0 - variable.swinging)','').replace('1.0 - variable.swinging','1.0');assert 'swinging' not in e,e;x=k if e=='1.0' else {k:e}
            W.append(x)
        if dag:s['animations']['twirl']=f'animation.{NS}.dagger.twirl';W.append({"twirl":"c.is_first_person ? 0.0 : 1.0"})
        c['animate']=W;(OUT/'attachables'/p.name).write_text(json.dumps(d,indent=1))
    print(n,'attachables;',(OUT/'animations/player_held_weapons.animation.json').stat().st_size//1024,'KB')
main()
