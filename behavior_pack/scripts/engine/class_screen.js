// Runebound: the class screen. 0.15.0: its own layout (class_screen in resource_pack/ui/spellbook_form.json, made by
// tools/nav015.py), CubeCraft-style: every class in one 2 x 5 grid, the picked one written up on the right:
//   tiles     the classes (playable ones first, then any still to come, greyed out)
//   detail    the picked class with its level         rows   resource, weapon, first skill, progress
//   guide     "How to play": the class's page in the Grimoire (class_guide.js)
//   open      the big button: "Start as Mage" (first start) or "Become a Mage" (the Class Table)
// openFirstStart() shows it on a player's first join; openClassTable() when they use a Class Table.
import { system } from "@minecraft/server";
import { ActionFormData, FormCancelationReason } from "@minecraft/server-ui";
import { BOOK_UI } from "./config.js";
import { CLASS, CLASSES, classOf, hasStarted, levelOf, markStarted, resOf, setClass, wholeBar } from "./classes.js";
import { all, get, iconPath, itemName } from "./registry.js";
import { listOf } from "./facts.js";
import { RECIPES } from "./recipes.js";
import { giveItem } from "./book.js";
import { learned, teach } from "../skills/learn.js";
import { notify } from "./notify.js";
import { openClassGuide, openStatsScreen } from "./book_screen.js";
import { GATES, LAST_SIGIL, MAX_LEVEL, levelCap, openGates, xpLine } from "./levels.js";

const U = BOOK_UI, S = U.cls;
const BLANK = "textures/spellbook/ui/blank";
const TABLE_ICON = "textures/blocks/mcrpg_class_table_top";
const sleep = (t) => new Promise((r) => system.runTimeout(() => r(undefined), t));

/** Show a form, waiting while the player is busy (loading in, another screen open). */
async function show(player, form) {
  for (let tries = 0; tries < 40; tries++) {
    const r = await form.show(player);
    if (r.canceled && r.cancelationReason === FormCancelationReason.UserBusy) { await sleep(10); continue; }
    return r;
  }
  return { canceled: true };
}

/** Cells in button order, as the class layout expects (BOOK_UI.cls). focus: the controller cursor starts there. */
function buildForm(title, body, cells) {
  const form = new ActionFormData().title(`${U.flags.cls}${title}`).body(body);
  for (const c of cells) form.button(c.hidden ? `${U.empty}§r` : `${U.state[c.state ?? "normal"]}${c.focus ? U.focus : ""}${c.on ? "" : U.still}§r${c.text ?? ""}`, c.hidden ? BLANK : c.icon ?? BLANK);
  return form;
}

/** Every class in card order: the playable ones, then the ones to come (greyed out). */
const allClasses = () => [...CLASSES.filter((c) => c.ready), ...CLASSES.filter((c) => !c.ready)];
/** 0.15.0: all ten classes fit on one page (2 x 5), like CubeCraft's menus; no second page to find. */
export const pageCount = () => Math.ceil(allClasses().length / S.tiles.length);

/** The skills a class starts with, its basic one first. A Cleric and a Necromancer have two: a Strike and one for a button (John, Dec 30: "Yes, at level 1"). */
const firstSkills = (c) => all().filter((d) => d.type === "spell" && d.cls === c.id && (d.level ?? 1) === 1).sort((a, b) => (b.id === c.basic) - (a.id === c.basic));

/** One screen. first = the first-start screen (gives the basic scroll). */
function render(player, st, first) {
  const cells = Array.from({ length: S.count }, () => ({ hidden: true }));
  const current = classOf(player);
  const every = allClasses().slice(0, S.tiles.length);
  st.pick ??= current ?? every[0].id;
  const c = CLASS[st.pick], ready = !!c.ready;
  cells[S.icon] = { icon: TABLE_ICON };
  cells[S.head] = { text: first ? "§5Pick your first class" : "§5Pick a class§8 · each keeps its level" };
  every.forEach((x, i) => {
    const lvl = levelOf(player, x.id);
    cells[S.tiles[i]] = {
      state: x.id === st.pick ? "selected" : x.ready ? "normal" : "dim", icon: x.icon, focus: x.id === st.pick,
      text: `${x.name}\n${!x.ready ? "§8coming later" : x.id === current ? `§5yours · lvl ${lvl}` : `§8lvl ${lvl}`}`,
      on: () => { st.pick = x.id; },
    };
  });
  const r = resOf(c.id), basic = get(c.basic);
  cells[S.detail] = { icon: c.icon, text: `${c.name}${c.id === current ? " §8· yours" : ""}\n§8${ready ? xpLine(player, c.id) : "Coming in a later build"}` };
  const rows = [
    { icon: "textures/spellbook/ui/act_use", text: `${r.name}: ${Math.floor(wholeBar(player, c.id))}\n§8${c.short}` },
    { icon: c.icon, text: `Weapon: ${c.weaponName}\n§8only it holds ${c.name} skills` },
    { icon: basic ? iconPath(basic.id) : BLANK, text: basic ? `${firstSkills(c).map((d) => d.name).join(", ")}\n§8${firstSkills(c).length > 1 ? "your first skills, scrolls included" : "your first skill, scroll included"}` : "First skill\n§8not built yet" },
  ];
  // Phase 3: the next gate, which holds every class at its level until you open it with its boss's sigil.
  const cap = levelCap(player), gate = GATES.find((g) => g.lvl === cap && !openGates(player).has(g.lvl));
  rows.push(gate ? { icon: "textures/items/mcrpg_" + gate.sigil, text: `Next gate: level ${gate.lvl}\n§8${gate.how}` }
    : { icon: LAST_SIGIL, text: `Every gate is open\n§8Level ${MAX_LEVEL}, then mastery` });
  rows.forEach((row, k) => { cells[S.rows[k]] = row; });
  cells[S.guide] = { text: `How to play a ${c.name}`, on: () => "guide" };
  if (ready && (first || c.id !== current)) {
    cells[S.open] = { text: first ? `Start as a ${c.name}` : `Become a ${c.name}`, on: () => choose(player, c.id) };
  }
  if (!first && current) cells[S.stats] = { text: "Your stats", on: () => "stats" };
  return { form: buildForm(first ? "Choose your class" : "Class Table", "", cells), cells };
}

/** Make the class active. On a player's first pick (first-start screen or table), also give its basic skill scroll. */
function choose(player, id) {
  const before = classOf(player);
  learned(player);   // before the class changes, so its first skills count as new
  if (!setClass(player, id)) return "stay";
  const c = CLASS[id], got = teach(player, id);   // 0.30.0: the skills of the levels you have, with a scroll of each new one
  if (!hasStarted(player)) {
    markStarted(player);
    const basic = get(c.basic);
    if (basic) {
      if (!got.includes(basic)) giveItem(player, basic.id);
      const own = firstSkills(c), names = listOf(own.map((d) => `§e${itemName(d)}§r`)), strike = own.find((d) => d.kind === "strike");
      player.sendMessage(`§dYou're a ${c.name}.§r Here ${own.length > 1 ? "are your first skills" : "is your first skill"}: ${names}. Put ${own.length > 1 ? "them" : "it"} on a ${c.weaponName.toLowerCase()} at an §eArcane Table§r.${strike ? ` ${strike.name} goes on Hit a mob and sets itself off every ${strike.charge} hits.` : ""}`);
    }
  } else if (before !== id) {
    notify(player, `§dYou're a ${c.name} now (level ${levelOf(player, id)}).`, 80);
    if (got.length) player.sendMessage(`§dYou learned ${got.map((d) => d.name).join(", ")}.§r A scroll of each is in your bag.`);
  }
  if (before !== id && (id === "cleric" || id === "bard")) player.sendMessage(`§7Your ${id === "bard" ? "songs" : "heals"} reach other players only while §bParty§7 is on in the Grimoire.`);
  try { player.playSound("random.levelup", { pitch: 1.2 }); } catch { /* left */ }
  return "close";
}

/** Draw and answer the screen until the player picks a class or closes it. */
async function loop(player, first) {
  const st = { pick: undefined };
  for (let guard = 0; guard < 200; guard++) {
    const { form, cells } = render(player, st, first);
    const r = await show(player, form);
    if (r.canceled || !player.isValid) return false;
    const res = cells[r.selection]?.on?.();
    if (res === "close") return true;
    if (res === "guide") await openClassGuide(player, st.pick);   // closing the book comes back here too, so a new player isn't left without a class
    if (res === "stats" && await openStatsScreen(player, { back: true }) !== "back") return false;
  }
  return false;
}

/** The Class Table: pick or swap your class.
 * @param {import("@minecraft/server").Player} player */
export const openClassTable = (player) => loop(player, !hasStarted(player));

/** First join: pick a class and get its basic skill. Shown once per join until the player picks.
 * @param {import("@minecraft/server").Player} player */
export async function openFirstStart(player) {
  if (hasStarted(player) || classOf(player)) { if (!hasStarted(player)) markStarted(player); return; }
  const done = await loop(player, true);
  if (!done && player.isValid) player.sendMessage("§7No class yet. Craft a §eClass Table§7 to pick one: " + (RECIPES.class_table ?? "see the recipe book") + ".");
}

export const __test = { render, choose, pageCount };
