import sys
from PIL import Image, ImageDraw, ImageFont
import scrolls_b6 as X
SRC='resource_pack/textures/items/mcrpg_%s.png'
ROW=[('Vanguard','bulwark','shield_wall last_rampart'),('Fighter','duelist','cleave falling_star'),('Barbarian','berserker','earthshaker split_the_earth'),('Mage','runecaster','frost_nova frost_armor'),('Rogue','nightblade','vanish smoke_screen'),('Cleric','lightbearer','aegis heavens_gate'),('Ranger','falconer','snare_trap pack_hunt'),('Necromancer','gravecaller','bone_shield grave_hands')]
import re
NAMES={}
for b in '123456': NAMES.update(re.findall(r'^\| (\w+) \| ([A-Z][^|]*?) \|',open(f'scroll_icons_batch{b}/list.md').read(),re.M))
F=lambda s: ImageFont.load_default(s)
W,H=164,196; L=8; G=24
g=Image.new("RGB",(L*2+6*W+G,56+len(ROW)*H),(109,116,123)); d=ImageDraw.Draw(g)
d.rectangle((0,0,L+2*W+G//2,g.height),fill=(84,90,97))
d.text((L+W,28),"In the add-on now",font=F(22),fill="white",anchor="mm"); d.text((L+2*W+G+2*W,28),"New",font=F(22),fill="white",anchor="mm")
for r,(c,k,old) in enumerate(ROW):
    for i,n in enumerate(old.split()+X.CLS[k].split()):
        im=Image.open((SRC%n) if i<2 else f"{sys.argv[1]}/{n}.png").convert("RGBA").resize((140,140),0)
        x=L+i*W+(G if i>1 else 0)+12; y=56+r*H+6; g.paste(im,(x,y),im)
        d.text((x+70,y+158),NAMES.get(n,n.replace("_"," ").title()),font=F(16),fill="white",anchor="mm")
g.save(sys.argv[2])
