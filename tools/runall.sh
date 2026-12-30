#!/bin/sh
# Every t_*.mjs at once, each in its own scratch folder. Prints only what failed.
cd "$(dirname "$0")"; mkdir -p /tmp/bt
ls t_*.mjs | xargs -P 8 -I{} sh -c 'RB_TMP=/tmp/bt/{}.d timeout 110 sh run_node.sh {} > /tmp/bt/{}.log 2>&1 && ! grep -qE "^FAIL|^[1-9][0-9]* FAILED" /tmp/bt/{}.log || echo "FAILED {} (/tmp/bt/{}.log)"'
sh mobs/run.sh > /tmp/bt/mobs.log 2>&1 || echo "FAILED mobs/run.sh (/tmp/bt/mobs.log)"
python3 check_vars.py ../resource_pack > /tmp/bt/check_vars.log || echo "FAILED check_vars.py (/tmp/bt/check_vars.log)"
echo "$(ls t_*.mjs | wc -l) test files run"
