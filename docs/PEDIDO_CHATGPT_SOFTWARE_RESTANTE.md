# Pedido P-SOFTWARE-RESTANTE para ChatGPT (1 dic 2026)

**Marcos, tal cual:** «Todo lo que tenga que hacer, mándaselo a ChatGPT.» Claude tiene poco margen. **Tú haces el trabajo y Claude solo revisa y junta.**

## Cómo trabajar
- **Rama:** una por tarea, `chatgpt/sw-<n>-<nombre>`, a partir de la punta de `claude/expo-calorie-counter-app-8ltevm`.
- **Antes de entregar,** en verde: `npx tsc --noEmit && npx eslint . --max-warnings=0 && npx jest` y `npm run verify:store`. Si no puedes ejecutarlo, dilo.
- **Constancia:** una línea en la sala por tarea, «SW-<n> LISTA: rama, commit, pruebas».
- **Reglas fijas:**
  - RepDB nunca en la tienda: no toques `metro.store-stubs.js`.
  - Sin claves en el código.
  - Marcos es «Coach de fitness y de transformación», nunca médico ni nutricionista, y nada «garantizado».
  - No publicar ni cobrar.
  - Sin `npx expo install`.

## Tareas (en este orden)
1. **SW-1 Mapas musculares (P-MAPAS-V2):** frontal y posterior, sin short (ver la sala del 1 dic). Lámina para Marcos y luego la entrega con SHA. Después, conéctalos en Ejercicios → elegir zona, sin reescribir el atlas 3D: imagen 2D con las zonas tocables.
2. **SW-2 Relieve de Servicios V3 (H3):** exporta los tres PNG aprobados (56/112/168, RGBA) y sustitúyelos en `assets/plans/servicios-v3/`, con su prueba SHA en `src/__tests__/brandAndServiciosV3.test.ts`.
3. **SW-3 iPhone y tienda:** checklist para probar en iPhone y en la build firmada (perfil preview/production de `eas.json`), sin tocar la app con datos reales de Marcos. Solo documento: `docs/QA_IPHONE_TIENDA.md`.
4. **SW-4 Ficha de tienda:** repasa las 37 marcas [VERIFICAR] de `docs/FICHA_TIENDA_BORRADOR.md` contra el código y corrige lo que se pueda confirmar.
5. **SW-5 Revisión de código general:** busca errores reales en `src/`, `server/` y `coach-app/` (lógica, accesibilidad, privacidad). Arregla lo objetivo con pruebas; lista el resto en `docs/AUDITORIA_CHATGPT_SW5.md`.
6. **SW-6 Arranque con movimiento reducido:** prueba unitaria de que `LogoCEntrance` no dibuja nada hasta conocer el ajuste del teléfono (`useReducedMotionKnown` en `src/lib/motion.ts`), y que con «reducir» sale estático desde el primer cuadro.

## Lo que ya está en curso por Claude (no repetir)
- La foto D1 de bienvenida.
- La actualización de Electron 45 en `coach-app`.
- El prototipo de Hoy con G1/G2.
