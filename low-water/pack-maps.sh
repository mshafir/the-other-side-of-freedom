#!/bin/bash
# Source scans remain in materials/. Keep colour and normal detail in compact JPEGs.
set -eu
mkdir -p maps
for f in materials/{fabric_leather_02,rough_linen,weathered_brown_planks,old_planks_02,red_dirt_mud_01,stony_dirt_path,sparse_grass,dirt_aerial_02,grass_path_2,weed_plant_02,grass_medium_01,tree_small_02leaves,fern_02,bark_willow,weathered_planks,rock_face_03,dirt_floor,forest_ground_04Diffuse,rustic_stone_wall,roof_slates_02,brick_wall_04,leafy_grassDiffuse,brown_mud_leaves_01Diffuse,distressed_painted_planks,worn_plaster_wall,raw_plank_wall}*.jpg; do
  b=maps/$(basename "$f")
  if test ! -e "$b" || test "$f" -nt "$b"; then
    sips -s format jpeg -s formatOptions 85 "$f" --out "$b" > /dev/null
  fi
done
