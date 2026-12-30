/** Run one independent step: if it fails, say what failed in the content log and carry on with the rest. */
export function attempt(what, fn) {
  try { return fn(); } catch (e) { console.warn(`[runebound] ${what}: ${e}`); return undefined; }
}
