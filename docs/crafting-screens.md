# A block with slots that looks like the game's furnace: numbers and textures
Written by the food thread for the Kitchen Counter (0.31.0). Not tried in Minecraft yet. Code: tool/kitchen_ui.py (writes ui/kitchen.json and its lines in ui/data_driven_container_screen.json), scripts/food/counter.js, preview tool/kitchen_show.py.

**Sharing the hook file.** Call `kitchen_ui.hook(ui_folder, "Your Title", "your_ns.tv", "your_ns.phone")`: it adds two lines for your container title and keeps the others. Write your own ui/<name>.json and add it to _ui_defs.json. Whichever installer runs second must not rewrite data_driven_container_screen.json from nothing.

**TV and computer** ($desktop_screen, from furnace_screen.json): horizontal stack, page 146x166, common.center_fold 4, counter 176x166, toolbar_anchor (0 wide, inherit_max_sibling_height) with an 84x20 toolbar on top right. Tabs 25x27 above the page (common_tabs.tab_top, 23 stick out), icons 16x16. Page: title right aligned at y 9 (width - 46), button 27x15 at right -9, y 7; grid at (10, 26), 7 slots of 18 in a row; text at y 122. Counter: title y 5, arrow 22x15 at (77, 35), result slot 26 at (108, 30), "Inventory" and the bag are common.inventory_panel_bottom_half_with_label and common.hotbar_grid_template.

**Phone** ($pocket_screen, from furnace_screen_pocket.json; John's phone is 511x235 units): tabs 35x29 left (common_tabs.pocket_left_tab_v2), your bag is the bottom tab, page fills, fold 4, right half 50% - 31, close tab right, common.pocket_hotbar_panel 260x36 below. Slots 28 (items 24), result slot 32. Page: title (8, 10), grid (8, 28), 7 in a row.

**Textures** (the game's, by path, never packed): dialog_background_opaque, background_panel, recipe_back_panel, cell_image, cell_image_normal / _red / _darkgrey, furnace_toggle_on / _off, arrow_inactive / _active, lock, square_image_border_white, category_icon_food, inventory_icon. Ours: spell_ui/kitchen/veil (makes a picture pale), lack (red).

**A press that reaches the script** is a quick move (button.container_auto_place) on a slot holding a marked picture: see "press" in kitchen_ui.py and playerInventoryItemChange in counter.js. Needs one free bag slot. Tested by others on phone touch and mouse, not on a controller. Tabs that only change your own screen are radio toggles with $toggle_binding_type "none".

**Since 0.66.0** the list scrolls: `scroller()` and `rows()` in tools/food/kitchen_ui.py, no pages, no arrows, tabs and button without a slot (notes/0.66.0.md, Part 2b). The page's numbers above are older. Preview: tools/food/screen_show.py, it draws the ui file itself.

**Since 0.40.0** the counter copies the crafting table, not the furnace: no flame, arrow_large at (82, 37) on TV, slots at x 37 and 55, y 26 and 44, result at (113, 31), craft_toggle_on / _off, no text under the page. The result is a picture you press. Details: README.md, 0.40.0, and HANDOFF.md.

**Variables (0.43.1):** a number on a picture (common.stack_count_label) needs `"$stack_count_required": true` on the panel around it, next to `$item_collection_name`, never on the label itself. The game reads "ignored" before a control's own variables. Templates that do it right: ghost and result in ui/kitchen.json. tools/check_vars.py finds the mistake.
