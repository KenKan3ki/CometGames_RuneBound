import sys; sys.path.insert(0,"."); from stage import scene
from PIL import Image
SC=dict(rally_banner=([("rally_banner",0,0,0,3,{}),("dummy",-26,6,20,0,{})],(0,26,0,90)),
stone_bastion=([("stone_bastion",0,0,0,3,{}),("dummy",0,0,0,0,{})],(0,12,0,120)),
straw_decoy=([("straw_decoy",0,0,0,2.2,{}),("dummy",-28,0,-40,0,{})],(-8,16,0,76)),
caltrops=([("caltrops",0,0,0,2,{}),("dummy",-34,10,-60,0,{})],(-6,10,0,86)),
net=([("net",0,0,0,2,{}),("dummy",3,2,20,0,{})],(0,12,0,90)),
bear_trap=([("bear_trap",-14,0,0,2,{}),("bear_trap",20,8,0,2,{"jaw":70})],(2,6,4,76)),
bone_prison=([("bone_prison",0,0,0,2,{}),("dummy",0,2,0,0,{})],(0,16,0,84)),
bone_wall=([("bone_wall",0,0,0,2,{}),("dummy",-10,34,0,0,{})],(0,14,0,130)),
sword_wall=([("sword_wall",0,40,0,2,{}),("dummy",0,-24,180,0,{})],(0,14,0,140)),
frozen_tomb=([("frozen_tomb",0,0,0,2,{}),("dummy",0,0,0,0,{})],(0,18,0,72)),
rockslide=([("boulder",0,0,0,.1,{"y":10}),("dummy",34,0,30,0,{})],(12,14,0,90)),
beacon_of_hope=([("beacon_of_hope",0,0,20,2,{}),("dummy",28,4,-30,0,{})],(10,20,0,84)),
wild_hunt=([('hunt_hound',-14,0,0,.10,{}),('hunt_hound',16,14,0,.33,{}),('hunt_hawk',6,-8,0,.5,{'y':38})],(0,20,0,84)),
holy_hammer=([("holy_hammer",0,0,0,0.62,{"y":16}),("dummy",30,0,30,0,{})],(12,16,0,80)))
if __name__=="__main__":
    from concurrent.futures import ProcessPoolExecutor
    names=sys.argv[2:] or list(SC); c=min(4,len(names))
    with ProcessPoolExecutor(4) as ex: ims=list(ex.map(one:=__import__("sheet_one").one,names))
    im=Image.new("RGB",(420*c,420*-(-len(names)//c)),"#303030")
    for i,a in enumerate(ims): im.paste(a,(420*(i%c),420*(i//c)))
    im.save(sys.argv[1])
