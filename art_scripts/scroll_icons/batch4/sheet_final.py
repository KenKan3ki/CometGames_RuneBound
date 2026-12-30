import sys
from PIL import Image, ImageDraw, ImageFont
import scrolls_b4 as X
SRC='resource_pack/textures/items/mcrpg_%s.png'
ROW=[('Mage', 'runecaster', 'gust gravity_well'), ('Fighter', 'duelist', 'finisher parry'), ('Barbarian', 'berserker', 'rend cyclone_axe'), ('Vanguard', 'bulwark', 'steadfast bodyguard'), ('Rogue', 'nightblade', 'fan_of_knives shadow_strike'), ('Ranger', 'falconer', 'rain_of_arrows volley'), ('Cleric', 'lightbearer', 'smite wings_of_light'), ('Bard', 'minstrel', 'song_of_haste shatter_pitch'), ('Necromancer', 'gravecaller', 'deaths_door raise_champion')]
import re
NAMES={}
for b in '1234': NAMES.update(re.findall(r'^\| (\w+) \| ([A-Z][^|]*?) \|',open(f'scroll_icons_batch{b}/list.md').read(),re.M))
F=lambda s: ImageFont.load_default(s)
W,H=164,196; L=8; G=24
g=Image.new("RGB",(L*2+8*W+G,56+len(ROW)*H),(109,116,123)); d=ImageDraw.Draw(g)
d.rectangle((0,0,L+2*W+G//2,g.height),fill=(84,90,97))
d.text((L+W,28),"In the add-on now",font=F(22),fill="white",anchor="mm"); d.text((L+2*W+G+3*W,28),"New",font=F(22),fill="white",anchor="mm")
for r,(c,k,old) in enumerate(ROW):
    for i,n in enumerate(old.split()+X.CLS[k].split()):
        im=Image.open((SRC%n) if i<2 else f"{sys.argv[1]}/{n}.png").convert("RGBA").resize((140,140),0)
        x=L+i*W+(G if i>1 else 0)+12; y=56+r*H+6; g.paste(im,(x,y),im)
        d.text((x+70,y+158),NAMES.get(n,n.replace("_"," ").title()),font=F(16),fill="white",anchor="mm")
g.save(sys.argv[2])
