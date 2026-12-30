from pathlib import Path; from PIL import Image, ImageDraw, ImageFont; from block import scene, item
F = lambda s: ImageFont.load_default(s); BG = (43, 47, 54); SLOT = (139, 139, 139)
NAME = dict(line.split("=") for line in """cow_carcass=Cow Carcass|pig_carcass=Pig Carcass|sheep_carcass=Sheep Carcass|goat_carcass=Goat Carcass|fat=Fat|cleaver=Cleaver|beef_loin=Beef Loin|loin_steak=Loin Steak|beef_ribs=Beef Ribs|grilled_ribs=Grilled Ribs|raw_ham=Raw Ham|roast_ham=Roast Ham|pork_belly=Pork Belly|bacon=Bacon|leg_of_lamb=Leg of Lamb|roast_leg_of_lamb=Roast Leg of Lamb|lamb_rack=Lamb Rack|roast_lamb_rack=Roast Lamb Rack|goat_leg=Goat Leg|roast_goat_leg=Roast Goat Leg|goat_meat=Goat Meat|cooked_goat_meat=Cooked Goat Meat|chicken_breast=Chicken Breast|grilled_chicken_breast=Grilled Breast|chicken_drumstick=Drumstick|fried_drumstick=Fried Drumstick|rabbit_leg=Rabbit Leg|roast_rabbit_leg=Roast Rabbit Leg|fish_fillet=Fish Fillet|cooked_fillet=Cooked Fillet|beef_raw=Raw Beef|beef_cooked=Steak|porkchop_raw=Raw Porkchop|porkchop_cooked=Cooked Porkchop|mutton_raw=Raw Mutton|mutton_cooked=Cooked Mutton|chicken_raw=Raw Chicken|chicken_cooked=Cooked Chicken|bone=Bone|iron_axe=Iron Axe|bread=Bread|rabbit_cooked=Cooked Rabbit""".split("|"))
S = 8; C = 16 * S
def slot(g, d, x, y, n):
    d.rectangle((x, y, x + C + 7, y + C + 7), fill=SLOT); im = item(n).resize((C, C), 0); g.paste(im, (x + 4, y + 4), im); w = d.textlength(NAME[n], F(15)); d.text((x + 68 - w / 2, y + C + 10), NAME[n], font=F(15), fill="white")
def main(out):
    W, cw, ch = 1500, 146, 172; g = Image.new("RGB", (W, 1790), BG); d = ImageDraw.Draw(g); y = 14
    def head(t, y): d.text((20, y), t, font=F(24), fill=(255, 214, 110)); return y + 38
    y = head("The Butcher Table, with a carcass on it", y); big = scene([("cow_carcass", (0, 0))], (.45, .95, -1), 520, 27); g.paste(big, (20, y))
    for i, n in enumerate(("pig_carcass", "sheep_carcass", "goat_carcass", "chicken_raw", "fish_raw", None)): g.paste(scene([(n, (0, 0))], (.45, .95, -1), 255, 27), (550 + i % 3 * 265, y + i // 3 * 265))
    for i, n in enumerate(("top", "side", "bottom")):
        im = Image.open(f"out/mcrpg_butcher_table_{n}.png").resize((112, 112), 0); g.paste(im, (1366, y + i * 173)); d.text((1366, y + i * 173 + 116), n.capitalize(), font=F(15), fill="white")
    y += 540; y = head("Carcasses, Fat and Cleaver", y); d.text((20 + 6.5 * cw + 20, y - 36), "Minecraft's own, to compare", font=F(24), fill=(150, 215, 255))
    for i, n in enumerate("cow_carcass pig_carcass sheep_carcass goat_carcass fat cleaver".split()): slot(g, d, 20 + i * cw, y, n)
    for i, n in enumerate("bone iron_axe bread".split()): slot(g, d, int(20 + (6.5 + i) * cw + 20), y, n)
    y += ch + 6; y = head("Cuts: raw, and cooked right under it", y); d.text((20 + 6.5 * cw + 20, y - 36), "Minecraft's own", font=F(24), fill=(150, 215, 255)); P = list(__import__("cuts").C)
    van = ["beef_raw", "porkchop_raw", "mutton_raw", "beef_cooked", "porkchop_cooked", "mutton_cooked", "chicken_raw", "rabbit_cooked", "fish_raw", "chicken_cooked", "rabbit_cooked", "fish_raw"]
    van = [["beef_raw", "porkchop_raw", "mutton_raw"], ["beef_cooked", "porkchop_cooked", "mutton_cooked"], ["chicken_raw", None, None], ["chicken_cooked", None, None]]
    for b in range(2):
        for k in range(2):
            for i in range(6): slot(g, d, 20 + i * cw, y, P[(b * 6 + i) * 2 + k])
            for i, n in enumerate(van[b * 2 + k]): n and slot(g, d, int(20 + (6.5 + i) * cw + 20), y, n)
            y += ch - 6 * (k == 0)
        y += 8
    # inventory size
    x0 = int(20 + 7.5 * cw + 30); yy = y - 2 * ch + 0; d.text((x0, yy - 4), "Size in your bag", font=F(20), fill=(255, 214, 110)); A = ["cow_carcass", "pig_carcass", "sheep_carcass", "goat_carcass", "fat", "cleaver"] + P
    for i, n in enumerate(A): X, Y = x0 + i % 6 * 40, yy + 26 + i // 6 * 40; d.rectangle((X, Y, X + 36, Y + 36), fill=SLOT); im = item(n).resize((32, 32), 0); g.paste(im, (X + 2, Y + 2), im)
    g.crop((0, 0, W, y + 6)).save(out); print(g.size, y)
main("/home/user/w/sheet1.png")
