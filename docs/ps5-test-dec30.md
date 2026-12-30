# What John saw in game on Dec 30, 2026 (PS5, test pack 1.0.8 = Runebound 0.64.0)
John's words are in quotes; "likely" is our reading of the code or of still frames, not proven in game.
What each number means: test_pack/README.md. His photos and videos are not in this repo. What was done about it: notes/0.66.0.md.

## Results page
1 Fishing works: 20/20 wrong 0, 20/5/6/5 far 1.1 late 0:0 dip 20/20 nobag 0 by 0/38/38/38 16/3/1
2 Pouch not finished: file old read 1 fresh 1 live ? write ? use ev+kept cancel ev+kept crouch ev+kept drop 1 rejoin 1 ?
3 Hold on a sabre works. 4 Hammer works: ground 0.0 x3, falling 5.5,6.4,5.5,6.4,7.0 damage 10,10,10,24,25,24,25,25 top 7.0 landed-first 1
5 Sky Manta problem: came casts 2 up 2 far 13 on 8s off at -1 drop 0.00/tick hurt 1 away 1 steer 1 pad (fall damage: fixed in 0.65.1)
6 Summon modes problem: sight 4 after-switch 6 (last 165t) what-I-hit 0 other 59 standby 0 (last 0t) moved 0.0
7 All summons problem: hits wolf 6 wisp 0 golem 6 imp 0 sprite 0 guardian 0 sentinel 0 toad 0 raven 1 beetle 10 treant 6 dragon 9; looked wrong Wisp, Frost Sprite, Rune Sentinel, Bog Toad, Spirit Dragon, Ranger's hawk; hawk 28>84 of 84 won with 84, after rejoin 84
8 Arcane Table problem: 5 presses seen, looks 0 pad. 9 Kitchen and desk works
10 New scroll models problem: 14 shown; no model Bear Trap
11 Tollshell problem: hit 5 hit-back 55 died 1 looks 0. 12 Fathom works. 13 Shipwreck Tools work
14 Trinkets problem: star 1 bar 1 | up 5.8 top 1 in 1.4s pulls 1 smooth 0 | see 1 drown 0 back 1 jump 0
15 Star Compass problem: turn 15 walk 1 bar 16 use 1 | points 1 arm-still 0 name-pops 0 spins 1 | swaps 8/s in bag 0-1 pad
16 Armor problem: maps 0 atlas ? | speed after 10.4s gaps 0 gone after 1.6s smooth 1 | weakness 1 seen 1 hits 10.3>7.1 no: craft
17 New seals work

## Summons
- "The summons dont stop their aggression when switching between modes, they only stop when the thing is dead."
- "the hawks dive doesnt work, he just stays in his dive animation and never gets any closer to the mob, the spirit dragon, the hawk, the spirit, and all other flying mobs have the same defect that the crow once had (check with claude code and it will help you)"
- "the other summons attacks either missed (le the wisp and the sentinel where if it aimed at a block (grass or tree) the bullet would "die" (i can hear when the bullet entity dies which should also be fixed) and sometimes the summoned bullet would just die there since it spawned too low to the ground."

## Animations: Tollshell
- 12:30: "when hits down, the model shrinks, then goes back up to full size while the bell is still in its going down animation, then it keeps shrinking and going full size rigtht after again and again". After a hit it also hides, and the empty bell then hangs in the air for over a second, drops, and lifts empty again.
- Likely cause, fits every frame: (a) a plain key followed by a {"post", "lerp_mode": "catmullrom"} key with no "pre" runs to the bone's normal value (scale 1, position 0), then snaps; (b) after a channel's last catmullrom key the value falls to 0 until the clip or its state ends. Likely fix: a plain key at the clip's end, and "pre" equal to "post" after a plain key.
- tools/check_smooth_keys.py lists every clip written so: 26 in 0.65.1, hawk.attack among them, plus the Tollshell's.

## Arcane Table (photos and videos)
- "Use" and "Crouch + use" above the circle are always drawn, over the chosen row's name; the rest is right. Likely: the only labels with three conditions joined by "and" (tools/arcane/arcane_ui.py names()); one or two work. Likely fix: brackets, ((a and b) and c). Look for other three-part conditions in ui/.
- "The menu still gets fully redrawn when picking up a item, but when clicking triangle (quick put item) it doesnt do that." In his video all that's drawn from slot 50's name codes goes away for a moment when a scroll is picked up or put down; pictures in slots stay. Guess: #hover_text is empty while the cursor's item changes.
- "The selecting item in your bag doesnt always work too": in the other video the Bow is pressed again and again, its picture flies to the bag and back, the Iron Helmet stays chosen for about 7 seconds. Cause not looked for.

## Recipe lists (photo)
"The left side should be a scroll and not arrows. The crafting table doesnt use arrows for pages". "Same for the kitchen counter". The desk shows 28 a page on 9 pages, and each recipe shown takes a slot of the block, which has far fewer slots than recipes: solve that first.

## Phone run
12:49: "I wont do the phone right now, just add it to the backlog if its still pertinent": it is, for touch and the small screen.

## Test pack 1.1.0 (Runebound 0.66.0), 15:44
- **Works:** the armor recipes, summon modes, the flying summons, the Tollshell, the Bear Trap (at a shot halfway up; straight up is kept for the imbue seal), the pouch by button.
- **Summons that hit:** all twelve hurt something. The Bog Toad, Spirit Dragon and Storm Raven looked wrong to him.
- **Star Compass:** it points right and the arm stays still. "Just fix how its held", "And you cant really see it in 1st person": fixed in 0.69.0.
- **Vine Hook:** up 6.1 blocks in 0.9 s, not smooth. He then asked for "kinda like spiderman swinging".
- **Seven bags:** six took one charm by hand, the pouch of 1.0.8 took none.
- **Arcane Table, Kitchen Counter, Scribing Desk:** empty, a fault of 0.66.0, fixed in 0.67.0.

## Test pack 1.1.3 (Runebound 0.67.0), 17:23: all four work
- **Rope swing:** way A smooth and better, way B not. A is the Vine Hook of 0.69.0.
- **Arcane Table, Kitchen Counter and Scribing Desk** work again.
- **Pouch filled by hand:** exactly three go in, and charges and bars are kept.
