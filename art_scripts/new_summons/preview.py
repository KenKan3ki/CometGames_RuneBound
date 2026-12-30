"""python3 preview.py sheet|gif|check|sink|moments MOB [clip ...]: plays the real client entity, a process for each clip."""
import shutil, subprocess, sys; from concurrent.futures import ThreadPoolExecutor; from kit import *
H, S = "query.has_target", "query.is_delayed_attacking"; P = str(OUT / "seen")   # the preview can't read entity properties: it plays a copy that asks the game's own words
def copy(mob):
    for p in Path(os.environ.get("RP_OUT", RP)).rglob(f"{mob}*"):
        q = Path(P) / p.relative_to(os.environ.get("RP_OUT", RP)); q.parent.mkdir(parents=True, exist_ok=True)
        if p.suffix == ".json": q.write_text(p.read_text().replace("query.property('mcrpg:hunt')", H).replace("query.property('mcrpg:strike')", S))
        else: shutil.copy(p, q)
W = lambda v, u: ["--speed", str(u), "--query", f"query.modified_move_speed={v}", "--query", f"query.modified_distance_moved={u * 4}*t"]
def clips(hit, spawn, walk): return {"spawn": (spawn + .3, ["--spawn"]), "idle": (8, []), "walk": (2, walk), "notice": (1.8, ["--query", f"{H}=t>.1"]), "attack": (hit + .4, ["--query", f"{H}=1", "--query", f"{S}=.2<=t<.8"]), "hurt": (1, ["--query", "query.hurt_time=max(0,10-(t-.3)*20) if t>=.3 else 0"]), "die": (1.5, ["--dead", ".3"])}
C = {"spindle_spider": (clips(1.3, 2.0, W(.6, 2)), "0,11,-3,46", ",".join(f"foot_{a}{d}" for a in "abc" for d in "lr")), "frost_mammoth": (clips(1.7, 2.7, W(.4, 1.6)), "0,24,-8,92", "foot_fl,foot_fr,foot_bl,foot_br")}
def run(mode, mob, c, view="-.9,.3,-1", tag=""):
    sec, q = C[mob][0][c]; out = [str(OUT / f"{mode}_{mob}_{c}{tag}.{'gif' if mode == 'gif' else 'png'}")] if mode in ("sheet", "gif", "moments") else []
    more = {"sheet": ["--times", ",".join(f"{sec * (i + .5) / 18:.2f}" for i in range(18)), f"--view={view}", "--fit", C[mob][1]], "gif": [f"--view={view}", "--fit", C[mob][1], "--title", c], "check": ["--feet", C[mob][2]]}.get(mode, [])
    r = subprocess.run([sys.executable, SKILL + "/scripts/anim_tool.py", mode, P, mob, *out, "--seconds", str(sec), *q, *more], capture_output=True, text=True); return f"-- {mob} {c}{tag}\n{r.stdout[-2600:]}{r.stderr[-1500:]}"
if __name__ == "__main__":
    mode, mob, *want = sys.argv[1:]; copy(mob)
    with ThreadPoolExecutor(os.cpu_count()) as ex: print("\n".join(ex.map(lambda c: run(mode, mob, c), want or C[mob][0])))
