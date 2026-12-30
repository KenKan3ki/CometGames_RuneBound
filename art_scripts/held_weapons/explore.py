import sys;from sim import *;from posekit import *;import scythe_pose as S
from PIL import Image,ImageDraw
def scene(P,item_pose,pose,first):
    M=P.geo.place(pose);q=[]
    for n,qs in P.geo.q.items():
        if first and n not in('rightarm','rightsleeve','leftarm','leftsleeve'):continue
        if qs:q+=P._x(qs,M[n],P.geo.b[n]["pivot"])
    m,T=M["rightitem"];A=P.ag.place(item_pose,(m,T-m@np.array([0,24.,0])))
    for n,qs in P.ag.q.items():
        if qs:q+=P._x(qs,A[n],P.ag.b[n]["pivot"])
    P.q=q
Z=lambda r=(0,0,0),p=(0,0,0):{"rotation":list(r),"position":list(p),"scale":[1.]*3}
def tp(P,p):
    s=S.third(p);scene(P,{"held":Z(p=(0,24+S.GRIP[1],S.GRIP[2])),"lean":Z(euler(s["lean"])),"mesh":Z(p=(0,0,-27.577))},{"body":Z((0,s["body"][1],0)),"waist":Z((s["body"][0],0,s["body"][2])),"head":Z((0,-s["body"][1],0)),"rightarm":Z(euler(s["R"])),"leftarm":Z(euler(s["L"]))},False);return s
def fp(P,p):
    s=S.first(p);scene(P,{"held":Z(p=(0,24+S.GRIP[1],S.GRIP[2])),"lean":Z(euler(s["lean"])),"mesh":Z(p=(0,0,-27.577))},{"rightarm":Z(euler(s["R"]),s["pr"]),"leftarm":Z(euler(s["L"]),s["pl"])},True);return s
if __name__=='__main__':
    P=Player('mcrpg:scythe');rows=[]
    T=[0,.09,.17,.27,.33,.40,.46,.53,.64,.73,.82,.91]
    for lab,k in [('hold',0)]+[(f'{t:.2f}',t) for t in T[1:]]+[('channel',None)]:
        a=S.CHAN if k is None else smooth(S.SW,k);b=S.FC if k is None else smooth(S.FS,k)
        s=tp(P,a);r=[P.shot((-1,-.15,.35),W=230,H=250,span=60,centre=(0,18,-4)),P.shot((0.35,-.15,1),W=230,H=250,span=60,centre=(0,18,-4)),P.shot((0,-1,.01),W=230,H=250,span=60,centre=(0,18,-4))]
        s2=fp(P,b);r.append(P.fp(400,250));im=Image.new('RGB',(230*3+400,250));x=0
        for i in r:im.paste(i,(x,0));x+=i.width
        ImageDraw.Draw(im).text((4,4),f"{lab} dist {s['dist']:.1f} / {s2['dist']:.1f}",fill='white');rows.append(im)
    W=rows[0].width;g=Image.new('RGB',(W*2,250*((len(rows)+1)//2)))
    for i,r in enumerate(rows):g.paste(r,(i%2*W,i//2*250))
    g.save(sys.argv[1] if len(sys.argv)>1 else '/tmp/w/ex.png')
