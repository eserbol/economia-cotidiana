#!/bin/sh
# Pasa los renders a WebP. Uso: sh arte/empaquetar.sh CARPETA_DE_RENDERS
set -e
web() { convert "$1" -level 0,91% -resize "$2x" -quality "$3" -define webp:method=6 "public/img/$4.webp"; }
for f in "$1"/*.png; do
  n=$(basename "$f" .png)
  case $n in
    ancha) web "$f" 2400 84 ancha-g; web "$f" 1500 82 ancha-p ;;
    alta) web "$f" 1000 82 alta-g; web "$f" 800 80 alta-p ;;
    mesa) web "$f" 1500 84 mesa-g; web "$f" 800 76 mesa-p ;;
    fondo1|fondo2) web "$f" 3200 80 "$n" ;;
    malla) convert "$f" -level 0,91% -quality 82 -define webp:method=6 public/img/malla.webp; cp "$1/malla.bin" public/img/ ;;
    detalle) web "$f" 1200 84 detalle-g; web "$f" 800 76 detalle-p ;;
    *) for t in 256 128; do convert "$f" -trim +repage -resize 480x480 -gravity center -background none -extent 512x512 -resize ${t}x -quality 84 -define webp:method=6 "public/img/$n-$t.webp"; done ;;
  esac
done
