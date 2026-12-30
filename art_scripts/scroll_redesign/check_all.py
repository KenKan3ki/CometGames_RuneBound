"""python3 check_all.py : redraws all 300 from pictures/*.txt in a new temp folder, runs the rules, and compares every icon and sheet with the saved ones. Run it inside scroll_redesign."""
import subprocess, tempfile, glob, os, collections
from PIL import Image
C = "mage fighter vanguard barbarian ranger rogue cleric bard summoner necromancer".split()
t = tempfile.mkdtemp(); px = lambda p: (lambda i: (i.size, i.tobytes()))(Image.open(p).convert("RGBA"))
bad = 0; seen = collections.defaultdict(list); art = collections.defaultdict(list)
for c in C:
    r = subprocess.run(["python3", "draw_class.py", c, f"{t}/{c}"], capture_output=True, text=True); print(c, r.stdout.strip().splitlines()[-1]); bad += r.returncode
    files = sorted(glob.glob(f"{t}/{c}/*.png")); assert len(files) == 31, (c, len(files))
    for f in files:
        n = os.path.basename(f)
        if px(f) != px(f"{c}/{n}"): bad += 1; print("DIFFERENT", c, n)
        if not n.startswith("sheet"): seen[px(f)].append(n)
    for l in open(f"pictures/{c}.txt"):
        if l.strip(): art[tuple(l.split()[2:])].append(l.split()[0])
print(sum(map(len, seen.values())), "icons,", len(seen), "different ones; same drawing used twice:", [v for v in art.values() if len(v) > 1] or "none"); print("problems:", bad)
