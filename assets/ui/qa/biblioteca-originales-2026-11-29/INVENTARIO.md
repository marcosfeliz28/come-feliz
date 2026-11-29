# Come Feliz · Cotejo de los 21 pósteres originales

Fecha: 2026-11-29, Santo Domingo. Fuente de aceptación: mapa CUBIERTO del commit `8a57d74d7909e530e0810e7e15ce7220b0492f4d`. Se cotejó cada Git blob del archivo existente en `claude/expo-calorie-counter-app-8ltevm` con el de aceptación. Resultado: **21/21 coincidencias exactas, 0 archivos faltantes, 0 originales reemplazados** en este grupo. Esto verifica identidad del archivo en repositorio; no prueba presencia en un binario nativo.

| ID Biblioteca | Original bajo `assets/come-feliz/exercises/posters/` | Git blob confirmado |
|---|---|---|
| `bodyweight-squat` | `01-sentadilla-marcos.jpg` | `1d6f5e213bd833773ec73c784e863444e8ab7da0` |
| `butterfly-stretch` | `54-estiramiento-mariposa-marcos.jpg` | `4afbc0ae743289bf4d2c39a9ac72d4e02aa9b7c9` |
| `childs-pose` | `42-postura-nino-marcos.jpg` | `b17fa660f2828d6d261ded13557434a8dbc178c5` |
| `crunches` | `44-crunch-marcos.jpg` | `982fb0b032f34e74e16d7396bf58cb2cf2557c4e` |
| `db-bench-press` | `25-press-pecho-mancuernas-marcos.jpg` | `5709f76a4476bd7f95b1f3c1acdb2ba946d26088` |
| `db-reverse-wrist-curl` | `39-extension-munecas-marcos.jpg` | `4cf769718120b7bf90df17de38714969cdf03773` |
| `dumbbell-hip-thrust` | `10-hip-thrust-marcos.jpg` | `48b5807ab27bae9c9cc18a51886c079ae8da81e6` |
| `dumbbell-wrist-curl` | `38-flexion-munecas-marcos.jpg` | `b3a5ab2958a2fee64181d8ab1dc47ad9e3c62df0` |
| `glute-bridge` | `02-puente-gluteos-marcos.jpg` | `bd24c1a71b5eefe0c867dcf8a4b605d68f3d638a` |
| `incline-db-press` | `26-press-inclinado-mancuernas-marcos.jpg` | `d85d11e5dd6c4fb08b1882686ab12f79ae296105` |
| `jumping-jacks` | `08-saltos-tijera-marcos.jpg` | `d6d0a246e92a1e2f530204b7f4b164bed59a5cda` |
| `knee-push-ups` | `05-flexiones-rodillas-marcos.jpg` | `adcde576f7aecd8bdde1e5a7a2d1e10ceb880c2c` |
| `lunge` | `03-zancada-marcos.jpg` | `bcd5805fbfde1dd57c633a0accd5248ea1f3acd7` |
| `overhead-triceps-stretch` | `53-estiramiento-triceps-marcos.jpg` | `9002d9849303af82e348b366491c8dd09400f836` |
| `plank` | `07-plancha-marcos.jpg` | `8a844a0d700180d89f0df1f51644a427e1ae2e7d` |
| `push-up` | `04-flexiones-marcos.jpg` | `b33178833a36a3f4c0d2285f650a9c9c2baf5919` |
| `side-plank` | `47-plancha-lateral-piernas-marcos.jpg` | `8e5bd7265461a04358c7f46bfdaa036f609f73e3` |
| `single-arm-db-row` | `28-remo-unilateral-banco-marcos.jpg` | `f906c3f00ee2c33a70ed12e1211351339788ee11` |
| `standing-calf-stretch` | `49-estiramiento-pantorrilla-marcos.jpg` | `0e121bdc91c79e780328a482bf2a6d95bbcfdf17` |
| `superman` | `06-superman-marcos.jpg` | `b0e6c5f4e0a8d1e0fa62382af832265d526203de` |
| `walking` | `09-caminata-marcos.jpg` | `a6927d24cf7510327eb011f46b6eec45cde17b7f` |

## Lo verificado y lo pendiente

- Vista previa: mapa de 21 referencias explícitas en `src/data/libraryPosters.ts`, con evidencia web previa. Los 16 condicionales y 5 excluidos no entran en este cotejo.
- Empaquetado de tienda: `metro.store-stubs.js` sustituye `libraryPosters.ts` por un mapa vacío si `NODE_ENV=production` y `EXPO_PUBLIC_PLANS_PREVIEW` no es 1. Por este mapa, los 21 pósteres no se sirven en la Biblioteca de tienda. Un JPG podría estar referenciado independientemente en otra pantalla. No confundir la presencia en Git o en vista previa con disponibilidad en tienda.
- El informe web de 81 MB es de una medición anterior: sus 748 imágenes no constituyen prueba de que los 21 estén visibles en un artefacto de tienda nuevo. No se ha validado APK/IPA.
- Siguiente comprobación: en una candidata privada, verificar si el alcance aprobado puede exponer solo los pósteres de titularidad propia sin habilitar contenido RepDB ni otras funciones de preview. Cotejar export web y la ruta real en Android/iOS (con el mismo SHA para cada evidencia), probar que no aparezca RepDB y reportar peso por plataforma. Mantener los originales y registrar cualquier faltante real; no publicar ni activar funciones fuera del encargo.
