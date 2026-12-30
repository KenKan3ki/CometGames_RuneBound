// Per-player runtime state (not saved; resets when the world reloads).
const states = new Map();

/** This player's runtime state, made on first use. */
export function st(player) {
  let s = states.get(player.id);
  if (!s) {
    s = {
      nextHit: [],         // [{ until, fn }] effects waiting for the player's next melee hit
      nextLanding: [],     // [{ until, fn }] effects waiting for the player to land
      channel: null,       // spell being charged (e.g. Recall)
      lastHurt: -99999,
      lastHurtTrigger: -99999,
      selfHurtUntil: -1,   // ignore "Get hurt" for our own overcharge damage
      lastUse: -99999,
      groundUseTick: -99999, // last time a shovel/hoe was used on a ground block
      airborne: false, peakY: 0,
      lastCast: -99999,
      news: [], newsDue: false, newsAt: -99999, warnUntil: -1, onBar: "",   // messages (notify.js)
      ult: 0,              // 0.13.0: ultimate meter, 0 to 100 (see ultimate.js; ultimates are off since 0.17.1)
      lastKill: -99999, killCastAt: -99999, lowArmed: true,   // 0.22.0 armor triggers: Kill a mob cooldown, Low health ready to fire
      seals: [],           // seals in effect (refreshed every second)
      // Runebound
      lastCombat: -99999,  // last melee hit or hit taken (resources that fade out of combat)
      combo: 0, comboAt: -99999,   // Fighter: melee hits in a row (each within COMBO_WINDOW ticks of the last)
      lastTech: -99999,    // Fighter: when the last technique was paid for (a quick second one costs 1 less)
      hold: null,          // a caster's right-click hold: { start, sneak, typeId, slowed, done }
      tapPending: null,    // a right-click waiting a tick to see whether it turns into a hold
      firstStartAsked: 0,  // tick the first-start screen was last shown
      savedItems: [],      // items a Soulbound seal saved, waiting for the respawn
    };
    states.set(player.id, s);
  }
  return s;
}

/** Drop a player's state when they leave. */
export function forget(playerId) { states.delete(playerId); }
