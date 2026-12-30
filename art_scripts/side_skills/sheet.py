from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
from cube import cube
import sys
FP=next(p for p in ("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",) if Path(p).exists())
f=lambda s:ImageFont.truetype(FP,s)
BG=(43,48,54);SL=(139,139,139);Y=(255,206,92);W=(240,240,240);B=(140,206,255)
O=Path('out');S=Path('../src/resource_pack/textures');V=Path('../van')
g=Image.new('RGB',(1500,2010),BG);d=ImageDraw.Draw(g)
def slot(p,x,y,s,frame=None,name=None,box=104):
    a=Image.open(p).convert('RGBA').crop((0,0,20,20) if Image.open(p).width==20 else (0,0,16,16)); a=a.resize((a.width*s,a.height*s),0)
    d.rectangle((x,y,x+box-1,y+box-1),fill=SL)
    if frame: d.rectangle((x-3,y-3,x+box+2,y+box+2),outline=frame,width=3)
    g.paste(a,(x+(box-a.width)//2,y+(box-a.height)//2),a)
    if name: d.text((x+box/2,y+box+8),name,font=f(18),fill=W,anchor='mt')
def head(y,t): d.text((24,y),t,font=f(24),fill=Y)
NAMES=['farming','mining','woodcutting','fishing','butchering','cooking','scribing']
head(20,'The seven skills')
for i,n in enumerate(NAMES): slot(O/f'skill_{n}.png',44+i*206,66,9,Y,n.title(),160)
head(280,'Parchment and the Worn Scroll (yellow), beside the scrolls you have and Minecraft\'s own (blue)')
R=[(O/'parchment.png',Y,'Parchment'),(V/'paper.png',B,'Paper'),(V/'map_empty.png',B,'Empty map'),(V/'leather.png',B,'Leather'),(O/'worn_scroll.png',Y,'Worn Scroll'),(S/'items/mcrpg_fireball.png',None,'Fireball'),(S/'items/mcrpg_song_of_haste.png',None,'Song of Haste'),(S/'items/mcrpg_soul_swap.png',None,'Soul Swap')]
for i,(p,c,n) in enumerate(R): slot(p,34+i*184,326,8 if Image.open(p).width==16 else 7,c,n,144)
head(520,'Size in your bag')
ALL=[O/f'skill_{n}.png' for n in NAMES]+[O/'parchment.png',O/'worn_scroll.png']+[V/f'{n}.png' for n in('iron_pickaxe','wheat','fish_raw','feather','paper')]+[S/f'items/mcrpg_{n}.png' for n in('fireball','wand','empower','book_apprentice','mana_crystal')]
for i,p in enumerate(ALL): slot(p,24+i*76,562,3 if Image.open(p).width==16 else 2,None,None,64)
head(660,'The Scribing Desk, beside your two tables and Minecraft\'s cartography table')
BL=S/'blocks'
for i,(t,s,n) in enumerate([(O/'mcrpg_scribing_desk_top.png',O/'mcrpg_scribing_desk_side.png','Scribing Desk'),(BL/'mcrpg_class_table_top.png',BL/'mcrpg_class_table_side.png','Class Table'),(BL/'mcrpg_arcane_table_top.png',BL/'mcrpg_arcane_table_side.png','Arcane Table'),(V/'cartography_table_top.png',V/'cartography_table_side1.png','Cartography table')]):
    x=24+i*368; d.rectangle((x,706,x+347,1136),fill=(126,160,200)); c=cube(Image.open(t),Image.open(s),12); g.paste(c,(x+6,726),c); d.text((x+174,1146),n,font=f(18),fill=W,anchor='mt')
head(1190,'The desk\'s screen')
for i,n in enumerate(('fireball','written')): pass
a=Image.open('/tmp/r/fireball_big.png').convert('RGB'); a=a.resize((1090,round(1090*a.height/a.width)),1); g.paste(a,(205,1236))
g=g.crop((0,0,1500,1236+a.height+24)); g.save(sys.argv[1])
