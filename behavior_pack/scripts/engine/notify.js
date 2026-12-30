// Short messages on the screen. Three kinds, each with its own place (resource_pack/ui/hud_screen.json: rb_news, rb_warn, rb_aim):
//   notify()  news: small lines at the left edge, the last three
//   warn()    why something didn't work: a red box under the crosshair
//   aim()     a word right under the crosshair, for when you're watching a mob ("Skill shot ready")
// All of them go through the action bar, which holds one text at a time: the first three letters say where it belongs.
// So news waits while a warning shows, and each new line is sent together with the ones before it.
import { system } from "@minecraft/server";
import { st } from "./state.js";

const NEWS = "!:l", WARN = "!:w", AIM = "!:h", NOTHING = "!:";
const LINES = 3, LINE_TICKS = 60;   // how many lines, and how long one stays when others follow it
const NEWS_WIDTH = 46, WARN_WIDTH = 44;   // letters before a message goes on to a second row

/** @param {import("@minecraft/server").Player} player */
function send(player, text) {
  st(player).onBar = text.slice(0, 3);
  try { player.onScreenDisplay.setActionBar(text); } catch { /* player left */ }
}
/** Break a long message into rows, carrying its colour on. */
function rows(text, width) {
  let out = "", used = 0, colour = "";
  for (const word of text.split(" ")) {
    const len = word.replace(/§./g, "").length;
    if (used && used + 1 + len > width) { out += "\n" + colour + word; used = len; }
    else { out += (out ? " " : "") + word; used += (used ? 1 : 0) + len; }
    colour = word.match(/§.(?!.*§)/)?.[0] ?? colour;
  }
  return out;
}

/** News at the left edge. The same news with other numbers ("+14 XP", "Combo 2 of 3") takes the old line's place. */
export function notify(player, text) {
  const s = st(player), now = system.currentTick, kind = (t) => t.replace(/§.|[^a-zA-Z ]/g, "");
  if (text.startsWith("§7")) text = text.replaceAll("§7", "§f");   // a grey line is hard to read over the world
  s.news = [...s.news.filter((n) => (n.shown ?? now) + LINE_TICKS > now && kind(n.text) !== kind(text)), { text }].slice(-LINES);
  s.newsDue = true;
  tickMessages(player);
}
/** Under the crosshair: why nothing happened. News waits `ticks` for it. */
export function warn(player, text, ticks = 50) {
  st(player).warnUntil = system.currentTick + ticks;
  send(player, WARN + rows(text.replace(/§./g, ""), WARN_WIDTH));
}
/** A word under the crosshair for `ticks`. */
export function aim(player, text, ticks = 30) {
  st(player).warnUntil = system.currentTick + ticks;
  send(player, AIM + text);
}
/** The name over the bar of a held skill. A warning, or news from the last second and a half, is worth more. */
export function nameHold(player, name) {
  const s = st(player), now = system.currentTick;
  if (now >= s.warnUntil && now - s.newsAt >= 30) send(player, AIM + name);
}
/** From the HUD loop: show the news that waited, and take a word under the crosshair away once it's over. */
export function tickMessages(player, holding = false) {
  const s = st(player), now = system.currentTick;
  if (now < s.warnUntil) return;
  if (s.newsDue) {
    s.newsDue = false; s.newsAt = now;
    for (const n of s.news) n.shown ??= now;
    send(player, NEWS + s.news.map((n) => rows(n.text, NEWS_WIDTH)).join("\n§r"));
  } else if (s.onBar === AIM && !holding) send(player, NOTHING);
}
