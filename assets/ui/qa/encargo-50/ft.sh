#!/bin/bash
# Busca un elemento por content-desc o text exactos (arg 1) bajando y luego subiendo, y lo toca cuando está entero en pantalla.
source /c/Users/marco/cf-noche/e42/h.sh >/dev/null
cd /c/Users/marco/cf-noche/e50
Q="$1"; TAP=${2:-1}
try() { snap s 0.2 >/dev/null; B=$(grep -o "<node[^>]*\(content-desc\|text\)=\"$Q\"[^>]*>" s.xml | grep -o 'bounds="[^"]*"' | head -1); [ -z "$B" ] && return 1
  set -- $(echo "$B" | sed -E 's/.*\[([0-9]+),([0-9]+)\]\[([0-9]+),([0-9]+)\].*/\1 \2 \3 \4/'); [ $(($4-$2)) -lt 30 ] && return 1; Y=$(( ($2+$4)/2 )); [ $Y -lt 250 ] || [ $Y -gt 1350 ] && return 1; X=$(( ($1+$3)/2 )); return 0; }
for dir in down up; do for k in $(seq 1 45); do
  if try; then [ "$TAP" = 1 ] && a shell input tap $X $Y; echo "OK $Q ($X,$Y)"; exit 0; fi
  if [ $dir = down ]; then a shell input swipe 600 1200 600 800 400; else a shell input swipe 600 800 600 1200 400; fi; sleep 0.5
done; done
echo "NO $Q"; exit 1
