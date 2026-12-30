"""Food painter for Runebound: a drawing gives one letter per part, a ramp per part gives the tones.
Mojang's way with meat, measured on beef, pork, mutton, chicken and rabbit: the edge is the meat's own dark tone (lighter top left, darkest bottom right),
one shadow row inside the lower right edge, then 3 or 4 close tones broken up along the fibre. Raw and cooked share ONE drawing; only the ramps change."""
from PIL import Image
# edge bottom right, edge top left, inner shadow, dark, middle, light, highlight
R = {
 "beef":   "#470a06 #a51c17 #7b1713 #d4342b #e04a40 #e2625a #ea8873",
 "beef_c": "#2a160d #4e2719 #3f2116 #673728 #7c4835 #8e523c #a2684a",
 "pork":   "#512626 #a75353 #853e3e #e96a6a #ff8080 #ff9797 #ffc6c6",
 "pork_c": "#5a3c16 #8a5f26 #7a5523 #b98a3f #cba35a #dcbd7b #ecdaa4",
 "ham_c":  "#4a2012 #84401f #6d331b #b8622f #cc7a3c #dd9450 #f0b878",
 "lamb":   "#450a0c #96211b #701416 #bc2922 #d3403a #df6058 #e88a82",
 "lamb_c": "#2a160d #55301f #452619 #744330 #87523c #9c664c #b98363",
 "goat":   "#33080f #7c1c26 #5a121b #9c2a35 #b03c46 #c4575e #d98088",
 "goat_c": "#26130b #54301a #40230f #6f4222 #85542d #9c693b #bb8a54",
 "bird":   "#865245 #b47b65 #b88473 #dfa996 #efbcac #f7d2c4 #ffe7dc",
 "bird_c": "#5a2a10 #8f4c1f #7d3f19 #bd6f34 #d28a4a #e2a566 #f1c78f",
 "breast_c":"#5c3a18 #94652c #84571f #cf9a52 #dfb36f #ebc98d #f6dfb0",
 "rabbit": "#865245 #b47864 #a87260 #d09684 #e8b3a2 #f2c9bd #fee5d2",
 "rabbit_c":"#5b2e10 #83431a #753b17 #a8602c #bf7a40 #d59a62 #e9bf90",
 "fish":   "#8f4f45 #c67f70 #cf8a7a #e2a08e #ebb09e #f2c0b0 #fbe6dc",
 "fish_c": "#7a4a1c #b07832 #b88242 #d29c54 #dfae68 #e9c283 #fbf0d2",
 "fat":    "#a0644e #cf9a80 #d6a88e #ecd0b4 #f6e2c8 #fcefdc #fff8ec",
 "fat_c":  "#6b4320 #a3733c #b07d42 #cc9c5a #deb574 #ecca8f #f7e0b2",
 "bone":   "#807a62 #b9b294 #c9c3a6 #dedabd #ece9d2 #f8f6e6 #ffffff",
 "bone_c": "#6f5f42 #a3906a #b5a27a #cbbb92 #dccfaa #eae0c2 #f6efda",
 "skin":   "#2c4440 #4d6a62 #46625a #5c7d72 #6e9184 #86a698 #a9c4b5",
 "skin_c": "#2e2219 #54402f #473526 #64503c #7a644c #8f7a60 #b09a7e",
 "hoof":   "#17120f #362b25 #28201b #40342d #52443b #67574c #7d6b5e",
 "rope":   "#5a4220 #a17b45 #7c5c30 #b08a52 #c49d62 #d8b57b #e9cc98",
 "steel":  "#26282d #5c6069 #757a84 #9298a2 #b4bac3 #d5d9df #f7f9fb",
 "wood":   "#281c0a #493615 #3c2c11 #5e4720 #73592c #896c3a #a28450",
 "tallow": "#a08a58 #d2bf8c #d8c894 #ebdfb4 #f4ebc8 #fbf5de #fffdf2",
 "cow":    "#2b1a10 #573c28 #46301f #62452f #74543b #886549 #a07c5d",
 "white":  "#77716a #b0a9a0 #bab3aa #d3cdc5 #e2ddd6 #efebe6 #fbf9f6",
 "pig":    "#8a4343 #c97676 #c57272 #e79494 #f2a8a8 #f8bcbc #fdd3d0",
 "snout":  "#7d3b3c #b05a5a #a75454 #c96f6f #d98383 #e49595 #eeaaaa",
 "shorn":  "#7a5a48 #b48f78 #a98570 #cba68e #dab8a0 #e6c9b3 #f1dccb",
 "wool":   "#8f8b85 #c2beb8 #c0bcb5 #dad7d1 #e8e6e1 #f4f3f0 #ffffff",
 "goatf":  "#6a6258 #a89f92 #9f9689 #c0b8ac #d1cabf #e0dbd2 #f0ece6",
 "horn":   "#2f2a25 #5c5349 #4d453c #6e6458 #857a6b #9c9080 #b5aa98",
 "dark":   "#120c09 #1c1410 #1c1410 #241a15 #2c211b #362a22 #41342b",
}
R = {k: v.split() for k, v in R.items()}
_h = lambda x, y, s: ((x * 374761393 + y * 668265263 + s * 982451653) ^ (x * y * 1274126177 + 13 * s)) % 1000 / 1000
def paint(rows, mats, seed=1, fibre=(1, -1), rough=.95, put={}, n=16):
    rows = rows.strip("\n").split("\n"); assert len(rows) == n and all(len(r) == n for r in rows), [(i, len(r)) for i, r in enumerate(rows) if len(r) != n] + [len(rows)]
    g = {(x, y): c for y, r in enumerate(rows) for x, c in enumerate(r) if c != "."}; im = Image.new("RGBA", (n, n)); X = [q[0] for q in g]; Y = [q[1] for q in g]; w, h = max(X) - min(X) + 1, max(Y) - min(Y) + 1
    out = lambda x, y: (x, y) not in g
    for (x, y), c in g.items():
        mat, _, fix = mats[c].partition(":"); ramp = R[mat]; big = mat.split("_")[0] not in ("bone", "steel", "hoof", "rope", "wood", "dark", "horn")
        br = out(x + 1, y) or out(x, y + 1); tl = out(x - 1, y) or out(x, y - 1); u = ((x - min(X) + .5) / w + (y - min(Y) + .5) / h) / 2
        hard = fix.endswith("!"); fix = fix.rstrip("!")                                              # "snout:5!" keeps its tone even on the edge
        if hard: i = int(fix)
        elif br: i = 0 if not tl or u > .55 else 1
        elif tl: i = 1
        elif fix: i = int(fix)
        elif (out(x + 2, y) or out(x, y + 2) or out(x + 1, y + 1)) and u > .5 and big: i = 2
        else:
            f = x * fibre[1] - y * fibre[0]; k = (_h(x, y, seed) - .5) * rough * 1.5 + (_h(f, (x + y) // 3, seed + 7) - .5) * rough * 1.6
            i = max(3, min(6, round(5.0 - 1.7 * u + k)))
        im.putpixel((x, y), tuple(bytes.fromhex(ramp[i][1:])) + (255,))
    for (x, y), v in put.items():
        if v is None: im.putpixel((x, y), (0, 0, 0, 0))
        else:
            if ":" in v: m, i = v.split(":"); v = R[mats.get(m, m).split(":")[0]][int(i)]
            im.putpixel((x, y), tuple(bytes.fromhex(v[1:])) + (255,))
    return im
