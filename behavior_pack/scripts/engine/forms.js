// What the custom screens (book_screen.js, stats_screen.js) share: building the form, showing it, and the controller cursor.
import { system } from "@minecraft/server";
import { ActionFormData, FormCancelationReason } from "@minecraft/server-ui";
import { BOOK_UI } from "./config.js";

const U = BOOK_UI;
export const BLANK = "textures/spellbook/ui/blank";
const sleep = (t) => new Promise((r) => system.runTimeout(() => r(undefined), t));

/** @param {import("@minecraft/server").Player} player */
export async function show(player, form) {
  for (let tries = 0; tries < 20; tries++) {
    const r = await form.show(player);
    if (r.canceled && r.cancelationReason === FormCancelationReason.UserBusy) { await sleep(4); continue; }
    return r;
  }
  return { canceled: true };
}

/** Build the form: `cells` is an array of { hidden?, state?, icon?, text?, on? } in button order. */
export function buildForm(flag, title, body, cells, marks = "") {
  const form = new ActionFormData().title(`${flag}${marks}${title}`).body(body);
  for (const c of cells) form.button(c.hidden ? `${U.empty}§r` : `${U.state[c.state ?? "normal"]}${c.isNew ? U.newFlag : ""}${c.focus ? U.focus : ""}${c.on ? "" : U.still}§r${c.text ?? ""}`, c.hidden ? BLANK : c.icon ?? BLANK);
  return form;
}
/** @typedef {{ hidden?: boolean, state?: string, icon?: string, text?: string, isNew?: boolean, on?: () => any, key?: string, alt?: string, focus?: boolean }} Cell */
/** @returns {Cell[]} */
export const blank = (n) => Array.from({ length: n }, () => ({ hidden: true }));

/** 0.15.0: put the controller cursor on the button pressed last (by key, then by its place), else on `fallback`. */
export function placeFocus(cells, st, fallback) {
  const f = st.focus;
  let k = f?.key ? cells.findIndex((c) => !c.hidden && c.on && c.key === f.key) : -1;
  if (k < 0 && f?.alt) k = cells.findIndex((c) => !c.hidden && c.on && c.alt === f.alt);
  if (k < 0) k = fallback ?? -1;
  if (k >= 0 && cells[k] && !cells[k].hidden) cells[k].focus = true;
}
