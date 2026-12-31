// Who sits in a Rune Plane or a Rune Airship, and who steers it. On its own because the casting code asks too (cast.js), and ships.js needs half the add-on.
export const SHIPS = new Set(["mcrpg:rune_plane", "mcrpg:rune_airship"]);
export const seatsOf = (ship) => ship.getComponent("minecraft:rideable")?.getRiders() ?? [];
export const shipOf = (player) => { try { const e = player.getComponent("minecraft:riding")?.entityRidingOn; return SHIPS.has(e?.typeId) ? e : undefined; } catch { return undefined; } };
/** The pilot's hands are full: no skill goes off from them (John, Dec 31: "no casting"). Passengers cast. */
export const steers = (player) => { const ship = shipOf(player); return !!ship && seatsOf(ship)[0]?.id === player.id; };
