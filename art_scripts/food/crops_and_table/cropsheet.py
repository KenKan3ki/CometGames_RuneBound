from PIL import Image, ImageDraw, ImageFont; from cropview import scene; from block import item; import crop_tool as CT
F = lambda s: ImageFont.load_default(s); BG = (43, 47, 54); SLOT = (139, 139, 139); SKY = (126, 160, 200)
D = [("tomato", "Tomato", "Tomato Seeds"), ("lettuce", "Lettuce", "Lettuce Seeds"), ("onion", "Onion", "Onion Seeds"), ("corn", "Corn", "Corn Seeds"), ("chili", "Chili", "Chili Seeds"), ("rice", "Rice (its own seed)", None), ("strawberry", "Strawberry", "Strawberry Seeds")]
W = 1500; g = Image.new("RGB", (W, 7 * 178 + 70 + 640), BG); d = ImageDraw.Draw(g); st = lambda n, k: f"out/crops/mcrpg_{n}_stage_{k}.png"
row = ["blocks/wheat_stage_7", "tomato", "lettuce", "blocks/carrots_stage_3", "onion", "corn", "blocks/beetroots_stage_3", "chili", "rice", "blocks/potatoes_stage_3", "strawberry"]
L = [((CT.ref(n) if "/" in n else st(n, 3)), (5 - i, z)) for i, n in enumerate(row) for z in range(3)]
d.text((20, 12), "In the field, between Minecraft's own crops", font=F(24), fill=(255, 214, 110)); s = scene(L, 1460, (0, .62, -1), 172, (0, 0, 16)); s = s.crop((0, 500, 1460, 960)); g.paste(s, (20, 50))
lab = ["wheat", "Tomato", "Lettuce", "carrots", "Onion", "Corn", "beetroot", "Chili", "Rice", "potatoes", "Strawberry"]; k = 1460 / (172 * 1.1) * 16
for i, t in enumerate(lab): x = 20 + 730 + (i - 5) * k; w = d.textlength(t, F(18)); d.text((x - w / 2, 516), t, font=F(18), fill=(150, 215, 255) if t[0].islower() else "white")
y = 556; d.text((20, y), "How they grow: four stages, then the plant, the crop and its seeds", font=F(24), fill=(255, 214, 110)); y += 40
for n, a, b in D:
    d.text((20, y + 62), a.split(" (")[0], font=F(22), fill="white")
    for q in range(4): im = Image.open(st(n, q)).resize((160, 160), 0); x = 150 + q * 170; d.rectangle((x, y, x + 159, y + 159), fill=SKY); g.paste(im, (x, y), im)
    g.paste(scene([(st(n, 3), (0, 0))], 220, (-.8, .6, -1), 28, (0, 3, 0)).crop((0, 30, 220, 190)), (840, y))
    for q, (f, t) in enumerate(((n, a), (n + "_seeds", b))):
        if not t: continue
        x = 1085 + q * 200; d.rectangle((x, y, x + 135, y + 135), fill=SLOT); im = item(f).resize((128, 128), 0); g.paste(im, (x + 4, y + 4), im); w = d.textlength(t, F(15)); d.text((x + 68 - w / 2, y + 138), t, font=F(15), fill="white")
        sm = item(f).resize((32, 32), 0); d.rectangle((x + 141, y, x + 176, y + 35), fill=SLOT); g.paste(sm, (x + 143, y + 2), sm)
    y += 172
g.crop((0, 0, W, y + 4)).save("/home/user/w/sheet2.png")
