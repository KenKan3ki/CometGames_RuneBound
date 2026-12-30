import sys; from PIL import Image, ImageDraw, ImageFont; from pathlib import Path
# python3 msheet.py OUT step cols names...
o, s, c, *N = sys.argv[1:]; c = int(c); f = ImageFont.load_default(13); K = 9
g = Image.new("RGB", (c * 196 + 8, -(-len(N) // c) * 172 + 4), "#3b3f45"); d = ImageDraw.Draw(g)
for i, n in enumerate(N):
    x, y = 8 + i % c * 196, 6 + i // c * 172; p = Path(f"st/{s}/out/{n}.png"); p = p if p.exists() else Path(f"/home/user/w/van/items/{n}.png"); im = Image.open(p).convert("RGBA")
    d.rectangle((x, y, x + 143, y + 143), fill="#8b8b8b"); b = im.resize((144, 144), 0); g.paste(b, (x, y), b); d.text((x, y + 146), n, font=f, fill="white")
    for j, q in enumerate(("#8b8b8b", "#1e1e22")): d.rectangle((x + 147, y + j * 40, x + 178, y + j * 40 + 31), fill=q); b = im.resize((32, 32), 0); g.paste(b, (x + 147, y + j * 40), b)
g.save(o)
