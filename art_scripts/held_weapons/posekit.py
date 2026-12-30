"""Solves poses: arms that reach points, a long weapon that runs through both hands, Euler angles without jumps."""
import math,numpy as np
from sim import rot,euler,FL,Geo,vanilla
G=Geo(vanilla()['g'],[],0)
U=lambda v:np.array(v,float)/np.linalg.norm(v)
SR,SL=np.array([5.,22,0]),np.array([-5.,22,0])          # shoulders, world (x = player's right, -z = forward)
HR,HL=np.array([1.,-9,0]),np.array([-1.,-9,0])           # middle of the fist from the shoulder
def frame(x,y,z):return np.stack([x,y,z],1)
def arm(az,el,hand):
    """rotation matrix (in the body) that points the fist at azimuth az (0 ahead, + to the player's right), elevation el."""
    a,e=math.radians(az),math.radians(el);d=np.array([math.sin(a)*math.cos(e),math.sin(e),-math.cos(a)*math.cos(e)]);u=np.array([-math.sin(a)*math.sin(e),math.cos(e),math.cos(a)*math.sin(e)])
    # arm local: fist direction h, front (0,0,-1). Turn so h -> d, front -> u
    h=U(hand);f=np.array([0,0,-1.]);f=U(f-h*(f@h));A=frame(np.cross(-h,-f),-h,-f);B=frame(np.cross(-d,-u),-d,-u);return B@A.T
def weapon(d,b):
    """world matrix of a weapon whose head points along d (local -z) and whose blade side (local -y) along b."""
    z=-U(d);y=-(np.array(b,float)-z*(np.array(b,float)@z));y=U(y);return frame(np.cross(y,z),y,z)
def side(d,rho,up=(0,1,0)):
    """blade direction: rho 0 = flat, pointing to the left of d; +90 = up, -90 = down"""
    d=U(d);l=U(np.cross(np.array(up,float),d));u=np.cross(d,l);r=math.radians(rho);return l*math.cos(r)+u*math.sin(r)
def smooth(keys,t):
    """keys: [(time, value array)], monotone cubic-ish (catmull with real times)"""
    T=[k[0] for k in keys];V=[np.array(k[1],float) for k in keys]
    if t<=T[0]:return V[0]
    if t>=T[-1]:return V[-1]
    i=max(j for j in range(len(T)) if T[j]<=t);h=T[i+1]-T[i];f=(t-T[i])/h
    def m(j):
        if j==0 or j==len(T)-1:return np.zeros_like(V[0])
        a,b=(V[j]-V[j-1])/(T[j]-T[j-1]),(V[j+1]-V[j])/(T[j+1]-T[j]);w=2*a*b/np.where(np.abs(a+b)<1e-9,1,a+b);return np.where(a*b>0,w,0)   # harmonic mean: no overshoot
    a,b=m(i),m(i+1);return V[i]*(2*f**3-3*f*f+1)+h*a*(f**3-2*f*f+f)+V[i+1]*(3*f*f-2*f**3)+h*b*(f**3-f*f)

# 0.22.1: the swings last as long as the wait between two hits (scythe .7 s, dagger .5 s). The strike keeps its old speed, the way back takes the rest.
def warp(t,strike,at):return t if t in(0,1) else round(t*at/strike if t<=strike else at+(t-strike)*(1-at)/(1-strike),4)
WS=lambda t:warp(t,.64,.43)        # scythe: .45 s -> .7 s
WD=lambda t:warp(t,.46,.38)        # dagger: .40 s -> .5 s
