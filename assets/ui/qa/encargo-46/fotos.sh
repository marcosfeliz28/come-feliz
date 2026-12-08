#!/bin/bash
# Paso 6: busca cada comida en «Registrar comida» y guarda la pantalla con los primeros resultados.
source /c/Users/marco/cf-noche/e42/h.sh >/dev/null
cd /c/Users/marco/cf-noche/e46
n=0
for q in "mangu" "queso frito" "guineitos hervidos" "concon" "platano maduro hervido" "habichuelas negras"; do
  n=$((n+1))
  a shell am start -a android.intent.action.VIEW -d "comefeliz-qa:///add" >/dev/null; sleep 3
  for u in 1 2 3; do a shell input swipe 600 500 600 1400 150; done; sleep 1
  snap s 0.3 >/dev/null
  B=$(grep -o '<node[^>]*class="android.widget.EditText"[^>]*>' s.xml | head -1 | grep -o 'bounds="[^"]*"' | sed -E 's/.*\[([0-9]+),([0-9]+)\]\[([0-9]+),([0-9]+)\].*/\1 \2 \3 \4/')
  set -- $B; a shell input tap $(( ($1+$3)/2 )) $(( ($2+$4)/2 )); sleep 1
  a shell input keyevent KEYCODE_MOVE_END; for i in $(seq 1 25); do a shell input keyevent KEYCODE_DEL; done
  a shell input text "${q// /%s}"; sleep 3; a shell input keyevent 4; sleep 1.5
  snap "6-$n" 0.3 >/dev/null
  echo "== $q: $(grep -o 'content-desc="[^"]*kcal"' 6-$n.xml | head -3 | cut -c1-90 | tr '\n' '|')"
done
