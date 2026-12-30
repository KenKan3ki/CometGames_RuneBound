"""python3 recipe_clash.py <behavior_pack/recipes> <vanilla behavior_pack/recipes, from Mojang/bedrock-samples>: prints every pair the same items could make."""
# every crafting-table recipe, add-on and vanilla: any two that the same items could make, with an add-on one in the pair
import json,re,sys,glob
from itertools import combinations
ALIAS={'minecraft:emptymap':'minecraft:empty_map'}
def load(g,own):
    out=[]
    for f in glob.glob(g,recursive=True):
        s=re.sub(r'^\s*//.*$','',open(f,encoding='utf-8-sig').read(),flags=re.M);s=re.sub(r'/\*.*?\*/','',s,flags=re.S)
        try:r=json.loads(s)
        except Exception as e: print('unread',f,e);continue
        for k in('minecraft:recipe_shapeless','minecraft:recipe_shaped'):
            b=r.get(k)
            if not b or 'crafting_table' not in b.get('tags',[]):continue
            def one(x):
                if isinstance(x,str):x={'item':x}
                n=x.get('tag') and '#'+x['tag'] or ALIAS.get(x['item'],x['item'])
                m=re.match(r'(minecraft:\w+):(\d+)$',n)
                return (n if n[0]=='#' else (m[1] if m else n))
            if 'ingredients' in b: L=[one(x) for x in b['ingredients'] for _ in range(x.get('count',1) if isinstance(x,dict) else 1)];sh=None
            else:
                L=[one(b['key'][c]) for row in b['pattern'] for c in row if c!=' '];sh=tuple(b['pattern'])
                sh=tuple(tuple(None if c==' ' else one(b['key'][c]) for c in row) for row in b['pattern'])
            out.append((own,f.split('/')[-1],tuple(sorted(L)),sh))
    return out
A=load(sys.argv[1]+'/*.json',True);V=load(sys.argv[2]+'/**/*.json',False);print(len(A),'add-on,',len(V),'vanilla')
W={'planks':'planks','stone_crafting_materials':'cobblestone$|cobbled_deepslate|blackstone$','stone_tool_materials':'cobblestone$|cobbled_deepslate|blackstone$','logs':'_log|_wood|_stem|hyphae','logs_that_burn':'_log|_wood','coals':'coal','wooden_slabs':'_slab','wool':'_wool','egg':'egg$','soul_fire_base_blocks':'soul_s','iron_tier_destructible':'zzz'}
seen=set()
def fits(a,b):
    if a[0]!='#':a,b=b,a
    if a[0]!='#' or b[0]=='#':return a==b
    t=a.split(':')[-1]
    if t not in W:seen.add(t)
    return bool(re.search(W.get(t,t.rstrip('s')),b))
def match(x,y):   # could one set of items fill both?
    if len(x)!=len(y):return False
    if not any(i[0]=='#' for i in x+y):return x==y
    y=list(y)
    def go(i,left):
        return i==len(x) or any(fits(x[i],l) and go(i+1,left[:k]+left[k+1:]) for k,l in enumerate(left))
    ex=[i for i in x if i[0]!='#'];ey=[i for i in y if i[0]!='#']
    return go(0,y)
bad=0
for k,a in enumerate(A):
    for b in A[k+1:]+V:
        if len(a[2])==len(b[2]) and (a[3] is None or b[3] is None or a[3]==b[3]) and match(a[2],b[2]): bad+=1;print('SAME' if a[2]==b[2] else 'tag?',a[1],a[2],'|','own' if b[0] else 'vanilla',b[1],b[2])
print(bad,'pairs; other tags',seen)
new=[a for a in A if re.match('(atlas|washi)_(hel|che|leg|boo)',a[1])];print(len(new),'new recipes')
