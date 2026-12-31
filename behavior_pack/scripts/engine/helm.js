// Who sits in a Rune Plane, a Rune Airship or a Rune Raft, and who steers it. On its own because the casting code asks too (cast.js), and ships.js needs half the add-on.
export const RAFT = "mcrpg:rune_raft", SHIPS = new Set(["mcrpg:rune_plane", "mcrpg:rune_airship", RAFT]);
export const seatsOf = (ship) => ship.getComponent("minecraft:rideable")?.getRiders() ?? [];
export const shipOf = (player) => { try { const e = player.getComponent("minecraft:riding")?.entityRidingOn; return SHIPS.has(e?.typeId) ? e : undefined; } catch { return undefined; } };
/** The pilot's hands are full: no skill goes off from them (John, Dec 31: "no casting"). Passengers cast. He said it of the plane and the airship, before he had the raft, so its pilot still casts. */
export const steers = (player) => { const ship = shipOf(player); return !!ship && ship.typeId !== RAFT && seatsOf(ship)[0]?.id === player.id; };
