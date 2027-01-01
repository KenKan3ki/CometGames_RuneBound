// The HUD: turns the numbers from hud_source.js into short codes and sends them to resource_pack/ui/hud_screen.json in the title.
// All three of the game's layouts (TV, console and PC; two for touch) show the same parts at their own places: the character card at the top left,
// the bar under the crosshair, the spells beside the hotbar (tools/hud/hud_card.py writes that file). The game's own hearts show until {card} arrives.
//
// What goes to the screen (every 4 ticks, sooner while you're hurt or hold a skill, and only when it changed):
//   title     "spellhud=" + bar + flags + beat + hold + card
//     bar     for each twentieth j of your class's bar (letters A..T): "A1".."A4" = filled, in colour layer 1-4 (one layer per
//             100 mana: blue, gold, emerald, rose; other classes have one colour each); "A*" = the skill in hand would spend it;
//             "A$" = locked: mana a Summoner's living minions hold, from the far end
//     flags   # = show the spells beside the hotbar, ! = the skill in hand costs more than you have
//     beat    "." every other 2 s, so the title is resent before it fades (stayDuration 100 ticks)
//     hold    {hold} + "|" x 0-10 = the bar under the crosshair
//     card    {card}, then a1..t1 = health in twentieths (1 red, 2 poison, 3 wither), {gold} = golden apple hearts, {bowl} {plate} {sweet} = the meal that's on ({bowl_} = the second one), u v w + digit = health as a
//             number, then {none} = no class yet, or: W0-W9 the class, x y z + digit = its bar as a number, @1-@9 or U V + digit =
//             class level, "<" x 0-10 = class XP, X4-X11 and Y1-Y11 = the Fighter's actions (how many places, which are ready),
//             Z1-Z5 = the Rogue's combo points, {1_}{2} = 12 summons out (Summoner and Necromancer), {_4} = 4 at most (Necromancer)
//             {bar} {heart} {who} = that part glows: why something didn't work (refuse.js)
//   subtitle  "spellicon:" + the icon of the spell in use (two letters, hud_icons.js), for the bar under the crosshair, then the spell row right of the
//             hotbar (0.25.0): 4 triggers of 9 places from the bottom up, three letters each: the cell (Q none, R quiet, S in use, T costs too much,
//             A-P a trigger's sign, U V the tab for a trinket's charges) and the icon. With a Trinket Pouch in hand: a column for each trinket. The screen file cuts it at fixed spots, so the length never changes.
// The screen file reads these with string tests, so changing a code means changing it there too. tools/t_hud.mjs makes sure that no code
// can be mistaken for another.
import { GameMode, system, world } from "@minecraft/server";
import { CHARGE_CODE, ICON_CODE, TRINKET_CODE } from "./hud_icons.js";
import { nameHold, tickMessages } from "./notify.js";
import { glowing } from "./refuse.js";
import { st } from "./state.js";
const HUD_ROW_HALVES = 20;
const HUD_LAYERS = 4;
const HUD_MAX_HALVES = HUD_ROW_HALVES * HUD_LAYERS;
const HALF_NAMES = "ABCDEFGHIJKLMNOPQRST";
/** Colour layer (0-4) of half-orb j when h halves are filled: each layer is one more full row of 20 halves. */
function layerAt(h, j) {
  return Math.max(0, Math.min(HUD_LAYERS, Math.ceil((h - j) / HUD_ROW_HALVES)));
}
let source = (_p) => void 0;
/** Set the function that says what the HUD shows for a player (SpellBook's is in hud_source.js). */
function setHudSource(fn) {
  source = fn;
}
const last = /* @__PURE__ */ new Map();
function usesSurvivalHud(p) {
  const gm = p.getGameMode();
  return gm === GameMode.Survival || gm === GameMode.Adventure;
}
/** The title and subtitle for one player (format at the top of this file), or undefined if there's no source. */
function buildHud(p) {
  const r0 = source(p);
  if (!r0) return void 0;
  const survival = usesSurvivalHud(p);
  const capacity = r0.capacity ?? r0.maxMana;
  let unit = r0.maxMana > 0 ? r0.maxMana / HUD_ROW_HALVES : 1;
  if (capacity / unit > HUD_MAX_HALVES) unit = capacity / HUD_MAX_HALVES;
  const halves = (v) => Math.max(0, Math.min(HUD_MAX_HALVES, Math.round(v / unit)));
  const capHalves = Math.max(1, halves(capacity));
  let n = survival ? Math.min(capHalves, halves(r0.mana)) : 0;
  if (survival && r0.mana > 0 && n === 0) n = 1;
  let r = n;
  let flags = "";
  if (r0.showSlot) {
    flags += "#";
    const cost = r0.cost ?? 0;
    if (cost > r0.mana) {
      flags += "!";
      r = 0;
    } else if (survival && cost > 0) {
      r = Math.min(n, halves(r0.mana - cost));
    }
  }
  let bar = "";
  // 0.15.2: the Summoner's bound mana: padlocked halves at the left end of the row ("$")
  const lockFrom = HUD_ROW_HALVES - (r0.locked > 0 ? Math.min(HUD_ROW_HALVES, Math.max(1, Math.round(r0.locked / unit))) : 0);
  for (let j = 0; j < HUD_ROW_HALVES; j++) {
    if (j >= lockFrom) { bar += HALF_NAMES[j] + "$"; continue; }
    const now = layerAt(n, j);
    // Runebound: a class can pin its own colour (r0.layer), e.g. gold orbs for the Fighter's actions.
    if (now > 0) bar += HALF_NAMES[j] + (r0.layer && now === 1 ? r0.layer : now);
    if (layerAt(r, j) < now) bar += HALF_NAMES[j] + "*";
  }
  const beat = Math.floor(system.currentTick / 40) % 2 ? "." : "";
  const hold = r0.hold ? "{hold}" + "|".repeat(r0.hold.steps) : "";
  return {
    title: "spellhud=" + bar + flags + beat + hold + (survival && r0.card ? cardCodes(r0.card) + ["bar", "heart", "who"].filter((part) => glowing(p, part)).map((part) => `{${part}}`).join("") : ""),
    subtitle: "spellicon:" + (ICON_CODE[r0.icon] ?? "aa") + spellRow(r0, flags.includes("!")),
    hold: r0.hold
  };
}
const ROW_TRIGGERS = 4, ROW_HEIGHT = 9;
/** The spell row's codes, three letters for each place: a column of 9 for each trigger, from the bottom up (its spells, then its sign). */
function spellRow({ row = [], active, pouch }, tooDear) {
  if (pouch) row = pouch;
  let t = "";
  for (let c = 0; c < ROW_TRIGGERS; c++) {
    if (pouch) { t += pouchColumn(row[c]); continue; }
    const { action, spells = [] } = row[c] ?? {}, on = action === active;
    const cell = on ? (tooDear ? "T" : "S") : "R", places = action ? (spells.length ? spells.map((id) => cell + (ICON_CODE[id] ?? "aa")) : [cell + "aa"]) : [];
    if (action) places.push(SIGN[action][on ? 0 : 1] + "aa");
    for (let r = 0; r < ROW_HEIGHT; r++) t += places[r] ?? "Qaa";
  }
  return t;
}
/** A trinket in the pouch: its picture, and its charges on a tab above it (U lit, V quiet). Red and picked: it's empty. {}: a free place, undefined: nothing. */
function pouchColumn(it) {
  if (!it) return "Qaa".repeat(ROW_HEIGHT);
  if (!it.id) return "Raa" + "Qaa".repeat(ROW_HEIGHT - 1);
  const { on, charges: n } = it;
  return (on ? (n === 0 ? "T" : "S") : "R") + (TRINKET_CODE[it.id] ?? "aa") + (on ? "U" : "V") + CHARGE_CODE[on ? 0 : 1][n ?? CHARGE_CODE[0].length - 1] + "Qaa".repeat(ROW_HEIGHT - 2);
}
/** Each trigger's sign (textures/spell_ui/row, o_X), and the quiet one. */
const SIGN = { use: "AI", use_sneak: "BJ", hit_mob: "CK", hold: "DL", draw: "EM", draw_sneak: "FN", arrow_hit: "GO", bolt: "HP" };
/** A number as codes, right-aligned: digits(72, "xyz") = "y7z2". */
const digits = (n, letters) => [...String(Math.max(0, Math.min(10 ** letters.length - 1, Math.floor(n))))].map((c, i, all) => letters[letters.length - all.length + i] + c).join("");
/** The character card's codes (0.24.0). */
function cardCodes(c) {
  const share = c.health / c.maxHealth, steps = c.health <= 0 ? 0 : share >= 1 ? 20 : Math.max(1, Math.min(19, Math.round(20 * share)));
  let t = "{card}";
  for (let j = 0; j < steps; j++) t += HALF_NAMES[j].toLowerCase() + ({ poison: 2, wither: 3 }[c.sick ?? ""] ?? 1);
  if (c.golden) t += "{gold}";
  (c.meals ?? []).forEach((kind, i) => { t += `{${kind}${i ? "_" : ""}}`; });
  t += digits(Math.ceil(c.health), "uvw");
  if (c.index === undefined) return t + "{none}";
  t += "W" + c.index + digits(c.amount, "xyz") + (c.level < 10 ? "@" + c.level : digits(c.level, "UV")) + "<".repeat(Math.floor(10 * c.xp + 1e-6));
  if (c.actions) { t += "X" + Math.max(4, Math.min(11, c.actions)); for (let i = 1; i <= c.amount; i++) t += "Y" + i; }
  for (let i = 1; i <= (c.combo ?? 0); i++) t += "Z" + i;
  if (c.summons !== undefined) t += (c.summons > 9 ? `{${Math.floor(Math.min(99, c.summons) / 10)}_}` : "") + `{${Math.min(99, c.summons) % 10}}` + (c.summonsMax ? `{_${c.summonsMax}}` : "");
  return t;
}
/** Send the HUD to a player if it changed since last time (or always, with force). Returns the skill being held, if any. */
function pushHud(p, force = false) {
  const hud = buildHud(p);
  if (!hud) return;
  const key = hud.title + "\n" + hud.subtitle;
  if (!force && last.get(p.id) === key) return hud.hold;
  last.set(p.id, key);
  p.onScreenDisplay.setTitle(hud.title, {
    subtitle: hud.subtitle,
    fadeInDuration: 0,
    stayDuration: 100,
    fadeOutDuration: 0
  });
  return hud.hold;
}
const lastHealth = /* @__PURE__ */ new Map();
/** Did this player's health change since the last look? */
function healthMoved(p) {
  const now = healthOf(p)?.currentValue, moved = lastHealth.get(p.id) !== now;
  if (moved) lastHealth.set(p.id, now);
  return moved;
}
/** @param {import("@minecraft/server").Player} p */
const healthOf = (p) => { try { return p.getComponent("minecraft:health"); } catch { return undefined; } };
/** Push every player's HUD every 4 ticks, or every 2 while health moves or a skill is held. Called once from main.js. */
function startHudLoop() {
  let turn = 0;
  system.runInterval(() => {
    turn++;
    for (const p of world.getAllPlayers()) {
      try {
        const s = st(p), moved = healthMoved(p);
        if (turn % 2 && !moved && !s.hold) continue;
        const hold = pushHud(p);
        if (hold && s.namedHold !== hold.round) { s.namedHold = hold.round; nameHold(p, hold.name); }   // once per round, it fades by itself
        tickMessages(p, !!hold);
      } catch {
      }
    }
  }, 2);
}
/** Clear a player's cached HUD when they leave. */
function forgetHud(id) {
  last.delete(id);
  lastHealth.delete(id);
}
export {
  HUD_LAYERS,
  HUD_ROW_HALVES,
  buildHud,
  forgetHud,
  healthOf,
  layerAt,
  pushHud,
  setHudSource,
  startHudLoop
};
