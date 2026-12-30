import final; from lib import *; import colorsys,statistics as st,os,sys
N=list(D); os.makedirs("out",exist_ok=True)
for n in N: img(n).save(f"out/{n}.png")
A=lambda p:Image.open(p).convert("RGBA"); VN="/home/user/van/%s.png"
def m(im):
    q={(x,y):im.getpixel((x,y))[:3] for x in range(16) for y in range(16) if im.getpixel((x,y))[3]>9}
    nb=lambda a:[(a[0]+d,a[1]+e) for d,e in((1,0),(-1,0),(0,1),(0,-1))]; lum=lambda c:.3*c[0]+.59*c[1]+.11*c[2]
    e=[k for k in q if any(n not in q for n in nb(k))]; i=[k for k in q if k not in e]
    loose=[k for k in q if not any(n in q for n in nb(k))]; holes=[(x,y) for x in range(1,15) for y in range(1,15) if (x,y) not in q and all(n in q for n in nb((x,y)))]
    return len(q),len(set(q.values())),round(st.mean(lum(q[k]) for k in e)),round(st.mean(lum(q[k]) for k in i)),round(100*st.mean(colorsys.rgb_to_hsv(*[v/255 for v in q[k]])[1] for k in i)),round(st.mean(abs(lum(q[k])-lum(q[n])) for k in i for n in nb(k) if n in i)),loose,holes
print("px tones edge body sat jump loose holes")
for n in N: print(f"{n:18}",*m(img(n)),"| old",*m(A(f"../kitchen/icons/{n}.png"))[:6])
V="bread beef_cooked chicken_cooked fish_cooked pumpkin_pie cookie melon cake potato_baked apple carrot".split()
for n in V: print(f"{n:18}",*m(A(VN%n)))
T={"blt":"BLT","corn_bread":"Corn bread"}; name=lambda n:T.get(n) or n.replace("_"," ").capitalize()
O="cheese_sandwich chicken_sandwich blt steak_sandwich fish_sandwich fish_and_chips corn_bread".split(); k=11; s=176
W=Image.new("RGB",(7*196+100,960),"#3b3f45"); d=ImageDraw.Draw(W)
def cell(im,x,y,k,bg="#8b8b8b"): z=16*k; d.rectangle((x-4,y-4,x+z+3,y+z+3),fill=bg); b=im.resize((z,z),0); W.paste(b,(x,y),b)
for t,y in (("Old",110),("New",310)): d.text((18,y),t,font=F(24,"-Bold"),fill="white")
for i,n in enumerate(O): x=94+i*196; cell(A(f"../kitchen/icons/{n}.png"),x,40,k); cell(img(n),x,240,k); d.text((x-4,424),name(n),font=F(18,"-Bold"),fill="white")
d.text((18,480),"In your bag, mixed with Minecraft's own food",font=F(24,"-Bold"),fill="white")
mix=[("v","bread"),("n","cheese_sandwich"),("v","chicken_cooked"),("n","chicken_sandwich"),("n","blt"),("v","beef_cooked"),("n","steak_sandwich"),("v","fish_cooked"),("n","fish_sandwich"),("n","fish_and_chips"),("v","potato_baked"),("n","corn_bread"),("v","pumpkin_pie"),("v","cake")]
for j,bg in enumerate(("#8b8b8b","#1e1e22")):
    for i,(t,n) in enumerate(mix): cell(A(VN%n) if t=="v" else img(n),26+j*736+i%7*100,530+i//7*100,5,bg)
d.text((18,750),"With the rest of the kitchen",font=F(24,"-Bold"),fill="white")
rest="beef_taco goat_burger lamb_wrap beef_stew poutine ham_and_eggs rib_platter surf_and_turf strawberry_tart pumpkin_cheesecake cheese".split()
row=["cheese_sandwich","beef_taco","fish_sandwich","goat_burger","chicken_sandwich","lamb_wrap","blt","poutine","steak_sandwich","ham_and_eggs","fish_and_chips","surf_and_turf","corn_bread","pumpkin_cheesecake","cheese"]
for i,n in enumerate(row): cell(img(n) if n in O else A(f"../kitchen/icons/{n}.png"),26+i*97,800,5)
W=W.crop((0,0,1472,905)); W.save("sheet.png")
