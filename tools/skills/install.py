#!/usr/bin/env python3
"""Puts the side skills and learning scrolls into Runebound.   python3 -I install.py ROOT TOOLS ART DEFS
ROOT = folder with behavior_pack/ and resource_pack/ (a local copy), TOOLS = its tools/ folder, ART = skills/art/out,
DEFS = the file from: sh run_node.sh dump.mjs DEFS. Safe to run again: it only adds or changes its own rows, and stops if a line it
changes in an older file isn't there any more."""
import json, re, shutil, subprocess, sys; from pathlib import Path
ROOT, TOOLS, ART, DEFS = map(Path, sys.argv[1:5]); HERE = Path(__file__).resolve().parent
BP, RP, JS = ROOT / "behavior_pack", ROOT / "resource_pack", ROOT / "behavior_pack/scripts"
defs = json.load(open(DEFS))["defs"]
load = lambda p: json.loads(p.read_text(encoding="utf-8"))
def J(p, o, ind=2): p.parent.mkdir(parents=True, exist_ok=True); p.write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n", encoding="utf-8")
def merge(p, key, rows): d = load(p); (d[key] if key else d).update(rows); J(p, d)
def patch(name, *pairs):
    """Each pair: (old, new). Already new: left alone."""
    p = JS / name; s = p.read_text(encoding="utf-8")
    for old, new in pairs:
        if (new and new in s) or (not new and old not in s): continue
        assert s.count(old) == 1, (name, s.count(old), old[:90]); s = s.replace(old, new)
    p.write_text(s, encoding="utf-8")

# ---- scripts
shutil.copytree(HERE.parent / "scripts/skills", JS / "skills", dirs_exist_ok=True)
desk = json.loads(subprocess.run([sys.executable, str(HERE / "desk_layout.py"), "--print"], capture_output=True, text=True, check=True).stdout)
row = ", ".join(f"{k}: {json.dumps(v)}" for k, v in desk.items())
patch("engine/config.js", ('stats: "§s§p§s§c§r", cards1', 'stats: "§s§p§s§c§r", desk: "§s§p§d§k§r", cards1'),
      ("  stand: {\n    cards: [0, 1, 2, 3, 4]", f"  // 0.30.0: the Scribing Desk. Indices come from tools/skills/desk_layout.py (--print).\n  desk: {{ {row} }},\n  stand: {{\n    cards: [0, 1, 2, 3, 4]"))
patch("main.js", ('import { everySecond, everyTick } from "./events/loops.js";', 'import "./skills/index.js";   // 0.30.0: side skills, learning scrolls and the Scribing Desk\nimport { everySecond, everyTick } from "./events/loops.js";'))
patch("engine/levels.js", ('import { st } from "./state.js";', 'import { st } from "./state.js";\nimport { learned, teach } from "../skills/learn.js";'), ('import { giveItem } from "./book.js";\n', ""),
      ("  const before = pr.xp;\n", "  const before = pr.xp;\n  learned(player);   // what they know before this level, so a world from before 0.30 starts right\n"),
      ('/** Skills unlocked at class levels: the scroll is given once when you reach it (and can be crafted again). */\nexport const unlockedAt = (cls, lvl) => all().filter((d) => d.type === "spell" && d.cls === cls && (d.level ?? 1) === lvl);\n\n', ""),
      ('for (const d of unlockedAt(id, lvl)) { giveItem(player, d.id); lines.push(`New skill: §e${itemName(d)}§r (added to your bag).`); }', 'for (const d of teach(player, id, lvl)) lines.push(`You learned §e${d.name}§r (a scroll of it is in your bag).`);'),
      ('import { all, itemName } from "./registry.js";\n', ""))
patch("engine/class_screen.js", ('import { giveItem } from "./book.js";', 'import { giveItem } from "./book.js";\nimport { learned, teach } from "../skills/learn.js";'),
      ("  const before = classOf(player);\n", "  const before = classOf(player);\n  learned(player);   // before the class changes, so its first skills count as new\n"),
      ('`First skill: ${basic.name}\\n§8${RECIPES[basic.id] ?? "found in loot"}`', '`First skill: ${basic.name}\\n§8you start with its scroll`'),
      ('  const c = CLASS[id];\n  if (!hasStarted(player)) {', '  const c = CLASS[id], got = teach(player, id);   // 0.30.0: the skills of the levels you have, with a scroll of each new one\n  if (!hasStarted(player)) {'),
      ("      giveItem(player, basic.id);\n", "      if (!got.includes(basic)) giveItem(player, basic.id);\n"),
      ("notify(player, `§dYou're a ${c.name} now (level ${levelOf(player, id)}).`, 80);", "notify(player, `§dYou're a ${c.name} now (level ${levelOf(player, id)}).`, 80);\n    if (got.length) player.sendMessage(`§dYou learned ${got.map((d) => d.name).join(\", \")}.§r A scroll of each is in your bag.`);"))
patch("engine/found.js", ('import { get } from "./registry.js";', 'import { get } from "./registry.js";\nimport { learned } from "../skills/learn.js";'),
      ('/** Everything the player has held or bound to their gear, saved on the player. */', '/** The runes and seals the player has held or bound to their gear, and (0.30.0) the skills they have learned. */'),
      ("  for (const id of carriedItems(player).keys()) found.add(id);", '  const skill = (id) => get(id)?.type === "spell", know = learned(player);\n  for (const id of found) if (skill(id) && !know.has(id)) found.delete(id);\n  for (const id of know) found.add(id);\n  for (const id of carriedItems(player).keys()) if (!skill(id)) found.add(id);'),
      ("for (const id of list) if (id && get(id)) found.add(id);\n    for", "for (const id of list) if (id && get(id) && !skill(id)) found.add(id);\n    for"),
      ("  const n = found.size;\n", "  const before = [...found].sort().join();\n"), ("if (found.size !== n) {", "if ([...found].sort().join() !== before) {"))
patch("engine/page_text.js", ('import { ULTIMATES, ultimateText } from "./ultimate.js";', 'import { ULTIMATES, ultimateText } from "./ultimate.js";\nimport { costOf, nameOf } from "../skills/desk.js";\nimport { howToLearn } from "../skills/learn.js";'),
      ("/** How to get it: its recipe, or where it's found. */", "/** How to get it: a skill is learned, then written at the Scribing Desk; a rune or seal has its recipe. */"),
      ("  return RECIPES[def.id] ?", '  if (def.type === "spell") return ["", craft === "Craft" ? `§5Write a copy:§r ${costOf(def).map(([id, n]) => (n > 1 ? `${n} ` : "") + nameOf(id).toLowerCase()).join(" + ")}, at a Scribing Desk.` : `§5Learn it:§r ${howToLearn(def)}`];\n  return RECIPES[def.id] ?'))
patch("engine/grimoire_screen.js", ('`???\\n§8${KIND[def.type]} not found yet`', '`???\\n§8${def.type === "spell" ? "Skill not learned yet" : `${KIND[def.type]} not found yet`}`'),
      ('''return ["§8You haven't held this one yet.", ...(level''', '''return [def.type === "spell" ? "§8You don't know this skill yet." : "§8You haven't held this one yet.", ...(level'''),
      ('text: "§8Dark pages are not found yet."', 'text: "§8Dark pages: not learned or found yet."'))
patch("engine/weapon_screen.js", ("  if (example) lines.push(`§8Try crafting §r${example.name}§8 from ${RECIPES[example.id]}.`);", '  if (isSeals && example) lines.push(`§8Try crafting §r${example.name}§8 from ${RECIPES[example.id]}.`);\n  else if (!isSeals) lines.push("§8Write scrolls of the skills you know at a §rScribing Desk§8.");'))
patch("engine/stats_screen.js", ("text: `${x.name}\\n§8Level ${x.level(player)}` }));", "text: `${x.name}\\n§8Level ${x.level(player)}`, state: st.sside === x.id ? \"selected\" : \"normal\", on: () => { st.sside = x.id; } }));"),
      ("const sideRows = (player) =>", "const sideRows = (player, st) =>"), ("sideRows(player))", "sideRows(player, st))"),
      ("  cells[S.detail] = { icon: c.icon, text:", '  const side = st.stab === "side" && (SIDE_SKILLS.find((x) => x.id === st.sside) ?? SIDE_SKILLS[0]);\n  if (side?.page) { st.sside = side.id; sidePage(cells, player, side); } else {\n  cells[S.detail] = { icon: c.icon, text:'),
      ("  longStats(player, c.id).slice(0, S.wide.length).forEach((x, k) => { cells[S.wide[k]] = row(x); });\n", "  longStats(player, c.id).slice(0, S.wide.length).forEach((x, k) => { cells[S.wide[k]] = row(x); });\n  }\n"),
      ("/** @param {import(\"@minecraft/server\").Player} player */\nexport function renderStats", '''/** Left page for a side skill (0.30.0): its level, what each level gives, what gives XP, and its three perks. */
function sidePage(cells, player, x) {
  const p = x.page(player);
  cells[S.detail] = { icon: x.icon, text: `${x.name}\\n§8${p.sub}` };
  cells[S.xp] = bar(x.share(player));
  p.xp.slice(0, S.small.length).forEach((r, k) => { cells[S.small[k]] = row(r); });
  p.perks.forEach((k, i) => { cells[S.wide[i]] = { icon: `textures/spellbook/ui/${k.open ? "act_use" : "blank"}`, text: `${k.open ? "" : "§8"}${k.name}${k.open ? "" : ` · level ${k.level}`}\\n§8${k.short}` }; });
}

/** @param {import("@minecraft/server").Player} player */
export function renderStats'''))
patch("engine/lore.js", ('import { all, get, idOfType, isBookType } from "./registry.js";', 'import { all, get, idOfType, isBookType } from "./registry.js";\n/** 0.30.0: the items of the Scribing Desk. */\nconst SCRIBE = { "mcrpg:worn_scroll": ["d", "Faded, but still readable", "Right-click: learn a hidden skill of your class and keep its scroll."], "mcrpg:parchment": ["6", "For writing scrolls", "Used at the Scribing Desk, with ink."], "mcrpg:scribing_desk": ["6", "For scrolls", "Write copies of the skills you know."] };'),
      ("  const gate = SIGILS[typeId];\n", "  if (SCRIBE[typeId]) return [...say(SCRIBE[typeId][0], SCRIBE[typeId][1]), GAP, ...say(\"7\", SCRIBE[typeId][2])];\n  const gate = SIGILS[typeId];\n"),
      ("  return [...head, ...facts(def), GAP, ...say(\"7\", aboutText(def))];", "  const out = [...head, ...facts(def), GAP, ...say(\"7\", aboutText(def))];\n  if (def.type === \"spell\" && out.length < 14) out.splice(out.indexOf(GAP), 0, ...fact(\"Right-click\", \"learn it, and keep it\"));\n  return out;"))
patch("events/right_click.js", ('import { st } from "../engine/state.js";', 'import { st } from "../engine/state.js";\nimport { studyScroll } from "../skills/learn.js";\nimport { WORN_SCROLL, studyWorn } from "../skills/worn.js";'),
      ("  if (useTrinket(player, itemStack.typeId)) return;", "  if (itemStack.typeId === WORN_SCROLL) return studyWorn(player);             // 0.30.0\n  if (studyScroll(player, itemStack.typeId)) return;\n  if (useTrinket(player, itemStack.typeId)) return;"))
patch("events/interact.js", ('import { st } from "../engine/state.js";', 'import { st } from "../engine/state.js";\nimport { SCRIBING_DESK, openDesk } from "../skills/desk_screen.js";'),
      ("[CLASS_TABLE]: openClassTable };", "[CLASS_TABLE]: openClassTable, [SCRIBING_DESK]: openDesk };"))

# The Butcher Table tells the block, and asks how many chops one press makes (Clean Cut)
patch("food/signals.js", ('//   onFood("harvest"', '//   onFood("press", (player, { animal }) => ...)               before a chop: return 1 for one more chop in the same press\n//   onFood("harvest"'), ("(player, { animal, last }) => ...)          a chop", "(player, { animal, last, block }) => ...)   a chop"))
patch("food/butcher.js", ("  const last = chops + 1 >= animal.chops.length;", "  const next = Math.min(animal.chops.length, chops + 1 + tell(\"press\", player, { animal })), last = next >= animal.chops.length;"),
      ("withAnimal(block.permutation, animal, chops + 1));\n  for (const piece of animal.chops[chops]) pop", "withAnimal(block.permutation, animal, next));\n  for (const piece of animal.chops.slice(chops, next).flat()) pop"),
      ('tell("chop", player, { animal, last });', 'tell("chop", player, { animal, last, block });'))

# ---- items, block, recipes
menu = lambda g, c="items": {"category": c, "group": f"mcrpg:itemGroup.name.{g}"}
icons = {}
for f in sorted(ART.glob("skill_*.png")): shutil.copy(f, RP / f"textures/items/mcrpg_{f.name}"); icons[f"mcrpg_{f.stem}"] = {"textures": f"textures/items/mcrpg_{f.stem}"}
for i, title, size in (("parchment", "Parchment", 64), ("worn_scroll", "Worn Scroll", 16)):
    shutil.copy(ART / f"{i}.png", RP / f"textures/items/mcrpg_{i}.png"); icons[f"mcrpg_{i}"] = {"textures": f"textures/items/mcrpg_{i}"}
    J(BP / f"items/{i}.json", {"format_version": "1.21.60", "minecraft:item": {"description": {"identifier": f"mcrpg:{i}", "menu_category": menu("sigils")},
        "components": {"minecraft:icon": {"textures": {"default": f"mcrpg_{i}"}}, "minecraft:display_name": {"value": title}, "minecraft:max_stack_size": size}}})
merge(RP / "textures/item_texture.json", "texture_data", icons)
terrain = {}
for n in ("top", "side", "bottom"): t = f"mcrpg_scribing_desk_{n}"; shutil.copy(ART / f"{t}.png", RP / f"textures/blocks/{t}.png"); terrain[t] = {"textures": f"textures/blocks/{t}"}
merge(RP / "textures/terrain_texture.json", "texture_data", terrain); merge(RP / "blocks.json", None, {"mcrpg:scribing_desk": {"sound": "wood"}})
b = load(BP / "blocks/class_table.json"); q = b["minecraft:block"]; q["description"]["identifier"] = "mcrpg:scribing_desk"; c = q["components"]
c["minecraft:custom_components"] = ["mcrpg:scribing_desk"]; c["minecraft:display_name"] = "Scribing Desk"; c["minecraft:map_color"] = "#2c3e80"; c.pop("minecraft:light_emission", None); c["minecraft:destructible_by_explosion"] = {"explosion_resistance": 3}
for k, n in (("*", "side"), ("up", "top"), ("down", "bottom")): c["minecraft:material_instances"][k]["texture"] = f"mcrpg_scribing_desk_{n}"
J(BP / "blocks/scribing_desk.json", b)
I = lambda n: {"item": f"minecraft:{n}"}
J(BP / "recipes/scribing_desk.json", {"format_version": "1.20.10", "minecraft:recipe_shaped": {"description": {"identifier": "mcrpg:recipe_scribing_desk"}, "tags": ["crafting_table"], "pattern": [" F ", "ITI", "PPP"],
    "key": {"F": I("feather"), "I": I("ink_sac"), "T": I("crafting_table"), "P": {"tag": "minecraft:planks"}}, "unlock": [I("ink_sac")], "result": {"item": "mcrpg:scribing_desk"}}})
J(BP / "recipes/parchment.json", {"format_version": "1.20.10", "minecraft:recipe_shapeless": {"description": {"identifier": "mcrpg:recipe_parchment"}, "tags": ["crafting_table"], "ingredients": [{**I("paper"), "count": 2}, I("leather")], "unlock": [I("paper")], "result": {"item": "mcrpg:parchment", "count": 4}}})
gone = 0
for d in defs:                                                                       # scrolls are written at the desk now, or you could skip learning
    p = BP / f"recipes/{d['id']}.json"
    if d["type"] == "spell" and p.exists(): p.unlink(); gone += 1
rp = JS / "engine/recipes.js"; t = rp.read_text(encoding="utf-8"); head, body = t.split("export const RECIPES = ", 1); table = json.loads(body.rstrip().rstrip(";"))
table |= {"scribing_desk": "feather + 2 ink sacs + crafting table + 3 any planks", "parchment": "2 paper + leather"}
rp.write_text(head + "export const RECIPES = " + json.dumps(dict(sorted(table.items())), indent=1, ensure_ascii=False) + ";\n", encoding="utf-8")
p = BP / "item_catalog/crafting_item_catalog.json"; cat = load(p); G = {g["group_identifier"]["name"]: g["items"] for x in cat["minecraft:crafting_items_catalog"]["categories"] for g in x["groups"]}
for i, g in (("scribing_desk", "tables"), ("parchment", "sigils"), ("worn_scroll", "sigils")):
    if f"mcrpg:{i}" not in G[f"mcrpg:itemGroup.name.{g}"]: G[f"mcrpg:itemGroup.name.{g}"].append(f"mcrpg:{i}")
J(p, cat)
# ---- chests: 1 in 5, wherever Mana Crystals are
n = 0
for p in sorted((BP / "loot_tables/chests").rglob("*.json")):
    s = p.read_text(encoding="utf-8")
    if "mcrpg:mana_crystal" not in s: continue
    d = json.loads(s); d["pools"] = [x for x in d["pools"] if not any(e.get("name") == "mcrpg:worn_scroll" for e in x.get("entries", []))]
    d["pools"].append({"rolls": 1, "entries": [{"type": "item", "name": "mcrpg:worn_scroll", "weight": 20}, {"type": "empty", "weight": 80}]}); J(p, d, 1); n += 1
# ---- the screen
FLAG = "§s§p§d§k§r"; p = RP / "ui/server_form.json"; s = p.read_text(encoding="utf-8")
if FLAG not in s:
    stats = re.search(r'   \{\n    "stats@spellbook_form\.stats_screen": \{.*?\n   \},\n', s, re.S).group(0)
    s = s.replace(stats, stats + stats.replace("stats@", "desk@").replace("stats_screen", "desk_screen").replace("§s§p§s§c§r", FLAG))
    s = s.replace("((#title_text - '§s§p§s§c§r') = #title_text)\",\n       \"target", f"((#title_text - '§s§p§s§c§r') = #title_text) and ((#title_text - '{FLAG}') = #title_text)\",\n       \"target"); json.loads(re.sub(r"^\s*//.*$", "", s, flags=re.M)); p.write_text(s, encoding="utf-8")
(TOOLS / "skills").mkdir(exist_ok=True)
for f in ("desk_layout.py", "install.py"):
    if (HERE / f) != (TOOLS / "skills" / f): shutil.copy(HERE / f, TOOLS / "skills" / f)
def edit(name, old, new):
    p = TOOLS / name; s = p.read_text(encoding="utf-8")
    if new not in s: assert old in s, (name, old); p.write_text(s.replace(old, new, 1), encoding="utf-8")
edit("build_ui.sh", "python3 scale_ui.py ui_base", "python3 skills/desk_layout.py ui_base/spellbook_form.json\npython3 scale_ui.py ui_base")
edit("fix_stacks.py", '"weapon_screen", "stats_screen")', '"weapon_screen", "stats_screen", "desk_screen")')
edit("t_grimoire.mjs", 'props["mcrpg:found"] = "[]"; r =', 'props["mcrpg:found"] = "[]"; props["mcrpg:learned"] = "[]"; (await import("./s/skills/learn.js")).forgetLearned(p.id); r =')
for f in ("render_jsonui.py", "audit_buttons.py"): edit(f, '"§s§p§s§c§r": "stats_screen"', f'"§s§p§s§c§r": "stats_screen", "{FLAG}": "desk_screen"')
edit("add_spells.py", '    if d.get("recipe"): dump(', '    if d.get("recipe") and d.get("type") != "spell": dump(')   # 0.30.0: scrolls are written at the desk
edit("add_spells.py", '    if d.get("recipe"): table[', '    if d.get("recipe") and d.get("type") != "spell": table[')
print(f"{gone} scroll recipes taken out of the crafting table, Worn Scrolls in {n} chest lists, {len(icons)} icons")
