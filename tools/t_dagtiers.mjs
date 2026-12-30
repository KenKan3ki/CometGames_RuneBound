// Runebound 0.7.0: every dagger tier counts as the Rogue weapon. Run: sh run_node.sh t_dagtiers.mjs
import { isDagger, toolOf, gearSize } from "./s/engine/config.js";
import { weaponClassOf } from "./s/engine/classes.js";
for (const t of ["wooden","stone","copper","","golden","diamond","netherite"]) { const id = `mcrpg:${t ? t + "_" : ""}dagger`; console.log(id, isDagger(id), toolOf(id), weaponClassOf(id), JSON.stringify(gearSize(id))); }
console.log("not a dagger:", isDagger("mcrpg:daggerx"), isDagger("minecraft:iron_sword"));
