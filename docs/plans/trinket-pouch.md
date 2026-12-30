# Trinket Pouch: why no charm goes in, and the test that settles it
> Newer: settled. On his PS5 (test pack 1.1.3, Dec 30, 17:23) three trinkets went in and out by hand, with their charges, once each one was a storage item itself. The pouch is in since 0.69.0: notes/0.69.0.md. What follows is how we got there.
John, 13:07 Dec 30 (PS5, test pack 1.0.8): "For the trinket bag, i couldnt put any trinkets inside of it." Nothing about the pouch is in 0.66.0. The bags are in the test pack since 1.1.0 (test_pack/).

## What the video shows (stills only)
- **He is trying.** The Red Charm (a goblet) is drawn over the pouch in slot 1, on the green highlight: it's in the cursor, held above the pouch. The other two charms lie in slots 2 and 3. The stills don't show the button press.
- The game knows it's a bundle and sees it empty: "Can hold a mixed stack of items" only shows then (ui/gameplay_common.json, `#is_selected_bundle_empty`).
- **The bar is wrong for an empty bundle.** By that file the bar says "Empty", over a blue fill cut to how full it is. His is solid blue with no word. So the screen's idea of the weight looks broken. (Likely; the vanilla bundle beside it will tell.)

## Likely cause
**The screen and the scripts don't agree on the pouch's limits.** `fresh 1`: a script put a charm into a new pouch, and the script API says it throws when a rule (allowed items, weight, nesting) is broken. So by the rules one charm fits; only the inventory screen refuses.
Our pouch differs from Mojang's bundle.json in four values. In order of suspicion:
1. **`max_slots: 3`** (Mojang 64). Mojang's own text for this field reads "The maximum allowed weight of the sum of all contained items". If the screen uses it that way, a charm of 16 is over 3.
2. **`allowed_items`** (Mojang has only `banned_items`).
3. **`allow_nested_storage_items: false`** (Mojang true). Our charms carry `storage_weight_modifier`, which Mojang only puts on bundles, so the screen may take them for bundles.
4. **`num_viewable_slots: 3`** (Mojang 12). Least likely.
   (Ours also has no `storage_weight_modifier` of its own. Mojang documents it as what the bag weighs inside another bag, so it is not on the list; Bag F shows it if A to E all work.)
- **Or the charm:** the Bedrock Wiki calls the modifier "additional weight", and an item that doesn't stack weighs 64. 64 + 16 = 80 would never fit. The script's success speaks against it, but the test reads the number.
- **Not it:** file format (1.21.130 is above the 1.21.110 that Mojang's docs ask for), the experiment switch (none needed since 1.21.110), our ui files (none touches the bundle), a locked item (the test locks nothing).
- I found no Mojang bug report about this.

## The test (about 2 minutes, replaces today's pouch steps)
### Part 0: the script alone, before he does anything
For each pouch and charm below, write to the results line: `charm.weight`, `box.weight`, `box.containerRules`, and what `box.setItem(0, charm)` does (`ok`, or the error's `reason`). All of it is in @minecraft/server 2.4.0 and later. `charm.weight` 16, 64 or 80 settles the charm question by itself.

### Part 1: one try on the bag screen
Seven bags in the hotbar and seven Red Charms in the bag (today's charm: doesn't stack, modifier 16). "Try to put one charm into each bag." The script looks inside all of them every 4 ticks and ticks off the ones that took it, so he presses nothing else.

| Slot | Item | Differs from Mojang's bundle by |
|---|---|---|
| 1 | `minecraft:bundle` | nothing, it's the real one |
| 2 | Bag A | only the id: every component as in bundle.json |
| 3 | Bag B | A with `max_slots: 3` |
| 4 | Bag C | A with `allowed_items`: the charms |
| 5 | Bag D | A with `allow_nested_storage_items: false` |
| 6 | Bag E | A with `num_viewable_slots: 3` |
| 7 | Bag F | today's pouch, all four at once |
| 9 | the test book | |

Give each a dyed vanilla bundle picture (red, blue, green...) and its letter in the name, so he can tell them apart. Then one question: "Look at the brown bundle and at Bag F while they're empty. Does the bar at the bottom look the same?"

**Only if slot 1 and Bag A both refuse the charm:** give a plain charm (no modifier, weighs 64), one that stacks to 16 (weighs 4) and a dirt block, to put in slot 1.

| What takes the charm | Then |
|---|---|
| 1 and A to E, not F | two of our values together: use A, and let the script keep the other rules |
| all but one of B, C, D, E (and F) | that value is the cause. Leave it at Mojang's |
| 1, but none of ours | the screen can't fill bundles that aren't Mojang's: part 2 is the way |
| not even 1, but dirt goes in | the charm: see which of the three plain ones fits |
| nothing, dirt neither | the controller or another add-on screen, not the pouch |

If B is the cause: `max_slots: 64`, and the script gives back a fourth trinket. If C is: no list, and the script gives back what isn't a trinket.

### Part 2: the way round, no dragging (do it whatever part 1 says)
A script moves the trinket. His results support the start of it: a script can fill a new pouch, and right-click and crouch + right-click reach the scripts.
1. He gets a pouch in the hand and three charms with a number each (dynamic property) in the bag. "Crouch and right-click three times": each press moves one charm in. The script never edits the pouch he holds: it **builds a new pouch** with everything inside, puts that in the slot, and only then takes the charm out of the bag.
2. A second later, read the pouch in the bag again: three charms, the same numbers. This is the `write` we never got.
3. "Right-click twice", once left alone and once cancelled. Does the full pouch drop anything? Today's `kept` was true of an empty one.
4. Throw it, pick it up, read again. Leave, come back, read again.
5. "Crouch and right-click" with a full pouch: one charm comes back out, with its number.
- **Bag G, the safe one, same five steps:** a plain item with no bundle parts, that keeps `[{id, name, charge}, ...]` as text in a dynamic property on itself. No limits to disagree about and nothing to spill. If 2, 3 or 4 fails for the bundle and not for G, build G.
- In Runebound, right-click would open a small menu (three places, and the trinkets in your bag) instead of the crouch press.

### Fix in pouch.js either way
Today a skipped first step still prints `kept`, `drop 1` and `rejoin 1`, all true of an empty pouch. Make `kept` false when `t.d.want` is empty, and print `?` for a step that ran on an empty pouch.

## Files
Mojang: behavior_pack/items/bundle.json and resource_pack/ui/gameplay_common.json (github.com/Mojang/bedrock-samples), the pages for storage_item, storage_weight_limit, storage_weight_modifier and bundle_interaction on learn.microsoft.com, and the @minecraft/server typings (Container.containerRules, Container.weight, ItemStack.weight, ContainerRulesErrorReason). Bedrock Wiki: item components.

```python
# for test_pack/build.py: the bags of part 1, beside today's item() helper
V = dict(storage_item={'max_slots': 64, 'allow_nested_storage_items': True, 'banned_items': ['minecraft:shulker_box', 'minecraft:undyed_shulker_box']},
         storage_weight_limit={'max_weight_limit': 64}, storage_weight_modifier={'weight_in_storage_item': 4}, bundle_interaction={'num_viewable_slots': 12})
ids = [f'rbtest:charm_{k}' for k in CHARMS]
def bag(letter, slots=64, nested=True, view=12, allowed=None):
    s = {**V['storage_item'], 'max_slots': slots, 'allow_nested_storage_items': nested}
    if allowed: s['allowed_items'] = allowed; del s['banned_items']
    item(f'bag_{letter.lower()}', f'Bag {letter}', bundle, **{**V, 'storage_item': s, 'bundle_interaction': {'num_viewable_slots': view}})   # bundle: the letter's own colour
bag('A'); bag('B', slots=3); bag('C', allowed=ids); bag('D', nested=False); bag('E', view=3)   # F stays rbtest:pouch as it is
```
