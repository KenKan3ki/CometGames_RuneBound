"""0.66.0: smooth keyframes ("lerp_mode": "catmullrom") written the way Minecraft needs them. John saw the Tollshell shrink and pop back in game:
  1. A smooth key after a plain one needs "pre". Without it the bone runs to its normal value (scale 1, position 0) and then snaps. In Mojang's own files
     all 144 such keys have it.
  2. After a channel's last smooth key the bone goes to 0 (scale 0: it's gone). So the last key is a plain one, at the clip's end
     (a smooth one at the very end does no harm where the bone ends at 0 anyway).
Usage: python3 -I check_smooth_keys.py <resource_pack> [--fix]    Without --fix it only names what is wrong (exit code 1). Safe to run again."""
import glob, json, re, sys

def smooth(k): return isinstance(k, dict) and k.get("lerp_mode") == "catmullrom"
def value(k): return k.get("post") if isinstance(k, dict) else k
def mend(keys, length, held):
    """Mends one channel in place; returns what was wrong."""
    try: order = sorted(keys, key=float)
    except ValueError: return []   # not keyframes
    bad = []
    for was, now in zip([None, *order], order):
        if smooth(keys[now]) and "pre" not in keys[now] and (float(now) > 0 if was is None else not smooth(keys[was])):
            keys[now] = {"pre": value(keys[now]), **keys[now]}; bad.append(f"no pre at {now}")
    last = order[-1]
    if smooth(keys[last]) and length:
        if float(last) < length - 1e-6: keys[f"{length:g}" if f"{length:g}" not in keys else str(length)] = value(keys[last]); bad.append(f"nothing after {last}")
        elif held: keys[last] = value(keys[last]); bad.append(f"smooth last key {last}")
    return bad

if __name__ == "__main__":
    wrong = 0
    for p in sorted(glob.glob(f"{sys.argv[1]}/animations/*.json")):
        text = open(p, encoding="utf-8").read(); j = json.loads(re.sub(r"^\s*//.*$", "", text, flags=re.M)); here = 0
        for name, a in j.get("animations", {}).items():
            for bone, channels in a.get("bones", {}).items():
                for c, keys in channels.items():
                    if isinstance(keys, dict) and "post" not in keys and "pre" not in keys:
                        for b in mend(keys, a.get("animation_length"), c == "scale" or a.get("loop") == "hold_on_last_frame"):
                            here += 1
                            if "--fix" not in sys.argv: print(f"{name} {bone}.{c}: {b}")
        if here and "--fix" in sys.argv:
            pad = re.search(r"\n([ \t]+)\"", text); open(p, "w", encoding="utf-8").write(json.dumps(j, indent=pad[1] if pad else None, ensure_ascii=False) + ("\n" if text.endswith("\n") else "")); print(f"{p.split('/')[-1]}: {here} keys mended")
        wrong += here
    if "--fix" not in sys.argv and wrong: print(f"FAIL: {wrong} smooth keys Minecraft would play wrong"); sys.exit(1)
    if not wrong: print("smooth keys: fine")
