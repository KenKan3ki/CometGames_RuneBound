# Skills on "Hit a mob": where the damage goes, and the fix (content plan thread, Dec 24, 19:30 local)
John's answer to "Should I fix the damage of skills set to 'Hit a mob'?": "Fix it". The held weapons thread makes it in src for 0.22.1. This is only a note.

## Cause
The weapon's hit protects the mob for 10 ticks. castAction(player, "hit_mob") runs from entityHitEntity on that same tick, so SpellCtx.hurt() (engine/api.js)
calls applyDamage on a protected mob: a weaker skill does nothing, a stronger one only the part above the weapon's hit. Same for "arrow_hit" after an arrow.
Known from the wiki's damage rule and the mock game (runesim.mjs), not from a test in the real game.

## What I'd do, and what src does already (read at 19:27)
- Mark the mob as just hit before anything goes off (noteHit in the entityHitEntity handler) and cast with mod.sure, so hits.js takes what the protection swallowed.
- Your ON_HIT in cast.js, noteHit in main.js and onHitCtx do this, for hit_mob, arrow_hit, backstab, Vanish and imbue damage. I'd keep it as it is. No patch from me.
- Real entityHurt order doesn't matter, since noteHit is called by hand. The kill still counts: takeHealth waits for the end of the protection for a killing blow.

## Twin
The copy comes REPEAT_TICKS (12) after the first cast, so past the 10 ticks, and it has sure = true too. That's why Twin alone already landed on "Hit a mob" in 0.22.0.

## Tests
- t_hitmob.mjs (beside this note; copy it into tools/, run: sh run_node.sh t_hitmob.mjs). It hits a mob with a 6 damage weapon hit, sets off each skill on that
  tick, and compares with the skill alone. 0.22.0: 23 skills fail. A copy of src from 19:27: all pass, Twin too, and nothing deals more than it should.
- Also run t_runes.mjs and t_runes2.mjs (they passed on that copy), and the class tests.
- In game: Cleave on "Hit a mob" on a zombie, with and without it: count the hits needed.
- Not covered: Power Shot's 4 extra damage on its own arrow (content/spells/power_shot.js, onMob) has the same cause and isn't cast through arrow_hit.

## Every affected skill in 0.22.0 (weapon hit of 6 damage; 2 damage = 1 heart)
- mage arcane_bolt: alone 5.0, on top of the weapon's hit 0.0
- necromancer bone_spear: alone 6.0, on top of the weapon's hit 0.0
- fighter cleave: alone 6.3, on top of the weapon's hit 0.3
- bard discord: alone 6.0, on top of the weapon's hit 0.0
- barbarian earthshaker: alone 7.0, on top of the weapon's hit 1.0
- vanguard engage_leap: alone 3.0, on top of the weapon's hit 0.0
- rogue eviscerate: alone 11.0, on top of the weapon's hit 5.0
- rogue fan_of_knives: alone 4.0, on top of the weapon's hit 0.0
- fighter finisher: alone 8.8, on top of the weapon's hit 2.8
- mage firebolt: alone 6.0, on top of the weapon's hit 0.0
- mage frost_nova: alone 4.0, on top of the weapon's hit 0.0
- vanguard ground_pound: alone 5.0, on top of the weapon's hit 0.0
- barbarian leap_slam: alone 4.0, on top of the weapon's hit 0.0
- fighter lunge: alone 6.3, on top of the weapon's hit 0.3
- barbarian rend: alone 8.0, on top of the weapon's hit 5.0
- fighter rising_slash: alone 5.0, on top of the weapon's hit 0.0
- cleric sanctuary: alone 32.0, on top of the weapon's hit 28.0
- rogue shadow_strike: alone 4.0, on top of the weapon's hit 0.0
- cleric smite: alone 10.0, on top of the weapon's hit 4.0
- necromancer soul_siphon: alone 4.0, on top of the weapon's hit 0.0
- barbarian throwing_axe: alone 10.0, on top of the weapon's hit 5.0
- rogue venom_slash: alone 2.0, on top of the weapon's hit 0.0
- fighter whirlwind: alone 6.3, on top of the weapon's hit 0.3
