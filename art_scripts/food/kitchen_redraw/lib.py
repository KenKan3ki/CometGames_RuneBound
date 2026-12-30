from PIL import Image, ImageDraw, ImageFont
P=dict(zip("123456","#4f2c10 #7d4a1a #a56a28 #c98b3c #e0ab58 #f5d290".split()))      # toast and crust
P|=dict(zip("abcde","#8f6c3c #c4a066 #dcc08a #eedaac #fcf1d4".split()))              # soft crumb
P|=dict(zip("pqrst","#a35a08 #d68610 #f2ac20 #ffcb40 #ffe88e".split()))              # cheese
P|=dict(zip("GHIJ","#1f5522 #2f7a28 #56a52c #8acb48".split()))                       # lettuce
P|=dict(zip("TUVW","#74110f #ac1c17 #d63324 #f2745c".split()))                       # tomato
P|=dict(zip("LMNOR","#451a14 #742c20 #a04634 #c9735a #eab698".split()))              # bacon
P|=dict(zip("ijkl","#29130c #48271a #6b3b28 #8f543c".split())); P|=dict(m="#b5524a",n="#d98476",o="#edab98") # steak, pink middle
P|=dict(zip("ABCDE","#8a5a26 #bd8a4a #ddb87e #f0dab0 #fbf0d8".split()))              # chicken
P|=dict(x="#e0b83c",y="#fbe06a",z="#fff7c8")                                         # butter
P|=dict(zip("fghuv","#8a5a0c #b98016 #d9a326 #efc344 #fbdf7c".split()))              # corn bread crumb
P|=dict(zip("XYZKQ","#17181c #2c2e34 #43464e #62666f #8d929c".split()))              # iron pan
P|=dict(zip("08","#8b6f8e #dccbdc".split()))                                         # onion
D={}
def d(n,t):
    r=[q for q in t.strip("\n").split("\n")]; r=(r+["."*16]*16)[:16]
    for i,q in enumerate(r):
        if len(q)!=16: print(n,i,q,len(q))
        assert all(c=="." or c in P for c in q),(n,i,q)
    r=[(q+"."*16)[:16] for q in r]
    D[n]=r
def img(n):
    im=Image.new("RGBA",(16,16))
    for y,r in enumerate(D[n]):
        for x,c in enumerate(r):
            if c!=".": im.putpixel((x,y),tuple(bytes.fromhex(P[c][1:]))+(255,))
    return im
F=lambda s,b="": ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf"%b,s)
def look(names,out,cols=5,k=14):
    s=16*k; W=Image.new("RGB",(cols*(s+20)+20,((len(names)+cols-1)//cols)*(s+75)+10),"#8b8b8b"); q=ImageDraw.Draw(W)
    for i,n in enumerate(names):
        im=n[1] if isinstance(n,tuple) else img(n); t=n[0] if isinstance(n,tuple) else n; x=20+i%cols*(s+20); y=10+i//cols*(s+75)
        b=im.resize((s,s),0); W.paste(b,(x,y),b); b=im.resize((48,48),0); W.paste(b,(x,y+s+5),b)
        q.rectangle((x+56,y+s+5,x+103,y+s+52),fill="#1e1e22"); W.paste(b,(x+56,y+s+5),b); a=Image.new("RGBA",(48,48),"black"); W.paste(a,(x+112,y+s+5),b); q.text((x+168,y+s+8),t,font=F(11),fill="white")
    W.save(out)
