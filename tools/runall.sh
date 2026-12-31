#!/bin/sh
# Every t_*.mjs at once (the two longest first), each in its own scratch folder. Prints only what failed, and ends with exit code 1 if anything did: pack.py goes by that.
cd "$(dirname "$0")" || exit 1; mkdir -p /tmp/bt; r=0
printf '%s\n' t_runes.mjs t_spells.mjs t_*.mjs | awk '!s[$0]++' | xargs -P 8 -I{} sh -c 'RB_TMP=/tmp/bt/{}.d timeout 110 sh run_node.sh {} > /tmp/bt/{}.log 2>&1 && ! grep -qE "^FAIL|^[1-9][0-9]* FAILED" /tmp/bt/{}.log || { echo "FAILED {} (/tmp/bt/{}.log)"; exit 1; }' || r=1
# The other checks run side by side: each has its own scratch folder. rm first, so an old failure isn't counted.
rm -f /tmp/bt/failed.*
sh replay.sh ../behavior_pack/scripts /tmp/bt/replay.txt 3 > /tmp/bt/replay.log 2>&1 && ! grep -q THROWN /tmp/bt/replay.txt || { echo "FAILED replay.sh (/tmp/bt/replay.log, THROWN in /tmp/bt/replay.txt)"; touch /tmp/bt/failed.2; } &   # one random game, so the tool keeps working
sh mobs/run.sh > /tmp/bt/mobs.log 2>&1 || { echo "FAILED mobs/run.sh (/tmp/bt/mobs.log)"; touch /tmp/bt/failed.3; } &
python3 check_vars.py ../resource_pack > /tmp/bt/check_vars.log 2>&1 || { echo "FAILED check_vars.py (/tmp/bt/check_vars.log)"; touch /tmp/bt/failed.4; } &
python3 -I check_smooth_keys.py ../resource_pack > /tmp/bt/check_smooth.log 2>&1 || { echo "FAILED check_smooth_keys.py (/tmp/bt/check_smooth.log)"; touch /tmp/bt/failed.5; } &
python3 check_conditions.py ../resource_pack > /tmp/bt/check_conditions.log 2>&1 || { echo "FAILED check_conditions.py (/tmp/bt/check_conditions.log)"; touch /tmp/bt/failed.6; } &
python3 check_recipes.py ../behavior_pack > /tmp/bt/check_recipes.log 2>&1 || { echo "FAILED check_recipes.py (/tmp/bt/check_recipes.log)"; touch /tmp/bt/failed.7; } &
wait; ls /tmp/bt/failed.* > /dev/null 2>&1 && r=1
v=$(python3 -c "import json; print(*json.load(open('../behavior_pack/manifest.json'))['header']['version'], sep='.')")
grep -qF "**Version in this repo: $v**" ../HANDOFF.md || { echo "FAILED HANDOFF.md must say \"**Version in this repo: $v**\". Update the whole page, not only the number"; r=1; }
n=$(ls t_*.mjs | wc -l); [ "$n" -gt 0 ] || { echo "FAILED no test files found"; r=1; }
echo "$n test files run"; exit $r
