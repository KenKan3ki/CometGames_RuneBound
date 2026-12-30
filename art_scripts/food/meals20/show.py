import glob
from PIL import Image, ImageDraw, ImageFont
F=lambda s: ImageFont.truetype(glob.glob('/usr/share/fonts/**/DejaVuSans.ttf',recursive=True)[0],s)
def sheet(d, out, per=6, z=12):
    c=16*z+12; rows=-(-len(d)//per); o=Image.new('RGBA',(per*c+8,rows*(c+58)),(139,139,139,255)); g=ImageDraw.Draw(o)
    for i,(n,im) in enumerate(d.items()):
        x,y=i%per*c+8,i//per*(c+58)+6; o.alpha_composite(im.resize((16*z,16*z),0),(x,y)); o.alpha_composite(im.resize((32,32),0),(x,y+16*z+2)); s=Image.new('RGBA',(16,16),(0,0,0,0)); s.paste((0,0,0,255),(0,0),im); o.alpha_composite(s.resize((32,32),0),(x+40,y+16*z+2)); g.text((x+80,y+16*z+8),n.replace('_carcass',''),font=F(14),fill='white')
    o.save(out)
