#!/bin/sh
# sh replay.sh <scripts folder> <out file> [seed]: plays the scripted game (replay.mjs) on that version of the scripts.
# To prove a cleanup changed nothing: run it on the old and the new scripts folder and diff the two out files.
H="$(cd "$(dirname "$0")" && pwd)"; T=$(mktemp -d); cp -r "$H/node_modules" "$T/"; cp -r "$1" "$T/s"; cp "$H/runesim.mjs" "$H/replay.mjs" "$T/"
cd "$T" && node $NODE_FLAGS replay.mjs "$2" ${3:-1}; r=$?; rm -rf "$T"; exit $r
