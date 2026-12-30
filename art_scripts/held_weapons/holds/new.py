"""New first-person holds for the casters: the angle of the game's own sword (REST, measured on John's photo), moved a little per kind."""
import sys;sys.path[:0]=['/tmp/work/holds/tools']
import numpy as np
from fp3 import REST,PIV,T,R
import build_pack as B
assert '/tmp/work/holds/' in str(B.OUT),B.OUT
def spec(M,size,mirror=False):
    """the game's item matrix -> our (point of the grip, where the head points, where the icon's clockwise side points): right, up, ahead, in pixels"""
    k=size/.68;o=lambda v:np.array([v[0],v[1],-v[2]]);r=M[:3,:3]/.68;s=2**-.5
    return tuple(16*k*o((M@np.array([2.5/16,2.5/16,.5,1]))[:3])),o(r@[s,s,0]),o(r@[s,-s,0])*(-1 if mirror else 1)
def at(a=0,b=0,c=0,x=0,y=0,z=0):return T(*(PIV+[x,y,z]))@R('z',a)@R('x',-b)@R('y',c)@T(*-PIV)@REST
