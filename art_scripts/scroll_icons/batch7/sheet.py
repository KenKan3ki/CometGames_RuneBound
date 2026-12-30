import sys
from PIL import Image, ImageDraw, ImageFont
F=ImageFont.load_default; N=[('summon_toad','Bog Toad'),('summon_raven','Storm Raven'),('summon_beetle','Crystal Beetle'),('summon_manta','Sky Manta'),('summon_treant','Ancient Treant'),('summon_dragon','Spirit Dragon')]
O=[('summon_wolf','Spirit Wolf'),('summon_wisp','Wisp'),('stone_golem','Stone Golem'),('summon_imp','Ember Imp'),('summon_sprite','Frost Sprite'),('thorn_guardian','Thorn Guardian')]
W=220; g=Image.new('RGB',(6*W+20,1000),(109,116,123)); d=ImageDraw.Draw(g)
def row(y,label,items,src):
    d.text((g.width//2,y+20),label,font=F(26),fill='white',anchor='mm')
    for i,(n,t) in enumerate(items):
        im=Image.open(src%n).convert('RGBA').resize((200,200),0); g.paste(im,(20+i*W,y+45),im); d.text((120+i*W,y+262),t,font=F(20),fill='white',anchor='mm')
row(0,'New',N,'final/%s.png'); 
for i,(n,t) in enumerate(N):
    m={'summon_toad':'bog_toad','summon_raven':'storm_raven','summon_beetle':'crystal_beetle','summon_manta':'sky_manta','summon_treant':'ancient_treant','summon_dragon':'spirit_dragon'}[n]
    im=Image.open(f'/tmp/beasts/r/{m}/{m}_three_quarter.png').convert('RGBA'); bg=im.getpixel((0,0)); im=im.convert('RGB')
    from PIL import ImageChops
    box=ImageChops.difference(im,Image.new('RGB',im.size,bg[:3])).getbbox(); im=im.crop(box); im.thumbnail((210,300)); 
    px=im.load()
    for x in range(im.width):
        for y in range(im.height):
            if all(abs(px[x,y][k]-bg[k])<4 for k in range(3)): px[x,y]=(109,116,123)
    g.paste(im,(20+i*W+(200-im.width)//2,350+(300-im.height)//2))
d.text((g.width//2,320),'Your models',font=F(26),fill='white',anchor='mm')
row(690,'In the add-on now',O,'/home/user/v3/src/resource_pack/textures/items/mcrpg_%s.png')
g.save(sys.argv[1])
