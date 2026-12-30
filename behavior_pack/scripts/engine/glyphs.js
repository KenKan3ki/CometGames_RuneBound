// 0.16.0: the small button badge on each trigger's picture. The game says which input you used last
// (controller, mouse and keyboard, touch) but not which brand of controller, so the badge style is a
// setting on the Arcane Table (Auto picks PlayStation on a controller; Xbox players switch it once).
const KEY = "mcrpg:glyphs";
export const GLYPH_MODES = ["auto", "ps", "xbox", "kb", "off"];
export const GLYPH_NAME = { auto: "Auto", ps: "PlayStation", xbox: "Xbox", kb: "Keyboard", off: "No badges" };

/** @param {import("@minecraft/server").Player} player */
export function glyphSetting(player) {
  let v; try { v = player.getDynamicProperty(KEY); } catch { /* ignore */ }
  return GLYPH_MODES.includes(v) ? v : "auto";
}
/** @param {import("@minecraft/server").Player} player */
export function nextGlyphSetting(player) {
  const next = GLYPH_MODES[(GLYPH_MODES.indexOf(glyphSetting(player)) + 1) % GLYPH_MODES.length];
  try { player.setDynamicProperty(KEY, next); } catch { /* ignore */ }
  return next;
}

/** "ps" | "xbox" | "kb" | "off" for this player right now. */
export function glyphMode(player) {
  const s = glyphSetting(player);
  if (s !== "auto") return s;
  try {
    const m = String(player.inputInfo?.lastInputModeUsed ?? "");
    if (m === "Gamepad") return "ps";
    if (m === "KeyboardAndMouse") return "kb";
    if (m === "Touch" || m === "MotionController") return "off";
  } catch { /* older game: fall through */ }
  try {
    const t = String(player.clientSystemInfo?.platformType ?? "");
    if (t === "Desktop") return "kb";
    if (t === "Mobile") return "off";
  } catch { /* ignore */ }
  return "ps";
}

const BADGE = {
  use: { ps: "ps_l2", xbox: "xb_lt", kb: "kb_rmb" },
  use_sneak: { ps: "ps_l2", xbox: "xb_lt", kb: "kb_rmb" },
  hold: { ps: "ps_l2", xbox: "xb_lt", kb: "kb_rmb" },   // Runebound: hold right-click
  hit_mob: { ps: "ps_r2", xbox: "xb_rt", kb: "kb_lmb" },
};
const BUTTON = { ps_l2: "L2", ps_r2: "R2", ps_l3: "L3", ps_x: "X", xb_lt: "LT", xb_rt: "RT", xb_ls: "LS", xb_a: "A", kb_rmb: "", kb_lmb: "", kb_space: "Space" };

/** The badge texture for a trigger, or undefined (armor triggers have no button). */
export function badgeOf(action, mode) {
  const b = BADGE[action]?.[mode];
  return b ? `textures/spellbook/ui/btn_${b}` : undefined;
}

/** A trigger's name in the words of the input you use: "Use" on a controller, "Right-click" with a mouse. */
export function triggerName(a, mode, long = false) {
  const pad = mode === "kb" ? null : true;
  if (a.id === "use") return pad ? "Use" : "Right-click";
  if (a.id === "use_sneak") return pad ? "Crouch + use" : long ? "Crouch + right-click" : "Crouch + R-click";
  if (a.id === "hold") return pad ? "Hold use" : long ? "Hold right-click" : "Hold R-click";
  return long ? a.label : a.short ?? a.label;
}
/** The same with the button in brackets, for text: "Use (L2)". */
export function triggerWithButton(a, mode) {
  const b = BUTTON[BADGE[a.id]?.[mode]];
  return `${triggerName(a, mode, true)}${b ? ` (${b})` : ""}`;
}
