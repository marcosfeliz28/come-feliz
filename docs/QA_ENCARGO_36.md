# QA Encargo 36: candidata-6 en el ZTE (6 de diciembre de 2026)

**Resultado: los 5 pasos PASAN, sin ningún parche local.** Dos notas: las fotos nuevas de 3 ejercicios son dibujos sencillos, y el botón del PDF queda "ocupado" para el lector de pantalla.

## Qué se probó
- Candidata: `candidata-6`. Cabeza `6c3dc7218b54c9a8ade13c8283242f2167acce00` y árbol `00dea1dc2dfb6ec44b4d9a14a4b309b2ce15b2a9`.
- `npm ci` y `verify:qa-config` en verde. Compilada con `APP_VARIANT=qa` y las variables del perfil `qa`, en una copia limpia (`git status` vacío).
- `aapt`: paquete `com.marcosfeliz.comefeliz.qa`, «Come Feliz QA». Instalada **solo** la QA encima de la anterior; la app normal (3-oct) y la de desarrollo no cambiaron de fecha.
- Sin modo avión. Español, claro. Capturas en `assets/ui/qa/encargo-36/`.

| # | Paso | Resultado |
|---|---|---|
| 1 | PDF con Firefox dos veces | **PASA** (con nota) |
| 2 | Fotos de puente, flexión y plancha | **PASA** (con nota) |
| 3 | Página `exercise?id=…` | **PASA** |
| 4 | Barra con letra Normal / Grande / Muy grande | **PASA** |
| 5 | Repaso | **PASA** |

### 1. PDF con Firefox dos veces: PASA
- Diagnóstico técnico → «Abrir PDF de prueba (QA)» → selector (`1-intento1-selector.png`) → Firefox «Solo una vez» (`1-intento1-tras-firefox.png`). El botón responde, sin giro.
- Segundo intento seguido (`1-intento2-tras-firefox.png`): **ya no sale** «El visor del PDF anterior sigue abierto».
- Con el lector de Drive se ve «Fixture sintetico Come Feliz» (`1-visor-drive.png`) y Atrás vuelve a la app (`1-atras-app.png`).
- Nota: para el lector de pantalla el botón sigue figurando «ocupado» / no pulsable tras volver del visor; con toque normal funciona. TalkBack no se probó.

### 2. Fotos de puente, flexión y plancha: PASA (con nota)
Las tres fichas muestran imagen de Inicio y de Final (`2-glute_bridge.png`, `2-pushup.png`, `2-plank.png`); la sentadilla conserva las suyas (`2-squat.png`; vista conjunta `hoja-fotos.png`).
- Nota de calidad: las tres nuevas son dibujos sencillos de maniquí, con Inicio y Final casi iguales; no son fotos reales como las de la sentadilla.

### 3. Página de ejercicio: PASA
`exercise?id=…` ya no sale en blanco. Con `pushup` muestra «Esta ficha es parte de «Retos y planes», que no está activo en esta versión de la app.» y el botón «Ver la ficha de …» (`3-aviso-pushup.png`); el botón abre la ficha (`3-ficha-tras-boton.png`). Con `squat` y `glute_bridge` también (`3-exercise-squat.png`, `3-exercise-glute_bridge.png`).

### 4. Barra inferior: PASA
Normal, Grande y Muy grande (`4-barra-normal.png`, `4-barra-grande.png`, `4-barra-muygrande.png`; `hoja-barra.png`): los 5 botones y «Más» se leen completos en los tres tamaños, sin pestañas cortadas. En Normal se ve igual que antes. La letra se devolvió a Normal.

### 5. Repaso: PASA
- Arranque tras forzar la detención: abre en «¿Qué quieres hacer?», proceso vivo (`5a-arranque.png`).
- Buscar «arroz» con internet: resultados de Come Feliz (Arroz blanco con/sin aceite, con pollo, con leche) y más abajo los de Open Food Facts (`5b-arroz.png`, `5c-arroz-off.png`). No registré comida esta vez.
- Entrenar → «Mapa corporal»: figura de frente con «Pectoral» (`5d-mapa.png`).
- 0 cierres en el registro.

## Estado en que quedó el ZTE
App normal y de desarrollo sin tocar. «Come Feliz QA» con los datos de prueba de antes, español, modo Simple, letra Normal. Wi-Fi conectado a «prueba _EXT». Nada se compartió ni se envió.
