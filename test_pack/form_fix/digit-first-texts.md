# Texts a Runebound screen file subtracts from, and whether they can start with a digit (0.64.0, read from the code, Dec 30)
**Runebound's own scripts: none can.** Every text below is built with a fixed start that isn't a digit.

| Text | Built at | Always starts with |
| --- | --- | --- |
| form title, Grimoire and stats | engine/forms.js:22 | the screen's § flag |
| form title, class screen | engine/class_screen.js:37 | its § flag |
| form buttons | engine/forms.js:23, engine/class_screen.js:38 | a § state code |
| HUD title and subtitle | engine/hud.js:83, 84 | "spellhud=", "spellicon:" |
| action bar (every notify and aim) | engine/notify.js, send() | "!:l", "!:h" or "!:" |
| picture names on the three tables | food/counter.js:109, engine/arcane_table.js:191, skills/scribing_desk.js:111 | § codes (GHOST) |

After the § codes a digit does come first in some: numbers in form cells and picture names. That should be fine, because the text itself starts with §, but no photo shows such a case.

**Texts from elsewhere that can start with a digit, with Runebound on:**
1. **Any other add-on's or server's form called "1. Something":** resource_pack/ui/server_form.json:39, 51, 63, 80. All screens at once, as in the test pack. server_form.json in this folder is meant to stop that.
2. **A title like a countdown, `/title @a title 3`:** resource_pack/ui/hud_screen.json:10 and 25. By the same logic the number itself wouldn't show, and it would be kept as the HUD's text, so the character card could go blank until the HUD is next sent. This one matters for John's own server. A subtitle that starts with a digit: line 20.
3. **An action bar text like "10 coins":** hud_screen.json:3598, 3611, 3626, 3791. The game's own line would hide, and Runebound's news and crosshair lines would both try to show it.
4. **A real item someone renamed to start with a digit, put in a slot of the Kitchen Counter:** resource_pack/ui/kitchen.json:28 and the lines like it. The empty-slot picture could show over it.

2 to 4 are worked out from the same rule, not seen. A cheap way to try 2: `/title @s title 3` in a Runebound world.
**A fix for 1 to 3 that can't go wrong this way:** compare the start of the text with the flag (`('%.15s' * #title_text) = 'flag'`, as in server_form.json here), so "can't tell" means "not ours".
