// Who sits in a Rune Plane, a Rune Airship, a Rune Raft, a Rune Lift, a Rune Roadster, a Rune Drill or a Rune Ballista, and who steers it. On its own because the casting code asks too (cast.js), and ships.js needs half the add-on.
export const RAFT = "mcrpg:rune_raft", SHIPS = new Set(["mcrpg:rune_plane", "mcrpg:rune_airship", RAFT]);
/** The Rune Lift only goes up and down the Rune Roadster and the Rune Drill drive on the ground, so they aren't flown like the ships above; it shares their seats, fuel and slot. */
export const LIFT = "mcrpg:rune_lift", CAR = "mcrpg:rune_roadster", DRILL = "mcrpg:rune_drill", BALLISTA = "mcrpg:rune_ballista", MACHINES = new Set([...SHIPS, LIFT, CAR, DRILL, BALLISTA]);
export const seatsOf = (ship) => ship.getComponent("minecraft:rideable")?.getRiders() ?? [];
export const shipOf = (player) => { try { const e = player.getComponent("minecraft:riding")?.entityRidingOn; return MACHINES.has(e?.typeId) ? e : undefined; } catch { return undefined; } };
/** The pilot's hands are full: no skill goes off from them (John, Dec 31: "no casting"). Passengers cast. He said it of the plane and the airship, before he had the raft, so its pilot still casts. */
export const steers = (player) => { const ship = shipOf(player); return !!ship && ship.typeId !== RAFT && ship.typeId !== LIFT && ship.typeId !== CAR && ship.typeId !== DRILL && ship.typeId !== BALLISTA && seatsOf(ship)[0]?.id === player.id; };
/** At the ballista and on the drill an attack is a button (a bolt; on and off), not a hit: no seals, no hit skills, no broken block. */
export const ATTACKS = new Set(["Attack", "Mine", "None"]), armed = (player) => { const id = shipOf(player)?.typeId; return id === BALLISTA || id === DRILL; };
