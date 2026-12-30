import numpy as np;from posekit import *
# ---- third person. body yaw (+ = turns to the player's left), waist pitch (+ leans forward), waist roll, right arm az el, left arm az el, blade roll
HOLD=[6,0,0, -12,-10, 30,-64, -58]
CHAN=[0,-5,0, -20,12, 22,-46, -40]
SW=[(0,HOLD),(.17,[-36,1,0, 62,-14, 62,-30, 4]),(.25,[-26,4,0, 54,-16, 60,-32, 0]),(.40,[8,9,0, 2,-20, 58,-32, 0]),(.53,[36,7,0, -44,-22, 62,-28, 0]),(.64,[42,5,0, -56,-20, 66,-28, -6]),(.82,[24,2,0, -34,-20, 48,-48, -30]),(1,HOLD)]
SW=[(WS(t),p) for t,p in SW]
GRIP=np.array([0,-2.,-1])          # file offset from the item pivot to the middle of the fist
def third(p):
    by,wp,wr,ra,re,la,le,rho=p
    R=arm(ra,re,HR);L=arm(la,le,HL);B=rot((0,-by,0));pose={"body":{"rotation":(0,-by,0)},"waist":{"rotation":(wp,0,wr)}}
    pr,pl=SR+R@HR,SL+L@HL;d=pr-pl;b=side(d,rho);W=weapon(d,b)       # all in the body's frame
    return dict(body=np.array([wp,-by,wr]),R=R,L=L,lean=R.T@W,dist=np.linalg.norm(d),d=d)
# ---- first person: fists in view space (right, up, ahead), blade roll, arm anchors
# John, Dec 30: "2", at Minecraft's own angle, and a swing that stays on the screen (scy3.py)
FH=[12.52, -8.67, 17.05, 11.51, -15.54, 17.92, 53.0]
FC=[12.12, -7.07, 17.55, 11.31, -14.34, 18.42, 53.0]
FS=[(0,FH),(0.17,[14.5, -5.5, 14.0, 7.0, -9.5, 12.0, 23.0]),(0.25,[13.5, -6.0, 15.0, 5.5, -9.5, 12.0, 14.0]),(0.4,[5.0, -7.0, 18.0, 4.0, -10.0, 11.5, -4.0]),(0.53,[-4.0, -7.6, 16.5, 3.4, -10.2, 11.0, -17.0]),(0.64,[-6.5, -8.6, 15.0, 3.6, -11.0, 10.8, -17.0]),(0.82,[4.5, -9.8, 16.8, 6.0, -13.0, 12.5, -23.0]),(1,FH)]
FS=[(WS(t),p) for t,p in FS]
AR,AL=np.array([13.,-20,2]),np.array([-13.,-20,2])
def view(v):return np.array([-v[0],24+v[1],v[2]])
def fparm(h,anchor,hand,roll=0):
    """arm whose fist is at h and that comes from anchor (view space): rotation matrix and position offset of the shoulder (world)"""
    H,A=view(h),view(anchor);d=U(H-A);u=np.array([0,0,1.]);u=U(u-d*(u@d))            # the arm's front looks away from the player... flip below
    l=U(hand);f=np.array([0,0,-1.]);f=U(f-l*(f@l));a=frame(np.cross(-l,-f),-l,-f);b=frame(np.cross(-d,-u),-d,-u);R=b@a.T;return R,H-R@hand
def first(p):
    h1,h2,rho=np.array(p[:3]),np.array(p[3:6]),p[6]
    R,sr=fparm(h1,AR,HR);L,sl=fparm(h2,AL,HL);d=view(h1)-view(h2);W=weapon(d,side(d,rho))
    return dict(R=R,L=L,pr=FL*(sr-SR),pl=FL*(sl-SL),lean=R.T@W,dist=np.linalg.norm(d))
