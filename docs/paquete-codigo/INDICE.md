# Índice de los paquetes de código de Come Feliz

- **Candidato:** rama `wt/cand18`, commit `65185ba7` (el `(commit xxxx)` de cada `### FILE:` es el último commit que tocó ese archivo).
- **Generado con:** `node docs/paquete-codigo/build-code-packs.mjs --ref <rama-o-commit>` (se puede regenerar para un commit más nuevo).
- Cada paquete pesa ≤ ~350 KB de texto (≈100 mil tokens, cabe en DeepSeek). `TODO-EN-UNO.md` junta todo (para Gemini).

## Paquetes

| Archivo | Contenido | Archivos de código | Tamaño |
|---|---|---|---|
| 12-i18n-es.md | Textos en español (i18n) | 2 | 207 KB |
| 10-config-build-seguridad.md | Configuración, build y seguridad de build | 29 | 159 KB |
| 08-servidor-a.md | Servidor (Cloudflare Worker) | 43 | 333 KB |
| 08-servidor-b.md | Servidor (Cloudflare Worker) | 24 | 306 KB |
| 09-central.md | Central del coach (Electron) | 15 | 234 KB |
| 11-backup-privacidad-borrado.md | Copia de seguridad, privacidad y borrado | 10 | 64 KB |
| 07-chat-cifrado-y-notificaciones.md | Chat cifrado y notificaciones | 33 | 279 KB |
| 06-cobro-compras.md | Cobro, compras, premium y paywall | 24 | 123 KB |
| 05-planes-retos-a.md | Planes, retos, guía, formulario, mi plan y check-in | 43 | 338 KB |
| 05-planes-retos-b.md | Planes, retos, guía, formulario, mi plan y check-in | 10 | 55 KB |
| 04-suplementos.md | Suplementos | 14 | 174 KB |
| 03-rutina-a.md | Rutina, ejercicios, mapa corporal y registros de medios | 30 | 339 KB |
| 03-rutina-b.md | Rutina, ejercicios, mapa corporal y registros de medios | 44 | 250 KB |
| 02-macros-a.md | Macros: cálculo nutricional, buscador, combos y franjas | 30 | 331 KB |
| 02-macros-b.md | Macros: cálculo nutricional, buscador, combos y franjas | 39 | 255 KB |
| 01-hoy-diario-a.md | Hoy y diario | 28 | 337 KB |
| 01-hoy-diario-b.md | Hoy y diario | 34 | 344 KB |
| 01-hoy-diario-c.md | Hoy y diario | 3 | 21 KB |
| 13-resto-app-a.md | Resto de la app (navegación, tema, UI compartida) | 55 | 311 KB |
| 13-resto-app-b.md | Resto de la app (navegación, tema, UI compartida) | 3 | 38 KB |
| TODO-EN-UNO.md | Todas las áreas concatenadas | — | 4499 KB |

Qué es cada área: 01 pantalla Hoy y diario (incluye `src/db`); 02 macros, buscador de alimentos, combos y franjas de comida (sin la base de datos de alimentos); 03 rutina, ejercicios, mapa corporal y registros de medios; 04 suplementos (lógica y pantallas, con 2 entradas de muestra del catálogo de ~512); 05 planes, retos, catálogo de servicios, acceso, entrega, formulario, mi plan y check-in; 06 cobro, compras, RevenueCat en la app, premium, paywall, niveles, MacrosLock, cuenta y sesión; 07 chat cifrado, notificaciones y recordatorios; 08 servidor (rutas, lib, páginas, IA, `wrangler.jsonc`, lista de las 23 migraciones y las últimas 6 completas); 09 Central del coach (Electron: main, renderer, preload); 10 configuración y build (`app.config.ts`, `config.ts`, plugins, scripts, metro, `eas.json`, módulo de copia); 11 copia de seguridad, privacidad y borrado; 12 textos en español (`es.ts`); 13 resto de la app (navegación, tema, UI compartida) — añadido para que no quede código sin paquete.

Cada paquete termina con la lista de **pruebas existentes** (solo nombres de archivo, sin contenido).

## Instrucciones para el revisor

1. **Cita siempre `archivo:línea`**, usando la numeración `  N|` de cada bloque (la ruta es la del encabezado `### FILE:`). Si un archivo viene partido en partes, la numeración sigue siendo la del archivo real.
2. Si algo **no está en el paquete**, responde literalmente **«no está en el paquete»** en lugar de suponer o inventar.
3. Respeta las **decisiones fijas** de abajo: se pueden señalar riesgos, pero no proponerlas al revés.
4. Lee `docs/ESTADO-CLAUDE.md` (en el repositorio; no va en los paquetes) para saber qué está en curso. Si no te lo pasaron, dilo y no asumas qué está terminado.
5. Cada propuesta o hallazgo: archivo:línea, qué pasa, por qué importa, cómo arreglarlo, riesgo.

## Decisiones fijas del dueño (copiadas de `docs/PROTOCOLO-300-PROPUESTAS-2026-12-08.md`)

## Decisiones fijas
Se pueden señalar riesgos, pero no se proponen al revés.
- **Precios y planes aprobados:**
  - Reto Secado y Reto Aumento de 28 días: 30 USD.
  - Plan completo de 1, 2 y 3 meses: 150 / 285 / 330 USD.
  - Glúteos: 128 / 242 / 280 USD.
  - Solo rutina y Solo dieta: 70 USD cada uno.
  - Macros avanzada: 19,99 USD, con 10 fotos IA.
  - Versión completa: 29,99 USD. Rutina avanzada: 14,99 USD, cuando existan los programas.
  - Paquete de 30 fotos: 4,99 USD.
- **Reglas de los planes:**
  - Un plan activo da la versión completa sin anuncios.
  - Los planes no incluyen fotos IA.
  - Límite semanal de planes configurable.
- **Plazos y horario:**
  - Horario: L–V 9–18 y sábado 9–12 (hora de República Dominicana), domingo libre.
  - Entrega en 2 días laborables, contando los feriados.
  - Hora límite del formulario: 18:00.
- **Suplementos:**
  - Solo se muestran «Evidencia fuerte» y «Evidencia moderada», sin frases negativas.
  - Las sustancias peligrosas no se pueden marcar «Lo tomo».
- **Barra inferior:** «5 + Más» se queda igual.
- **Cobro:** solo dentro de la app (Apple/Google). Las cuentas van a nombre de Marcos Feliz.
- **Personas y lenguaje:**
  - Coaches: Marcos Feliz y Génesis Vargas, «Coach de fitness y de transformación».
  - Nada médico ni «garantizado».
- **Datos:** nunca se pierde lo que un usuario guardó o compró. RepDB nunca va en la versión de tienda.

## Qué se excluyó

node_modules, assets (imágenes, videos, fuentes), lockfiles, archivos `*.db`, datos grandes (`exercises.json`, `own-exercises.json`, los 13 `supplements/batch-*.json` salvo 2 entradas de muestra, plantillas de plan JSON, `foods-latam.ts`), `en.ts`, `server/bench`, `server/products` (datos), `migrations-products`, snapshots de pruebas, `.env*`, todo RepDB y `docs/`. Las pruebas solo van como lista de nombres.

## Claves y secretos

Se escaneó la salida (claves `sk-`, `-----BEGIN`, AKIA/AIza/ghp_, tokens/secret/password con valor, blobs largos en base64): **no hay secretos**. Quedan 10 coincidencias que son falsos positivos (un marcador `cambia-esto-por-una-cadena-larga-y-aleatoria` del servidor, líneas de guiones de comentarios y rutas largas de `require` a imágenes). Valores públicos que están a propósito en la configuración y se dejaron:

- `PLANS_PUBLIC_KEY` en `src/config.ts` (clave pública Ed25519 que verifica la firma del servidor; la privada nunca está en el repositorio).
- IDs de AdMob de **prueba** de Google (`ca-app-pub-3940256099942544~…`) en `app.config.ts` y los scripts de QA.
- URL pública del servidor en `eas.json`. Las claves de RevenueCat/Google/AdMob reales se leen de variables de entorno y aquí aparecen vacías.
