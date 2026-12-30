"""Hand textures for the 20 casting weapons, made the way the spear and John's scythes are: one 32 x 32 picture, one pixel thick, head at the top left, shaft on x = y.
The head is John's icon pixel for pixel (mirrored, because the icon's head is at the top right). Only the shaft is longer: its rows are his own handle rows, listed below."""
from PIL import Image;from pathlib import Path
ICON=Path('resource_pack/textures/items')
# item: (length, first new row, the icon rows that follow, from the head to the butt)
ROWS={
'wand':(19,8,[8,9,10,11,12,11,12,11,13,14,15]),'wand_amethyst':(19,8,[8,9,10,11,12,11,12,11,13,14,15]),'wand_blaze':(19,8,[8,9,10,11,8,9,10,11,13,14,15]),
'wand_bone':(19,8,[8,9,10,11,12,11,12,11,13,14,15]),'wand_ender':(19,8,[8,9,10,11,12,13,10,11,12,14,15]),'wand_frost':(19,8,[8,9,10,11,12,11,12,11,13,14,15]),'wand_storm':(19,8,[8,9,10,11,12,11,12,11,13,14,15]),
'sceptre':(23,8,[8,9,10,8,10,9,11,12,11,12,11,12,13,14,15]),'sceptre_amethyst':(23,8,[8,9,10,11,12,12,14,12,11,12,14,12,13,14,15]),'sceptre_bone':(23,8,[8,9,10,11,12,13,12,14,12,13,10,11,13,14,15]),
'sceptre_golden':(23,8,[8,9,10,11,12,11,12,11,12,9,10,12,13,14,15]),'sceptre_prismarine':(23,8,[8,9,10,11,12,11,12,11,9,10,11,12,13,14,15]),
'summoning_staff':(28,9,[9,10,11,12,13,9,10,13,9,10,14,13,9,11,12,13,10,14,15]),'staff_amethyst':(28,9,[9,10,13,9,10,11,12,13,9,10,13,9,10,11,12,13,10,14,15]),'staff_archmage':(28,11,[11,12,13,14,12,13,14,11,12,13,14,12,13,14,11,14,15]),
'staff_blaze':(28,9,[9,10,11,12,13,9,10,11,12,13,9,10,11,12,13,9,11,14,15]),'staff_bone':(28,9,[9,10,11,12,13,10,11,12,9,10,11,13,12,9,10,11,13,14,15]),'staff_golden':(28,8,[8,9,10,11,12,11,12,11,12,11,9,10,12,11,12,11,12,13,14,15]),
'star_staff':(28,9,[9,10,11,12,13,9,7,10,11,12,13,9,10,11,12,7,13,14,15]),'storm_staff':(28,9,[9,10,11,12,13,11,12,13,11,9,10,12,13,11,12,11,13,14,15])}
def long(item):
    L,s,seq=ROWS[item];assert s+len(seq)==L,(item,s+len(seq),L)
    ic=Image.open(ICON/f'mcrpg_{item}.png').convert('RGBA');out=Image.new('RGBA',(32,32));P=ic.load()
    for y in range(16):
        for x in range(16):
            if P[x,y][3] and (y<s or not 14-y<=x<=16-y):out.putpixel((15-x,y),P[x,y])          # the head, and what hangs beside the shaft
    for j,r in enumerate(seq):
        y=s+j
        for d,x in((1,14-r),(0,15-r),(-1,16-r)):                                               # lit side, middle, dark side
            if 0<=x<16 and P[x,r][3] and 0<=y+d<32:out.putpixel((y+d,y),P[x,r])
    return out
if __name__=='__main__':
    import sys;g=Image.new('RGB',(5*330,4*330),(90,95,102))
    for i,n in enumerate(ROWS):b=long(n).resize((320,320),0);g.paste(b,(i%5*330,i//5*330),b)
    g.save(sys.argv[1])
