"""Draws the Necromancer's risen on one sheet: vanilla model and texture + the soul tint of render controller mcrpg.risen.
Usage: python3 render_risen.py <src root> <bedrock-samples folder> <bedrock-mob skill folder> out.png"""
import json, re, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont
SRC, VAN, SKILL, OUT = map(Path, sys.argv[1:5]); VAN /= "resource_pack"
sys.path.insert(0, str(SKILL / "scripts"))
from render_model import quads, draw
def load(p): return json.loads(re.sub(r'(^|[^:"\w/])//[^\n]*', r"\1", p.read_text(encoding="utf-8-sig")))
GEO = {}
for p in (VAN / "models").rglob("*.json"):
    j = load(p)
    for g in j.get("minecraft:geometry", []): d = g["description"]; GEO[d["identifier"]] = (g["bones"], d.get("texture_width", 64), d.get("texture_height", 64))
    for k, g in j.items():
        if k.startswith("geometry.") and "bones" in g: GEO[k.split(":")[0]] = (g["bones"], g.get("texturewidth", 64), g.get("textureheight", 32))
def tex(t): return Image.open(next(VAN / (t + x) for x in (".png", ".tga") if (VAN / (t + x)).exists())).convert("RGBA")
TINT = np.array([.35, .85, .85]); A = .32
def stack(layers):
    """[(geometry, [textures])] -> one set of quads over one atlas, so layers cover each other as in the game."""
    qs, sheets, y, W = [], [], 0, 64
    for geo, tx, pose in layers:
        bones, w, h = GEO[geo]; W = max(W, w)
        bones = [dict(b) for b in bones]
        for b in bones:   # old files: a mirrored bone mirrors its boxes
            if b.get("mirror"): b["cubes"] = [{**c, "mirror": c.get("mirror", True)} for c in b.get("cubes", [])]
        names = {b["name"].lower(): b["name"] for b in bones}
        for o, e, r, (u, v, a, c) in quads({"bones": bones}, {names[k.lower()]: v for k, v in pose.items() if k.lower() in names}): qs.append((o, e, r, (u, v + y, a, c)))
        im = Image.new("RGBA", (w, h))
        for t in tx: s = tex(t); s = s.resize((w, h), Image.NEAREST) if s.size != (w, h) else s; im.alpha_composite(s)
        sheets.append((im, y)); y += h
    atlas = Image.new("RGBA", (W, y))
    for im, at in sheets: atlas.paste(im, (0, at))
    a = np.asarray(atlas) / 255.0; a[..., :3] = a[..., :3] * (1 - A) + TINT * A; a[..., 3] = np.where(a[..., 3] > .1, 1.0, np.where(a[..., 3] > .005, .9, 0))   # nearly clear pixels are the spider's glowing eyes
    return qs, a, (W, y)
ZOMBIE = {"rightarm": {"rotation": [-86, -4, 3]}, "leftarm": {"rotation": [-92, 4, -3]}, "rightleg": {"rotation": [24, 0, 0]}, "leftleg": {"rotation": [-24, 0, 0]}, "head": {"rotation": [4, -8, 0]}}
ARCHER = {"rightarm": {"rotation": [-90, -5.7, 0]}, "leftarm": {"rotation": [-90, 28.6, 0]}, "rightleg": {"rotation": [16, 0, 0]}, "leftleg": {"rotation": [-16, 0, 0]}, "head": {"rotation": [0, -6, 0]}}
LEG = [(45, -45), (-45, 45), (22.5, -33.3), (-22.5, 33.3), (-22.5, -33.3), (22.5, 33.3), (-45, -45), (45, 45)]
STEP = [(0, 8), (0, -8), (-15, 14), (15, -14), (-6, 3), (6, -3), (-18, 16), (18, -16)]
SPIDER = {f"leg{i}": {"rotation": [0, y + sy, z + sz]} for i, ((y, z), (sy, sz)) in enumerate(zip(LEG, STEP))}
CREEPER = {"leg0": {"rotation": [26, 0, 0]}, "leg1": {"rotation": [-26, 0, 0]}, "leg2": {"rotation": [-26, 0, 0]}, "leg3": {"rotation": [26, 0, 0]}, "head": {"rotation": [0, -10, 0]}}
ORDER = ["zombie", "husk", "drowned", "zombie_villager", "zombified_piglin", "spider", "cave_spider", "skeleton", "stray", "bogged", "parched", "wither_skeleton", "creeper"]
lang = dict(l.split("=", 1) for l in (SRC / "resource_pack/texts/en_US.lang").read_text().splitlines() if "=" in l)
CELL, BG = 300, (44, 52, 60)
sheet = Image.new("RGB", (CELL * 5, (CELL + 34) * 3 + 10), BG); dr = ImageDraw.Draw(sheet)
font = ImageFont.load_default(18)
pos = 0; rows = [ORDER[:5], ORDER[7:12], [ORDER[5], ORDER[6], ORDER[12], "BOOM"]]
for ry, row in enumerate(rows):
    off = (CELL * 5 - CELL * len(row)) // 2
    for rx, k in enumerate(row):
        kind = "creeper" if k == "BOOM" else k
        d = load(SRC / f"resource_pack/entity/mcrpg_risen_{kind}.entity.json")["minecraft:client_entity"]["description"]
        T, G = d["textures"], d["geometry"]
        pose = SPIDER if "spider" in kind else CREEPER if kind == "creeper" else ARCHER if kind in ("skeleton", "stray", "bogged", "parched") else ZOMBIE
        if kind == "wither_skeleton": pose = {**ARCHER, "leftarm": {"rotation": [-20, 0, 0]}, "rightarm": {"rotation": [-60, 0, 0]}}
        layers = [(G["default"], [T["default"]] + [T[x] for x in ("biome", "job") if x in T], pose)]
        if "overlay" in G: layers.append((G["overlay"], [T["overlay"]], pose))
        if k == "BOOM": layers = [(G["default"], [T["default"]], {b: {"scale": [1.3, 1.08, 1.3]} for b in ("body", "head", "leg0", "leg1", "leg2", "leg3")})]
        qs, a, size = stack(layers)
        if k == "BOOM": a[..., :3] = a[..., :3] * .55 + .45
        pts = np.array([o + s * e + t * r for o, e, r, _ in qs for s in (0, 1) for t in (0, 1)]); c = (pts.max(0) + pts.min(0)) / 2
        reach = 31 if "spider" in kind else 36
        if kind == "cave_spider": reach = 31 / .8
        if kind != "cave_spider" and "spider" not in kind: c[1] = 16 if kind != "creeper" else 13
        im = draw(qs, a, size, [-.62, .3, -1], c, reach, CELL * 2, BG).resize((CELL, CELL), Image.LANCZOS)
        x, y = off + rx * CELL, ry * (CELL + 34) + 4; sheet.paste(im, (x, y))
        name = "Fuse lit" if k == "BOOM" else lang[f"entity.mcrpg:risen_{kind}.name"]
        w = dr.textlength(name, font=font); dr.text((x + (CELL - w) / 2, y + CELL + 2), name, fill=(214, 236, 236), font=font)
sheet.save(OUT); print(OUT)
