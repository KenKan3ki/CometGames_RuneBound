"""The new first-person holds (John, Dec 30: "yes, fix them all and show me"). Third person isn't touched. Every item is turned as much as Minecraft's
own sword is (68% of its flat side to you), solved for each pose."""
import new;from new import *
import build_pack as B
from posekit import U
assert '/tmp/work/holds/' in str(B.OUT),B.OUT
def turnb(d,b,deg):
    d=U(d);b=np.array(b,float);b=U(b-d*(b@d));a=np.radians(deg);return b*np.cos(a)+np.cross(d,b)*np.sin(a)
def flat(s):p,d,b=s;n=np.cross(U(d),U(b));return n@U(np.array(p)+np.array(d)*9)
REF=flat(spec(REST,1))
def faced(size,want,**k):
    """the turn round the shaft that shows `want` of the flat side, on the same side as the game shows a sword"""
    best=min(range(-90,91),key=lambda c:abs(flat(spec(at(c=c,**k),size))*np.sign(REF)-want)+abs(c)*1e-4);return spec(at(c=best,**k),size)
z=lambda k:B.CAST[k]['size']
def dag(d0,e0,h):
    r=(h,tuple(d0),tuple(e0))
    # back the way it came, low and straight: no twirl, never off the screen
    K=[(0,)+r+(0,),(.15,(12.4,-2.2,13),(-.42,.0,.9),(-.55,.6,-.2),0),(.22,(10.8,-2.4,13.8),(-.6,-.02,.8),(-.38,.66,-.2),0),(.35,(3.2,-3.2,16),(-.92,-.06,.4),(-.08,.76,.55),0),(.46,(-4.8,-4.3,15.2),(-.96,-.14,.05),(-.1,.72,.62),0),(.60,(-2.8,-5,14.9),(-.92,-.24,.26),(-.18,.66,.66),0),(.80,(5.6,-4.1,14.3),(-.72,-.32,.6),(-.4,.6,.5),0),(1,)+r+(0,)]
    return [(B.WD(x[0]),)+tuple(x[1:]) for x in K]
def apply():
    C=B.CAST
    C['wand'].update(hf=spec(REST,z('wand')),cf=faced(z('wand'),.70,a=16,b=8,x=-.13,y=.08,z=-.05))
    C['sceptre'].update(hf=faced(z('sceptre'),.68,a=5,b=0,x=-.03,y=-.13,z=-.14),cf=faced(z('sceptre'),.85,a=17,b=8,x=-.16,y=-.06,z=-.20))
    C['staff'].update(hf=faced(z('staff'),.68,a=7,b=0,x=.02,y=-.19,z=-.26),cf=faced(z('staff'),.70,a=18,b=6,x=-.17,y=-.14,z=-.36))
    # the guitar keeps its old hold (John, Dec 30)
    d0=(-.56,-.36,.75);B.FDK=dag(d0,turnb(d0,(-.5,.3,.8),-38),(9.2,-2.9,14.2));B.DA3,B.DA1,B.DBASE=B.dagger_data();B.POSES.update(B.solve())
    return {k:[round(100*abs(flat(C[k][w]))) for w in('hf','cf')] for k in('wand','sceptre','staff')}
if __name__=='__main__':
    print(apply());B.main()
    import sheet;from sheet import *
    r=shots(['wand','sceptre','staff_archmage','guitar','dagger'],(None,B.OUT));grid([x for x in r if not(x[0]=='dagger' and x[1])],'/tmp/try.png')
