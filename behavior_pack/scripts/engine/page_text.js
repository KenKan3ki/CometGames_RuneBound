// The words on the book's pages: what a skill, rune or seal says about itself, tooltips, and splitting long text into pages.
import { LAND_REST, needOf, needText } from "./charge.js";
import { BOOK_UI, MAX_STRIKES, TOOLS, actionLabel } from "./config.js";
import { CLASS, classOf, levelOf } from "./classes.js";
import { costLabel, defUnits, pairsWith, toolText } from "./codex.js";
import { IMBUE_NOTES, aboutText, factsOf } from "./facts.js";
import { actionOf } from "./pictures.js";
import { healthAt, stageAt, stronger, MAX_STAGE } from "./helper_growth.js";
import { HELPERS } from "./helper_stats.js";
import { RECIPES } from "./recipes.js";
import { all } from "./registry.js";
import { ACTION_SECONDS, joins, runeCostText, runeFits, subPrice } from "./runes.js";
import { FOUND } from "./summon_loot.js";
import { ULTIMATES, ultimateText } from "./ultimate.js";
import { costOf, nameOf } from "../skills/desk.js";
import { howToLearn } from "../skills/learn.js";

const ROLE_NAME = { defense: "Defensive", support: "Support", passive: "Cheap passive" };
// 0.17.1: armor passives explain themselves: where to put them, when they fire, what they give.
const WHEN = { hold: "you hold right-click to the end", hurt: "you take damage", land: "you land from a fall of 3+ blocks", kill: "you kill a mob", low_hp: "your health drops below 3 hearts" };
/** True when every tool casts it the same way (passives, Owl Sight...): one line instead of five. */
export const sameEverywhere = (def) => ["sword", "axe", "pickaxe"].every((t) => toolText(def, t) === toolText(def, "wand"));
/** Extra lines for defensive, support and passive spells: which armor trigger to use and what it gives. */
function roleLines(def) {
  if (!def.role) return [];
  const gives = toolText(def, "wand").replace(/^On you:?\s*/, "");
  if (def.bestOn) return [
    `§5Armor passive.§r At the Arcane Table, open any armor you wear and put it on its §5${actionOf(def.bestOn)?.label ?? def.bestOn}§r trigger.`,
    `Then every time ${WHEN[def.bestOn] ?? def.bestOn}, it casts by itself for ${def.cost ?? 0} ${defUnits(def, def.cost ?? 0)}. No button to press.`,
    `§5You get:§r ${gives.charAt(0).toUpperCase()}${gives.slice(1)}`];
  return [`§5${ROLE_NAME[def.role] ?? "Spell"} spell.§r${sameEverywhere(def) ? " Works the same on any tool or armor." : ""}`];
}

/** The skills a rune works on, by name. */
function skillsFor(def) {
  const names = all().filter((s) => s.type === "spell" && runeFits(def, s)).map((s) => s.name);
  return names.length > 14 ? `${names.slice(0, 14).join(", ")} and ${names.length - 14} more` : names.join(", ");
}

/** The facts that have no number card, a line each: "Goes on: wand". */
export const factLines = (def) => factsOf(def).filter((f) => !f.skipPage && !f.cards).map((f) => `§5${f.label}:§r ${f.value}`);

/** The tools a scroll works with, in tab order. */
export const toolsOf = (def) => (def.only ? [def.only] : ["wand", "sword", "axe", "pickaxe", "other"].filter((t) => def.tools?.[t]));

/** 0.53.0: what this scroll's kind means for it: where it goes, and what sets it off (charge.js). */
export function kindLine(def) {
  const need = (action) => needText(needOf({ parts: [{ def, runes: [] }] }, action), action);
  if (def.kind === "strike") return `§5Strike:§r it costs nothing. It goes off by itself, ${need("hit_mob")}. A weapon takes ${MAX_STRIKES} Strike scrolls at most.`;
  if (def.goes) return `§5Guard:§r it costs nothing and goes off by itself, on the ${actionLabel(def.goes)} trigger of your armor: ${def.starts === "fire" ? "when you catch fire" : def.starts ? "when your head goes under water" : "once, until you're back above half your health"}${def.starts ? `, then it rests ${def.charge} seconds` : ""}.`;
  const armor = `costs nothing and goes off by itself: ${need("hurt")}, ${need("kill")}, every landing (then it rests ${LAND_REST / 20} seconds), or once at low health until you're back above half.`;
  return def.kind === "guard" ? `§5Guard:§r on armor it ${armor}` : `§5Hybrid:§r a button costs your bar. On armor it ${armor}`;
}

/** What a sub costs, in words. */
function subCost(def) {
  if (def.kind === "guard") return "takes half as much to set off";
  const { cost, slow } = subPrice(def.cost ?? 0, CLASS[def.cls].res);
  return slow ? `costs no action, but the ones you used come back ${slow * ACTION_SECONDS} s later` : cost ? "costs half" : undefined;
}
/** 0.54.0: what this scroll is like behind another one (cast.js subMod). A scroll says it in its own words with `subText`, and with `subAt` where it goes
 *  off when its shape doesn't tell: "spot" (where the main one lands) or "you". */
export function subLine(def) {
  if (!joins(def)) return undefined;
  const has = (k) => !!def.does?.includes(k), is = (k) => !!def.shapes?.includes(k), what = [];
  if (def.subText) what.push(...[def.subText].flat());
  else if (has("minion")) what.push(...(def.risen ? ["what it raises stays half as long"] : ["comes with half the health and damage", "locks half the mana"]));
  else {
    if (has("damage")) what.push(`does half the damage${has("radius") ? " in an area a quarter smaller" : ""}`);
    if (has("heal")) what.push("heals half as much");
    if (is("move") && has("reach") && def.subAt !== "spot") what.push("takes you half as far");
    if (!has("damage") && has("lasts") && def.sub?.lastMult !== 1) what.push("lasts half as long");
    if (!what.length) what.push("lasts half as long");
  }
  const spot = def.subAt ? def.subAt === "spot" : !def.risen && !is("move") && (def.minion || (has("hits") && !has("one")) || (is("area") && has("radius")) || is("strike"));
  const cost = subCost(def);
  if (cost) what.push(cost);
  return `§5As a sub:§r it goes off ${spot ? "where the main one lands" : "after the main one"}, ${what.length > 1 ? `${what.slice(0, -1).join(", ")} and ${what.at(-1)}` : what[0]}.`;
}

/** A spell page's text for one tool: that tool's line, the ultimate if it's this tool's, and runes that suit it. */
export function spellBody(def, tool) {
  // 0.17.1: passives lead with where they go and when they fire; spells that are the same on every tool get one line
  if (def.bestOn) return roleLines(def);
  // 0.15.1: a class skill (one weapon) reads as what it does, then its numbers. The old "A sword adds 25% damage"
  // line is gone: the Fighter's numbers already count the sword.
  const own = def.only ?? (def.cls ? undefined : "other");   // 0.55.0: the Guard scrolls every class can use
  const lines = own ? [aboutText(def), "", toolText(def, own)]
    : sameEverywhere(def) ? [toolText(def, "wand")]
    : [`§5${tool === "other" ? "Anything else" : TOOLS[tool]?.name ?? tool}:§r ${toolText(def, tool)}`];
  if (def.role) lines.push("", ...roleLines(def));
  const u = ULTIMATES[def.id];
  if (u && u.home === tool) lines.push("", `§5★ Ultimate:§r ${ultimateText(u)} Free, at double damage.`);
  else if (u) lines.push("", `§8★ Its ultimate needs ${u.home === "axe" ? "an" : "a"} ${TOOLS[u.home].name.toLowerCase()}.`);
  if (def.charge) lines.push("", kindLine(def));
  const sub = subLine(def);
  if (sub) lines.push(...(def.charge ? [] : [""]), sub);
  const pairs = pairsWith(def);
  if (pairs.length) lines.push("", `§8Works well with:§r ${pairs.slice(0, 3).join(", ")}`);
  if (def.noSplit) lines.push("§8Split doesn't change it.");
  return lines;
}

/** 0.20.1 (John: "add in the grimoir at what level you need to be to use a certain spell"): the class level a skill needs,
 *  green when you have it, red when you don't. Only for skills of a class (cast.js refuses them below def.level). */
export const needLevel = (def) => (def?.type === "spell" ? Math.max(1, def.level ?? 1) : 0);
const hasLevel = (player, def) => !player || levelOf(player, def.cls) >= needLevel(def);
export function levelTag(player, def) {
  const n = needLevel(def);
  return n ? `${hasLevel(player, def) ? "§a" : "§c"}Lv ${n}§7` : "";
}
export function levelLine(player, def) {
  const n = needLevel(def);
  if (!n) return undefined;
  const name = CLASS[def.cls ?? classOf(player)]?.name ?? "class", now = levelOf(player, def.cls);
  return now >= n ? `§2Needs ${name} level ${n}: you have it.§r` : `§4Needs ${name} level ${n}. You're level ${now}.§r`;
}

/** 0.47.0: how strong what this skill calls is at the player's level now, and when it grows again (helper_growth.js). */
export function helperLine(player, def) {
  const type = def.minion ?? (def.risen ? "mcrpg:risen_zombie" : def.id === "call_hawk" ? "mcrpg:hawk" : undefined);
  if (!type) return undefined;
  const stage = stageAt(levelOf(player, def.cls)), { own, boost } = healthAt(type, stage, { times: def.risen ?? 1 });
  const hearts = (n) => `${Math.round(n) / 2} hearts`, hit = HELPERS[type].hit;
  const has = `${hearts(own + boost)}${hit ? `, ${hearts(stronger(hit, stage) * (def.risen ?? 1))} ${type === "mcrpg:spirit_dragon" ? "every half second" : "a hit"}` : ""}.`;
  return `§5At your level:§r ${def.minion ? "" : def.risen ? `a Risen Zombie${def.risen > 1 ? " champion" : ""} has ` : "your hawk has "}${has} ${stage < MAX_STAGE ? `Grows again at level ${stage * 10 + 11}, like the enemies.` : "Fully grown, like the enemies."}`;
}

/** Tooltip button text for an item cell: name, kind and cost; the last line is the count shown in the corner. */
export function tipText(def, count = 1, player = undefined) {
  const lv = player ? levelTag(player, def) : "";
  const kind = def.type === "spell" ? `${CLASS[def.cls]?.name ?? "Every class"} · ${costLabel(def)}${lv ? ` §7· ${lv}` : ""}`
    : def.type === "rune" ? `${def.cls ? `${CLASS[def.cls].name} rune` : "Rune"} · ${runeCostText(def)}` : "Seal · held or worn";
  return `${BOOK_UI.tip}§6${def.name}\n§7${kind}\n§f${count > 1 ? `x${count}` : " "}`;
}

// How wide the game draws each letter, in font pixels with the gap after it. Everything not listed is 6.
const LETTER = { " ": 4, "!": 2, "'": 2, "(": 5, ")": 5, "*": 5, ",": 2, ".": 2, ":": 2, ";": 2, "I": 4, "f": 5, "i": 2, "k": 5, "l": 3, "t": 4, "·": 2, "›": 4, "‹": 4 };
export const widthOf = (t) => [...t.replace(/§./g, "")].reduce((n, ch) => n + (LETTER[ch] ?? 6), 0);
/** Letters' room on a page's line, in font pixels: what the smallest usual screen (240 units high) has. Bigger screens have more. */
export const PAGE_WIDTH = 190;
/** How many lines a text takes on the page. */
export function linesOf(text, width = PAGE_WIDTH) {
  let lines = 1, used = 0;
  for (const w of text.split(" ")) {
    const n = widthOf(w);
    if (used && used + 4 + n > width) { lines++; used = n; } else used += (used ? 4 : 0) + n;
  }
  return lines;
}
/** Split lines into pages of at most `rows` lines on screen. A paragraph that doesn't fit what's left is cut between two sentences, or goes on the next page. */
export function paginate(lines, rows) {
  const pages = [[]]; let used = 0;
  const next = () => { const p = pages[pages.length - 1]; while (p[p.length - 1] === "") p.pop(); pages.push([]); used = 0; };
  for (const l of lines) {
    if (l === "") { if (used) { pages[pages.length - 1].push(l); used++; } continue; }
    let rest = l;
    while (rest) {
      let part = rest;
      while (used + linesOf(part) > rows) {   // one sentence less, as long as there's more than one
        const less = part.split(/(?<=\.) /).slice(0, -1).join(" ");
        if (!less) break;
        part = less;
      }
      if (used && used + linesOf(part) > rows) { next(); continue; }
      pages[pages.length - 1].push(part); used += linesOf(part);
      rest = rest.slice(part.length).trimStart();
      if (rest) next();
    }
  }
  const last = pages[pages.length - 1]; while (last[last.length - 1] === "") last.pop();
  return pages;
}
/** Which page of an entry's text to show. `turn` is the button that shows the next one (undefined when it all fits). */
export function pageOf(st, key, lines, rows) {
  if (st.dkey !== key) { st.dkey = key; st.dpage = 0; }
  const pages = paginate(lines, rows);
  if (st.dpage >= pages.length) st.dpage = 0;
  return { lines: pages[st.dpage], turn: pages.length < 2 ? undefined
    : { text: `Page ${st.dpage + 1} of ${pages.length} ›`, key: "turn", on: () => { st.dpage = (st.dpage + 1) % pages.length; } } };
}

/** The lines that describe one rune or seal: what it does, its facts, then the fine print. */
export function describe(def) {
  const lines = [aboutText(def), "", ...factLines(def)];
  if (def.type === "rune" && def.kind === "modifier") lines.push("", `§5Skills it changes:§r ${skillsFor(def)}.`);
  // a general rune's cost is told as a share of the skill's; for a Fighter it's time (a Fighter rune's own Cost line says so already)
  if (def.costShare && (def.cls === "fighter" || (!def.cls && !def.casters))) lines.push("", "§8A Fighter pays no action for it. The ones the skill used come back slower.");
  if (def.type === "rune" && (def.costShare || def.costFlat || def.priceMult != null) && !def.paysBack) lines.push("", "§8On hits and on armor nothing costs anything: there it changes how much sets the scroll off.");
  for (const x of [...(def.details ?? []), ...(def.imbue ? IMBUE_NOTES : [])]) lines.push("", x);
  if (def.drawback && !def.details) lines.push("", `§4${def.drawback}`);
  return lines;
}

/** How to get it: a skill is learned, then written at the Scribing Desk; a rune or seal has its recipe. */
export function sourceLines(def, craft = "Craft") {
  if (def.type === "spell") return ["", craft === "Craft" ? `§5Write a copy:§r ${costOf(def).map(([id, n]) => (n > 1 ? `${n} ` : "") + nameOf(id).toLowerCase()).join(" + ")}, at a Scribing Desk.` : `§5Learn it:§r ${howToLearn(def)}`];
  return RECIPES[def.id] ? ["", `§5${craft}:§r ${RECIPES[def.id]}`] : FOUND[def.id] ? ["", `§5Found:§r ${FOUND[def.id]}`] : [];
}
