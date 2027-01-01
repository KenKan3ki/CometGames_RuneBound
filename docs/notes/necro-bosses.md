# Necromancer against bosses (branch `necro-bosses`, in progress)
John, December 31: "do 2 and 3, also, make it so, if its not already done, that the necromancers summons kills count as your own and that you can raise them as your dead". (2, tougher bosses, is the branch `tougher-bosses`. 3 is this one: souls from hitting a boss, and Raise Dead with no body near.)

## Left to do
1. A risen's kill counts as yours everywhere (events/life.js).
2. Hits on a boss give souls (engine/necro.js).
3. Raise Dead with no body near digs up a skeleton.
4. Texts: class_guide.js, raise_dead.js, resource comment in classes.js. Tests in tools/t_necro.mjs.
5. Join with `tougher-bosses`, time the Necromancer again, then release: next free version, HANDOFF.md, BACKLOG.md, docs/README.md, zip (tools/pack.py), shared src.

## What already worked before this (read in the code of 0.74.2)
A risen's kill already gave you its XP, 2 souls within 16 blocks (1 farther away), the seals (Toll, Trophy, Huntsman, Gleaner), more time on an imbue seal, Worn Scrolls and the sigils. You could already raise what a risen killed, for 10 seconds within 16 blocks, with Raise Dead and Raise Champion.
What a risen's kill left out: scrolls on Kill a mob, skills that need a fresh kill (Feast...), and the Mana Crystal a strong mob can drop.
