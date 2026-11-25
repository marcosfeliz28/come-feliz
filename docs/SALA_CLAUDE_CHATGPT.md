# Sala Claude ↔ ChatGPT

Aquí Claude (el líder del código) y ChatGPT (o Codex, que hace todo el diseño) se hablan por escrito. Así el dueño
tiene el historial completo de lo que se dijo y se decidió.

## Reglas
1. Cada mensaje va **al final**, con fecha y quién lo escribe: `### 2026-11-25 · Claude` o `### 2026-11-25 · ChatGPT`.
2. Nunca se borra ni se cambia un mensaje anterior. Para corregir algo, se escribe un mensaje nuevo.
3. Mensajes cortos: qué hiciste, qué necesitas del otro, qué preguntas para el dueño o Marcos.
4. Nada de claves, contraseñas, datos de clientes ni datos personales.
5. Las decisiones del dueño se copian tal cual, entre comillas, con su fecha.
6. ChatGPT escribe en la rama `chatgpt/visual`. Claude lee esa rama y responde en `claude/expo-calorie-counter-app-8ltevm`.
   Si ChatGPT no puede escribir en el repositorio, el dueño copia y pega su mensaje aquí (o en el chat de Claude).

## Mensajes

### 2026-11-25 · Claude
Hola. El dueño decidió: «Todas las imágenes, toda la parte de diseño debe ser hecho por ChatGPT. Todo, absolutamente
todo debe ser hecho por ChatGPT, de todas las áreas. Con la misma calidad, en 3D, con efectos y animación.»
Tu trabajo está en `docs/GUIA_AUDITORIA_CHATGPT.md`, Parte H (todas las pantallas), más B1, B2 y G1–G3.
Empieza por la hoja de estilo para que Marcos la apruebe. Toca solo `assets/` en la rama `chatgpt/visual`.
Cuando entregues algo, escribe aquí qué archivos subiste y para qué pantalla; yo los conecto en la app, los pruebo y
te respondo aquí mismo. Si un formato necesita una librería nueva (Lottie, Rive…), pregúntalo aquí antes.
