# Integración de las 62 pantallas aprobadas de Sesión 2 (reglas comunes)

Marcos aprobó las 62 pantallas el 27 nov 2026 («Perfecto todo»). Están en
`assets/ui/revision-editorial-2026-11-26/aprobados/sesion-2-62-pantallas-27/` (`APROBACION.md` tiene el manifiesto).
Las fuentes editables están en `assets/ui/revision-editorial-2026-11-26/sesion-2-v2/`: `ENTREGA.md`, `CONTRATO-MODULOS.md`,
`editorial.css`, `core.js`, `modules/*.js` y `art/`. Ahí están las medidas, los colores y los textos exactos.

1. **Copiar igual.** La distribución, el tamaño, los colores, la tipografía y el orden salen del PNG aprobado y de `editorial.css`.
   Se construye con componentes de React Native y los tokens `ed*` de `src/theme`; nunca se coloca el PNG como pantalla.
   Las imágenes (foto de Coach, categorías y fichas) se toman de `sesion-2-v2/art/`, o de los aprobados, y se exportan a WebP
   con Pillow LANCZOS q90 method 6, sin recortes creativos.
2. **El texto es la verdad de la app.** Se usa el texto del diseño salvo que contradiga lo que la app hace de verdad, `docs/PRIVACIDAD.md`
   o las reglas de la marca. En ese caso se conserva el texto actual de la app y se anota en el informe.
   - Marcos es «Coach de fitness y de transformación»; nunca médico ni nutricionista.
   - Un nutricionista distinto de Marcos revisa el contenido, y se puede decir.
   - Nada «garantizado» ni promesas de peso.
   - Suplementos sin promesas, con fuente oficial o «Etiqueta del fabricante», «consulta con tu médico» y las dosis del catálogo con su fuente.
3. **Las funciones no cambian.** El chat, las compras, los planes y los permisos siguen con sus banderas actuales (`src/config.ts`).
   Un estado del diseño que la app no puede producir no se inventa: se construye el componente solo si el código ya llega a ese estado.
   Si no, se anota en el informe.
4. **Español e inglés con paridad** (`src/i18n/es.ts` y `en.ts`). Solo se añaden claves, en el espacio de nombres de tu área.
5. **No se tocan los componentes compartidos** (`src/components/editorial.tsx`, `EdTabBar.tsx`, `TabIcon.tsx`, `src/theme/*`).
   Si hace falta algo nuevo, va en un archivo nuevo de tu área. Si de verdad hay que cambiar algo compartido, se reporta y no se hace.
6. **Comprobación.** Hay que correr `npx tsc --noEmit && npx eslint . --max-warnings=0 && npx jest`. Luego se sacan capturas web
   (Playwright, deviceScaleFactor 1) en español a 390 y 320 y en inglés a 320, en claro y oscuro, con una ruta temporal y
   `headerShown: false`. Se guardan en `assets/ui/qa/sesion2-<área>-2026-11-27/`, cada una de menos de 250 KB, y se comparan con el PNG aprobado.
7. **Un commit en tu rama, sin push.** Nunca se añade `node_modules`. El mensaje termina con:
   `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` y
   `Claude-Session: https://claude.ai/code/session_01DDHw2DC2b4dqQTQr29DARh`.
8. **Informe** de 12 líneas como máximo: archivos, qué pantallas quedaron iguales, las diferencias de texto conservadas y por qué,
   los estados no construidos, las pruebas, las capturas y el SHA. Nunca se afirma que se probó en teléfono.
