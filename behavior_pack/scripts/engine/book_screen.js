// The custom screens (drawn by resource_pack/ui/spellbook_form.json): this file opens them and keeps them going.
//   stand      stand_screen.js: pick a piece of gear when you hold or wear more than one (the Arcane Table)
//   wp         weapon_screen.js: one piece of gear, its triggers, the casting circle and your bag
//   grimoire   grimoire_screen.js: every scroll, rune and seal, and what your gear casts
//   stats      stats_screen.js: your class, stats and levels
// Each press closes the form; we apply it and open the form again with the new state, with the controller cursor back on
// the button you pressed (st.focus; BOOK_UI.focus marks it in the button text).
import { show } from "./forms.js";
import { noteFound } from "./found.js";
import { PARTS, gearAt, loadGear } from "./gear.js";
import { addItem } from "./gear_edit.js";
import { renderGrimoire } from "./grimoire_screen.js";
import { describe, paginate } from "./page_text.js";
import { enterGear, renderStand } from "./stand_screen.js";
import { renderStats } from "./stats_screen.js";
import { renderWeapon } from "./weapon_screen.js";

/** What the player is looking at, for one visit to the table or the book (kept until they close it). */
function newState(mode) {
  return {
    mode,               // "table" (Arcane Table) or "book" (the collection)
    view: "grimoire",   // "stand", "grimoire", "stats", or on the weapon screen a trigger id or "seals"
    msg: "",            // the line that says what the last press did
    focus: null,        // { key, alt } of the last button pressed: the next screen puts the cursor there
    // weapon screen
    ref: null,          // the gear being edited: { part, id, typeId }
    invOffset: 0,       // first item shown in the bag
    undo: null,         // the last change, so it can be taken back: { before, took, gave, label }
    spart: null,        // the piece picked on the table's first screen
    gback: null,        // the trigger to go back to from the Grimoire
    // Grimoire
    gfilter: "all", gsel: null, gpage: 0,   // category, picked entry, page of the grid
    dkey: "", dpage: 0,                     // which entry the text shows, and which page of it
    tool: null,                             // which tool's version of a skill the page shows
    gfrom: null,                            // "stats" when a skill's page was opened from the stats screen
    // stats screen: the class it shows, its tab, the list's page, where Back goes ("grimoire", "caller" or null)
    scls: null, stab: "classes", spage: 0, sback: null,
  };
}

/** The Grimoire: the collection of every scroll, rune and seal, and what your gear casts.
 * @param {import("@minecraft/server").Player} player */
export async function openBookScreen(player) {
  await loop(player, newState("book"));
}

/** 0.23.0: your stats. back: there's a screen to go back to; then this resolves to "back" when it's pressed.
 * @param {import("@minecraft/server").Player} player */
export async function openStatsScreen(player, { back = false } = {}) {
  return loop(player, { ...newState("book"), view: "stats", sback: back ? "caller" : null });
}

/** The Arcane Table: pick a piece of gear you hold or wear, then bind skills and seals to it.
 * @param {import("@minecraft/server").Player} player */
export async function openTableScreen(player) {
  const st = { ...newState("table"), view: "stand" };
  // with just one piece to work on, skip the picker and open it straight away
  const parts = PARTS.filter((p) => gearAt(player, p));
  if (parts.length === 1) { enterGear(player, st, parts[0]); if (!st.ref) st.view = "stand"; }
  await loop(player, st);
}

const SCREENS = { stand: renderStand, grimoire: renderGrimoire, stats: renderStats };

/** Draw and answer the screens until the player closes them, or a button returns "back" (openStatsScreen). */
async function loop(player, st) {
  for (let guard = 0; guard < 1000; guard++) {
    let draw = SCREENS[st.view];
    if (!draw) {   // a trigger or "seals": the weapon screen, if the piece is still in its spot
      const g = loadGear(player, st.ref);
      if (!g) { st.view = "stand"; st.msg = "§4That piece moved. Pick it again."; continue; }
      draw = () => renderWeapon(player, g, st);
    }
    noteFound(player);
    const { form, cells } = draw(player, st), r = await show(player, form);
    if (r.canceled || !player.isValid) return undefined;
    const cell = cells[r.selection];
    st.msg = "";
    if (cell?.on) st.focus = { key: cell.key, alt: cell.alt };
    const result = cell?.on?.();
    if (result === "gear") Object.assign(st, { view: "stand", undo: null, focus: { key: `p:${st.ref?.part}` } });
    else if (result === "back") return result;
  }
  return undefined;
}

export const __test = { renderGrimoire, renderWeapon, renderStand, newState, loop, describe, paginate, addItem };
