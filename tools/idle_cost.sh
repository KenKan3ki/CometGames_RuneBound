#!/bin/sh
# sh idle_cost.sh <scripts folder> [seal]: what a standing player costs per second (idle_cost.mjs).
H="$(cd "$(dirname "$0")" && pwd)"; T=$(mktemp -d); cp -r "$H/node_modules" "$T/"; cp -r "$1" "$T/s"; cp "$H/runesim.mjs" "$H/idle_cost.mjs" "$T/"
cd "$T" && node --jitless idle_cost.mjs $2; r=$?; rm -rf "$T"; exit $r
