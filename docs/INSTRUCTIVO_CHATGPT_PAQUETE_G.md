# Instructivo para ChatGPT · Paquete G: implementar la parte visual (24 de noviembre de 2026)

**Para el dueño:** decisión tuya: la parte visual la implementa ChatGPT directamente. Hay dos formas:
- **Con acceso al repositorio** (ChatGPT con GitHub o Codex conectado a `marcosfeliz28/come-feliz`): trabaja en una rama
  nueva `chatgpt/visual` creada desde `claude/expo-calorie-counter-app-8ltevm`, y solo en los archivos de abajo. Yo
  reviso esa rama y la uno.
- **Sin acceso:** te entrega los archivos completos en un ZIP con la misma ruta; me los pasas y yo los coloco.

Pega primero el **bloque 0** del instructivo general y después todo esto. Marcos aprueba lo visual antes de unirlo.

---

> Vas a implementar la **parte visual** de Come Feliz, una app Expo (SDK 57, React Native 0.86, expo-router,
> TypeScript estricto, i18next con `src/i18n/es.ts` y `src/i18n/en.ts`). Otra IA (Claude) ya programó la lógica, los
> datos, el guardado y las pruebas. **Tú solo cambias cómo se ve.** Reglas:
>
> - No cambies lógica, datos, almacenamiento, rutas, nombres de funciones ni propiedades (props) existentes. No toques
>   `server/`, `coach-app/src/main.ts`, `src/db/`, `src/lib/` (salvo que se diga), ni `package.json`.
> - Textos: usa siempre `t('...')`. Si necesitas un texto nuevo, añádelo en **es.ts y en.ts** con la misma clave.
> - Colores y medidas de `tokens.json` (los tuyos): fondo `#F7F5F1`, verde oscuro `#183E33`, terracota `#B74426`,
>   verde `#2E6A4F`, texto `#182B25`, gris `#52645C`. Letra ≥ 16 px, controles ≥ 44 px, nada solo por color, cada botón
>   con `accessibilityLabel`.
> - Antes de entregar, corre en la carpeta del proyecto: `npx tsc --noEmit && npx eslint . --max-warnings=0 && npx jest`
>   y que todo pase. Si no puedes correrlo, dilo claramente.
> - Aplica las correcciones de la auditoría de Claude (`AUDITORIA_CLAUDE_DE_ENTREGA_CHATGPT.md`) que te tocan.

## G1. Atlas 3D para la app (archivo `assets/atlas/atlas.html`)

> Un solo archivo HTML autónomo, para mostrarse dentro de la app con `react-native-webview`:
> 1. **Solo músculos** de un modelo **neutro**, con el short verde. **Sin órganos internos, sin órganos reproductivos y
>    sin el modelo femenino de órganos (HRA)**: retíralos de los datos, no solo de la vista. Mantén los créditos CC BY
>    4.0 visibles (un texto «Créditos del modelo 3D»).
> 2. **Gira** arrastrando con el dedo y con botones de girar; **girar nunca selecciona**; un toque corto sí.
> 3. **Sin red, sin almacenamiento y sin `eval`.** Peso objetivo: 6 MB o menos.
> 4. **Mensajes con la app** (JSON en texto):
>    - La app envía con `window.postMessage`: `{"type":"lang","lang":"es"|"en"}`, `{"type":"side","side":"front"|"back"}`,
>      `{"type":"select","muscle":<id>|null}`.
>    - El HTML responde con `window.ReactNativeWebView.postMessage(...)`: `{"type":"ready"}`, `{"type":"muscle","muscle":<id>}`
>      al tocar un músculo, `{"type":"no3d"}` si el teléfono no tiene WebGL (la app muestra entonces el mapa 2D).
>    - Ignora cualquier mensaje con otra forma.
> 5. Los **13 ids** de músculo, exactos: `deltoids`, `pectorals`, `biceps`, `triceps`, `forearms`, `abs`, `obliques`,
>    `lats`, `lowerBack`, `glutes`, `quads`, `hamstrings`, `calves`. El short: frente → `quads`, espalda → `glutes`.
>    Músculo elegido en terracota `#B74426`.
> 6. Sin menús, listas ni textos propios aparte de los créditos: la lista de músculos y los ejercicios los pinta la app.

## G2. Mapa del cuerpo 2D (`src/components/BodyMap.tsx`)

> Reemplaza las formas provisionales por tu silueta (paquete B), con `react-native-svg`. **Mantén las props**
> `side`, `selected`, `onSelect`, `width` y los ids de zona (`chest`, `shoulders`, `arms`, `core`, `legs`, `calves`,
> `back`, `glutes`), y los botones con texto debajo (accesibilidad). Añade, si quieres, una prop opcional `muscles`
> (los 13 ids de arriba) para resaltar músculos.

## G3. Pantallas a vestir (solo estilo y disposición)

> | Pantalla | Archivo |
> |---|---|
> | Entrenar (mapa, zonas y músculos, ejercicios) | `src/app/workout.tsx` |
> | Ejercicio y series | `src/app/workout-exercise.tsx` |
> | Mis récords y Comparar | `src/app/records.tsx`, `src/app/records-compare.tsx` |
> | Mis rutinas | `src/app/routines.tsx`, `src/app/routine-edit.tsx`, `src/app/routine-run.tsx` |
> | Plan personalizado y estado | `src/app/plans.tsx`, `src/app/(tabs)/coach.tsx` (solo la sección de planes) |
> | Formulario de salud | `src/app/intake.tsx` |
> | Tu mes, Qué sale de tu teléfono, Medidas | `src/app/month.tsx`, `src/app/privacy-info.tsx`, `src/app/measurements.tsx` |
> | Mi plan y Chat | `src/app/my-plan.tsx`, `src/app/chat.tsx` |
> | Suplementos | `src/app/supplements.tsx`, `src/app/supplement.tsx` (cuando existan) |
> | Central: Planes por hacer | `coach-app/src/renderer/app.ts` (solo funciones de pintado) y `coach-app/src/renderer/style.css` |
>
> Correcciones obligatorias de la auditoría: botón «Escuchar» con icono y nombre; aviso de cifrado en el chat; en «Qué
> sale de tu teléfono», los textos reales de la app (nunca «por verificar»); en la Central, el formulario **sí** se
> muestra a Marcos; estados y botones reales («Enviar plan», «Entregar», «No viable»); el plan dice **«Chequeo
> directo con Marcos»**; elegir 4, 8, 12 o 16 semanas; nombres técnicos **y** zonas sencillas.

## Entrega

> Si tienes acceso al repositorio: una rama `chatgpt/visual` con commits pequeños, uno por pantalla, y un resumen de
> lo que cambiaste y de las pruebas que corriste. Si no: un ZIP con los archivos completos en su ruta, y el mismo
> resumen. No hagas merge, no publiques y no toques cobros ni permisos.
