// 0.23.0: the stats screen (John: "Have a place/hud/book/smt cool where you can easily see your stats/skill levels/class
// level"). Opened by "Your stats" in the Grimoire and the Class Table, or by crouching and using the Grimoire.
//   left page    the picked class: level, XP bar, stats (stats.js)
//   right page   tabs: Classes (all ten, a press shows that class on the left), Skills (what the class learns and when; a
//                press opens the skill's Grimoire page) and, once stats.js lists any, Side skills
// Drawn by stats_screen in resource_pack/ui/spellbook_form.json (tools/stats_screen.py); book_screen.js runs the loop.
import { BOOK_UI } from "./config.js";
import { CLASS, READY, classOf, levelOf } from "./classes.js";
import { blank, buildForm, placeFocus } from "./forms.js";
import { costLabel, elemIcon, progressBar } from "./codex.js";
import { xpLine, xpShare } from "./levels.js";
import { SIDE_SKILLS, canUse, longStats, shortStats, skillsOf } from "./stats.js";

const S = BOOK_UI.stats;
const bar = (share) => ({ icon: progressBar(Math.max(0, Math.min(1, share)) * 20, 20) });
const row = (x) => ({ icon: x.icon, text: `${x.name}\n§8${x.value}` });

/** Show one skill's Grimoire page; Back there comes back here. */
function openSkill(st, id) {
  Object.assign(st, { view: "grimoire", gsel: id, gfrom: "stats", gfilter: "spell", gpage: 0, tool: null, focus: null });
}

function classTiles(player, st, cells) {
  const mine = classOf(player);
  READY.slice(0, S.tiles.length).forEach((c, i) => {
    cells[S.tiles[i]] = { state: st.scls === c.id ? "selected" : "normal", icon: c.icon, key: `c:${c.id}`,
      text: `${c.name}\n${mine === c.id ? "§5yours · " : "§8"}lvl ${levelOf(player, c.id)}`, on: () => { st.scls = c.id; st.spage = 0; } };
    cells[S.bars[i]] = bar(xpShare(player, c.id));
  });
}

/** A list of full-width rows, a page at a time: [{ icon, text, state?, key, share?, on? }]. */
function listPage(st, cells, rows) {
  const per = S.list.length, pages = Math.max(1, Math.ceil(rows.length / per));
  if (st.spage >= pages) st.spage = 0;
  rows.slice(st.spage * per, (st.spage + 1) * per).forEach(({ share, ...r }, k) => {
    cells[S.list[k]] = { ...r, alt: `row:${k}` };
    if (share !== undefined) cells[S.listBars[k]] = bar(share);
  });
  if (pages < 2) return;
  cells[S.prev] = { text: "‹", key: "prev", on: () => { st.spage = (st.spage + pages - 1) % pages; } };
  cells[S.next] = { text: "›", key: "next", on: () => { st.spage = (st.spage + 1) % pages; } };
  cells[S.pageNo] = { text: `§8Page ${st.spage + 1} of ${pages}` };
}

const skillRows = (player, st) => skillsOf(st.scls).map((d) => ({ icon: elemIcon(d.id), key: `k:${d.id}`, state: canUse(player, d) ? "normal" : "dim",
  text: `${d.name}\n${canUse(player, d) ? `§8Level ${d.level ?? 1}` : `§4Needs level ${d.level}`}§8 · ${costLabel(d)}`, on: () => openSkill(st, d.id) }));
const sideRows = (player, st) => SIDE_SKILLS.map((x) => ({ icon: x.icon, key: `x:${x.id}`, share: x.share(player), text: `${x.name}\n§8Level ${x.level(player)}`, state: st.sside === x.id ? "selected" : "normal", on: () => { st.sside = x.id; } }));

/** Left page for a side skill (0.30.0): its level, what each level gives, what gives XP, and its three perks. */
function sidePage(cells, player, x) {
  const p = x.page(player);
  cells[S.detail] = { icon: x.icon, text: `${x.name}\n§8${p.sub}` };
  cells[S.xp] = bar(x.share(player));
  p.xp.slice(0, S.small.length).forEach((r, k) => { cells[S.small[k]] = row(r); });
  p.perks.forEach((k, i) => { cells[S.wide[i]] = { icon: `textures/spellbook/ui/${k.open ? "act_use" : "blank"}`, text: `${k.open ? "" : "§8"}${k.name}${k.open ? "" : ` · level ${k.level}`}\n§8${k.short}` }; });
}

/** @param {import("@minecraft/server").Player} player */
export function renderStats(player, st) {
  const cells = blank(S.count), mine = classOf(player);
  st.scls ??= mine ?? READY[0].id;
  const c = CLASS[st.scls];
  cells[S.icon] = { icon: "textures/items/mcrpg_book_apprentice" };

  const side = st.stab === "side" && (SIDE_SKILLS.find((x) => x.id === st.sside) ?? SIDE_SKILLS[0]);
  if (side?.page) { st.sside = side.id; sidePage(cells, player, side); } else {
  cells[S.detail] = { icon: c.icon, text: `${c.name}\n§8${xpLine(player, c.id).replace("held at", "at").replace(" · a", "\nA").replace(" · ", "\n").replace("/", " of ")}` };
  cells[S.xp] = bar(xpShare(player, c.id));
  shortStats(player, c.id).slice(0, S.small.length).forEach((x, k) => { cells[S.small[k]] = row(x); });
  longStats(player, c.id).slice(0, S.wide.length).forEach((x, k) => { cells[S.wide[k]] = row(x); });
  }

  const tabs = [["classes", "Classes"], ["skills", "Skills"], ...(SIDE_SKILLS.length ? [["side", "Side skills"]] : [])];
  const spots = tabs.length > 2 ? S.tabs3 : S.tabs2;
  tabs.forEach(([id, text], k) => {
    cells[spots[k]] = { text, key: `t:${id}`, state: st.stab === id ? "selected" : "normal", on: () => { st.stab = id; st.spage = 0; } };
  });
  if (st.stab === "skills") listPage(st, cells, skillRows(player, st));
  else if (st.stab === "side") listPage(st, cells, sideRows(player, st));
  else classTiles(player, st, cells);

  if (st.sback) cells[S.back] = { text: "Back", key: "back", on: () => {
    if (st.sback === "caller") return "back";
    st.view = "grimoire"; st.focus = { key: "stats" };
  } };
  placeFocus(cells, st, st.stab === "classes" ? S.tiles[READY.findIndex((x) => x.id === st.scls)] : spots[tabs.findIndex(([id]) => id === st.stab)]);
  return { form: buildForm(BOOK_UI.flags.stats, "Your stats", "", cells), cells };
}
