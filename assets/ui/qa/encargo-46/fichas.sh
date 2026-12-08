#!/bin/bash
# Paso 5: abre cada ficha por enlace, junta todo su texto bajando la pantalla y busca frases negativas de evidencia.
source /c/Users/marco/cf-noche/e42/h.sh >/dev/null
cd /c/Users/marco/cf-noche/e46
for id in "$@"; do
  a shell am start -a android.intent.action.VIEW -d "comefeliz-qa:///supplement?id=$id" >/dev/null; sleep 4
  for u in 1 2 3 4 5 6; do a shell input swipe 600 400 600 1500 150; done; sleep 1.5
  snap "5-$id" 0.4 >/dev/null
  ALL=""; LAST=""
  for k in $(seq 1 14); do
    snap s 0.3 >/dev/null; CUR=$(grep -o 'text="[^"]*"' s.xml)
    ALL="$ALL"$'\n'"$CUR"; [ "$CUR" = "$LAST" ] && break; LAST="$CUR"
    a shell input swipe 600 1300 600 500 500; sleep 1
  done
  TITLE=$(grep -o 'text="[^"]*"' "5-$id.xml" | sed -n '4,5p' | tr '\n' ' ')
  EV=$(echo "$ALL" | grep -o -E 'text="Evidencia [a-zá-ú]+"' | sort | uniq -c | tr '\n' ' ')
  NEG=$(echo "$ALL" | grep -o -i -E '[^"]{0,40}(sin evidencia|insuficiente|evidencia limitada|no hay evidencia|poca evidencia|evidencia débil)[^"]{0,30}' | sort -u | head -3)
  LT=$(grep -o '<node[^>]*Lo tomo[^>]*>' "5-$id.xml" | grep -o -E 'content-desc="[^"]*"|enabled="[a-z]*"' | tr '\n' ' ')
  WARN=$(echo "$ALL" | grep -o -E 'text="[^"]*(prohibida|evítala|no aprobada)[^"]*"' | head -2 | cut -c1-120)
  echo "== $id: $TITLE"
  echo "   nivel general: ${GEN:-?}  niveles vistos: ${EV:-ninguno}"
  echo "   frases negativas: ${NEG:-ninguna}"
  echo "   Lo tomo: ${LT:-no aparece}"
  [ -n "$WARN" ] && echo "   aviso: $WARN"
done
