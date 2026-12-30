// Small vector helpers. Available in spells as ctx.v.
export const add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z });
export const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
export const scale = (a, s) => ({ x: a.x * s, y: a.y * s, z: a.z * s });
export const len = (a) => Math.hypot(a.x, a.y, a.z);
export const dist = (a, b) => len(sub(a, b));
export const norm = (a) => { const l = len(a) || 1; return scale(a, 1 / l); };
export const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
/** Same direction, flattened to the ground plane. */
export const flat = (a) => norm({ x: a.x, y: 0, z: a.z });
export const up = (a, h) => ({ x: a.x, y: a.y + h, z: a.z });
export const floor = (a) => ({ x: Math.floor(a.x), y: Math.floor(a.y), z: Math.floor(a.z) });
/** Rotate around the vertical axis by `deg` degrees. */
export function rotY(v, deg) {
  const r = (deg * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
  return { x: v.x * c - v.z * s, y: v.y, z: v.x * s + v.z * c };
}
