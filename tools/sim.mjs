import { system } from "@minecraft/server";
const log = { particles: {}, sounds: [], dmg: [], cmds: [], kb: [] };
const sub=(a,b)=>({x:a.x-b.x,y:a.y-b.y,z:a.z-b.z}), dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z, len=a=>Math.hypot(a.x,a.y,a.z);
export function mob(id, x, y, z, typeId = "minecraft:zombie") {
  return { id, typeId, location: { x, y, z }, isValid: true, hp: 20,
    applyDamage(a, o) { this.hp -= a; log.dmg.push([id, +a.toFixed(2), o.cause]); },
    setOnFire(s) { log.dmg.push([id, "fire", s]); }, addEffect(n, t, o) { log.dmg.push([id, n, t, o.amplifier]); },
    applyKnockback(h, up) { log.kb.push([id, +Math.hypot(h.x, h.z).toFixed(2), up]); } };
}
export function world(mobs, groundY = 64) {
  const dim = {
    spawnParticle(id, loc, m) { if (m && !(m.v["variable.color"])) throw new Error("no color"); log.particles[id] = (log.particles[id] ?? 0) + 1; },
    playSound(id, loc, o) { log.sounds.push(id); },
    spawnEntity(id, loc) { log.sounds.push("spawn:" + id); },
    getEntities({ location, maxDistance }) { return mobs.filter((m) => m.isValid && len(sub(m.location, location)) <= maxDistance); },
    getEntitiesFromRay(from, dir, { maxDistance }) {
      const out = [];
      for (const m of mobs) { if (!m.isValid) continue; const c = { ...m.location, y: m.location.y + 0.9 }; const t = dot(sub(c, from), dir);
        if (t < 0 || t > maxDistance) continue; const p = { x: from.x + dir.x * t, y: from.y + dir.y * t, z: from.z + dir.z * t };
        if (len(sub(p, c)) < 0.4) out.push({ entity: m, distance: t }); }
      return out;
    },
    getBlockFromRay(from, dir, { maxDistance }) {
      if (dir.y >= 0 || from.y + dir.y * maxDistance > groundY) return undefined;
      const t = (from.y - groundY) / -dir.y; const p = { x: from.x + dir.x * t, y: groundY, z: from.z + dir.z * t };
      return { block: { typeId: "minecraft:stone", location: { x: Math.floor(p.x), y: groundY - 1, z: Math.floor(p.z) } }, faceLocation: { x: p.x - Math.floor(p.x), y: 1, z: p.z - Math.floor(p.z) } };
    },
    getBlock(l) { return { typeId: l.y < groundY ? "minecraft:stone" : "minecraft:air", isAir: l.y >= groundY, location: l }; },
  };
  return dim;
}
export function player(dim, dir = { x: 0, y: 0, z: 1 }) {
  return { id: "p", isValid: true, dimension: dim, location: { x: 0, y: 64, z: 0 }, getHeadLocation() { return { x: 0, y: 65.6, z: 0 }; },
    getViewDirection() { return dir; }, getComponent() { return undefined; }, getDynamicProperty() {}, setDynamicProperty() {},
    runCommand(c) { log.cmds.push(c); }, onScreenDisplay: { setActionBar() {} }, sendMessage() {} };
}
export const run = async (n) => { for (let i = 0; i < n; i++) { system.tick(); await Promise.resolve(); } };
export { log };
export function fullPlayer(dim, dir) {
  const p = player(dim, dir);
  p.isSneaking = false; p.getRotation = () => ({ x: 0, y: 0 });
  return p;
}
