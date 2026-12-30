"""Molang to Python compiler, enough for the vanilla player and our files. env: dict; missing variables raise, missing queries are 0."""
import re,math
TOK=re.compile(r"\s*(?:(\d+\.?\d*(?:[eE][-+]?\d+)?|\.\d+)f?|([A-Za-z_][\w.]*)|('[^']*')|(->|\?\?|&&|\|\||[<>=!]=|[-+*/()<>!?:,;=]))")
D=math.radians
cl=lambda v,a,b:max(a,min(b,v))
def _ease(t):return t
FUN=dict(sin=lambda a:math.sin(D(a)),cos=lambda a:math.cos(D(a)),abs=abs,min=min,max=max,floor=math.floor,ceil=math.ceil,round=round,sqrt=lambda a:math.sqrt(max(a,0)),exp=math.exp,
 pow=lambda a,b:(max(a,0)**b if b%1 else a**b),mod=math.fmod,clamp=cl,lerp=lambda a,b,t:a+(b-a)*t,inverse_lerp=lambda a,b,v:(v-a)/(b-a),atan2=lambda a,b:math.degrees(math.atan2(a,b)),
 hermite_blend=lambda t:3*t*t-2*t**3)
class Env(dict):
    owner=None
def norm(k):
    k=k.lower()
    for a,b in(('q.','query.'),('v.','variable.'),('t.','temp.'),('c.','context.')):
        if k.startswith(a):k=b+k[2:]
    return k
class P:
    def __init__(s,src):
        s.t=[];i=0;src=src.strip()
        while i<len(src):
            m=TOK.match(src,i)
            if not m: raise SyntaxError(f'{src!r} at {i}: {src[i:i+20]!r}')
            s.t.append((m.lastindex,m.group(m.lastindex)));i=m.end()
            while i<len(src) and src[i].isspace(): i+=1
        s.t.append((0,None));s.i=0;s.src=src
    def pk(s): return s.t[s.i][1] if s.t[s.i][0]!=3 else None
    def tk(s,*o):
        if s.t[s.i][0]==4 and s.t[s.i][1] in o: s.i+=1;return s.t[s.i-1][1]
    def top(s):
        # simple expression or statements
        out=[];ret=None
        while s.t[s.i][1] is not None:
            if s.t[s.i][0]==2 and s.t[s.i][1].lower()=='return': s.i+=1;ret=s.tern();s.tk(';');out.append(('r',ret));continue
            if s.t[s.i][0]==2 and s.t[s.i+1]==(4,'='): k=norm(s.t[s.i][1]);s.i+=2;out.append(('a',k,s.tern()))
            else: out.append(('e',s.tern()))
            if not s.tk(';') and s.t[s.i][1] is not None: raise SyntaxError('leftover in '+s.src)
        return out
    def tern(s):
        c=s.nul()
        if s.tk('?'):
            a=s.tern();b=s.tern() if s.tk(':') else '0.0'
            return f'({a} if {c} else {b})'
        return c
    def nul(s):
        a=s.bin(0)
        while s.tk('??'): b=s.bin(0);a=f'nn(lambda:{a},lambda:{b})'
        return a
    L=[('||',),('&&',),('==','!='),('<','>','<=','>='),('+','-'),('*','/')]
    def bin(s,n):
        if n==len(s.L): return s.un()
        a=s.bin(n+1)
        while 1:
            o=s.tk(*s.L[n])
            if not o: return a
            b=s.bin(n+1);a=f'float(bool({a}) or bool({b}))' if o=='||' else f'float(bool({a}) and bool({b}))' if o=='&&' else f'dv({a},{b})' if o=='/' else f'({a}{o}{b})'
    def un(s):
        if s.tk('-'): return f'(-{s.un()})'
        if s.tk('!'): return f'float(not {s.un()})'
        if s.tk('('): v=s.tern();assert s.tk(')'),s.src;return f'({v})'
        ty,k=s.t[s.i];s.i+=1
        if ty==1: return repr(float(k))
        if ty==3: return k
        assert ty==2,(s.src,k)
        k=norm(k);args=None
        if s.tk('('):
            args=[]
            while not s.tk(')'): args.append(s.tern());s.tk(',')
        if s.tk('->'): return s.un().replace('G(e,','G(e.owner,').replace('Q(e,','Q(e.owner,')
        if k=='this': return 'this'
        if k=='math.pi': return 'math.pi'
        if k.startswith('math.'): return f'F[{k[5:]!r}]({",".join(args)})'
        if k.startswith('query.'): return f'Q(e,{k!r},{",".join(args or [])})'
        return f'G(e,{k!r})'
def G(e,k):
    if k not in e: raise NameError('unset '+k)
    return e[k]
def Q(e,k,*a):
    v=e.get(k,0.0)
    return v(*a) if callable(v) else v
def nn(a,b):
    try:return a()
    except NameError:return b()
dv=lambda a,b:a/b if b else 0.0
C={}
def comp(src):
    if src in C:return C[src]
    st=P(src).top();lines=['def f(e,this):'];simple=len(st)==1 and st[0][0]=='e'
    for x in st:
        lines.append('  return '+x[1] if x[0]=='r' or (simple) else f'  e[{x[1]!r}]={x[2]}' if x[0]=='a' else '  '+x[1])
    if not simple and st[-1][0]!='r': lines.append('  return 0.0')
    ns=dict(F=FUN,G=G,Q=Q,nn=nn,dv=dv,math=math);exec('\n'.join(lines),ns);C[src]=ns['f'];return ns['f']
def ev(src,e,this=0.0):
    if isinstance(src,(int,float)) :return float(src)
    v=comp(src)(e,this);return v if isinstance(v,str) else float(v)
