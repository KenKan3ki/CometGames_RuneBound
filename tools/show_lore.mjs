// Prints the lore of every item of the add-on, or of the ones named: sh run_node.sh show_lore.mjs [id...]
// With --json out.json it writes them for render_lore.py.
import { readdirSync, readFileSync, writeFileSync } from "fs";
const { itemLore } = await import("./s/engine/lore.js");
const args = process.argv.slice(2), j = args.indexOf("--json"), out = j >= 0 ? args.splice(j, 2)[1] : undefined;
const ids = args.length ? args.map((a) => (a.includes(":") ? a : `mcrpg:${a}`)) : [];
if (!ids.length) {
  const { all, typeIdOf } = await import("./s/engine/registry.js"); ids.push(...all().map((d) => typeIdOf(d.id)));
}
const got = Object.fromEntries(ids.map((id) => [id, itemLore(id)]));
if (out) writeFileSync(out, JSON.stringify(got, null, 1));
else for (const [id, l] of Object.entries(got)) console.log(`${id}\n${l.map((x) => `   ${x.replace(/§./g, "")}`).join("\n")}`);
