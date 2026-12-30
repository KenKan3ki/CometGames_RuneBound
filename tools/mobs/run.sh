#!/bin/sh
# Plays Old Strawjack and the crows tick by tick in a small world (testworld.js): sh tools/mobs/run.sh   Part of runall.sh.
D="$(cd "$(dirname "$0")" && pwd)"; W=$(mktemp -d); trap 'rm -rf "$W"' EXIT
cp -r "$D/../../behavior_pack/scripts/." "$W/"; cp "$D"/*.mjs "$W/"; echo '{"type":"module"}' > "$W/package.json"
M="$W/node_modules/@minecraft/server"; mkdir -p "$M"; cp "$D/testworld.js" "$M/index.js"; echo '{"name":"@minecraft/server","type":"module","main":"index.js"}' > "$M/package.json"
cd "$W"; r=0; for t in fight crow; do BP="$D/../../behavior_pack" node $t.mjs || { echo "FAILED mobs/$t.mjs"; r=1; }; done; exit $r
