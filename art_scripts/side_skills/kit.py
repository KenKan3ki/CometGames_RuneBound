from PIL import Image
def pic(rows,pal,n=16):
    r=rows.strip('\n').split('\n'); assert len(r)==n,(len(r)); im=Image.new('RGBA',(n,n))
    for y,l in enumerate(r):
        assert len(l)==n,(y,len(l),l)
        for x,c in enumerate(l):
            if c!='.': im.putpixel((x,y),tuple(int(pal[c][i:i+2],16) for i in(1,3,5))+(255,))
    return im
