# Integración de los lotes nocturnos de fotos (23 pares A) — resultado, 11 de diciembre de 2026

Fuente de la decisión: `docs/REVISION-LOTES-FOTOS-2026-12-11.md` (repositorio principal; 23 A, 6 B, 1 C). Plan aplicado: `docs/medios/plan-fotos-dot-lotes-2026-12-11.csv` (una fila por foto, con `decision`, `id_destino`, `orden` y `foco`).
Método: el mismo de la fase 1 (`scripts/exercise-photos/apply.mjs`, carpeta `assets/exercises/dot-2026-12/`, manifest con SHA-256). Los 60 PNG de origen (1086×1448) se cotejaron con el SHA-256 de los documentos de entrega: 60 de 60 coinciden. Cada PNG se convirtió a WebP de 960×1280 (3:4, calidad 85, sin metadatos); la columna `sha256` del plan es la del WebP.

## Qué entró

**23 pares (46 fotos WebP + 23 miniaturas de 256×256): 3 reemplazos y 20 ejercicios nuevos con ficha nueva.**

| Reemplazo | Qué había | Nota |
| --- | --- | --- |
| `sentadilla-hack-smith` (#59) | par de Dot de la fase 1 (la foto mala) | Archivos nuevos `sentadilla-hack-smith-v2-*.webp`; los viejos siguen en disco sin referencia. El manifest dice `replaces: dot` y guarda `replaces_files`. |
| `patada-de-gluteo-en-cuatro` | par Higgsfield (muñeco/CGI violeta) | Reemplazo normal; el par Higgsfield queda de respaldo. |
| `elevacion-lateral-con-mancuernas` | par Higgsfield (CGI violeta) | Igual. |

**20 fichas nuevas** en `src/data/own-exercises-extra.json` (50 → 70 fichas; ES/EN, mismas convenciones que las 50 anteriores: 3-5 pasos, 2-3 errores, `musculos` solo directos, ayudantes en `tambien_participa`, pista de seguridad como último paso en 15 de ellas, sin afirmaciones médicas). Ids = nombre de la foto, sin colisiones:
`smith-machine-squat` (#—), `patada-gluteo-polea` (#170), `aduccion-polea` (#174), `apertura-posterior-unilateral-polea` (#126), `remo-deltoides-posterior-smith` (#135), `jalon-frontal-cerrado` (#157), `elevacion-frontal-polea-unilateral` (#21), `press-smith-sentado` (#28), `curl-martillo-polea` (#41), `flexion-muneca-barra` (#50), `encogimiento-polea` (#114), `encogimiento-smith` (#117), `press-cerrado-inclinado-barra` (#141), `press-cerrado-plano-smith` (#142), `peso-muerto-convencional-smith` (#161), `aduccion-maquina-sentado` (#175), `curl-inclinado-mancuernas` (#32), `elevacion-sentada-barra` (#78), `elevacion-piernas-banco-plano` (#106), `abduccion-polea` (#171).
Por lado (alta en `PER_SIDE_EXERCISES`): `patada-gluteo-polea`, `aduccion-polea`, `abduccion-polea`, `apertura-posterior-unilateral-polea`, `elevacion-frontal-polea-unilateral`. La técnica de cada ficha la revisa Marcos.

Miniaturas: foco `0.5:0.12` (arriba) en las 23, revisadas en plancha de contacto: la cabeza queda dentro en todas.

## Peso añadido

Archivos nuevos: **2,78 MB** (2,63 MB de fotos, máximo 131 KB cada una, media 57 KB; 0,15 MB de miniaturas). Neto en la app según el manifest: **+2,45 MB** (el par malo de la hack deja de contar, 0,21 MB). Total Dot: 12,2 MB de 25 MB. Además los pares Higgsfield de `patada-de-gluteo-en-cuatro` y `elevacion-lateral-con-mancuernas` ya no los usa el detalle ni las listas (~0,39 MB); siguen en disco. Medir con `docs/MEDIR_TAMANO.md` antes de la candidata.

## Qué no entró y por qué

- **6 B** (#39 curl predicador unilateral, #48 y #49 extensión de muñeca, #51 flexión de muñeca con mancuerna, #138 y #139 jalones de tríceps): hombre con barba, regla de «un solo modelo»; #48 y #49 además con fases poco distinguibles. Si Marcos acepta al hombre con barba basta con un plan nuevo con esos pares.
- **1 C** (#81 elevación sentada con disco): rehacer (short naranja, barba, 3:2, fases casi iguales).
- Archivos `.png` y versiones alternativas: solo se usó el último par de cada ejercicio.

## Código y pruebas

- `apply.mjs` acepta `--replace-dot` (par de Dot nuevo sobre uno de Dot anterior del mismo id: sufijo `-v2`, nada se borra ni se sobrescribe) y lo prueba `dotPhotoApply.test.ts`. Como la herramienta solo lee las 88 fichas base, el lote se aplicó con `--allow-new-ids` (como la fase 1; las 20 fichas ya existen y la prueba `dotPhotos` lo comprueba).
- `dotPhotos.test.ts`: lee los dos planes (el del 11 de diciembre gana por id), 75 pares, 6 reemplazos, 3:4 y ≤170 KB en los 23 nuevos, miniaturas con foco arriba, y que los 6 B y el C no están. `dotSheets.test.ts`: 70 fichas (fixtures `dotSheetIds.json` + `dotSheetIdsLotes.json`) y los 5 por lado registrados.
