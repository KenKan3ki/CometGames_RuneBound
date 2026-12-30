"""John's own client files for the Summoner's minions and the Ranger's hawk (Runebound_RP_animated.zip, Dec 23 2026),
kept in mcrpg/art/john_rp. They replace the generated client side of these four mobs: make_minions.py and
make_hawk.py write only the behaviour files for them and call install() at the end.
Changes made here: each client entity keeps the spawn egg colours the add-on had (John's files have none)."""
import json, shutil
from pathlib import Path
SRC = Path(__file__).resolve().parent.parent / "art/john_rp"
MOBS = ("spirit_wolf", "stone_golem", "wisp", "hawk")
EGGS = {"spirit_wolf": ("#16346a", "#9adcff"), "stone_golem": ("#5a5961", "#56983a"),
        "wisp": ("#2f6e24", "#bfffe0"), "hawk": ("#6a4424", "#c86234")}
def install(root, mobs=MOBS):
    RP = Path(root) / "resource_pack"
    for m in mobs:
        # the old generated files for this mob go first, so nothing of the old model is left behind
        for p in (f"entity/mcrpg_{m}.entity.json", f"models/entity/mcrpg_{m}.geo.json", f"animations/mcrpg_{m}.animation.json",
                  f"animation_controllers/mcrpg_{m}.animation_controllers.json", f"render_controllers/mcrpg_{m}.render_controllers.json"):
            (RP / p).unlink(missing_ok=True)
        for old in (RP / "textures/entity").glob(f"mcrpg_{m}_*.png"):
            if "bolt" not in old.name: old.unlink()       # the Wisp bolt stays ours
        (RP / f"textures/entity/mcrpg_{m}.png").unlink(missing_ok=True)
        for sub, name in (("entity", f"{m}.entity.json"), ("models/entity", f"{m}.geo.json"), ("animations", f"{m}.animation.json"),
                          ("animation_controllers", f"{m}.animation_controllers.json"), ("render_controllers", f"{m}.render_controllers.json")):
            (RP / sub).mkdir(parents=True, exist_ok=True); shutil.copyfile(SRC / sub / name, RP / sub / name)
        for t in (SRC / "textures/entity").glob(f"{m}*.png"): shutil.copyfile(t, RP / "textures/entity" / t.name)
        ent = RP / f"entity/{m}.entity.json"; d = json.loads(ent.read_text())
        d["minecraft:client_entity"]["description"]["spawn_egg"] = {"base_color": EGGS[m][0], "overlay_color": EGGS[m][1]}
        ent.write_text(json.dumps(d, indent=1) + "\n")
    (RP / "particles").mkdir(parents=True, exist_ok=True)
    for p in (SRC / "particles").glob("*.json"): shutil.copyfile(p, RP / "particles" / p.name)
if __name__ == "__main__":
    import sys; install(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent); print("installed")
