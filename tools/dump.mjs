// Writes every skill, rune and seal (id, type, class, element, name, icon, recipe) to a JSON file for make_content.py.
// Run from a folder holding node_modules (the @minecraft mocks) and s/ (a copy of behavior_pack/scripts).
import { writeFileSync } from "fs";
const reg = await import("./s/engine/registry.js");
const { WANDS } = await import("./s/engine/config.js");
writeFileSync(process.argv[2], JSON.stringify({ defs: reg.all().map((d) => ({ id: d.id, type: d.type, kind: d.kind, cls: d.cls ?? (d.type === "spell" ? "any" : undefined), level: d.level, element: d.element, name: d.name, icon: d.icon, recipe: d.recipe })), wands: WANDS }, null, 1));
