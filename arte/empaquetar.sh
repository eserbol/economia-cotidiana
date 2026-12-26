#!/bin/sh
# Recorta los renders y los pasa a WebP. Uso: sh arte/empaquetar.sh CARPETA_DE_RENDERS
set -e
for f in "$1"/*.png; do
  n=$(basename "$f" .png)
  case $n in
    tablero) for t in "g 1400" "p 720"; do set -- "$1" $t; convert "$f" -trim +repage -resize "$3x" -quality 82 -define webp:method=6 "public/img/$n-$2.webp"; done ;;
    llamada|cocina) for t in "g 1100" "p 720"; do set -- "$1" $t; convert "$f" -resize "$3x" -quality 80 -define webp:method=6 "public/img/$n-$2.webp"; done ;;
    *) for t in 512 256 128; do convert "$f" -trim +repage -resize 480x480 -gravity center -background none -extent 512x512 -resize ${t}x -quality 84 -define webp:method=6 "public/img/$n-$t.webp"; done ;;
  esac
done
