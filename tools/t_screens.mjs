// The files around the scripts, where a slip only shows in Minecraft: every form screen the scripts can open has its layout and no other is left,
// and the manifests ask for a Minecraft that knows every format in the packs. Run: sh run_node.sh t_screens.mjs
import fs from "fs";
import path from "path";
const BP = path.dirname(process.env.RB_ITEMS), RP = path.join(BP, "../resource_pack"), read = (...p) => JSON.parse(fs.readFileSync(path.join(...p), "utf8").replace(/^\uFEFF/, ""));
const { BOOK_UI } = await import("./s/engine/config.js");
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? "ok  " : "FAIL", m); };

// ---- a title mark in the scripts for each layout in server_form.json, and the other way round
const marks = Object.entries(BOOK_UI.flags).filter(([k]) => !/^cards/.test(k)).map(([, v]) => v).sort(), form = read(RP, "ui/server_form.json").spellbook_long_form.controls, cells = read(RP, "ui/spellbook_form.json");
const of = (c) => /'([^']+)'/.exec(Object.values(c)[0].bindings[0].source_property_name)[1], ours = form.filter((c) => Object.keys(c)[0].includes("@spellbook_form."));
ok(ours.length === marks.length && ours.map(of).sort().join() === marks.join(), `${marks.length} form screens, each with its layout: ${ours.map((c) => Object.keys(c)[0].split(".")[1])}`);
ok(ours.every((c) => cells[Object.keys(c)[0].split(".")[1]]), "every layout is in spellbook_form.json");
const vanilla = Object.values(form.find((c) => c.vanilla))[0].bindings[0].source_property_name; ok((vanilla.match(/'[^']+'/g) ?? []).map((x) => x.slice(1, -1)).sort().join() === marks.join(), "any other form gets the game's own screen");

// ---- min_engine_version covers the newest format, and what only newer versions have
const num = (v) => (Array.isArray(v) ? v : String(v).split(".")).map(Number), over = (a, b) => { for (let i = 0; i < 3; i++) if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0); return false; };
const files = [BP, RP].flatMap((d) => fs.readdirSync(d, { recursive: true }).map((f) => path.join(d, String(f)))).filter((f) => f.endsWith(".json") && !f.endsWith("manifest.json"));
let newest = [0], where = "";
for (const f of files) { const text = fs.readFileSync(f, "utf8"); for (const m of text.matchAll(/"format_version"\s*:\s*"([\d.]+)"/g)) if (over(num(m[1]), newest)) { newest = num(m[1]); where = path.basename(f); }
  if (text.includes('"minecraft:block_entity"') && over([1, 26, 70], newest)) { newest = [1, 26, 70]; where = `${path.basename(f)} (a block with slots)`; } }
for (const d of [BP, RP]) { const min = num(read(d, "manifest.json").header.min_engine_version); ok(!over(newest, min), `${path.basename(d)} asks for ${min.join(".")}; the newest thing in the packs needs ${newest.join(".")}: ${where}`); }
console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
