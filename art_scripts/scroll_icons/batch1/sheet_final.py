import sys
from PIL import Image, ImageDraw, ImageFont
import scrolls50 as X
SRC='resource_pack/textures/items/mcrpg_%s.png'
ROW=[("Mage","runecaster","firebolt frost_nova"),("Fighter","duelist","lunge cleave"),("Barbarian","berserker","throwing_axe war_cry"),("Vanguard","bulwark","shield_wall ground_pound"),("Rogue","nightblade","eviscerate vanish"),
("Ranger","falconer","power_shot snare_trap"),("Cleric","lightbearer","smite mend"),("Bard","minstrel","discord song_of_mending"),("Summoner","binder","summon_wolf bolster"),("Necromancer","gravecaller","raise_dead curse")]
F=lambda s: ImageFont.load_default(s)
W,H=164,196; L=8; G=24
g=Image.new("RGB",(L*2+7*W+G,56+10*H),(109,116,123)); d=ImageDraw.Draw(g)
d.rectangle((0,0,L+2*W+G//2,g.height),fill=(84,90,97))
d.text((L+W,28),"In the add-on now",font=F(22),fill="white",anchor="mm"); d.text((L+2*W+G+2.5*W,28),"New",font=F(22),fill="white",anchor="mm")
for r,(c,k,old) in enumerate(ROW):
    for i,n in enumerate(old.split()+X.CLS[k].split()):
        im=Image.open((SRC%n) if i<2 else f"{sys.argv[1]}/{n}.png").convert("RGBA").resize((140,140),0)
        x=L+i*W+(G if i>1 else 0)+12; y=56+r*H+6; g.paste(im,(x,y),im)
        d.text((x+70,y+158),n.replace("_"," ").capitalize(),font=F(17),fill="white",anchor="mm")
g.save(sys.argv[2])
