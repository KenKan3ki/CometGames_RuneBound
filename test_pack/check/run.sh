#!/bin/sh
# Plays the test book in the mock game. Usage: sh run.sh <built pack folder> <mcrpg/tools folder>   (prints only what's wrong, and one line per part)
H="$(cd "$(dirname "$0")" && pwd)"; T=/tmp/rbtest_mock; rm -rf "$T"; mkdir -p "$T"
cp -r "$2/node_modules" "$T/"; cp -r "$1/behavior_pack/scripts" "$T/s"; cp "$2"/runesim.mjs "$H"/*.mjs "$H/vanilla.json" "$T/"
M="$T/node_modules/@minecraft/server/index.js"   # what the tools' own mock has by now isn't added again
grep -v "^export" "$H/more_mock.js" >> "$M"; grep "^export" "$H/more_mock.js" | while read -r l; do n=$(echo "$l" | sed -E 's/^export (const|class) (\w+).*/\2/'); grep -q "^export .*\b$n\b" "$M" || echo "$l" >> "$M"; done
sed -i 's#^const single = /#const single = /^rbtest:(?!four_|small_)|fishing_rod|bundle|#' "$T/node_modules/@minecraft/server/index.js"
sed -i 's#^export const BlockPermutation = P;#export const BlockPermutation = { resolve: (id, states) => ({ id, states }) };#' "$T/node_modules/@minecraft/server/index.js"
RB_ITEMS="$1/behavior_pack/items"; export RB_ITEMS; cd "$T" && node play.mjs
