"""Draws item tooltips (name + lore) the way the game shows them, from show_lore.mjs --json. A preview, not a screenshot.
    python3 render_lore.py lore.json RESOURCE_PACK out.png columns id "Name" [id "Name" ...]"""
import json, os, re, sys
from PIL import Image, ImageDraw, ImageFont

lore, rp, out, cols, *rest = sys.argv[1:]
lore, cols, Z = json.load(open(lore)), int(cols), 3
MC = dict(zip("0123456789abcdef", ["000000", "0000AA", "00AA00", "00AAAA", "AA0000", "AA00AA", "FFAA00", "AAAAAA", "555555",
                                   "5555FF", "55FF55", "55FFFF", "FF5555", "FF55FF", "FFFF55", "FFFFFF"]))
F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 9 * Z)


def runs(line):
    col = "FFFFFF"
    for part in re.split(r"(§.)", line):
        if part.startswith("§"):
            col = MC.get(part[1], "FFFFFF")
        elif part:
            yield part, "#" + col


def tip(item, name):
    lines = [name] + lore[item]
    w = max(sum(F.getlength(t) for t, _ in runs(ln)) for ln in lines) + 12 * Z
    im = Image.new("RGBA", (round(w) + 26 * Z, (len(lines) * 11 + 9) * Z), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    icon = os.path.join(rp, "textures/items", item.replace(":", "_") + ".png")
    if not os.path.exists(icon):
        icon = os.path.join(rp, "textures/items", item.split(":")[1] + ".png")
    d.rectangle([0, 0, 21 * Z, 21 * Z], fill="#8b8b8b", outline="#373737", width=Z)
    im.alpha_composite(Image.open(icon).convert("RGBA").resize((16 * Z, 16 * Z), Image.NEAREST), (round(2.5 * Z), round(2.5 * Z)))
    x0 = 25 * Z
    d.rectangle([x0, 0, im.width - 1, im.height - 1], fill=(20, 6, 26, 255), outline="#4a1a8a", width=Z)
    for k, ln in enumerate(lines):
        x = x0 + 5 * Z
        for t, c in runs(ln):
            d.text((x, (k * 11 + 4) * Z), t, font=F, fill=c)
            x += F.getlength(t)
    return im


tips = [tip(a, b) for a, b in zip(rest[::2], rest[1::2])]
G = 8 * Z
columns = [tips[i::cols] for i in range(cols)]
W = sum(max(t.width for t in c) for c in columns) + G * (cols + 1)
H = max(sum(t.height + G for t in c) for c in columns) + G
sheet, x = Image.new("RGBA", (W, H), (44, 46, 52, 255)), G
for c in columns:
    y = G
    for t in c:
        sheet.alpha_composite(t, (x, y)); y += t.height + G
    x += max(t.width for t in c) + G
sheet.convert("RGB").resize((W // 2, H // 2), Image.LANCZOS).save(out)
print(out, sheet.size)
