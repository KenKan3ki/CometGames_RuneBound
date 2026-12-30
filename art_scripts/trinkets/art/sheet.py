"""python3 sheet.py out.png [--shape] [--picks tide_pearl=1,...]: 6 rows x 3 versions, large + inventory size on light and dark."""
import sys, importlib
from PIL import Image, ImageDraw, ImageFont
import trinkets as T
NAMES = [("tide_pearl","Tide Pearl"),("magpie_hook","Magpie Hook"),("echo_bell","Echo Bell"),("vine_hook","Vine Hook"),("ender_anchor","Ender Anchor"),("saints_knucklebone","Saint's Knucklebone")]
def icon(n):
    pal, g = T.ART[n]; im = Image.new("RGBA", (len(g[0]), len(g)))
    for y, r in enumerate(g):
        for x, c in enumerate(r):
            if c != ".": h = pal[c]; im.putpixel((x, y), tuple(int(h[i:i+2], 16) for i in (1, 3, 5)) + (255,))
    return im
def font(s, b=True):
    import PIL.ImageFont as F, glob
    p = [f for f in glob.glob("/usr/share/fonts/**/*.ttf", recursive=True) if f.endswith("DejaVuSans-Bold.ttf" if b else "DejaVuSans.ttf")]
    return F.truetype(p[0], s) if p else F.load_default(s)
def sheet(out, shape=False, picks={}):
    K = 11; CW, CH = 330, 232; LW = 0; HEAD = 34
    im = Image.new("RGB", (CW * 3, (CH + HEAD) * 6), "#3b3f46"); d = ImageDraw.Draw(im)
    for r, (k, label) in enumerate(NAMES):
        y0 = r * (CH + HEAD); d.rectangle((0, y0, CW * 3, y0 + HEAD), fill="#23262b"); d.text((12, y0 + 5), label, font=font(20), fill="#ffffff")
        for c in range(3):
            n = f"{k}_{c+1}"; a = icon(n); x0 = c * CW; y1 = y0 + HEAD
            if shape: a = Image.merge("RGBA", [Image.new("L", a.size, 12)] * 3 + [a.getchannel("A")])
            pick = picks.get(k) == c + 1
            d.rectangle((x0 + 3, y1 + 3, x0 + CW - 4, y1 + CH - 4), fill="#6d747c", outline="#ffd84a" if pick else "#6d747c", width=4)
            b = a.resize((a.width * K, a.height * K), 0); im.paste(b, (x0 + 48, y1 + 28), b)
            d.text((x0 + 14, y1 + 10), str(c + 1), font=font(30), fill="#ffffff")
            for i, bg in enumerate(("#c6c6c6", "#1b1b1f")):
                X, Y = x0 + 250, y1 + 40 + i * 80; d.rectangle((X, Y, X + 63, Y + 63), fill=bg); s = a.resize((48, 48), 0); im.paste(s, (X + 8, Y + 8), s)
    im.save(out)
if __name__ == "__main__":
    p = dict((a.split("=")[0], int(a.split("=")[1])) for a in (sys.argv[sys.argv.index("--picks") + 1].split(",") if "--picks" in sys.argv else []))
    sheet(sys.argv[1], "--shape" in sys.argv, p)
