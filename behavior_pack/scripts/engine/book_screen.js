// The custom screens (drawn by resource_pack/ui/spellbook_form.json): this file opens them and keeps them going.
//   grimoire   grimoire_screen.js: every scroll, rune and seal, and what your gear casts
//   stats      stats_screen.js: your class, stats and levels
// Each press closes the form; we apply it and open the form again with the new state, with the controller cursor back on
// the button you pressed (st.focus; BOOK_UI.focus marks it in the button text). The Arcane Table is a chest screen: arcane_table.js.
import { show } from "./forms.js";
import { noteFound } from "./found.js";
import { classPageId, renderGrimoire } from "./grimoire_screen.js";
import { describe, paginate } from "./page_text.js";
import { renderStats } from "./stats_screen.js";

/** What the player is looking at, for one visit to the book (kept until they close it). */
function newState() {
  return {
    view: "grimoire",   // or "stats"
    focus: null,        // { key, alt } of the last button pressed: the next screen puts the cursor there
    // Grimoire
    gfilter: "all", gsel: null, gpage: 0,   // category, picked entry, page of the grid
    dkey: "", dpage: 0,                     // which entry the text shows, and which page of it
    tool: null,                             // which tool's version of a skill the page shows
    gfrom: null,                            // where Back goes: "stats" (a skill's page opened from the stats screen) or "caller" (openClassGuide)
    // stats screen: the class it shows, its tab, the list's page, where Back goes ("grimoire", "caller" or null)
    scls: null, stab: "classes", spage: 0, sback: null,
  };
}

/** The Grimoire: the collection of every scroll, rune and seal, and what your gear casts.
 * @param {import("@minecraft/server").Player} player */
export async function openBookScreen(player) {
  await loop(player, newState());
}

/** 0.23.0: your stats. back: there's a screen to go back to; then this resolves to "back" when it's pressed.
 * @param {import("@minecraft/server").Player} player */
export async function openStatsScreen(player, { back = false } = {}) {
  return loop(player, { ...newState(), view: "stats", sback: back ? "caller" : null });
}

/** How to play a class: its Grimoire page, with Back to the Class Table.
 * @param {import("@minecraft/server").Player} player */
export const openClassGuide = (player, id) => loop(player, { ...newState(), gfilter: "class", gsel: classPageId(id), gfrom: "caller" });

const SCREENS = { grimoire: renderGrimoire, stats: renderStats };

/** Draw and answer the screens until the player closes them, or a button returns "back" (openStatsScreen, openClassGuide). */
async function loop(player, st) {
  for (let guard = 0; guard < 1000; guard++) {
    noteFound(player);
    const { form, cells } = SCREENS[st.view](player, st), r = await show(player, form);
    if (r.canceled || !player.isValid) return undefined;
    const cell = cells[r.selection];
    if (cell?.on) st.focus = { key: cell.key, alt: cell.alt };
    if (cell?.on?.() === "back") return "back";
  }
  return undefined;
}

export const __test = { renderGrimoire, newState, loop, describe, paginate };
