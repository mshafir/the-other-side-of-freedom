#!/bin/sh
# Regenerate the light, window reflection and wall occlusion maps. Run
# from anywhere with Playwright (Chromium), a C++17 compiler, and Pillow.
set -eu
cd "$(dirname "$0")/.."
room=$(mktemp -d "${TMPDIR:-/tmp}/low-water-bake.XXXXXXXX")
trap 'rm -rf "$room"' EXIT
trap 'exit 1' HUP INT TERM
: "${CXX:=c++}" "${PYTHON:=python3}"
"$PYTHON" -c 'import PIL.Image'
"$CXX" -O3 -std=c++17 -Wall -Wextra -pthread radiance/bake.cpp -o "$room/bake"
"$CXX" -O3 -std=c++17 -Wall -Wextra -pthread radiance/eaves.cpp -o "$room/eaves"
node build.cjs --simulation
node radiance/emit.cjs "$room"
(
 cd "$room"
 ./eaves "${COVE_RAYS:-48}"
 ./bake "${SKY_RAYS:-1152}" "${REFLECTION_RAYS:-33}"
)
"$PYTHON" radiance/pack.py "$room" bounce sashes eaves
echo "Lighting maps complete. Rebuild the game with npm run build."
