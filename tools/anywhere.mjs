// 0.53.0, for the tests of what a skill does: lets it on any trigger, whatever its kind, and lets one hit, kill or heart set it off.
// The kinds, their charges and their runes have a test of their own, t_kinds.mjs.
import { CHARGES, kindGoes } from "./s/engine/config.js";
import { all, get } from "./s/engine/registry.js";
for (const d of all()) if (d.charge) d.charge = 1;
// 0.55.0: the Guard scrolls every class can use play as a Fighter's here; what sets them off is t_any.mjs's
for (const d of all()) if (d.type === "spell" && !d.cls) { d.cls = "fighter"; delete d.goes; delete d.starts; }
export function anywhere(ids, action) {
  for (const id of [ids].flat()) {
    const d = id && get(id);
    if (d?.type !== "spell" || !action || action === "seals" || kindGoes(d.kind, action)) continue;
    d.kind = CHARGES[action] === "hits" ? "strike" : "hybrid"; d.charge ??= 1;
  }
  return ids;
}
