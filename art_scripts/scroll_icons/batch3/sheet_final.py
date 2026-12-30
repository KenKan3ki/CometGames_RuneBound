import sys
from PIL import Image, ImageDraw, ImageFont
import scrolls_b3 as X
SRC='resource_pack/textures/items/mcrpg_%s.png'
ROW=[('Mage', 'runecaster', 'blink meteor'), ('Fighter', 'duelist', 'guard_stance twin_cut'), ('Barbarian', 'berserker', 'double_axe reckless_swing'), ('Vanguard', 'bulwark', 'hook_chain steadfast'), ('Rogue', 'nightblade', 'vanish cat_landing'), ('Ranger', 'falconer', 'smoke_arrow call_hawk'), ('Cleric', 'lightbearer', 'aegis lasting_light'), ('Bard', 'minstrel', 'discord song_of_tides'), ('Summoner', 'binder', 'stone_golem mend_pack'), ('Necromancer', 'gravecaller', 'bone_shield feast')]
import re
NAMES={}
for b in '123': NAMES.update(re.findall(r'^\| (\w+) \| ([A-Z][^|]*?) \|',open(f'scroll_icons_batch{b}/list.md').read(),re.M))
F=lambda s: ImageFont.load_default(s)
W,H=164,196; L=8; G=24
g=Image.new("RGB",(L*2+7*W+G,56+10*H),(109,116,123)); d=ImageDraw.Draw(g)
d.rectangle((0,0,L+2*W+G//2,g.height),fill=(84,90,97))
d.text((L+W,28),"In the add-on now",font=F(22),fill="white",anchor="mm"); d.text((L+2*W+G+2.5*W,28),"New",font=F(22),fill="white",anchor="mm")
for r,(c,k,old) in enumerate(ROW):
    for i,n in enumerate(old.split()+X.CLS[k].split()):
        im=Image.open((SRC%n) if i<2 else f"{sys.argv[1]}/{n}.png").convert("RGBA").resize((140,140),0)
        x=L+i*W+(G if i>1 else 0)+12; y=56+r*H+6; g.paste(im,(x,y),im)
        d.text((x+70,y+158),NAMES.get(n,n.replace("_"," ").title()),font=F(16),fill="white",anchor="mm")
g.save(sys.argv[2])
