from PIL import Image, ImageDraw, ImageFont; import sys
F=lambda s,b=1: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf"%("-Bold" if b else ""),s); V="/home/user/w/van/items/"
K=[("Handhelds","cheese_sandwich fish_sandwich chicken_sandwich blt beef_taco goat_burger lamb_wrap steak_sandwich"),("Bowls","tomato_soup chicken_soup corn_chowder beef_stew chili_con_carne poutine fried_rice goat_curry"),("Plates","chicken_dinner ham_and_eggs fish_and_chips rabbit_and_rice rib_platter sunday_roast surf_and_turf hunters_feast"),("Sweets, and Cheese","corn_bread strawberry_tart rice_pudding strawberry_shortcake pumpkin_cheesecake cheese")]
name=lambda n: {"blt":"BLT","hunters_feast":"Hunter's Feast"}.get(n) or n.replace("_"," ").title().replace(" And "," and ").replace(" Con "," con ")
def put(g,d,im,x,y,k,bg="#8b8b8b",pad=5): s=im.width*k; d.rectangle((x-pad,y-pad,x+s+pad-1,y+s+pad-1),fill=bg); b=im.resize((s,s),0); g.paste(b,(x,y),b)
def main(o):
    g=Image.new("RGB",(1480,1590),"#3b3f45"); d=ImageDraw.Draw(g); I=lambda n: Image.open(f"meal/st/3/out/{n}.png")
    for r,(t,N) in enumerate(K):
        y=16+r*232; d.text((30,y),t,font=F(24),fill="white")
        for i,n in enumerate(N.split()): x=36+i*180; put(g,d,I(n),x,y+42,10); d.text((x-5,y+208),name(n),font=F(14),fill="white")
    y=16+3*232
    for i,n in enumerate(("beef_cooked","bread")):
        im=Image.open(V+n+".png").convert("RGBA"); x=36+(6+i)*180; put(g,d,im,x,y+42,10); d.text((x-5,y+208),"Minecraft's "+("steak" if i==0 else "bread"),font=F(14,0),fill="#aeb4bb")
    y=950; d.text((30,y),"In your bag, next to Minecraft's own food",font=F(24),fill="white"); own=["pumpkin_pie bread cookie","rabbit_stew mushroom_stew beetroot_soup","beef_cooked chicken_cooked fish_cooked","pumpkin_pie cookie melon"]
    for j,bg in enumerate(("#8b8b8b","#1e1e22")):
        for r,(t,N) in enumerate(K):
            N=N.split()
            for i,n in enumerate(N): put(g,d,I(n),36+j*720+i*56,y+46+r*56,3,bg,4)
            for i,n in enumerate(own[r].split()): put(g,d,Image.open(V+n+".png").convert("RGBA"),36+j*720+(8+i)*56+14,y+46+r*56,3,bg,4)
    import block; y=1250; d.text((30,y-8),"Kitchen Counter and Butcher Table",font=F(24),fill="white")
    def one(name): block.T=lambda n: Image.open(f"out/mcrpg_{name}_{n}.png").convert("RGBA"); return block.scene([(None,(0,0))],size=300,at=(0,8,0),reach=25,bg=(59,63,69))
    for i,n in enumerate(("kitchen_counter","butcher_table")): g.paste(one(n),(20+i*300,y+22))
    d.text((680,y-8),"Beside your class bar while a meal works",font=F(24),fill="white")
    for i,(n,t) in enumerate((("meal_bowl","Bowl"),("meal_plate","Plate"),("meal_sweet","Sweet"))):
        im=Image.open(f"out/{n}.png"); put(g,d,im,690+i*200,y+44,14,"#50545b"); d.text((690+i*200,y+208),t,font=F(17),fill="white"); b=im.resize((33,33),0); g.paste(b,(690+i*200+70,y+202),b)
    g.save(o)
def steps(o):
    A=[n for _,N in K for n in N.split()]; g=Image.new("RGB",(1500,1130),"#3b3f45"); d=ImageDraw.Draw(g); d.text((24,14),"Every meal in three steps: shape, texture, details",font=F(26),fill="white")
    for i,n in enumerate(A):
        x,y=24+i%5*296,64+i//5*176
        for s in (1,2,3): put(g,d,Image.open(f"meal/st/{s}/out/{n}.png"),x+(s-1)*92,y,5,pad=3)
        for s in (1,2,3): pass
        d.text((x-3,y+88),name(n),font=F(16),fill="white")
    g.crop((0,0,1500,64+6*176-50)).save(o)
if __name__=="__main__": main(sys.argv[1]); steps(sys.argv[2])
