#!/bin/sh
# Plays the test book in the mock game. Usage: sh run.sh <built pack folder> <mcrpg/tools folder>   (prints only what's wrong, and one line per part)
H="$(cd "$(dirname "$0")" && pwd)"; T=/tmp/rbtest_mock; rm -rf "$T"; mkdir -p "$T"
cp -r "$2/node_modules" "$T/"; cp -r "$1/behavior_pack/scripts" "$T/s"; cp "$2"/runesim.mjs "$H"/*.mjs "$H/vanilla.json" "$T/"
M="$T/node_modules/@minecraft/server/index.js"   # what the tools' own mock has by now isn't added again
if grep -q "class EnchantmentType" "$M"; then grep -v "^export class EnchantmentType" "$H/more_mock.js" >> "$M"; else cat "$H/more_mock.js" >> "$M"; fi
sed -i 's#^const single = /#const single = /^rbtest:|fishing_rod|bundle|#' "$T/node_modules/@minecraft/server/index.js"
sed -i 's#^export const BlockPermutation = P;#export const BlockPermutation = { resolve: (id, states) => ({ id, states }) };#' "$T/node_modules/@minecraft/server/index.js"
RB_ITEMS="$1/behavior_pack/items"; export RB_ITEMS; cd "$T" && node play.mjs
