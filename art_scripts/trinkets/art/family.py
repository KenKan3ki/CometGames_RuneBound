from PIL import Image, ImageDraw
import trinkets as T; from sheet import icon, font
R="/tmp/w/src/resource_pack/textures/items/mcrpg_"
old=[Image.open(R+n+".png").convert("RGBA") for n in "blood_chalice ember_lantern evoker_signet frostheart raven_feather star_compass storm_jar jack_bomb plague_vial sanctified_bell".split()]
import sys
new=[icon(a) for a in sys.argv[2:]]
W=max(len(old),len(new))*80+20
im=Image.new("RGB",(W,360),"#c6c6c6"); d=ImageDraw.Draw(im); d.rectangle((0,180,W,360),fill="#1b1b1f")
for b in (0,180):
    for j,row in enumerate((old,new)):
        for i,a in enumerate(row): s=a.resize((64,64),0); im.paste(s,(18+i*80,14+b+j*84),s)
im.save(sys.argv[1])
