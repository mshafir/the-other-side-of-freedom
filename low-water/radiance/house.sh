#!/bin/sh
# The geometry stamp in the filename lets a developer edit the house
# without shipping old shadows beneath new objects. Production should
# have one stone-*.jpg. See the release checks before removing an old map.
set -eu
cd "$(dirname "$0")/.."
work=$(mktemp -d "${TMPDIR:-/tmp}/low-water-house.XXXXXXXX")
trap 'rm -rf "$work"' EXIT
trap 'exit 1' HUP INT TERM
: "${CXX:=c++}" "${PYTHON:=python3}"
"$PYTHON" -c 'import PIL.Image'
"$CXX" -O3 -std=c++17 -Wall -Wextra -pthread radiance/house.cpp -o "$work/house"
if [ -z "${BUILD:-}" ]; then node build.cjs --simulation; fi
node radiance/emit-house.cjs "$work"
(
 cd "$work"
 ./house "${HOUSE_RAYS:-326}" "${WALL_BOUNCES:-5}"
)
"$PYTHON" radiance/pack.py "$work" stone
printf 'maps/%s.jpg\n' "$(cat "$work/stone.id")"
