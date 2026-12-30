# The scroll rework: main and sub scrolls, four kinds, new weapons, new pictures

Design talk with John on December 29, 2026. **All three zips are built** ("Yes, go ahead", December 29). What's in each zip is at the bottom. The four kinds are in 0.53.0, main and sub scrolls for the Mage in 0.54.0, the new weapons with Hold and the new scrolls in 0.55.0. [notes/0.53.0.md](../notes/0.53.0.md), [notes/0.54.0.md](../notes/0.54.0.md) and [notes/0.55.0.md](../notes/0.55.0.md) say how they work and are right where they differ from this page. Main and sub scrolls for the other nine classes: built on December 30 (0.62.0), after he liked the Mage's.

How to read it:
- **[John]** he decided it. His words are in quotes.
- **[idea]** we suggested it and he hasn't confirmed it. Ask him before you build it.

Keep this page up to date after each decision. [BACKLOG.md](../../BACKLOG.md) only has a short row for each part and points here.

## Why

Before 0.53.0 a weapon had a few triggers (right-click, crouch + right-click, hit a mob, and Hold on some) with 8 slots each. Every scroll on a trigger went off in order, at full strength and full price. For the buttons that's still so, except for the Mage since 0.54.0. John, after playing:

> using more than 1 scroll made it feel clanky and would just drain your bar too quickly. It soon became a "One scroll per action"

So with 30 scrolls per class, he used about 3 per weapon. On "Hit a mob" it was worse: "it sucks always using mana (and sometimes alot) whenever you swing".

## The design in short

| Kind | Look | Goes on | Goes off | Pays with |
| --- | --- | --- | --- | --- |
| **Active** | Loose sheet, red wax seal | Weapon only | When you press a button | The class's bar. Main and sub scrolls live here |
| **Hybrid** | Loose sheet, small steel shield | Weapon or armor | A button on the weapon, or armor's triggers | The class's bar on a button, its own charge on armor |
| **Strike** | Sealed shut, round label | Weapon | By itself, every few hits | Hits, never mana |
| **Guard** | Sealed shut, shield label | Armor | By itself: you get hurt, land, kill a mob or are low on health | Its own charge, never mana |

So the whole bar is for the scrolls you press. A loose sheet is something you press. A sealed scroll goes off by itself. A shield always means armor.

## Main and sub scrolls (Active)

- **[John]** The first scroll on a button is the main one, the ones after it are subs: "make the first spell of a "action" like right click be considered the "main" scroll and then every other scroll after be the "sub" scroll and change their behavior".
- **[John]** Subs are smaller copies. He saw these rules with the example below and said "yes it feels better":
  - The main scroll has full power and full price.
  - A sub is a small copy at half power and half price. It goes off where the main one lands.
  - A buff as a sub lasts half as long instead, and reaches you and your party near that spot.
  - A buff as the main one is full. An attack behind it goes off around you.
  - Bard songs don't change.
  - A rune still changes the scroll after it, and costs its share of that scroll's price.

Example, a Mage's right-click, before the wand's 10% discount:

| On the button | Role | Today | New |
| --- | --- | --- | --- |
| Homing + Fireball | Main | 24 + 40% = 34 mana | 34 |
| Widen + Frost Nova | Sub | 20 + 50% = 30 | 15 |
| Arcane Shield | Sub | 20 | 10 |
| **Total** | | **84** | **59** |

- **[John]** At most four scrolls on a button, one main and three subs ("All good", to six points on December 29).
- **[John]** Classes with a small bar, like the Fighter's 4 actions, pay for a sub with a slightly slower refill, not a whole action, the way their runes already do ("All good").
- **[idea]** The On Hit rune makes the next sub full strength when the main one hits. Built that way.
- **[John]** The Mage gets it first, so he can feel it before the other nine ("Yes, go ahead"). Built in 0.54.0. He played one on December 30: "The mage spells feel alot better yes". **So the other nine get it too:** "You can start on all the other classes too". Every class has it now.
- **[idea]** What we chose for the nine classes, while John was away ("dont ask me for my opinion"). He can change any of it:
  - **Fighter:** a sub takes no action. It makes the actions you used come back slower, by half of what the scroll would cost alone: 1.5 seconds for each of its actions.
  - **Necromancer:** a sub costs half, in half souls. What it raises is as strong as ever and stays 30 seconds, not 60.
  - **Summoner:** a minion called by a sub comes up where the main scroll lands with half the health and damage, and locks half the mana. The manta carries you for 30 seconds.
  - **Bard:** a song is never a main scroll or a sub. It starts whole beside the others and doesn't count toward the four. The Finale as a sub needs 15 Inspiration, does half as much and uses up half your bar.
  - **Rogue:** a finisher as a sub counts all your points, does half the damage and leaves you half of them. Shadow Strike and Shadow Chain take you to the mob the main scroll hit.
  - **Ranger:** a trap, net or bolt goes off where the main scroll hit, with no second arrow. Eagle Eye changes 2 arrows, Venom Tips 3.
  - **Finishing blows** (Felling Blow, Reaper's Due) end a mob under 15% of its health, not 30%.
  - **What a sub waits for** (a fresh kill, a bleeding or poisoned mob, combo points) counts when it goes off, so the main scroll can bring it about: Bone Spear, then Raise Dead on what it killed. If there's nothing for it to do, you get its price back.

## The four kinds (built, 0.53.0)

- **[John]** Scrolls are made for a place. It's his idea, instead of cheaper prices on some triggers: "specialized scrolls for the every hit and armor ones". He named offensive, defensive and hybrid, and "the names can change too". We proposed the name Strike and he uses it.
- **[John]** This ends "Any trigger" (his choice of December 24, version 0.24.1). That freedom is "not even used/used very little".
- **[John]** The Ranger's "Arrow hits a mob" is the bow's Strike spot ("this is good").
- **[John]** Scrolls already on your gear that no longer fit go back to your bag, so nobody loses one ("this is good").

### Strike scrolls

- **[John]** They pay in hits, not mana: "pay In hits works well". A Strike scroll charges as you swing and goes off by itself every few hits. Stronger ones need more hits.
- **[John]** He asked if they'd be too close to imbue seals. The answer he agreed to: a seal puts an element on every hit for 10 seconds, when you choose. A Strike scroll is a class trick with no element, always on.
- **[John]** At most two per weapon ("All good").
- **[idea]** Tricks: every 4th hit a Vanguard staggers the mob, a Cleric heals the most hurt party member, a Necromancer's risen all jump on that mob.
- **[John]** Every class gets at least three, so 14 new ones have to be made ("All good"). By the kinds we suggest: the Mage needs three, the Vanguard, Cleric, Bard and Summoner two each, the Barbarian, Rogue and Necromancer one each. The Fighter has four and the Ranger three. Built in 0.55.0: he saw the pictures with a line on each, and picked new ones for Shard Burst and Crow's Call ("1,3"). Names, effects and numbers are ours.

### Guard scrolls

Before 0.53.0 a scroll on armor took its full price from your bar each time its trigger happened, and did nothing if you couldn't pay. That was the same drain as on the sword.

- **[John]** No mana. Each one charges from its own trigger, and stronger scrolls need more ("I like that"). The numbers below are an **[idea]**:

| Trigger | Goes off |
| --- | --- |
| Get hurt | After you lost a set number of hearts, like 5. Hearts and not hits, or standing in fire would charge it in seconds |
| Kill a mob | Every few kills |
| Land | On a big fall, then it needs about 10 seconds |
| Low health | Once, then only again after you healed above half |

- **[John]** A Hybrid scroll costs mana on a button, and charges like this on armor.
- **[John]** Main and sub work on armor too: the later scrolls on a trigger are weaker and need less extra charge ("All good").

### Five new Guard scrolls

**[John]** A scroll does something, a seal is always on or adds a power to your hits ("Yes, good split"). So five armor seals from the content plan become Guard scrolls:

| Scroll | What it does | When it goes off |
| --- | --- | --- |
| Rebuke | Pushes back every mob within 3 blocks | Get hurt |
| Slipstream | Speed II for 3 seconds | Get hurt |
| Last Light | Heals 4 hearts | Low health |
| Cinderproof | Fire Resistance for 10 seconds | You catch fire |
| Gillstone | You breathe under water for 30 seconds | You dive |

- **[John]** Every class can use these five. Cinderproof goes off when you catch fire, Gillstone when you dive ("All good"). Built in 0.55.0: Cinderproof sits on Get hurt and Gillstone on Land, because the Arcane Table has room for four armor triggers.
- Their levels and charges are ours: [notes/0.55.0.md](../notes/0.55.0.md).

### Runes on Strike and Guard scrolls

- **[John]** A rune costs its usual share, but in charge instead of mana ("Good"). Widen (+50%) turns every 4 hits into every 6, and 5 hearts into 7 and a half.
- **[idea]** Land and Low health don't count anything up, so a rune there makes the wait longer instead.

### Which scroll is which kind

- Every scroll's file has its `kind` since 0.53.0. The ones we're least sure of are listed in [notes/0.53.0.md](../notes/0.53.0.md).
- **[idea]** The Mage's 30 are sorted in [kinds_mage.md](../../art_scripts/scroll_redesign/kinds_mage.md): 22 Active, 5 Hybrid, 3 Guard, 0 Strike. John saw the sheet and asked for no changes of kind. The least sure ones are marked there. The other classes have a page like it there.

## Hold on every class weapon (built, 0.55.0)

Before 0.55.0 only the five caster weapons had Hold, and the Ranger's bow has Overdraw, which is close to it.

- **[John]** Every class gets it: "we also need to refine the "hold to cast" and put it on every classes weapon. its just good to have another possible action".
- **[John]** We make our own weapons for that: "we should just make custom weapons for each".
- **[John]** Vanilla swords, axes and the mace still take scrolls, but have no Hold slot: "make a special exception and remove the hold to cast action on it" for the mace, then "Same exception" for swords and axes. So a diamond sword from a chest stays useful, and nobody has to test whether Minecraft reports a held button on vanilla weapons.
- **[idea]** Holding casts a charged version of the main scroll, about 50% stronger for the same price. Built that way, on caster weapons too.
- **[John]** The relic melee weapons have it too ("Yes, add Hold", 0.57.0). Strawjack's Pitchfork doesn't until its jab is tried in Minecraft: a use time may change it.
- **[idea]** Melee classes keep their full speed while they hold. Casters still slow down.
- He was asked what bothers him about Hold today, and hasn't answered.

### New weapon lines, wood to netherite

- **Vanguard: hammers.**
  - **[John]** "yes hammers", because "a mace isn't really a easy weapon to get". The mace stays a Vanguard weapon.
  - **[John]** Falling adds damage like the mace, with a limit: "add it as a normal thing, just add a cap to it to make it different from the mace".
  - **[idea]** Both hands, about 0.9 seconds between hits, more damage than a sword of the same material, and a shove back.
  - **[John]** Its shape: a beak and a spike, from wood to netherite. "for the beak hammer, wood to netherite, its good".
- **Fighter: a long, curved sabre.**
  - **[John]** "make it a one handed weapon". He picked the curved sabre in polished steel, then the long blade ("1 looks good"), because the shorter one "looks like another dagger".
- **Barbarian: a great crescent axe.**
  - **[John]** "also make it a one handed weapon". He picked the double axe, "more imposing", with a huge left blade and a small one behind it ("1 looks great").
- **[John]** The sabre and the axe each get their own swing: "make them have their animations too on both the sabre and the double axe". He picked them from moving previews ("3,2"): a smaller slash for the sabre, in 0.35 seconds ("make it 0.35", because Minecraft's sword takes about 0.3), and a heavy chop for the axe, "slighty quicker" (about 0.65 seconds in place of 0.85).
- **[John]** In first person they're turned like Minecraft's own sword, not flat to the screen. The wand, sceptre, staff and daggers got the same in 0.54.0. The guitar keeps its old hold. The scythe followed in 0.55.0 ("it looks a little flat on the screen"), at Minecraft's exact angle ("2").
- **[John]** They have to look at home next to Minecraft's own: "compare them to a iron sword and a iron axe".
- **Rogue:** the daggers are already ours and only needed Hold switched on (0.55.0).

## Pictures

- **[John]** All 300 get redrawn: "the scroll base item looks bad, so every scroll item looks bad. we need to redesign the base and every item."
- **[John]** The shape says how it's used: "I like the idea that loose sheets are spells that are bound to a action like L2 and that sealed shut scrolls are armor/strike scrolls". The four marks: "It's clear enough".
- **[John]** The pictures follow fixed rules, "to make sure they stay clean". 275 of the 300 old ones broke them.
- Rules, scripts and finished pictures: [art_scripts/scroll_redesign/](../../art_scripts/scroll_redesign/). Start with STYLE.md there. All 300 are finished.
- **[John]** They're in the add-on since 0.48.2 ("Put them in now"). Since 0.53.0 the shape, the seal and the shield say where a scroll goes.

To draw a class: write `pictures/<class>.txt` (id, kind, 9 rows of 10 letters per scroll), then run `python3 draw_class.py <class> OUT` in that folder. It stops at any picture that breaks a rule. `check_all.py` does all ten classes. How to put a changed picture in the add-on: [notes/0.48.2.md](../notes/0.48.2.md). `ranking.tsv` lists the old pictures, the most cluttered first.

## What the player reads

- Every scroll and its Grimoire page say the kind, where it goes and what sets it off (0.53.0, `engine/facts.js`).
- **[idea]** One Grimoire page that shows the four kinds with their pictures.
- **[John]** Creative menu: one group per class and kind. "all the active scroll for summoner are in one category, all the Guard scrolls for summoner are in another category". 39 groups in 0.53.0. Since 0.55.0 the Mage has Strike scrolls too, and there's a group for the Guard scrolls of every class.

## Still open: ask John

1. The ideas above, before the step that needs each one.
2. What bothers him about Hold today.
3. What a rune costs on Land and Low health, where nothing counts up. Built with our idea: a longer wait.
4. The crossbow's Special bolt: we'd count it as a button, so Active and Hybrid. Nobody asked him.
5. The kinds we're least sure of (listed in notes/0.53.0.md). The first 300 together: 201 Active, 44 Guard, 38 Hybrid, 17 Strike. 0.55.0 added 14 Strike and five Guard.

## The build order

**[John]** "Yes, go ahead": three zips, so he can try each part. They start after the zips for armor (0.50.0) and seals. He sees the pictures of the new weapons and scrolls before they go in.

1. **The four kinds: built, 0.53.0.** Parts A and B below. Each scroll only goes where its picture says, Strike pays in hits, Guard charges by itself, and the creative menu gets its groups.
2. **Main and sub scrolls: built for the Mage in 0.54.0, for the other nine classes in 0.62.0.** Part C.
3. **New weapons and scrolls: built, 0.55.0.** Part D, hammers, sabres and crescent axes with Hold, and the 14 Strike and five Guard scrolls.

What to change in the code. Paths start at behavior_pack/scripts/.

**A. The kinds and the creative groups. Built.**
- Give every skill in content/spells/ a `kind`. It replaces `armor: true`.
- engine/config.js: HAND_ACTIONS, HOLD_ACTION, BOW_ACTIONS, CROSSBOW_ACTIONS and ARMOR_ACTIONS say which kinds each trigger takes.
- engine/gear_edit.js `fitsGear` only knows weapon or armor. It has to know the trigger. Its callers: engine/arcane_table.js (`refusal`) and engine/weapon_screen.js (gone since 0.61.0: its rules are in gear_edit.js).
- engine/gear.js: when a saved loadout is read, a scroll that no longer fits goes to `orphans`. `returnGearOrphans` already gives those back.
- engine/facts.js for the "Goes on" line, which the lore and the Grimoire share. behavior_pack/item_catalog/crafting_item_catalog.json and the .lang files for the groups.
- Tests: t_kinds.mjs, and tools/anywhere.mjs for tests that put a skill on any trigger. Also t_hitmob, t_armor, t_table, t_lore, t_rb, t_scrolls026 to 028.

**B. Strike and Guard scrolls charge. Built.**
- events/melee.js (`hit_mob`) and events/bow.js (`arrow_hit`) count the hits. The armor triggers: events/damage.js (`hurt`, `low_hp`), events/life.js (`kill`), events/loops.js (`land`, and `rearmLowHealth`: today that's at 4 hearts).
- engine/cast.js `castSteps` still takes a price for armor and for swings (`sure`). These scrolls skip it. A chain with a Hybrid in it pays on a button and not on armor.
- How to add a scroll is in [docs/README.md](../README.md).
- Tests: t_hitmob, t_hits, t_ranger, t_armor, and a line for each new scroll in t_spells.

**C. Main and sub scrolls. Built** for the Mage in 0.54.0, for every class in 0.62.0 (t_subs2.mjs tries each scroll alone and as a sub).
- engine/cast.js: `runChain` casts the steps in order, `castSpell` casts one. A flow rune can already move the rest of the chain to where a skill hit (`continueFrom`).
- engine/runes.js `chainPrice` works out the price, and engine/gear_edit.js `priceOf` shows it at the table.
- Every skill needs an answer to "what am I as a sub?". They all have one: cast.js `subMod` halves things, and a scroll's own file says the rest with `sub`, `subText` and `subAt` (page_text.js).
- Tests: t_subs, t_subs2, t_runes, t_runes2, t_spells, t_rb.

**D. The weapon lines and Hold. Built.** This was the plan; what was made is in notes/0.55.0.md.
- engine/classes.js: `isCasterWeapon` is only used for Hold, so turn it into "has Hold". Leave the `caster` flag in CLASS alone: runes use it. `weaponClassOf` finds the class from the end of the item's id (`_sword`, `_axe`), so the new ids need a line there.
- engine/gear.js `actionsOf` adds the Hold slot. events/right_click.js holds the start, the slowdown and the release.
- Items need `minecraft:use_modifiers`, like the wands. The daggers don't have it yet.
- The hammer's fall bonus is new code, with a cap.
- Models, recipes, names: 0.21.0 and 0.45.0 in docs/notes/.
- Tests: t_hold, t_vang, t_barb, t_rogue, t_dagtiers, t_table.

After each zip: `sh tools/runall.sh`, a note in docs/notes/, and the row in BACKLOG.md. The tests run in a copy of the game's rules, not in Minecraft, so John's own try decides.
