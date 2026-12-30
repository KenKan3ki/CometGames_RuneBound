from diag import *; D.clear()
def dg(n,fn):
    g=[["."]*16 for _ in range(16)]
    for y in range(16):
        for x in range(16):
            c=fn(x-y,x+y,x,y)
            if c: g[y][x]=c
    D[n]=["".join(r) for r in g]
def inside(u,v,a,b,half,rnd=3):
    e=min(v-a,b-v); return e>=0 and abs(u)<=half-max(0,rnd-e)*1.3
def cheese(u,v,x,y):
    c=abs(u-1)                                           # the cheese slice's corner hangs out in the middle
    if v>=18 and v<=23.5-c*.75: return "s" if v<20 and u<1 else "q" if v>=22-c*.75 or u>4 else "r"
    if v>=18 and v==24-int(c*.75) and c<4: return "p"
    if not inside(u,v,7,22,11): return None
    if v>=16:
        if v<=17: return "2" if v==16 or abs(u)>9 else "2"
        if v<=19: return "r" if u<4 else "q"
        return "2" if v==20 else "1"
    if v<=8 or not inside(u,v,7,30,9,3): return "2"
    if v<=10 and u<3: return "e"
    if u>5 or v>=14: return "c"
    return "d"
def corn(u,v,x,y):
    if not inside(u,v,7,23,11): return None
    if v>=22: return "2" if u<4 else "1"
    if v==21: return "3"
    bu=abs(u-0)+abs(v-11.5)*1.1
    if 9<=v<=14 and abs(u)<=3: return "z" if v<=11 and u<=1 else "y" if v<=13 else "x"
    if u in(-1,0) and 15<=v<=18: return "y" if v<18 else "x"
    if v>=16:
        if u>8: return "g"
        s={(9,8):"v",(6,11):"v",(12,6):"h",(5,13):"h",(10,9):"h",(3,14):"v",(8,11):"h",(13,4):"h",(11,8):"v"}.get((x,y))
        return s or ("u" if v<=19 else "h")
    if v<=8 or v==15 or not inside(u,v,7,30,9,3): return "2" 
    if v<=10 and u<2: return "5"
    return "3" if u>5 or v==14 else "4"
dg("cheeseX",cheese); dg("cornX",corn)
def blt(u,v,x,y):
    L=9
    if v in(15,16,17,18) or v in(13,14): L=10
    if v in(17,18,19): L=12
    if v<6 or v>24 or abs(u)>L-(2 if v in(6,24) else 0): return None
    if v==6: return "3"
    if v<=9: return ("e" if u<3 else "d") if abs(u)<8 else "3"
    if v==10: return "3"
    if v<=12: return "z" if v==11 and u in(-5,-3,3,5) else ("J" if (u//3)%2 else "I") if v==11 else "H" if (u//3)%3==0 else "I"
    if v<=15: 
        k=(u+10)%7
        if k==0: return "I"
        return "W" if v==13 and k in(2,) else "U" if v==15 or k==6 else "V"
    if v<=19:
        k=(u+(v-16)*2)%8
        return "R" if k in(0,1) and v in(17,18) else "L" if v==19 else "O" if k==2 else "M" if v==18 else "N"
    if v==20: return "3"
    if v<=22: return ("d" if u<3 else "c") if abs(u)<8 else "3"
    return "2" if v==23 or u<0 else "1"
dg("blt3",blt)
d("blt1","""
.......b........
.......b........
..3333333333332.
.3deeedeedddd32.
.33333333333322.
.VWVUIJVWVUzNRML
JIVUzNRNMVUJIMN.
.INRNMMMNRNIIH..
..333333333332..
..deeddedddc32..
..333333333332..
..deddedddcc32..
.NzVWVUJJVWVIIH.
NRNMJJIIIJUUIHML
.MM33333333332..
..deddedddcc31..
""")
d("blt2","""
................
.......b........
.......b........
..3333333333332.
.3deeeddeddddc31
.3eddeddddddcc31
.33333333333332.
.JzJJIzzJIIJzIH.
JIIVWVVUIVWVVUHG
.HVVVUUTVVVUUTG.
NRROMNRROMNRROML
ONMNNOMMNNOMMNNL
.ML.MMML.MMML.L.
.33333333333332.
.3deddedddddcc31
..222222222222..
""")
d("fish1","""
................
................
.....222222.....
...2256655222...
..225665555442..
..256555554442..
..255555544432..
..33z333zz3333..
.zJzJIzzIJzIJIG.
JIIJ%%IJI%%IIJHG
@$%%$$%$$$$$#$@!
@#$$#$$$##$#@##!
.!@@!@@@!@@@!!!.
..444444444432..
..344444444321..
...2222222222...
""")
d("fish2","""
................
................
....2222222.....
..22566555522...
..256655554442..
..255555544442..
..233333333332&&
.&zJIzJIIzJIIG/&
&**JIIHIIHII**/&
*1/**/*/**/**/&.
***/**/**/***&..
&&**&**&**&&&/&.
..44444444442&/&
..34444444432.&&
...222222222....
................
""")
def fishd(u,v,x,y):
    L=9
    if v in(11,12): L=10
    if 13<=v<=19: L=12 if 14<=v<=18 else 11
    if v<6 or v>24 or abs(u)>L-(2 if v in(6,24) else 0): return None
    if v==6: return "3"
    if v<=9: return ("e" if u<3 else "d") if abs(u)<8 else "3"
    if v==10: return "3"
    if v==11: return "J" if (u//4)%2 else "z"
    if v==12: return "I" if (u//4)%3 else "H"
    if v<=19:
        if v==19 or u>=11: return "!" if v==19 else "@"
        if abs(u)>10: return "@"
        k=(u*3+v*5)%11
        return "%" if v<=14 and k<5 else "@" if k in(3,) else "#" if v>=17 or k==7 else "$"
    if v==20: return "3"
    if v<=22: return ("d" if u<3 else "c") if abs(u)<8 else "3"
    return "2" if v==23 or u<0 else "1"
dg("fish3",fishd)
d("steak1","""
................
................
..3333333333332.
.3deeeddeddddc31
.3eddeddddddcc31
.33333333333332.
.08z8800z88z880.
.srsrrssrrrsrrq.
jksrkkrrqkksrqkj
kllkllkklklkkkkj
kmnnmmnnnmmnnmkj
kmmnnmmmnnmmmmkj
.jjkjjjkjjjkjjj.
.33333333333332.
.3deddedddddcc31
..222222222222..
""")
def steakd(u,v,x,y):
    L=9
    if v in(12,13): L=10
    if 14<=v<=20: L=12 if 15<=v<=19 else 11
    if v<6 or v>25 or abs(u)>L-(2 if v in(6,25) else 0): return None
    if v==6: return "3"
    if v<=9: return ("e" if u<3 else "d") if abs(u)<8 else "3"
    if v==10: return "3"
    if v==11: return "s" if u<2 else "r"
    if v==12: return "s" if (u//3)%2 else "r"
    if v in(13,14) and (u//3)%3==0: return "r" if v==13 else "q"
    if v<=20:
        if v>=20 or abs(u)>=11: return "j"
        if v in(13,14): return "l" if u<4 else "k"
        if v in(16,17): return "n" if (u//2)%3 else "m"
        if v in(18,): return "m" if (u//2)%4 else "k"
        return "k"
    if v==21: return "8" if (u//2)%3 else "0"
    if v<=23: return ("d" if u<3 else "c") if abs(u)<8 else "3"
    return "2" if u<0 else "1"
dg("steak2",steakd)
d("steak3","""
................
................
..........2222..
........2256552.
......22566554s2
.....2566555ssrj
....256655ssrllj
...25665ssrlnmkj
..2565ssrjlnmkj1
.256ssrlljnmkj31
.25srlnmkjmkj31.
.2srjlnmkjkj31..
.jllnjnmkjj31...
.jknmkjkj331....
.jjkkjj111......
...jjj..........
""")
if __name__=="__main__":
    look(list(D),"v2.png",4,16)
    for n in D:
        if n in("cheeseX","cornX","blt3","fish3","steak2"): print(n+"\n"+"\n".join(D[n]))
