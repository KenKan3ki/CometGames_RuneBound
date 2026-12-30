"""python3 replay_cmp.py seeds...: two replays (/tmp/rA<seed>.txt from the old scripts, /tmp/rB<seed>.txt from the new, made with replay.sh) without what goes to the screen (title, action bar); prints every other difference. NO_LORE=1 also ignores the lore on items."""
import os,re,sys
strip=lambda l:re.sub(r'(setLore |"lore":)\[(?:"(?:[^"\\]|\\.)*",?)*\]',r'\1[]',l) if os.environ.get('NO_LORE') else l
def rec(f):
    out=[];msg=False
    for l in open(f,encoding='utf8'):
        if re.match(r'\d+ \S+ (bar|title) ',l): msg=True; continue
        if msg and not re.match(r'\d+ \S+ |\[\d+,"|round \d+ ',l): continue   # the rest of a message of several lines
        msg=False; out.append(strip(l))
    return out
bad=0
for s in sys.argv[1:]:
    a,b=rec(f'/tmp/rA{s}.txt'),rec(f'/tmp/rB{s}.txt'); d=[(x,y) for x,y in zip(a,b) if x!=y and x!='every 4\n']; bad+=len(d)+abs(len(a)-len(b))
    print('seed',s,len(a),len(b),'lines, different:',len(d)); [print('   A',x[:200],'   B',y[:200]) for x,y in d[:4]]
print('TOTAL different',bad)
