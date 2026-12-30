"""Runebound class armor icons, round 7 (John: "You can still do better, look at other packs").

Built on armor_icons_vt.py (round 6: vanilla templates recoloured, Iron's Spells pixel study). This round takes what
BetterEnd, Botania and BetterNether do that round 6 didn't (measured on their 16x16 armor icons, see
renders/armor/pack_study_r7.png):
  - richer colour: their saturation averages 0.63-0.89, ours was 0.43, so each ramp is pushed 30% more saturated
  - real highlights: their brightest pixel averages 206-237, ours 184, so the top tone goes toward white and the
    top-left corner of each plate gets a shine pixel, as BetterNether's rubies and BetterEnd's crystalite have
  - shapes that break the vanilla outline: they average 11-27 pixels outside vanilla's shape, ours 8. Each class
    gets its own shoulder piece (pauldrons, fur, leaf mantle, crystals, bone spikes, gold caps, collars)
  - fills a little less darkened (0.92, was 0.86), so the colour reads at a glance
    python3 armor_icons_v8.py out.png
"""
import colorsys, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import armor_icons_vt as V

GREYS = {"steel", "darksteel", "grave", "shadow", "ivory"}


def _boost(h, sat, lift):
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))
    hh, s, v = colorsys.rgb_to_hsv(r, g, b)
    s = min(1.0, s * sat); r, g, b = colorsys.hsv_to_rgb(hh, s, v)
    r, g, b = (c + (1 - c) * lift for c in (r, g, b))
    return "#%02x%02x%02x" % tuple(round(c * 255) for c in (r, g, b))


for name, ramp in V.RAMP7.items():
    sat = 1.12 if name in GREYS else 1.32
    V.RAMP7[name] = [_boost(c, sat, 0.0) for c in ramp[:5]] + [_boost(ramp[5], sat, 0.08), _boost(ramp[6], sat * 0.9, 0.35)]
for k, c in list(V.DETAIL.items()):
    V.DETAIL[k] = _boost(c, 1.2, 0.0)
V.DARKEN = 0.92

E = V.E
def rows(**at):
    """rows(r1="..x..", r2=...) -> 16 rows, the named ones filled."""
    return [at.get(f"r{i}", E) for i in range(16)]

# Shoulder pieces and collars, painted AFTER the outline pass with their own outline (o), so a 2-row piece keeps its
# colour. The vanilla chest leaves rows 0-1, the outer columns and the neck gap free, so these break the vanilla shape
# the way the packs' armor does. pauldron(o, D, M, L): outline, dark, mid, light characters.
def pauldron(o, D, M, L):
    return dict(r0=f"..{o*4}....{o*4}..", r1=f".{o}{L}{M}{M}{o}....{o}{M}{M}{D}{o}.", r2=f"{o}..............{o}",
                r3=f"{o}..............{o}")
def collar(o, D, M, L):
    return dict(r2=f"......{o}{L}{M}{o}......", r3=f"......{D}{M}{M}{D}......", r4=f".......{D}{D}.......")
def both(a, b): c = dict(a); c.update(b); return c
EXTRA = {
    ("fighter", "chest"): rows(**pauldron("0", "3", "5", "6")),
    ("vanguard", "chest"): rows(**both(pauldron("0", "3", "5", "6"), dict(r1=".0UUu0....0uUU0."))),
    ("barbarian", "chest"): rows(**pauldron("L", "f", "F", "h")),
    ("ranger", "chest"): rows(**pauldron("0", "v", "V", "V")),
    ("ranger", "helmet"): rows(r0="............w...", r1="...........ws...", r2="..........ws...."),
    ("rogue", "chest"): rows(**collar("0", "1", "2", "4")),
    ("mage", "chest"): rows(**both(pauldron("g", "G", "Y", "y"), collar("g", "u", "U", "w"))),
    ("cleric", "chest"): rows(**both(pauldron("g", "G", "Y", "y"), collar("g", "G", "Y", "y"))),
    ("bard", "chest"): rows(**both(pauldron("g", "G", "Y", "y"), collar("b", "B", "h", "h"))),
    ("summoner", "chest"): rows(r0="..c..........c..", r1=".tTc......cTt...".ljust(16, ".")[:16], **collar("t", "t", "T", "c")),
    ("summoner", "helmet"): rows(r1="......c.........", r2=".....cT........."),
    ("necromancer", "chest"): rows(r0="..h.h......h.h..", r1="..B.B......B.B..", **collar("L", "b", "B", "h")),
    ("necromancer", "helmet"): rows(r1="...h......h.....", r2="...B......B....."),
}


# Leggings and boots: a belt buckle and knee studs, and studs on the boot cuffs, in each class's accent (the packs'
# leggings and boots carry the set's trim too, ours were plain).
ACCENT = {"fighter": "qQ", "vanguard": "uU", "barbarian": "fF", "ranger": "vV", "rogue": "mM", "mage": "GY",
          "cleric": "GY", "bard": "GY", "summoner": "tT", "necromancer": "bB"}
for sid, (d, l) in ACCENT.items():
    EXTRA[(sid, "legs")] = rows(r2=f".......{l}{d}.......", r8=f"....{l}......{l}....", r9=f"....{d}......{d}....")
    EXTRA[(sid, "boots")] = rows(r10=f"..{l}{d}......{l}{d}..")


def shine(im, n=3):
    """Brighten the top-left corner pixel of the plates: interior pixels whose top and left neighbours are outline."""
    px = im.load()
    cells = {(x, y) for y in range(16) for x in range(16) if px[x, y][3] > 0}
    edge = {k for k in cells if any((k[0] + dx, k[1] + dy) not in cells for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))}
    spots = [k for k in sorted(cells - edge, key=lambda k: (k[1], k[0]))
             if (k[0], k[1] - 1) in edge and (k[0] - 1, k[1]) in edge and V.lum(px[k]) > 90]
    done = []
    for k in spots:
        if any(abs(k[0] - d[0]) + abs(k[1] - d[1]) < 4 for d in done): continue
        p = px[k]; px[k] = tuple(round(c + (255 - c) * 0.7) for c in p[:3]) + (255,); done.append(k)
        if len(done) == n: break
    return im


def draw(set_id, piece):
    tpl, ramp_name, over = V.ICONS[set_id][piece]
    ramp = V.RAMP7[ramp_name]
    im = V.hood(ramp) if tpl == "HOOD" else V.recolor(tpl, ramp) if tpl else V.blank(ramp)
    im = V.finish(V.paint(im, over, ramp))
    extra = EXTRA.get((set_id, piece))
    if extra: im = V.paint(im, extra, ramp)
    return shine(im)


V.draw = draw   # sheet() in armor_icons_vt calls draw

if __name__ == "__main__":
    V.sheet(sys.argv[1])
    print("ok")
