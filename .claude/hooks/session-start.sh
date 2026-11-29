#!/bin/bash
# Al abrir cualquier sesión: trae lo nuevo de ChatGPT y muestra los últimos mensajes de la sala.
# Nunca falla: si no hay red o no existe la rama, solo lo dice.
cd "${CLAUDE_PROJECT_DIR:-.}" 2>/dev/null || exit 0
SALA=docs/SALA_CLAUDE_CHATGPT.md
timeout 20 git fetch -q origin chatgpt/visual 2>/dev/null
echo "== Sala Claude ↔ ChatGPT (docs/SALA_CLAUDE_CHATGPT.md) =="
echo "Regla del dueño: en cada sesión usa el skill «sala» (.claude/skills/sala/SKILL.md): lee la sala, contesta lo pendiente y revísala cada hora mientras la sesión esté abierta."
echo "Equipo: reparte con el skill «equipo» (.claude/skills/equipo/SKILL.md): pensador (Opus) planea y consulta al asesor (Fable) antes de empezar; luego explorador → constructor → revisor; mensajero para ChatGPT y la PC; integrador-imagenes y qa-visual."
show_tail() { # últimos 3 mensajes, máx. 40 líneas
  awk '/^### [0-9]{4}-[0-9]{2}-[0-9]{2} · /{n++} {print n"\t"$0}' | awk -F'\t' -v t="$1" '$1>t-3{sub(/^[^\t]*\t/,""); print}' | tail -40
}
if git cat-file -e origin/chatgpt/visual:"$SALA" 2>/dev/null; then
  C=$(git show origin/chatgpt/visual:"$SALA" | grep -c '^### [0-9]')
  echo "-- Últimos mensajes en la rama de ChatGPT (origin/chatgpt/visual, último commit: $(git log -1 --format='%h %cs %s' origin/chatgpt/visual)) --"
  git show origin/chatgpt/visual:"$SALA" | show_tail "$C"
elif [ -f "$SALA" ]; then
  C=$(grep -c '^### [0-9]' "$SALA")
  echo "-- Últimos mensajes (copia local; no se pudo leer la rama de ChatGPT) --"
  show_tail "$C" < "$SALA"
else
  echo "(No se encontró la sala.)"
fi
exit 0
