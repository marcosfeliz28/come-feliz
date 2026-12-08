#!/bin/bash
# Paso 10: recorre «Registrar comida» bajando la pantalla y revisa en el árbol de accesibilidad lo que leería TalkBack.
source /c/Users/marco/cf-noche/e42/h.sh >/dev/null
cd /c/Users/marco/cf-noche/e46
a shell am start -a android.intent.action.VIEW -d "comefeliz-qa:///add" >/dev/null; sleep 4
for u in 1 2 3; do a shell input swipe 600 500 600 1400 150; done; sleep 1
: > 10-todo.txt
for k in $(seq 1 8); do
  snap "10-tb-$k" 0.4 >/dev/null
  grep -o '<node [^>]*>' "10-tb-$k.xml" >> 10-todo.txt
  a shell input swipe 600 1300 600 650 600; sleep 1
done
echo "== nodos pulsables sin nombre (sin text ni content-desc):"
grep 'clickable="true"' 10-todo.txt | grep 'text=""' | grep 'content-desc=""' | grep -o 'class="[^"]*"\|bounds="[^"]*"' | paste - - | sort -u | head
echo "== nombres que empiezan con coma o espacio:"
grep -o 'content-desc="[ ,][^"]*"' 10-todo.txt | sort -u | head
echo "== nombres pulsables (únicos):"
grep 'clickable="true"' 10-todo.txt | grep -o 'content-desc="[^"]*"' | sort -u | head -60
echo "== seleccionados:"
grep 'selected="true"' 10-todo.txt | grep -o 'content-desc="[^"]*"\|text="[^"]*"' | sort -u | head
