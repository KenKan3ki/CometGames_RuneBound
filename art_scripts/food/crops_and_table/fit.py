from PIL import Image, ImageDraw; import colorsys, sys, statistics as st
V="/home/user/w/van/items/"; O="tomato lettuce onion corn chili rice strawberry".split(); M="apple carrot potato beetroot melon sweet_berries glow_berries bread cookie pumpkin_pie sugar chorus_fruit".split()
def m(p):
    im=Image.open(p).convert("RGBA"); q={(x,y):im.getpixel((x,y))[:3] for x in range(16) for y in range(16) if im.getpixel((x,y))[3]>9}
    N=lambda a:[(a[0]+d,a[1]+e) for d,e in((1,0),(-1,0),(0,1),(0,-1))]; lum=lambda c:.3*c[0]+.59*c[1]+.11*c[2]
    e=[k for k in q if any(n not in q for n in N(k))]; i=[k for k in q if k not in e]
    sat=st.mean(colorsys.rgb_to_hsv(*[v/255 for v in q[k]])[1] for k in i); jump=st.mean(abs(lum(q[k])-lum(q[n])) for k in i for n in N(k) if n in i) if i else 0
    xs=[k[0] for k in q]; ys=[k[1] for k in q]
    return len(q),len(set(q.values())),max(xs)-min(xs)+1,max(ys)-min(ys)+1,round(st.mean(lum(q[k]) for k in e)),round(st.mean(lum(q[k]) for k in i)),round(sat*100),round(jump),max(round(lum(c)) for c in q.values())
if __name__=="__main__":
    print("name            px tones w h edge body sat jump max")
    for n in O: print(f"{n:14}",*m(f"st/3/out/{n}.png"))
    print()
    for n in M: print(f"{n:14}",*m(V+n+".png"))
    seq=["apple","tomato","carrot","corn","beetroot","chili","potato","onion","sugar","rice","sweet_berries","strawberry","melon","lettuce","bread","glow_berries"]
    g=Image.new("RGB",(8*108+12,2*108+12),"#c6c6c6"); d=ImageDraw.Draw(g)
    for i,n in enumerate(seq):
        x,y=12+i%8*108,12+i//8*108; d.rectangle((x,y,x+95,y+95),fill="#8b8b8b"); p=f"st/3/out/{n}.png" if n in O else V+n+".png"; im=Image.open(p).convert("RGBA").resize((96,96),0); g.paste(im,(x,y),im)
    g.save(sys.argv[1])
