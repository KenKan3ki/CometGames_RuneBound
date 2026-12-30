"""old (0.57.0) against new, every held item, corners of every drawn face; python3 unkey_check.py <old rp> <new rp> <items folder>"""
import sys,json;from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent/'tools'))
from sim import *;from concurrent.futures import ProcessPoolExecutor
O,N,I=map(Path,sys.argv[1:4]);TG_={}
for f in I.rglob('*.json'):
    d=json.loads(f.read_text())['minecraft:item'];TG_[d['description']['identifier']]=d['components'].get('minecraft:tags',{}).get('tags',[])
def run(p,i,f,atk,step=None):
    a=Player(i,(p,),tags=TG_.get(i,[]));a.step(0,.01,f);a.step(1,.6,f);out=[]
    for k,t in enumerate(atk):out.append(np.array([[q[0]+q[1]*x+q[2]*y for x in(0,1) for y in(0,1)] for q in a.step(2+k/60,1/60,f,attack=t)]).reshape(-1,3))
    return out
def one(i):
    try:return one_(i)
    except NameError as x:return i,[float('nan'),str(x)[:40]]     # spears: the simulator lacks their scripts
def one_(i):
    r=[]
    for f in(False,True):
        T=[k/40 for k in range(41)];a,b=run(O,i,f,T),run(N,i,f,T)
        r.append(max(np.linalg.norm(x-y,axis=1).max(initial=0) for x,y in zip(a,b)))
    return i,r
if __name__=='__main__':
    L=[json.loads(p.read_text())['minecraft:attachable']['description']['identifier'] for p in sorted((N/'attachables').glob('*.json')) if json.loads(p.read_text())['minecraft:attachable']['description'].get('geometry',{}).get('default','').split('.')[-1].startswith('held') or 'held' in p.read_text()]+['minecraft:iron_sword','minecraft:apple']
    with ProcessPoolExecutor(8) as ex:R=list(ex.map(one,L))
    for i,r in R:print(f'{i:34s}',*(x if isinstance(x,str) else f'{x:.2f}' for x in r),TG_.get(i))
