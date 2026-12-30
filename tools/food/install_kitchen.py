#!/usr/bin/env python3
"""0.64.0: it writes the foods into Minecraft's own creative groups. Run creative_groups.py after it.
Puts the Kitchen Counter, 49 meals and Cheese into Runebound (0.31.0; 20 more meals and the paged recipe book in 0.35.0).   python3 -I install_kitchen.py ROOT TOOLS ART
ROOT = folder with behavior_pack/ and resource_pack/ (a local copy), TOOLS = its tools/ folder, ART = food/kitchen (icons/ and blocks/).
The side skills (0.30.0) must be in. Safe to run again: it only adds or changes its own rows, and stops if a line it changes in an older file isn't there any more.
Then run tools/hud/hud_card.py ROOT/resource_pack and tools/build_ui.sh."""
import json, re, shutil, subprocess, sys, tempfile; from pathlib import Path
ROOT, TOOLS, ART = map(Path, sys.argv[1:4]); HERE = Path(__file__).resolve().parent
BP, RP, JS = ROOT / "behavior_pack", ROOT / "resource_pack", ROOT / "behavior_pack/scripts"
load = lambda p: json.loads(p.read_text(encoding="utf-8"))
def J(p, o, ind=2): p.parent.mkdir(parents=True, exist_ok=True); p.write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n", encoding="utf-8")
def merge(p, key, rows): d = load(p); (d[key] if key else d).update(rows); J(p, d)
def edit(p, *pairs):
    """Each pair: (old, new). Already new: left alone."""
    s = p.read_text(encoding="utf-8")
    for old, new in pairs:
        if new in s: continue
        assert s.count(old) == 1, (p.name, s.count(old), old[:90]); s = s.replace(old, new)
    p.write_text(s, encoding="utf-8")
FIRST = "kitchen_counter" not in (JS / "events/interact.js").read_text(encoding="utf-8")   # the older scripts change once; after that other parts have changed them too
patch = lambda name, *pairs: FIRST and edit(JS / name, *pairs)

# ---- scripts
if (HERE.parent / "scripts/food").exists(): shutil.copytree(HERE.parent / "scripts/food", JS / "food", dirs_exist_ok=True)
assert (JS / "food/meals.js").exists()
patch("main.js", ('import "./food/crops.js";       // the seven crops, and seeds in grass', 'import "./food/crops.js";       // the seven crops, and seeds in grass\nimport "./food/eating.js";      // 0.31.0: what a meal gives when you eat it\nimport "./food/counter.js";     // the Kitchen Counter: a furnace with four slots'))
patch("events/interact.js", ("trial_spawner/;", "trial_spawner|kitchen_counter/;"))
patch("engine/classes.js", ('import { st } from "./state.js";', 'import { st } from "./state.js";\nimport { barGain, mealHealth, moreToBind, trickle } from "../food/meal_effect.js";   // 0.31.0: what a meal adds'),
      ("+ (st(p).overbind ? 40 : 0) - (st(p).boundLocked ?? 0), perSec: 4", "+ (st(p).overbind ? 40 : 0) + moreToBind(p) - (st(p).boundLocked ?? 0), perSec: 4"),
      ('let gain = r.perSec * regenMult * (id === "rogue"', 'let gain = r.perSec * regenMult * trickle(player, id) * (id === "rogue"'),
      ("setRes(player, id, before + r.perDamageDealt * damage, max);", "setRes(player, id, before + r.perDamageDealt * damage * barGain(player), max);"), ("  return r.perDamageDealt * damage;\n", "  return r.perDamageDealt * damage * barGain(player);\n"),
      ("gainRes(player, resOf(id).perDamageTaken * damage * (id", "gainRes(player, resOf(id).perDamageTaken * damage * barGain(player) * (id"))
t = (JS / "engine/classes.js").read_text(encoding="utf-8")
if "mealHealth(player)) / 4" not in t: a, b = t.index("// ---- Vanguard: 4 extra hearts"), t.index("// ---- Rogue combo points"); (JS / "engine/classes.js").write_text(t[:a] + '''// ---- Extra hearts (Health Boost, hidden): 4 while you're a Vanguard, 2 from a plate meal (0.31.0), 6 with both. Taunted mobs are at the end of
// this file. Called every second from events/loops.js, and when you eat.
const BOOST_KEY = "mcrpg:vg_boost";   // the level we gave (true: from before 0.31.0, the Vanguard's)
export function tickPassives(player) {
  const want = ((classOf(player) === "vanguard" ? 8 : 0) + mealHealth(player)) / 4, mark = prop(player, BOOST_KEY), gave = mark === true ? 2 : Number(mark ?? 0);
  if (!want && !gave) return;
  let fx; try { fx = player.getEffect("health_boost"); } catch { /* ignore */ }
  const has = fx ? fx.amplifier + 1 : 0, ours = has > 0 && has === gave;
  try {
    if (ours && has > want) {   // fewer hearts than before: the effect has to end first, and that must not cost health the player still has room for
      const h = player.getComponent("minecraft:health"), hp = h?.currentValue;
      player.removeEffect("health_boost");
      if (want) player.addEffect("health_boost", 600, { amplifier: want - 1, showParticles: false });
      if (hp > 0) h.setCurrentValue(Math.min(hp, h.effectiveMax));
    } else if (want && (has < want || (ours && fx.duration < 200))) player.addEffect("health_boost", 600, { amplifier: want - 1, showParticles: false });
  } catch { /* ignore */ }
  if (gave !== want || mark === true) player.setDynamicProperty(BOOST_KEY, want || undefined);
}
''' + t[b:], encoding="utf-8")
patch("engine/api.js", ("dealt * (resOf(\"cleric\").perHolyDamage ?? 0)", "dealt * (resOf(\"cleric\").perHolyDamage ?? 0) * barGain(this.player)"), ("hp * (resOf(\"cleric\").perHeal ?? 1) *", "hp * (resOf(\"cleric\").perHeal ?? 1) * barGain(this.player) *"))
patch("events/bow.js", ('(player, r.perArrowHit * bonusOf(player, "ranger", "arrows", 1) + Math.min(r.longShotMax, dist * r.perLongShot), "ranger")', '(player, (r.perArrowHit * bonusOf(player, "ranger", "arrows", 1) + Math.min(r.longShotMax, dist * r.perLongShot)) * barGain(player), "ranger")'))
patch("engine/songs.js", ("damage * (r.perNearbyDamage ?? 1)", "damage * (r.perNearbyDamage ?? 1) * barGain(p)"))
for f in ("engine/api.js", "events/bow.js", "engine/songs.js"):
    s = (JS / f).read_text(encoding="utf-8"); m = re.search(r'^import .*?from "[^"]*classes\.js";$', s, re.M).group(0); line = 'import { barGain } from "../food/meal_effect.js";'
    if line not in s: (JS / f).write_text(s.replace(m, m + "\n" + line, 1), encoding="utf-8")
s = (JS / "engine/summons.js").read_text(encoding="utf-8"); m = re.search(r'^import .*?from "\./classes\.js";$', s, re.M).group(0)
patch("engine/summons.js", (m, m + '\nimport { moreToBind } from "../food/meal_effect.js";'), ('bonusOf(player, "summoner", "mana", 0) + overbound(player);', 'bonusOf(player, "summoner", "mana", 0) + overbound(player) + moreToBind(player);'),
      ("boundLocked(player) > BOUND_CAP + 20)", "boundLocked(player) > BOUND_CAP + 20 + moreToBind(player))"),
      ("  st(player).overbind = undefined;\n", '  const why = st(player).overbind ? "Overbind ends" : "Less mana to bind";   // or a bowl meal ran out (0.31.0)\n  st(player).overbind = undefined;\n'),
      ('`§7Overbind ends: ${sent.join(" and ")} left` : "§7Overbind ends"', '`§7${why}: ${sent.join(" and ")} left` : `§7${why}`'))
patch("engine/stats.js", ('import { all, get, iconPath } from "./registry.js";', 'import { all, get, iconPath } from "./registry.js";\nimport { barGain, trickle } from "../food/meal_effect.js";'),
      ("  const r = resOf(cls), perHeart =", "  const mine = classOf(player) === cls, meal = mine ? barGain(player) : 1, slow = mine ? trickle(player, cls) : 1;   // a bowl meal\n  const r = resOf(cls), perHeart ="),
      ('perHeart(r.perDamageTaken * bonusOf', 'perHeart(r.perDamageTaken * meal * bonusOf'), ("perHeart(r.perDamageDealt)]", "perHeart(r.perDamageDealt * meal)]"), ("num(r.perNearbyDamage * 2)", "num(r.perNearbyDamage * 2 * meal)"),
      ("if (r.perSec < 1) return [\"Refill\", `1 every ${num(1 / r.perSec)} s`];", "if (r.perSec < 1) return [\"Refill\", `1 every ${num(1 / (r.perSec * slow))} s`];"), ("num(r.perSec * bonusOf(player, cls, \"regen\", 1)", "num(r.perSec * slow * bonusOf(player, cls, \"regen\", 1)"))
patch("engine/hud_source.js", ('import { st } from "./state.js";', 'import { st } from "./state.js";\nimport { mealsOn } from "../food/meal_effect.js";'),
      ('golden: has("absorption"), sick:', 'golden: has("absorption"), meals: mealsOn(player).map(([kind]) => kind), sick:'))
patch("engine/hud.js", ('  if (c.golden) t += "{gold}";\n', '  if (c.golden) t += "{gold}";\n  (c.meals ?? []).forEach((kind, i) => { t += `{${kind}${i ? "_" : ""}}`; });\n'),
      ("{gold} = golden apple hearts, u v w", "{gold} = golden apple hearts, {bowl} {plate} {sweet} = the meal that's on ({bowl_} = the second one), u v w"))
patch("engine/lore.js", ('/** 0.30.0: the items of the Scribing Desk. */', 'import { CHEESE_ITEM, KINDS, MEAL, clock, inBowl, secondsOf } from "../food/meals.js";\n/** 0.30.0: the items of the Scribing Desk. */'),
      ("function otherLore(typeId) {\n", '''/** 0.31.0: a meal says how much it fills and what it gives. */
function mealLore(m) {
  const k = KINDS[m.kind], s = secondsOf(m, 0), long = clock(s);
  return [...say("6", `${k.name} meal · Cooking ${m.level}`), ...fact("Fills", `${m.fills} of 10 hunger`), GAP, ...say("a", `${upper(k.gives)}${s ? ` for ${long.endsWith(":00") ? `${s / 60} minutes` : long}` : ""}.`), ...(inBowl(m) ? say("7", "You get the bowl back.") : [])];
}

function otherLore(typeId) {
  if (MEAL[typeId]) return mealLore(MEAL[typeId]);
  if (typeId === CHEESE_ITEM.id) return [...say("6", "Food"), GAP, ...say("7", "Three from a milk bucket, at a Kitchen Counter.")];
  if (typeId === "mcrpg:kitchen_counter") return [...say("6", "For cooking"), GAP, ...say("7", "Put food in its four slots and it cooks, like a furnace with no fuel. 49 meals.")];
'''))
patch("skills/side.js", ('import { SIDE_SKILLS } from "../engine/stats.js";', 'import { SIDE_SKILLS } from "../engine/stats.js";\nimport { sideGain } from "../food/meal_effect.js";'),
      ("  const p = progress(player, id), before = p.lvl;\n  if (p.lvl >= MAX) return 0;\n  p.xp += amount;", "  const p = progress(player, id), before = p.lvl;\n  if (p.lvl >= MAX) return 0;\n  amount *= sideGain(player);   // a sweet meal\n  p.xp += amount;"),
      ('[["Simple meal", "20 XP", "items/bread"], ["Level 10 meal", "40 XP", "items/bread"], ["Level 20 meal", "80 XP", "items/bread"]]', '[["Level 1 meals", "20 XP", "items/mcrpg_cheese_sandwich"], ["Level 10 meals", "40 XP", "items/mcrpg_beef_stew"], ["Level 20 meals", "80 XP", "items/mcrpg_sunday_roast"]]'))
patch("skills/side.js", ("Cook up to 4 of a meal in one press.", "The Kitchen Counter cooks up to 4 of a meal at once."), ('", the highest"', '" · highest"'), ("short: (n) => `Meals last ${n}% longer`", "short: (n) => `Meals ${n}% longer`"))      # they ran over the bar
patch("skills/index.js", ('ready("scribing");', 'ready("scribing");\nready("cooking");   // 0.31.0: food/kitchen.js gives its XP'))

# ---- items, from the list in meals.js
with tempfile.TemporaryDirectory() as tmp:
    shutil.copy(JS / "food/meals.js", Path(tmp) / "meals.mjs"); (Path(tmp) / "x.mjs").write_text('import * as m from "./meals.mjs"; console.log(JSON.stringify({ meals: m.MEALS, kinds: m.KINDS, cheese: m.CHEESE_ITEM }));')
    data = json.loads(subprocess.run(["node", str(Path(tmp) / "x.mjs")], capture_output=True, text=True, check=True).stdout)
icons = {}
def food(m, k, always):
    n = m["id"].split(":")[1]; shutil.copy(ART / f"icons/{n}.png", RP / f"textures/items/mcrpg_{n}.png"); icons[f"mcrpg_{n}"] = {"textures": f"textures/items/mcrpg_{n}"}; points = m["fills"] * 2; assert points == int(points), n
    J(BP / f"items/{n}.json", {"format_version": "1.21.130", "minecraft:item": {"description": {"identifier": m["id"], "menu_category": {"category": "equipment", "group": "minecraft:itemGroup.name.cookedFood"}}, "components": {"minecraft:icon": {"textures": {"default": f"mcrpg_{n}"}}, "minecraft:display_name": {"value": m["name"]},
        "minecraft:max_stack_size": k["stack"], "minecraft:food": {"nutrition": int(points), "saturation_modifier": k["saturation"], "can_always_eat": always}, "minecraft:use_animation": "eat", "minecraft:use_modifiers": {"use_duration": k["eat"], "movement_modifier": .35}, "minecraft:tags": {"tags": ["minecraft:is_food"]}}}})
for m in data["meals"]: food(m, data["kinds"][m["kind"]], data["kinds"][m["kind"]]["seconds"] > 0)     # a meal with an effect can be eaten on a full stomach
food(data["cheese"], {"stack": 64, "saturation": .6, "eat": 1.6}, False)
merge(RP / "textures/item_texture.json", "texture_data", icons)
(RP / "textures/spell_ui/hud2").mkdir(parents=True, exist_ok=True)
for k in ("bowl", "plate", "sweet", "back"): FIRST and shutil.copy(ART / f"icons/meal_{k}.png", RP / f"textures/spell_ui/hud2/meal_{k}.png")
# ---- the block
terrain = {}
for n in ("top", "side", "bottom"): t = f"mcrpg_kitchen_counter_{n}"; shutil.copy(ART / f"blocks/{t}.png", RP / f"textures/blocks/{t}.png"); terrain[t] = {"textures": f"textures/blocks/{t}"}
merge(RP / "textures/terrain_texture.json", "texture_data", terrain); merge(RP / "blocks.json", None, {"mcrpg:kitchen_counter": {"sound": "wood"}})
if (BP / "blocks/kitchen_counter.json").exists():
    b = load(BP / "blocks/kitchen_counter.json"); b["minecraft:block"]["components"]["minecraft:block_entity"]["container"]["slot_count"] = 50   # slots: scripts/food/counter.js
    J(BP / "blocks/kitchen_counter.json", b)
else:
    b = load(BP / "blocks/scribing_desk.json"); b["format_version"] = "1.26.20"; q = b["minecraft:block"]; q["description"]["identifier"] = "mcrpg:kitchen_counter"; c = q["components"]   # a block with slots needs Minecraft 26.70
    c.pop("minecraft:custom_components"); c["mcrpg:kitchen_counter"] = {}; c["minecraft:tick"] = {"interval_range": [4, 4], "looping": True}; c["minecraft:block_entity"] = {"container": {"slot_count": 50, "title": "Kitchen Counter"}}   # slots: scripts/food/counter.js
    c["minecraft:movable"] = {"movement_type": "immovable"}; c["minecraft:display_name"] = "Kitchen Counter"; c["minecraft:map_color"] = "#b98a55"
    for k, n in (("*", "side"), ("up", "top"), ("down", "bottom")): c["minecraft:material_instances"][k]["texture"] = f"mcrpg_kitchen_counter_{n}"
    J(BP / "blocks/kitchen_counter.json", b)
I = lambda n: {"item": f"minecraft:{n}"}
J(BP / "recipes/kitchen_counter.json", {"format_version": "1.20.10", "minecraft:recipe_shaped": {"description": {"identifier": "mcrpg:recipe_kitchen_counter"}, "tags": ["crafting_table"], "pattern": [" O ", "BTB", "PPP"], "key": {"O": I("bowl"), "B": I("brick"), "T": I("crafting_table"), "P": {"tag": "minecraft:planks"}},
    "unlock": [I("bowl"), I("brick")], "result": {"item": "mcrpg:kitchen_counter"}}})
rp = JS / "engine/recipes.js"; head, body = rp.read_text(encoding="utf-8").split("export const RECIPES = ", 1); table = json.loads(body.rstrip().rstrip(";")) | {"kitchen_counter": "bowl + 2 bricks + crafting table + 3 any planks"}
rp.write_text(head + "export const RECIPES = " + json.dumps(dict(sorted(table.items())), indent=1, ensure_ascii=False) + ";\n", encoding="utf-8")
p = BP / "item_catalog/crafting_item_catalog.json"; cat = load(p); G = {g["group_identifier"]["name"]: g["items"] for x in cat["minecraft:crafting_items_catalog"]["categories"] for g in x["groups"]}
if "mcrpg:kitchen_counter" not in G["mcrpg:itemGroup.name.tables"]: G["mcrpg:itemGroup.name.tables"].append("mcrpg:kitchen_counter")
J(p, cat)
# ---- the screen: ui/kitchen.json, and the pictures and text in it, which are items nobody can take (counter.js)
from PIL import Image
sys.path.insert(0, str(HERE)); subprocess.run([sys.executable, str(HERE / "kitchen_ui.py"), str(RP)], check=True)
d = RP / "textures/spell_ui/kitchen"; d.mkdir(parents=True, exist_ok=True); Image.new("RGBA", (16, 16), (139, 139, 139, 150)).save(d / "veil.png"); Image.new("RGBA", (16, 16), (217, 77, 77, 255)).save(d / "lack.png")
Image.new("RGBA", (16, 16), (0, 0, 0, 0)).save(RP / "textures/items/mcrpg_kitchen_blank.png"); merge(RP / "textures/item_texture.json", "texture_data", {"mcrpg_kitchen_blank": {"textures": "textures/items/mcrpg_kitchen_blank"}})
J(BP / "items/kitchen_blank.json", {"format_version": "1.21.130", "minecraft:item": {"description": {"identifier": "mcrpg:kitchen_blank", "menu_category": {"category": "none"}}, "components": {"minecraft:icon": {"textures": {"default": "mcrpg_kitchen_blank"}}, "minecraft:display_name": {"value": " "}}}})
(TOOLS / "food").mkdir(exist_ok=True)
for f in ("kitchen_ui.py", "kitchen_show.py", "install_kitchen.py"):
    if HERE != (TOOLS / "food").resolve(): shutil.copy(HERE / f, TOOLS / "food" / f)
edit(TOOLS / "hud/hud_card.py", ('''        group("xp", [pic("trough", "trough_thin"''', '''        # the meal that's on (0.31.0), just outside the card beside the class bar; the second one with Second Helping
        *[w for i in (0, 1) for k in ("bowl", "plate", "sweet") for tok in ["{" + k + "_" * i + "}"] for w in (when(f"back_{k}{i}", tok, "meal_back", (17, 17), (138 + 18 * i, 23), layer=2), when(f"meal_{k}{i}", tok, f"meal_{k}", (11, 11), (141 + 18 * i, 26), layer=3))],
        group("xp", [pic("trough", "trough_thin"'''))
edit(TOOLS / "t_hud.mjs", ('golden: !R(4), sick:', 'golden: !R(4), meals: pick([[], ["bowl"], ["plate", "sweet"], ["sweet", "bowl"]]), sick:'))
edit(TOOLS / "t_lore.mjs", ("|| FOOD.has(id)), \"only", "|| FOOD.has(id) || id === \"mcrpg:kitchen_blank\"), \"only"))
edit(TOOLS / "t_skills.mjs", ('"farming,mining,woodcutting,butchering,scribing", "the stats screen lists the five that work, not Fishing or Cooking"', '"farming,mining,woodcutting,butchering,cooking,scribing", "the stats screen lists the six that work, not Fishing"'))
print(len(data["meals"]), "meals and cheese,", len(icons), "icons")
