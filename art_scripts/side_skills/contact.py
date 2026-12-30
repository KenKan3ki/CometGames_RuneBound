import sys; from PIL import Image,ImageDraw
from pathlib import Path
out,cols,sc=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); F=sys.argv[4:]
W=20*sc+10
im=Image.new('RGB',(cols*W,((len(F)+cols-1)//cols)*(W+14)),(139,139,139)); d=ImageDraw.Draw(im)
for i,f in enumerate(F):
  a=Image.open(f).convert('RGBA'); a=a.resize((a.width*sc,a.height*sc),0); x=i%cols*W+4; y=i//cols*(W+14)+4
  im.paste(a,(x,y),a); d.text((x,y+W-8),Path(f).stem.replace('mcrpg_','')[:20],fill='white')
im.save(out)
