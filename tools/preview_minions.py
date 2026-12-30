"""Previews of the Summoner's minions: the real client files run through the bedrock-mob skill's simulate.py and
drawn with geo_render.py (the skill's render_model.js needs a browser this cloud session can't start).
python3 preview_minions.py views|sheet|gif [mob ...] -> renders/minions/"""
import json, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
HERE = Path(__file__).resolve().parent; RP = HERE.parent / "resource_pack"; OUT = HERE.parent / "renders/minions"
SK = Path("/root/.claude/skills/bedrock-mob/scripts")
sys.path.insert(0, str(SK)); sys.path.insert(0, str(HERE))
from simulate import Sim
import geo_render
FONT = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 20)
BG = "#23262e"
FIT = {"spirit_wolf": (0, 10, 3, 34), "wisp": (0, 7, 0, 22), "stone_golem": (0, 15, 0, 44)}
SPEED = {"spirit_wolf": 12.0, "wisp": 10.0, "stone_golem": 8.0}  # query.modified_distance_moved a second (Scorchmaw preview: 8 at speed 0.22)
LATE = 3.0                                                        # life_time past the summon animation
def clips(mob):
    walk = lambda t: {"query.life_time": t + LATE, "query.modified_move_speed": .9, "query.modified_distance_moved": SPEED[mob] * t}
    c = {
        "spawn": ("Summoned", 2.4, lambda t: {}, (0.1, 0.3, 0.5, 0.7, 1.2, 1.6)),
        "idle": ("Idle", 10, lambda t: {"query.life_time": t + LATE}, (0.5, 2.5, 4.0, 6.2, 7.8, 9.0)),
        "walk": ("Walking", 2, walk, (0.0, 0.15, 0.3, 0.45, 0.6, 0.75)),
        "notice": ("Spots a mob", 2, lambda t: {"query.life_time": t + LATE, "query.has_target": t >= .3}, (0.3, 0.45, 0.6, 0.8, 1.2, 1.8)),
        "attack": ("Attack", 1.4, lambda t: {"query.life_time": t + LATE, "query.has_target": 1,
                                             "variable.attack_time": .5 if .3 <= t < .35 else 0}, (0.3, 0.4, 0.5, 0.55, 0.65, 0.9))
                   if mob == "spirit_wolf" else
                   ("Slam", 2.0, lambda t: {"query.life_time": t + LATE, "query.has_target": 1, "query.is_delayed_attacking": .3 <= t < 1.6},
                    (0.3, 0.45, 0.8, 0.9, 1.0, 1.4)) if mob == "stone_golem" else
                   ("Shoot", 2.0, lambda t: {"query.life_time": t + LATE, "query.has_target": 1, "query.is_charged": .2 <= t < 1.0},
                    (0.2, 0.5, 0.9, 1.05, 1.2, 1.5)),
        "hurt": ("Hurt", 1.2, lambda t: {"query.life_time": t + LATE, "query.hurt_time": max(0, 10 - (t - .3) * 20) if t >= .3 else 0},
                 (0.25, 0.3, 0.4, 0.5, 0.6, 0.8)),
        "death": ("Death", 2, lambda t: {"query.life_time": t + LATE, "query.is_alive": t < .3, "query.death_ticks": max(0, (t - .3) * 20)},
                  (0.25, 0.45, 0.65, 0.85, 1.05, 1.3)),
    }
    if mob == "wisp":
        c["walk"] = ("Flying", 2, walk, (0.0, 0.3, 0.6, 0.9, 1.2, 1.5))
    return c
def sim(mob): return Sim(RP, f"mcrpg_{mob}")
def play(mob, name, fps):
    _, sec, q, _ = clips(mob)[name]; fr = sim(mob).run(sec, q, fps)
    if name == "death":                                  # the game tips a dying mob over; imitate that here
        for f in fr:
            r = f["pose"].setdefault("root", {"rotation": [0, 0, 0], "position": [0, 0, 0], "scale": [1, 1, 1]})
            r["rotation"] = [0, 0, 90 * min(1, max(0, f["t"] - .3) * 1.6) ** .5]
    return fr
def draw(mob, fr, view, size):
    s = sim(mob); geo = json.loads(Path(s.geo).read_text())
    return geo_render.render(geo, Image.open(fr["texture"]), fr["pose"], {"v": view}, size, list(FIT[mob]), BG, fr.get("hide", []))["v"]
VIEWS = {"front": [0, 0.15, -1], "three_quarter": [-0.8, 0.45, -1], "side": [-1, 0.15, 0], "back": [0.6, 0.35, 1]}
if __name__ == "__main__":
    mode, mobs = sys.argv[1], sys.argv[2:] or list(FIT)
    OUT.mkdir(parents=True, exist_ok=True)
    for mob in mobs:
        if mode == "views":
            fr = sim(mob).run(LATE + .5, lambda t: {}, 20)[-1]
            g = Image.new("RGB", (len(VIEWS) * 320, 360), BG)
            for i, (k, v) in enumerate(VIEWS.items()):
                g.paste(draw(mob, fr, v, 320), (i * 320, 40)); ImageDraw.Draw(g).text((i * 320 + 10, 8), k.replace("_", " "), font=FONT, fill="white")
            g.save(OUT / f"{mob}_views.png")
        elif mode == "hero":                             # big close look, two angles
            fr = sim(mob).run(LATE + .5, lambda t: {}, 20)[-1]
            g = Image.new("RGB", (1200, 600), BG)
            g.paste(draw(mob, fr, VIEWS["three_quarter"], 600), (0, 0)); g.paste(draw(mob, fr, [0.7, 0.35, -1], 600), (600, 0))
            g.save(OUT / f"{mob}_closeup.png")
        elif mode == "sheet":
            cs = clips(mob); g = Image.new("RGB", (6 * 220, len(cs) * 250), BG)
            for r, (name, (title, sec, q, times)) in enumerate(cs.items()):
                frs = play(mob, name, 20)
                ImageDraw.Draw(g).text((8, r * 250 + 4), title, font=FONT, fill="white")
                for i, t in enumerate(times):
                    fr = frs[min(len(frs) - 1, int(round(t * 20)))]
                    g.paste(draw(mob, fr, VIEWS["three_quarter"], 220), (i * 220, r * 250 + 30))
                    ImageDraw.Draw(g).text((i * 220 + 150, r * 250 + 34), f"{t:.2f}s", font=FONT, fill="#9aa0aa")
            g.save(OUT / f"{mob}_sheet.png")
        elif mode == "gif":
            for name, (title, sec, q, _) in clips(mob).items():
                frs = play(mob, name, 15)
                ims = [draw(mob, fr, VIEWS["three_quarter"], 300) for fr in frs]
                for im in ims: ImageDraw.Draw(im).text((10, 8), title, font=FONT, fill="white")
                ims[0].save(OUT / f"{mob}_{name}.gif", save_all=True, append_images=ims[1:], duration=67, loop=0)
        print(mob, mode, "done")
