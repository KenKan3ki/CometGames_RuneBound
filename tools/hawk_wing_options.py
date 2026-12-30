import json, sys
sys.path.insert(0,'tools')
import geo_render, make_hawk
from PIL import Image, ImageDraw
geo=json.load(open('resource_pack/models/entity/mcrpg_hawk.geo.json')); tex=Image.open('resource_pack/textures/entity/mcrpg_hawk.png')
base={k:dict(v) for k,v in make_hawk.PERCH.items()}
def pose(wl, tl, posl, sc=(1,1,1)):
    p={k:dict(v) for k,v in base.items()}
    p['wing_l']={'rotation':wl,'position':posl,'scale':list(sc)}; p['wing_r']={'rotation':[wl[0],-wl[1],-wl[2]],'position':[-posl[0],posl[1],posl[2]],'scale':list(sc)}
    p['tip_l']={'rotation':tl}; p['tip_r']={'rotation':[tl[0],-tl[1],-tl[2]]}
    return p
variants=json.loads(sys.argv[1])
V={"side":[-1,0.1,0],"quarter":[-0.8,0.5,-1],"back":[0.4,0.35,1]}
S=240; g=Image.new('RGB',(S*len(V),(S+20)*len(variants)),'#23262e'); d=ImageDraw.Draw(g)
for r,(name,wl,tl,pl,*sc) in enumerate(variants):
    for c,v in enumerate(V.values()):
        im=geo_render.render(geo,tex,pose(wl,tl,pl,*(sc or [(1,1,1)])),{"v":v},S,[0,7,0,22],'#23262e')['v']
        g.paste(im,(c*S,r*(S+20)+20))
    d.text((6,r*(S+20)+3),name,fill="white")
g.save(sys.argv[2])
