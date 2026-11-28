# Registrar · Voz · piloto privado

**Estado: REVISAR. No aprobado por Marcos; no integrar.** Solo se produjo el primer icono del encargo de Claude. Los otros diez permanecen en espera. El archivo está destinado a la tarjeta grande «Voz / Voice» de `/add`; el texto y la acción permanecen fuera de la imagen. V3 es un intento posterior y separado, no sustituye los originales V1/V2.

## Procedencia y dirección

- Fuente: ChatGPT Imagen integrado; tres originales nuevos (V1/V2 y un único V3 posterior), sin créditos externos. El coste interno no fue informado por la herramienta.
- Guías releídas antes de generar: `assets/AGENTS.md`, `assets/ui/PROMPT_EDITORIAL_MAESTRO.md`, `assets/ui/RECORDATORIO-DIRECCION-Y-CHEQUEO.md`, `assets/ui/COME-FELIZ-IMAGE-AUDIT.md`, `.agents/skills/come-feliz-editorial/SKILL.md` y el encargo `docs/ENCARGO_CHATGPT_ICONOS_REGISTRAR.md` de Claude, commit `bb94df33`.
- Referencia material: `assets/ui/editorial-premium-v2/iconos/privacidad-candado-premium-v1.png`. La indicación anterior de plástico galáctico, violeta y coral en `docs/ICONOS_3D_PARA_CHATGPT.md` difiere de la dirección editorial bosque/crema/titanio aprobada posteriormente. Se siguió esta última.
- Micrófono sin texto, marca, cable, auriculares ni ondas. El material es esmalte bosque mate y titanio cálido. Ningún dato personal.

## Archivos y hashes SHA-256

| Archivo | Píxeles | Bytes | SHA-256 | Estado |
|---|---:|---:|---|---|
| `registrar-voz-candidata.png` | 1254² RGBA | 1 169 837 | `4301329f220c49fb10ecd98c5a12a019188c91af162919beeb4d48c27ea11535` | REVISAR, base de la maqueta |
| `registrar-voz-candidata-v2.png` | 1254² RGBA | 1 069 756 | `b8fede4c69454d2c048a1677632dca9a2e43f01a5b60a8e528f037418747f44d` | REVISAR, intento de corrección |
| `registrar-voz-candidata-v3.png` | 1254² RGBA | 2 008 279 | `e846d0f3afd33732048ba76691c500ddd30d10b6d98cba34024c2255c03c7249` | REVISAR, último intento acotado |
| `registrar-voz-56.png` | 56² RGBA | 4 206 | `39d9e4eb0902550ed9cb9c91f82de45518c224b8464499d6cff056040f7c37d5` | Exportación de control, no instalar |
| `registrar-voz-112.png` | 112² RGBA | 13 019 | `73b3dcb1a6eeb038d96e991128149fe555ae6339134857bae04c461c4d92bd8a` | Exportación de control, no instalar |
| `registrar-voz-168.png` | 168² RGBA | 28 137 | `0cc3e19e3302ae04fa1a54e221e381ff5dc3ba2ccd61df9d01d31b01c9506c91` | Exportación de control, no instalar |

Exportaciones por reducción LANCZOS del primer original, sin retoque manual. En el original los bordes superior e inferior tienen alfa cero; sin embargo, el contorno visible presenta halo cromático. El borde izquierdo tiene píxeles de alfa por encima de cero. No cumple «sin halo en el alfa» del encargo.

## Triple revisión de los originales

| Original | Pase | Responsable | Dictamen y evidencia |
|---|---|---|---|
| V1 `4301329f…` | Autor, técnico y contenido | ChatGPT Diseño | REVISAR. Micrófono reconocible, RGBA 1254² y exportaciones 1×/2×/3×, pero halo rojo/amarillo y objeto efectivo estrecho en 56 px. |
| V1 `4301329f…` | Editorial independiente | `voz_editorial_qa` | REVISAR. Material coherente con candado; halo duro en cápsula y laterales, solo ~28 px de objeto útil en caja 56. |
| V1 `4301329f…` | Producto independiente | `voz_product_qa` | REVISAR. Silueta entendible, malla pierde detalle a 48; cuerpo verde oscuro sobre `#3B231A`. Probó también `#FBECE3`. |
| V2 `b8fede4c…` | Autor, técnico y contenido | ChatGPT Diseño | REVISAR. Conserva halo; mayor proximidad aparente no resolvió ancho útil ni nitidez. |
| V2 `b8fede4c…` | Editorial independiente | `voz_editorial_qa` | REVISAR. Persisten amarillo/rojo en rejilla, laterales y base; menos coherente que V1. |
| V2 `b8fede4c…` | Producto independiente | `voz_product_qa` | REVISAR. Alfa ≥128 ocupa 515/1254 px de ancho, ≈23 px en caja de 56; V1 ocupa 583/1254, ≈26 px. |

La corrección no pasó. Se conserva V1 como mejor punto de partida, no como pieza aprobable. Antes de integrar hay que producir un borde realmente limpio y silueta más ancha, luego repetir tres pases sobre el nuevo SHA. No se escalaron las otras diez piezas.

## V3 · control final del piloto

Un único intento nuevo de ChatGPT Imagen produjo una cápsula más ancha, soporte corto y base baja. `qa-v3-48-56-claro-oscuro.png` es el compuesto de prueba a tamaño real sobre los dos `primarySoft` de la app: crema `#FBECE3` y terracota oscuro `#3B231A`.

| Pase sobre SHA `e846d0f3…` | Responsable | Dictamen y evidencia |
|---|---|---|
| Autor, fuente y control técnico | ChatGPT Diseño | REVISAR. RGBA 1254²; caja alfa ≥128: x 129–1095, y 128–1171; ancho útil equivalente 43,2 px en caja de 56, supera meta ≥34. Bordes superior/derecho alfa 0, inferior/izquierdo máximo alfa 1: no son cero exacto. Al ampliar se ve borde rojo/amarillo. A 48 px la silueta puede parecer altavoz. |
| Editorial independiente | `voz_editorial_qa` | REVISAR. Abrió fuente y reducciones 48/56 en ambos fondos; mejor superficie y material bosque/titanio, pero halo cromático visible a izquierda y base; cápsula baja confundible con altavoz. |
| Producto independiente | `voz_product_qa` | REVISAR. Midió 43,2 px útiles y contraste claro/oscuro; no comunica micrófono inequívocamente sin la etiqueta. Archivo, no app/teléfono. |

**Decisión:** no usar V3, no generar otra variante con el mismo método ni avanzar los otros diez iconos. Para un siguiente piloto, proponer primero una silueta editable de cápsula vertical reconocible, yugo y base en SVG o un render 3D controlado con materiales mate, dejando el objeto editorial amplio y el borde alfa determinista. Mostrar esa solución para revisión antes de producir exportaciones. El texto «Voz / Voice» sigue como nombre accesible fuera del recurso. Esta propuesta no es un activo aprobado ni una orden de integración.

## Maqueta y tamaño de la lista

`registrar-voz-muestra.html` es una maqueta estática editable, con texto separado y solo el micrófono nuevo. Los otros dos glifos son marcadores del icono existente, no propuestas de reemplazo. `render_muestra.py` produjo 16 PNG @2×: 320 y 390, ES/EN, claro/oscuro y letra normal/grande. Se comprobó el DOM renderizado en Chrome local:

| Ancho | Tarjeta | Inicio de lista en maqueta | Alto de pantalla | Resultado |
|---:|---:|---:|---:|---|
| 320 | 92 px normal | 464,7 px | 700 px | cabe |
| 320 | 108 px grande | 518,4 px | 700 px | cabe |
| 390 | 92 px normal | 464,7 px | 700 px | cabe |
| 390 | 108 px grande | 518,4 px | 700 px | cabe |

El brief sitúa la lista de la app real en 438 px normal y 534 px con letra «Muy grande». Una tarjeta de 92 en vez de 76 añade 16 px: **estimación** de 454 y 550 px, respectivamente. La diferencia frente a la maqueta refleja que no se ha reproducido el layout nativo. Confirmar después en la ruta real, ES/EN, 320/390, foco, accesibilidad y tema. No se probó app, teléfono ni acción de voz. La maqueta usa el estado vacío de Recientes; no afirma que haya alimentos registrados.

## Siguiente decisión

Conservar solo como piloto para revisión del defecto. No enviar a integración. Continuar las otras diez piezas únicamente después de lograr un Voz limpio y legible y obtener el visto bueno de Marcos.
