// The Arcane Table's first screen (stand_screen): your gear on the left, the picked piece's triggers on the right.
// With only one piece to work on it's skipped (book_screen.js openTableScreen).
import { BOOK_UI, GEAR_TIERS } from "./config.js";
import { blank, buildForm, placeFocus } from "./forms.js";
import { PARTS, actionsOf, gearAt, gearName, hasMagic } from "./gear.js";
import { GLYPH_NAME, badgeOf, glyphMode, glyphSetting, nextGlyphSetting, triggerName } from "./glyphs.js";
import { shorten } from "./page_text.js";
import { itemIcon, ui } from "./pictures.js";
import { get } from "./registry.js";

const S = BOOK_UI.stand;

/** Short chain read-back for a preview row: "Firebolt › Ice Lance". */
function chainShort(list, n = 30) {
  const names = list.map(get).filter((d) => d && !(d.type === "rune" && d.kind === "modifier")).map((d) => d.name);
  return names.length ? shorten(names.join(" › "), n) : "";
}

/** Open one piece on the table, unless someone else's binding locks it. */
export function enterGear(player, st, part) {
  const g = gearAt(player, part);
  if (!g) { st.msg = "§4That piece is no longer there."; return; }
  if (g.data.owner && g.data.owner !== player.id) { st.msg = `§4Bound to ${g.data.ownerName ?? "someone else"}.`; return; }
  st.ref = { part, id: g.id, typeId: g.stack.typeId };
  Object.assign(st, { view: actionsOf(part, g.stack.typeId)[0]?.id ?? "seals", undo: null, tool: null, invOffset: 0, focus: null });
}

/** The table's first screen: gear cards on the left, the picked piece's triggers on the right.
 * @param {import("@minecraft/server").Player} player */
export function renderStand(player, st) {
  const cells = blank(S.count), mode = glyphMode(player);
  const parts = PARTS.filter((p) => gearAt(player, p)).slice(0, S.cards.length);
  if (!parts.includes(st.spart)) st.spart = parts.find((p) => hasMagic(gearAt(player, p).data)) ?? parts[0] ?? null;
  cells[S.icon] = { icon: "textures/blocks/mcrpg_arcane_table_top" };
  cells[S.head] = { text: parts.length ? "§5Tap gear to work on it" : "§5Nothing to work on yet" };
  cells[S.tierHead] = { text: "§5Better materials hold more" };
  GEAR_TIERS.slice(0, S.tiers.length).forEach((t, k) => {
    cells[S.tiers[k]] = { text: `${t.name.split(",")[0].split(" and ")[0]}§8: ${t.slots} slots, ${t.seals} seal${t.seals > 1 ? "s" : ""}` };
  });
  cells[S.glyph] = { text: `Badges: ${GLYPH_NAME[glyphSetting(player)]}`, on: () => { nextGlyphSetting(player); } };
  const lines = [];
  if (!parts.length) {
    cells[S.empty] = { icon: "textures/items/diamond_sword", text: "§5Hold or wear something\n§8A tool, weapon or wand in your hand,\nor any armor you wear." };
    lines.push("Tools and weapons cast when you use them, crouch and use them, or hit a mob.", "",
      "Armor casts when you get hurt, land, kill a mob, or drop below 3 hearts.", "", "§8Then use the table again.");
    return { form: buildForm(BOOK_UI.flags.stand, "Arcane Table", lines.join("\n"), cells), cells };
  }
  parts.forEach((p, i) => {
    const g = gearAt(player, p);
    const n = Object.values(g.data.binds).reduce((t, l) => t + l.filter(Boolean).length, 0);
    const locked = g.data.owner && g.data.owner !== player.id;
    cells[S.cards[i]] = { state: st.spart === p ? "selected" : "normal", icon: itemIcon(g.stack.typeId),
      text: `${shorten(gearName(g.stack), 22)}\n${locked ? "§4locked" : n ? `§8${n} bound` : "§8empty"}`,
      key: `p:${p}`, on: () => { st.spart = p; enterGear(player, st, p); } };   // 0.17.1: one tap opens it
  });
  const g = gearAt(player, st.spart), { data } = g;
  cells[S.detail] = { icon: itemIcon(g.stack.typeId), text: `${gearName(g.stack)}\n§8${data.size.slots} slots · ${data.size.seals} seal${data.size.seals > 1 ? "s" : ""}` };
  actionsOf(st.spart, g.stack.typeId).slice(0, S.rows.length).forEach((a, k) => {
    const list = data.binds[a.id].filter(Boolean);
    cells[S.rows[k]] = { icon: ui(`act_${a.id}`), text: `${triggerName(a, mode)}\n${list.length ? chainShort(list) : "§8Nothing bound"}` };
    const badge = badgeOf(a.id, mode);
    if (badge) cells[S.badges[k]] = { icon: badge };
  });
  const seals = data.seals.filter(Boolean);
  cells[S.seals] = { text: st.msg || (seals.length ? `§8Seals:§r ${seals.map((x) => get(x).name).join(", ")}` : "§8No seals yet") };
  const locked = data.owner && data.owner !== player.id;
  if (!locked) cells[S.open] = { text: "Open", on: () => enterGear(player, st, st.spart) };
  placeFocus(cells, st, S.cards[parts.indexOf(st.spart)]);
  return { form: buildForm(BOOK_UI.flags.stand, "Arcane Table", "", cells), cells };
}
