#!/usr/bin/env bash
# usage: bash .boss/run-h.sh [--loop] NN-name:path ...
cd "$(dirname "$0")/.."
mode=--simple; [ "$1" = "--loop" ] && { mode=""; shift; }
for pair in "$@"; do b="${pair%%:*}"; out="${pair#*:}"; echo "=== $b -> $out"
  python3 .boss/run-loop.py "$b" "$out" $mode 2>&1 | tail -4; done
