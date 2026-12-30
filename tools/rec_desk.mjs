// 0.32.0: what the Scribing Desk's slots hold in a few moments, for food/screen_show.py. sh run_node.sh rec_desk.mjs out.json
import { ItemStack, system } from "@minecraft/server";
import { writeFileSync } from "fs";
import { player, world } from "./sim.mjs";
await import("./s/main.js");
const S = await import("./s/skills/side.js"), DK = await import("./s/skills/scribing_desk.js"), L = await import("./s/skills/learn.js"), { all } = await import("./s/engine/registry.js");
const p = player(world([])), props = {}, inv = Array(36).fill(undefined), box = Array(54).fill(undefined);
Object.assign(p, { typeId: "minecraft:player", isValid: true, location: { x: 1, y: 64, z: 1 }, getDynamicProperty: (k) => props[k], setDynamicProperty: (k, v) => { props[k] = v; }, getGameMode: () => "Survival", sendMessage() {}, playSound() {} });
p.dimension.id = "overworld"; p.dimension.playSound = () => {}; p.dimension.spawnParticle = () => {};
const holder = (a) => ({ size: a.length, getItem: (i) => a[i]?.clone(), setItem: (i, s) => { a[i] = s?.clone(); }, addItem: (s) => { a[a.findIndex((x) => !x)] = s.clone(); }, get emptySlotsCount() { return a.filter((x) => !x).length; } });
p.getComponent = (n) => (n === "minecraft:inventory" ? { container: holder(inv) } : undefined); globalThis.__players = [p];
const V = (id) => (id.includes(":") ? id : `minecraft:${id}`), out = [], block = { typeId: DK.SCRIBING_DESK, dimension: p.dimension, location: { x: 0, y: 64, z: 0 }, getComponent: () => ({ container: holder(box) }) };
const BAG = [["mcrpg:wand", 1], ["bread", 6], ["mcrpg:firebolt", 1], ["mcrpg:gust", 2], undefined, undefined, undefined, undefined, undefined, ["mcrpg:parchment", 12], ["ink_sac", 5], ["glow_ink_sac", 1], ["fire_charge", 2], ["coal", 9], ["flint", 4], ["feather", 6], ["amethyst_shard", 7], ["snowball", 8], ["string", 5], ["gunpowder", 3], ["mcrpg:lunge", 3]];
function scene(title, { cls = "mage", lvl = 14, scribing = 12, slots = [], press = [], looks = 1, bag = BAG, know = ["fireball", "static_step", "arcane_shield"], ...more }) {
  Object.assign(props, { "mcrpg:class": cls, "mcrpg:started": true, "mcrpg:prog": JSON.stringify({ [cls]: { lvl, xp: 0 }, fighter: { lvl: 5, xp: 0 } }), "mcrpg:side": JSON.stringify({ scribing: { lvl: scribing, xp: scribing < 10 ? 40 : 210 } }) }); delete props["mcrpg:learned"]; S.forgetSide(p.id); L.forgetLearned(p.id);
  for (const d of know === "all" ? all().filter((x) => x.type === "spell") : know) L.learn(p, d.id ?? d);
  inv.fill(undefined); box.fill(undefined); DK.__test.desks.clear(); DK.__test.using.set(p.id, block); DK.__test.stateOf(block).who = p.id; bag.forEach((b, i) => { if (b?.[1]) inv[i] = new ItemStack(V(b[0]), b[1]); });
  slots.forEach(([id, n], i) => { box[i] = new ItemStack(V(id), n); });
  const hit = (name) => { if (name === "toggle") return DK.press(p, box[DK.SLOT.filter]); const s = box.find((x, i) => i >= DK.SLOT.lines[0] && x?.nameTag?.replace(/§./g, "").split("\n")[0] === name); if (!s) throw new Error(name); DK.press(p, s); };
  DK.tickDesk(block); for (const n of press) { hit(n); DK.tickDesk(block); }
  for (let i = 0; i < looks; i++) { system.currentTick += 4; DK.tickDesk(block); }
  out.push({ toggles: ["mcrpg_book", "mcrpg_side_book"], ...more, title, pick: press.at(-1), bag: inv.map((s) => s && [s.typeId, s.amount]), slots: box.map((s) => s && { id: s.typeId, n: s.amount, name: s.nameTag ?? "" }) });
}
const FEW = [["mcrpg:wand", 1], ["bread", 6], ["mcrpg:gust", 2], undefined, undefined, undefined, undefined, undefined, undefined, ["mcrpg:parchment", 12], ["ink_sac", 5], ["amethyst_shard", 7], ["feather", 6], ["coal", 9]];
scene("Your items are in: press the scroll to make it", { press: ["Fireball"] });
scene("Every scroll known: your class is open", { know: "all", press: ["Fireball"] });
scene("Other classes: press one and it opens there", { know: "all", press: ["Other classes"], scroll: 30 });
scene("Fighter opened, and scrolled down a little", { know: "all", press: ["Other classes", "Fighter"], scroll: 45 });
scene("Something is missing", { press: ["Meteor"] });
scene("The button: what you have an ingredient for", { bag: FEW, press: ["toggle"] });
scene("Runes, below Scribing 10", { scribing: 4, press: ["Runes", "Empower"] });
scene("A spare scroll becomes another one, from Scribing 20", { scribing: 22, slots: [["mcrpg:gust", 1]], press: ["Fireball"] });
scene("Three spare scrolls make a Worn Scroll, from Scribing 30", { scribing: 30, press: ["Every class", "Worn Scroll"] });
scene("Everything closed", { press: ["Mage"] });
scene("phone", { know: "all", press: ["Fireball"], phone: true, scroll: 60 });
scene("phone, other classes", { know: "all", press: ["Other classes"], phone: true });
writeFileSync(process.argv[2], JSON.stringify(out)); process.exit(0);
