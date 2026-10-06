#!/bin/bash
# Isolated gate clone of Web4MDA at a given sha (oopTester method: --no-hardlinks, node_modules symlinked, unlink before rm).
SHA="${1:-666a2fb}"
C="${2:-/tmp/oopTester-c3c4}"
SRC=/var/dev/Workspaces/web4x/Web4MDA
if [ -d "$C" ]; then
  [ -L "$C/node_modules" ] && rm -f "$C/node_modules"
  rm -rf "$C"
fi
git clone -q --no-hardlinks "$SRC" "$C" || { echo "CLONE FAILED"; exit 1; }
cd "$C" || exit 1
git -c advice.detachedHead=false checkout -q "$SHA" || { echo "CHECKOUT FAILED"; exit 1; }
ln -s "$SRC/node_modules" "$C/node_modules"
echo "clone $C HEAD=$(git rev-parse --short HEAD) dirty=$(git status --porcelain | grep -v '^?? node_modules$' | wc -l) has_git=$([ -d .git ] && echo yes)"
