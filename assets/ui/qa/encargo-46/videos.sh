#!/bin/bash
# Paso 7: abre la ficha, pulsa «Ver la demostración», comprueba «Pausar», que la imagen cambia y si suena algo.
source /c/Users/marco/cf-noche/e42/h.sh >/dev/null
cd /c/Users/marco/cf-noche/e46
for id in "$@"; do
  a shell am start -a android.intent.action.VIEW -d "comefeliz-qa:///workout-exercise?id=$id" >/dev/null; sleep 4
  for u in 1 2 3 4; do a shell input swipe 600 400 600 1500 150; done; sleep 1
  for k in $(seq 1 6); do snap s 0.3 >/dev/null; B=$(grep -o '<node[^>]*content-desc="Ver la demostración[^"]*"[^>]*>' s.xml | grep -o 'bounds="[^"]*"'); [ -n "$B" ] && break; a shell input swipe 600 1200 600 800 500; sleep 1; done
  T=$(grep -o 'text="[^"]*"' s.xml | sed -n '1,12p' | grep -v 'text=""' | head -4 | tr '\n' ' ')
  Y=$(echo "$B" | sed -E 's/.*\[[0-9]+,([0-9]+)\]\[[0-9]+,([0-9]+)\].*/\1 \2/' | awk '{print int(($1+$2)/2)}')
  a shell input tap 230 $Y; sleep 2
  snap s 0.2 >/dev/null; grep -q 'content-desc="Pausar' s.xml || { a shell input tap 230 $Y; sleep 2; snap s 0.2 >/dev/null; }
  P=$(grep -o -E 'content-desc="(Pausar|Reproduciendo)[^"]*"|text="(Reproduciendo|Video en revisión)[^"]*"' s.xml | sort -u | tr '\n' ' ')
  a exec-out screencap -p > "7-$id-a.png"; sleep 1.5; a exec-out screencap -p > "7-$id-b.png"
  SAME=$(cmp -s "7-$id-a.png" "7-$id-b.png" && echo "iguales" || echo "distintas")
  AUD=$(a shell dumpsys audio | grep -A3 "players:" | grep -c "state:started")
  echo "== $id: $T"
  echo "   estado: ${P:-?} | dos capturas a 1,5 s: $SAME | reproductores de audio sonando: $AUD"
done
