"""Runebound 0.24.1: the Grimoire's left page. Two rows of number cards (three each) under the heading, the text under
the rows there are, and a "Page 1 of 2 >" button beside "All pages".

    python3 grimoire_pages.py UI_BASE_JSON     (changes it in place; running it again changes nothing more)

build_ui.sh runs it after stats_screen.py. Indices: BOOK_UI.grim in scripts/engine/config.js. Units: the 340 x 222 book.
The title's mark says how many rows show: BOOK_UI.flags.cards1 (one) or cards2 (two, or tool tabs and one row).
"""
import copy, json, sys

P = sys.argv[1]
UI = json.load(open(P))
L, PW = 14, 148
ROW, CARD_H = [63, 88], 24
STATS, STATS2, TO_LIST, TURN, PARTY, ORDERS = [12, 13, 14], [45, 46, 47], 15, 48, 49, 50
MARKS = {"text_s": "§v§v", "text_1": "§v§u"}   # config.js flags.cards2, cards1
TEXT = {"text_p": 66, "text_1": 89, "text_s": 114}
BOTTOM = 192


def has(mark):
    return f"(not ((#title_text - '{mark}') = #title_text))"


def find(node, prefix, out):
    """Every (list, position) whose control's name starts with prefix."""
    for i, c in enumerate(node.get("controls", []) or []):
        (k, v), = c.items()
        if k.startswith(prefix):
            out.append((node["controls"], i))
        find(v, prefix, out)
    return out


def cell(node, idx):
    """The control that draws button idx, found by its c<idx>@ name (twins too)."""
    return [lst[i] for lst, i in find(node, f"c{idx}@", [])]


def clone(gs, src, dst, move):
    """Copies button src's cells for button dst, unless they're there; then places them."""
    if not cell(gs, dst):
        entries = [(lst, i) for tail in ("_", "f_") for lst, i in find(gs, f"ciw{src}{tail}", [])]
        lst = entries[0][0]
        for l2, i in entries:
            s = json.dumps(l2[i], ensure_ascii=False)
            for a, b in ((f'"ciw{src}', f'"ciw{dst}'), (f'"slot{src}', f'"slot{dst}'), (f'"c{src}@', f'"c{dst}@'), (f'"collection_index": {src}', f'"collection_index": {dst}')):
                assert a in s, a
                s = s.replace(a, b)
            lst.append(json.loads(s))
    for c in cell(gs, dst):
        for v in c.values():
            v.update(move)


gs = UI["grimoire_screen"]
for row, idxs in zip(ROW, (STATS, STATS2)):
    for k, idx in enumerate(idxs):
        clone(gs, STATS[k], idx, {"size": [48, CARD_H], "offset": [L + 50 * k, row]})
clone(gs, TO_LIST, TURN, {"offset": [L + PW - 70, 194]})
clone(gs, TO_LIST, PARTY, {"size": [56, 14], "offset": [176, 3], "layer": 4})   # 0.42.0: the party switch, left of "Your stats"
clone(gs, TO_LIST, ORDERS, {"size": [92, 14], "offset": [81, 3], "layer": 4})   # 0.43.0: the summons' mode, only for the two classes that have any

# a card's words may run up to its picture: at 36 wide, "25 energy" broke in two on small screens
for c in UI["stat_cell"]["controls"]:
    if "t" in c:
        c["t"]["size"] = [44, "default"]

mode = find(gs, "mode_g", [])[0]
mode = mode[0][mode[1]]["mode_g"]
have = {k: v for c in mode["controls"] for k, v in c.items()}
have.setdefault("text_1", copy.deepcopy(have["text_s"]))
for k, y in TEXT.items():
    n = have[k]
    n["size"], n["offset"] = [PW, BOTTOM - y], [L, y]
    # text_p: neither mark (both start with §v)
    n["bindings"][1]["source_property_name"] = has(MARKS[k]) if k in MARKS else "((#title_text - '§v') = #title_text)"
mode["controls"] = [{k: have[k]} for k in ("text_s", "text_1", "text_p")]
json.dump(UI, open(P, "w"), indent=1, ensure_ascii=False)
print("grimoire_screen: two rows of cards, text under them, a page button")
