// What the test book uses and Runebound's mock doesn't have. Added to a copy of tools/node_modules/@minecraft/server/index.js.
export const Difficulty = { Peaceful: "Peaceful", Easy: "Easy", Normal: "Normal", Hard: "Hard" };
export class EnchantmentType { constructor(id) { this.id = id; } }
export class BlockVolume { constructor(from, to) { this.from = from; this.to = to; } }
export const ButtonState = { Pressed: "Pressed", Released: "Released" }, InputButton = { Jump: "Jump", Sneak: "Sneak" };
