import sys,json; T='minions_new/tools'; sys.path.insert(0,T+'/skill')
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from render_model import draw, quads
from simulate import Sim
RP=sys.argv[1]; out=sys.argv[2]
BIOMES=["desert","badlands","grassland","snowy","jungle","swamp","savanna"]
GROUND={"desert":(219,207,163),"badlands":(190,102,48),"grassland":(110,160,70),"snowy":(240,245,250),"jungle":(80,130,50),"swamp":(90,100,60),"savanna":(150,150,80)}
geo=json.load(open(f'{RP}/models/entity/dunelatch.geo.json'))['minecraft:geometry'][0]; d=geo['description']
ims=[]
for i,b in enumerate(BIOMES):
    f=Sim(RP,'dunelatch').run(3,lambda t:{'property:test:state':2.0,'property:test:biome':float(i)},20)[-1]
    tex=np.asarray(Image.open(f'{RP}/textures/entity/dunelatch_{b}.png').convert('RGBA'))/255
    qs=quads(geo,{k:v for k,v in f['pose'].items() if v},f['hide'])
    im=draw(qs,tex,(d['texture_width'],d['texture_height']),[-.8,.6,-1],np.array([0,4,0],float),34,360,GROUND[b])
    ImageDraw.Draw(im).text((10,8),b.capitalize(),font=ImageFont.load_default(22),fill="black" if b in("desert","snowy") else "white"); ims.append(im)
g=Image.new('RGB',(360*4,360*2),(40,40,40))
for k,im in enumerate(ims): g.paste(im,((k%4)*360,(k//4)*360))
g.save(out); print(out)
