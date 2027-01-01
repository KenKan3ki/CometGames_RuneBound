// Who sits in a Rune Plane, a Rune Airship, a Rune Raft, a Rune Lift, a Rune Rail Cart or a Rune Drill, and who steers it. On its own because the casting code asks too (cast.js), and ships.js needs half the add-on.
export const RAFT = "mcrpg:rune_raft", SHIPS = new Set(["mcrpg:rune_plane", "mcrpg:rune_airship", RAFT]);
/** The Rune Lift only goes up and down the Rune Rail Cart runs on rails and the Rune Drill crawls on the ground, so they aren't flown like the ships above; it shares their seats, fuel and slot. */
export const LIFT = "mcrpg:rune_lift", CART = "mcrpg:rune_rail_cart", DRILL = "mcrpg:rune_drill", MACHINES = new Set([...SHIPS, LIFT, CART, DRILL]);
export const seatsOf = (ship) => ship.getComponent("minecraft:rideable")?.getRiders() ?? [];
export const shipOf = (player) => { try { const e = player.getComponent("minecraft:riding")?.entityRidingOn; return MACHINES.has(e?.typeId) ? e : undefined; } catch { return undefined; } };
/** The pilot's hands are full: no skill goes off from them (John, Dec 31: "no casting"). Passengers cast. He said it of the plane and the airship, before he had the raft, so its pilot still casts. */
export const steers = (player) => { const ship = shipOf(player); return !!ship && ship.typeId !== RAFT && ship.typeId !== LIFT && ship.typeId !== CART && ship.typeId !== DRILL && seatsOf(ship)[0]?.id === player.id; };
