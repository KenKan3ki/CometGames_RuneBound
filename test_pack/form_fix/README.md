# A safer server_form.json for Runebound (from 0.64.0's, for whoever owns src)
**Merge:** copy server_form.json over resource_pack/ui/server_form.json if that file is still 0.64.0's. Otherwise change the four `source_property_name` lines and add `"visible": false` to grimoire, cls and stats. Nothing else differs. Look for a test that reads the old lines. **Not tried in Minecraft.**

**What it does:** the three book screens are hidden until the title's first 15 bytes are their own flag, and the plain form shows unless one of them is. If the game can't work a line out, you get the plain form, never everything at once. Before, it was the other way round: "not equal" switched the book screens on and the plain form off.
- `'%.15s' * text` counts bytes (each § is 2), and hud_screen.json cuts its text the same way, which works on John's TV.
- Hidden by default with a view binding on #visible is what Mojang does too: contentPanel and filter_options in storage_management.json (26.70 samples).
- All three flags must stay at the very start of the title and 15 bytes long (config.js BOOK_UI.flags, forms.js, class_screen.js).

**Does Runebound itself have the problem?** By the likely cause, no: its titles and its buttons all start with a § code, never a digit. A page of another add-on called "1. Something" would show it, because this file replaces the screen for every add-on's forms.

**Sure (from the photo of 1.0.7 on the PS5):** the plain form was hidden and the book screens, the class screen, the stats screen and the wide page were all shown. The plain form is shown by default, so its binding did run, and `(#title_text - flag) = #title_text` came out false for "1. Fishing", four times out of four.
**Likely, not proven:** the game reads a text that starts with a digit as a number as soon as it stands in a subtraction ("1. Fishing" becomes 1), so it no longer equals itself. The Bedrock Wiki (JSON UI, Type Conversion) says that arithmetic on a text, addition aside, turns it into a number; it says nothing on texts that only start with one. On the same TV "Runebound tests" and "Test results on this PS5" (with a flag in front) were right, and "1. Fishing" and "2. Trinket pouch" were broken, which fits. The test pack only renamed its pages and doesn't use this file.
