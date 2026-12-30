"""John, 14:19: "2, remove the top most ring" (2 = open end up, wrap-open-end.png)."""
from open_end import Q; from wrap2 import P; from PIL import Image, ImageDraw
c=lambda k: tuple(bytes.fromhex(P[k][1:]))+(255,)
def make(put={}):
    im=Q["q2"].copy()
    for x,y in ((13,0),(14,0),(12,1),(15,1),(12,2),(15,2),(12,3),(13,3),(14,3)): im.putpixel((x,y),(0,0,0,0))
    for (x,y),k in put.items(): im.putpixel((x,y),c(k))
    return im
W={"c":make({(12,3):"G",(13,4):"o",(12,2):"L"}),"d":make({(12,3):"G",(12,2):"L",(13,3):"o"}),"e":make({(12,3):"a",(13,3):"o",(13,4):"R"})}
FINAL="d"
if __name__=="__main__":
    from show import sheet; sheet({"2":Q["q2"]}|W,"/tmp/r.png",4,16)
    from PIL import ImageDraw; from show import F; from pathlib import Path; import shutil
    im=W[FINAL]; o=Image.new("RGBA",(640,360),(58,60,66,255)); g=ImageDraw.Draw(o); I="resource_pack/textures/items/mcrpg_"
    def cell(im,x,y,z): g.rectangle((x,y,x+16*z+7,y+16*z+7),fill=(139,139,139)); im=im.convert("RGBA"); o.alpha_composite(im.resize((16*z,16*z),0),(x+4,y+4))
    cell(Q["q2"],20,16,12); cell(im,250,16,12); g.text((20,224),"Your 2",font=F(17),fill=(170,170,178)); g.text((250,224),"Top ring removed",font=F(17),fill="white")
    for i,k in enumerate([im]+[Image.open(I+n+".png") for n in ("lamb_wrap","tongue_taco","beef_taco","blt","steak_burger")]): cell(k,20+i*80,266,4)
    o.convert("RGB").save("food/sheets/wrap-final.png"); o.convert("RGB").save("/tmp/r.png"); im.save("/home/user/w/calamari_wrap.png")
    D=Path("food/meals20"); im.save(D/"options/final.png"); shutil.copy(__file__,D/"tools")
