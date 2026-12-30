#!/bin/sh
# Copies the add-on's scripts into a scratch folder next to the @minecraft mocks and runs a .mjs from tools/ there.
# Usage: sh run_node.sh <script.mjs> [args...]
# RB_TMP=/tmp/other sh run_node.sh ... uses another scratch folder, so several tests can run at the same time.
T=${RB_TMP:-/tmp/rb_node}; rm -rf "$T"; mkdir -p "$T"
cp -r "$(dirname "$0")/node_modules" "$T/"; cp -r "$(dirname "$0")/../behavior_pack/scripts" "$T/s"
cp "$(dirname "$0")"/*.mjs "$T/"
RB_GAMEDATA="$(cd "$(dirname "$0")" && pwd)/gamedata/game.json"; export RB_GAMEDATA
RB_ITEMS="$(cd "$(dirname "$0")/../behavior_pack/items" && pwd)"; export RB_ITEMS   # for tests that read the item files
S="$1"; shift; cd "$T" && node "$S" "$@"
