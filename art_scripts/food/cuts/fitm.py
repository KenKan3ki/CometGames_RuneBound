import statistics as st, colorsys, glob
from PIL import Image
from animals import A, build; from meats import M
V='/tmp/vt/'
def m(im):
    im=im.convert('RGBA').crop((0,0,16,16)); q={(x,y):im.getpixel((x,y))[:3] for x in range(16) for y in range(16) if im.getpixel((x,y))[3]>9}
    N=lambda a:[(a[0]+d,a[1]+e) for d,e in((1,0),(-1,0),(0,1),(0,-1))]; lum=lambda c:.3*c[0]+.59*c[1]+.11*c[2]
    e=[k for k in q if any(n not in q for n in N(k))]; i=[k for k in q if k not in e]
    j=st.mean(abs(lum(q[k])-lum(q[n])) for k in i for n in N(k) if n in i); lone=sum(all(q[n]!=q[k] for n in N(k) if n in q) for k in i)
    stray=[k for k in q if not any((k[0]+a,k[1]+b) in q for a in(-1,0,1) for b in(-1,0,1) if a or b)]
    return f"{len(q):4} px {len(set(q.values())):3} tones  edge {st.mean(lum(q[k]) for k in e):4.0f} body {st.mean(lum(q[k]) for k in i):4.0f} sat {100*st.mean(colorsys.rgb_to_hsv(*[v/255 for v in q[k]])[1] for k in i):3.0f} jump {j:3.0f} lone {lone:3} stray {len(stray)}"
for n in 'beef_raw beef_cooked porkchop_raw mutton_raw chicken_raw rabbit_raw fish_raw'.split(): print(f'{n:26}',m(Image.open(V+n+'.png')))
print()
for n,f in M.items(): print(f'{n:26}',m(f()))
for n in A: print(f'{n:26}',m(build(n)))
