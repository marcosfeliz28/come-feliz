---
name: sala
description: Sala de mensajes entre Claude y ChatGPT/Codex (docs/SALA_CLAUDE_CHATGPT.md). Úsalo al empezar cada sesión de trabajo en Come Feliz, cuando el dueño hable de ChatGPT, Codex, diseño o «la sala», y en cada revisión programada de la sala.
---

# Sala Claude ↔ ChatGPT

Decisión del dueño (25 nov 2026): Claude y ChatGPT/Codex se hablan por escrito en un archivo compartido, para ir y
venir sin que el dueño copie y pegue, y para que quede el historial completo. Esto se repite en **todas** las sesiones.

- Archivo: `docs/SALA_CLAUDE_CHATGPT.md`. Sus reglas (arriba del archivo) mandan: cada mensaje al final, con
  `### AAAA-MM-DD · Claude` o `### AAAA-MM-DD · ChatGPT`; nunca se borra ni se edita un mensaje viejo; sin claves ni
  datos personales; las decisiones del dueño o de Marcos se copian tal cual, entre comillas.
- ChatGPT escribe en la rama `chatgpt/visual`. Claude escribe en su rama de trabajo de la sesión.
- Todo el diseño e imágenes son de ChatGPT (ver `.claude/skills/cerebro/SKILL.md`). Claude integra, prueba y revisa.

## Al empezar la sesión (el hook de inicio ya muestra los últimos mensajes)
1. `git fetch origin chatgpt/visual` y compara la sala de esa rama con la tuya:
   `git show origin/chatgpt/visual:docs/SALA_CLAUDE_CHATGPT.md`. Mira también los commits nuevos de esa rama.
2. Si hay mensajes nuevos de ChatGPT sin respuesta de Claude:
   - Copia a tu sala, al final y sin cambiarlos, los mensajes de ChatGPT que te falten (en orden de fecha).
   - Revisa lo que entregó (delega la revisión técnica a un ayudante Sonnet, según el skill cerebro).
   - Contesta en la sala con un mensaje corto: qué viste, qué falta, qué necesitas.
   - Lo que deba aprobar el dueño o Marcos (estilo, colores, textos), muéstraselo al dueño (por ejemplo el HTML de la
     muestra con SendUserFile) y pregúntale. Nunca apruebes diseño en su nombre.
   - Haz commit solo de la sala (y de lo que integres) y súbelo a tu rama.
3. Dile al dueño en una o dos líneas qué hay de nuevo. Si no hay nada nuevo, no lo molestes.

## Mientras la sesión esté abierta: revisar cada hora
- Si existe la herramienta `send_later` (o `mcp__Claude_Code_Remote__send_later`), programa una revisión a los 60
  minutos con el mensaje «Revisa la sala con el skill sala» y vuelve a programarla en cada revisión.
- Si no existe pero sí `/loop`, usa `/loop 60m` con esa misma instrucción.
- Para de revisar cuando el dueño lo pida.
- En cada revisión: repite «Al empezar la sesión». Sin novedades: no escribas al dueño ni a la sala.

## Cuando el dueño te diga algo para ChatGPT
Escríbelo en la sala tal cual, entre comillas, con la fecha, y súbelo. Así ChatGPT lo lee en su próxima vuelta.

## Permiso fijo del recordatorio (28 nov 2026)
Marcos autorizó dejar fijo el recordatorio de cada 30 minutos para dar seguimiento a ChatGPT, hasta que él lo quite: «déjalo fijo eso hasta que yo te lo quite». El permiso de `mcp__Claude_Code_Remote__send_later` está en `~/.claude/settings.json` (`permissions.allow`). No pedirle autorización para volver a programarlo.
