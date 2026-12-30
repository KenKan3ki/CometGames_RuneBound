#!/bin/sh
# Rebuilds resource_pack/ui/spellbook_form.json from tools/ui_base/spellbook_form.json (the base layout, bigger.py and
# nav015.py already applied), the stats screen and the Grimoire's page (grimoire_pages.py). Run from tools/: sh build_ui.sh
set -e
OUT=../resource_pack/ui/spellbook_form.json
python3 stats_screen.py ui_base/spellbook_form.json
python3 grimoire_pages.py ui_base/spellbook_form.json
python3 scale_ui.py ui_base/spellbook_form.json $OUT
python3 fix_stacks.py $OUT | tail -1
