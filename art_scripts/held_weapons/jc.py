import re,json
def load(p):
    s=open(p,encoding='utf-8-sig').read()
    out=[];i=0;q=False
    while i<len(s):
        c=s[i]
        if q:
            out.append(c)
            if c=='\\': out.append(s[i+1]);i+=1
            elif c=='"': q=False
        elif c=='"': q=True;out.append(c)
        elif s[i:i+2]=='//':
            while i<len(s) and s[i]!='\n': i+=1
            continue
        elif s[i:i+2]=='/*': i=s.index('*/',i)+1
        else: out.append(c)
        i+=1
    s=re.sub(r',(\s*[}\]])',r'\1',''.join(out))
    return json.loads(s)
