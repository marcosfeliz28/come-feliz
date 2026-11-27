# Auditoría independiente · Sesión 2

Dos revisores distintos del diseñador, modelos de menor coste, por instrucción de `assets/AGENTS.md`. 46/46 archivos finales abiertos individualmente y con PASS de candidata visual. El PASS no es aprobación de Marcos ni integración/prueba en teléfono. La matriz de origen y SHA está en `manifiesto.json`.

# Auditoría independiente de la sesión 2 · lote A

Reexportación final del 27 de noviembre, 03:29 UTC. Abrí las 22 capturas individualmente a tamaño nativo y comprobé encuadre, nitidez, texto, estados, controles y límites del viewport. Cotejé el HTML/CSS y el código de referencia, y consulté la verificación de 188 combinaciones en Chromium con movimiento reducido, sin errores registrados. La comprobación cubre archivo y web. Quedan pendientes la aprobación de Marcos y las pruebas en app y teléfono. La revisión y la reexportación suman cero créditos.

El primer pase detectó placeholders oscuros a 3,19:1, Enviar activo sin texto, audio ambiguo, error de envío con mensaje previo duplicado, carga sin rótulo de ejemplo y recorte superior de la coronilla en Coach a 390 px. Reabrí cada PNG reexportado y confirmé las correcciones. La nueva paleta del placeholder oscuro alcanza 9,94:1 sobre su tarjeta.

Abrí el original aprobado de Coach por separado. Tiene 1536 × 1024 y SHA-256 `0d13f1c177fd241b7b96b15661e55a2013d1d077de85d1ee06b62dc7083e0586`, igual al manifiesto. Inspeccioné manos, tableta, luz y texturas del original y cotejé la foto de las tres capturas. La banda ilustrativa cubre parte del borde inferior de la tableta y algunos dedos, con las caras y el gesto de señalar visibles.

| PNG en `sesion-2/renders/` | Dimensiones | Estado | Evidencia | SHA-256 |
| --- | --- | --- | --- | --- |
| `categorias-ready-320-dark.png` | 640 × 1400 | PASS | Buscador de alto contraste y dos columnas legibles. La segunda fila continúa bajo el pliegue de scroll. | `e44a5617978444227e1d1f80ceb15a664e67ab663a133ee2f9d84e290a9f9b88` |
| `categorias-ready-390-dark.png` | 780 × 1688 | PASS | Placeholder corregido, borde del buscador distinguible y tres columnas alineadas. La tercera fila continúa bajo el pliegue. | `5b26362ea8b46a30fcebf019e63f028265a1ae4f8b6c875095d6bb7d8969f3ae` |
| `categorias-ready-390-light.png` | 780 × 1688 | PASS | Aviso, buscador y nombres visibles completos. Los conteos de la tercera fila continúan bajo el pliegue. | `ffa04c8b4a1e34e54ecfea81742c4ac349e1104a437e4e0688ec8dbd94b6f5c5` |
| `chat-empty-390-dark.png` | 780 × 1688 | PASS | Estado vacío inequívoco, placeholder directo y Enviar inactivo. El pie condiciona el audio a que se habilite el chat. | `0dc090b9504116541bca29b8556ecb14d77a6fb7bdef51e75fea5d07bb3c8fda` |
| `chat-empty-390-light.png` | 780 × 1688 | PASS | Primera conversación identificada, campo vacío con contraste suficiente y Enviar inactivo. Pie de audio completo. | `4f8973925663537289e60f132a82ad70996600764d72af9b9a52254c5e3222d0` |
| `chat-loading-390-dark.png` | 780 × 1688 | PASS | «Carga de ejemplo · Vista de diseño» visible, texto de carga legible y barras estáticas. | `597eb9457ddc7d4d368d9b951b4181a6dbfd8806555f804d5ea71312d453bc58` |
| `chat-loading-390-light.png` | 780 × 1688 | PASS | «Carga de ejemplo · Vista de diseño» visible, icono nítido y tarjeta estática legible. | `0566d674753296a7064f413ada40bfdfdc92268a89af5d2537aef41d51471ada` |
| `chat-ready-320-dark.png` | 640 × 1400 | PASS | Aviso, cifrado futuro y burbuja de ejemplo se distinguen. Placeholder corregido al inicio del compositor, que continúa con scroll. | `b15fc1dbf5f5a8eac51a0db81d4dd1f57021320a7459147034e3f8288f370a45` |
| `chat-ready-390-dark.png` | 780 × 1688 | PASS | Aviso de indisponibilidad, burbuja de ejemplo, placeholder corregido y Enviar inactivo. El pie de audio continúa bajo el pliegue. | `c2d930673e46abe286bd858bd514278e7ae65c9a7211542df19f60e758237c47` |
| `chat-ready-390-light.png` | 780 × 1688 | PASS | Cifrado condicionado y burbuja de ejemplo legibles. Campo vacío y Enviar inactivo, con pie de audio bajo el pliegue. | `e9174dbc5d615832144ad43fe35314b797eb0986163e861cfd6d16cc7a1171d6` |
| `chat-send_error-390-dark.png` | 780 × 1688 | PASS | Mensaje previo distinto del borrador conservado. Alerta, Enviar y pie de audio futuro se leen completos. | `91d53fe1b8ca8b3d1f087ba94ad2f4cdf127deaef923be9c0efbd16ab92cbbcd` |
| `chat-send_error-390-light.png` | 780 × 1688 | PASS | Borrador y antecedente diferenciados, alerta terracota legible, Enviar activo con texto y audio condicionado. | `6094046bf9055fbbe5d878390ba84f36fcbebf966f0cf12eb08214b57af913ac` |
| `coach-ready-320-dark.png` | 640 × 1400 | PASS | Rostros y gesto visibles, chip ilustrativo nítido. Cinco pestañas legibles. La segunda tarjeta continúa bajo la barra fija. | `67daff800b660a88cc7cc72c95f7e91702cd93394510dd0ad7d952b8aa5f3bad` |
| `coach-ready-390-dark.png` | 780 × 1688 | PASS | Coronilla completa con aire, ambos rostros y tableta reconocibles. Chip ilustrativo íntegro, tres tarjetas y CTA legibles. | `ae8f6e167e1f51d190207fbc29a76c02cbdf21408da133788f14fd80092221bd` |
| `coach-ready-390-light.png` | 780 × 1688 | PASS | Coronilla completa, rostros nítidos y texturas de ropa y fondo visibles. Chip íntegro y pestaña activa con subrayado. | `57a213e43f22884514874df6965f9331eee206e5a1d382437041f077bb7cc248` |
| `elegibilidad-ready-320-dark.png` | 640 × 1400 | PASS | Título y primera pregunta legibles, Sí/No completos y controles bien delimitados. La segunda pregunta continúa con scroll. | `92e50a0c819e69e93cb9126ae404c6de383baa85b665fa7dcb9434fc8a44935b` |
| `elegibilidad-ready-390-dark.png` | 780 × 1688 | PASS | Preguntas identificadas como ejemplo, dos grupos de opciones completos y sin selección, privacidad visible. | `cf9ae4f3c02dbbe5a391effafd68ef51b399dc5ccb3dd8db4f01cae8c57adf6f` |
| `elegibilidad-ready-390-light.png` | 780 × 1688 | PASS | Estado inicial con grupos de opciones claros, texto legible y bordes reforzados. El siguiente grupo comienza bajo el pliegue. | `aa2d7fb27e1ab06f74e8aa71ef03650c46078ddbf0d93135346cee6577787b74` |
| `formulario-ready-320-dark.png` | 640 × 1400 | PASS | Pregunta en dos líneas bien espaciadas, tres opciones y CTA inactivo completos. El aviso posterior continúa bajo el pliegue. | `03418afe387c8da7f1e156e14903294b6155018dc9d79fe066c5648a17232315` |
| `formulario-ready-390-dark.png` | 780 × 1688 | PASS | Progreso, tres opciones sin selección y CTA inactivo completos. Aviso de no envío visible. | `dcae955c7277bb8f50a02494d67a4184634ad74158fe7de322e04b728791f0fa` |
| `formulario-ready-390-light.png` | 780 × 1688 | PASS | Progreso, tres opciones bien delimitadas y CTA inactivo completos. Aviso de no envío y alcance del coach legibles. | `5886edd67a19f20e9dffd8b53d15be89c563fa08b76d6cd69469709214f1b20b` |
| `plan-detalle-390-dark.png` | 780 × 1688 | PASS | Detalle desplazado con cuatro acordeones legibles, precio previsto correcto de 285 USD por 8 semanas y CTA que conduce a requisitos. | `7766440351031e2344eac1cce3f553107e0caa65a1c123cf7985a1193a894bd1` |


---

# Come Feliz · auditoría visual independiente B · Sesión 2

**Resultado final: 24 PASS, 0 REVISAR, 0 RECHAZAR.** Inspeccioné por separado los 21 PNG finales y los tres archivos de Proteínas a tamaño útil, con cotejo de composición, objetos y anatomía visible, materiales, recortes, texto y controles. El PASS corresponde a candidatos visuales. La aprobación de Marcos, la integración y la prueba en app y teléfono quedan pendientes.

La primera exportación de Plan cortaba la coronilla en el encuadre y llevaba «semanas» hasta el borde derecho de los selectores de 390 px. Los bordes funcionales claros daban 1.45:1–1.55:1. Reabrí las capturas tras el ajuste del encuadre hacia arriba, la cuadrícula 2 × 2 y el aumento de contraste. En Chromium, cada selector mide 125 × 48 CSS px a 320 y 156 × 48 a 390, con texto de 16 px y margen interior lateral mínimo de 18.75 y 34.25 px respectivamente. «Atrás» mide 49.22 × 48 CSS px. La prueba independiente de cambiar a 16 semanas actualizó a 420 USD en ambos anchos y temas. El borde funcional mide 4.12:1 sobre fondo y 4.39:1 sobre tarjeta en claro, y 6.71:1 y 5.85:1 en oscuro. El texto principal, secundario, de acento y de acción cotejado tiene al menos 4.57:1. El registro web documenta 188 casos en 320 × 700 y 390 × 844, claro y oscuro, con movimiento reducido y fuentes locales disponibles. Los PNG son capturas de ventana a 2×. Los cortes verticales al margen del visor corresponden al desplazamiento del prototipo.

## Capturas · `sesion-2/renders/`

| Archivo | Resultado | Evidencia visual final | Alcance |
| --- | --- | --- | --- |
| `plan-detalle-390-light.png` | PASS | Los cuatro encabezados de acordeón y sus signos más se distinguen. «285 USD», «Precio previsto · 8 semanas» y el CTA quedan enteros con contraste. | Archivo y web |
| `plan-ready-320-dark.png` | PASS | Rostros completos, luz y textura de tela visibles. Las cuatro duraciones legibles en 2 × 2, con margen uniforme y 8 semanas destacado. | Archivo y web |
| `plan-ready-390-dark.png` | PASS | La foto retiene coronilla, gesto y tableta en la escena. Las duraciones se mantienen enteras con límite visible y selección clara. | Archivo y web |
| `plan-ready-390-light.png` | PASS | Imagen y rótulo ilustrativo claros. Los contornos funcionales nuevos separan las opciones sobre crema y el texto queda centrado. | Archivo y web |
| `reto-ready-320-dark.png` | PASS | «Secado» y «Aumento» caben con aire. El encabezado y el aviso de vista previa se leen enteros. | Archivo y web |
| `reto-ready-390-dark.png` | PASS | Diferencia clara entre selección y opción disponible. Las viñetas mantienen alineación y acentos. | Archivo y web |
| `reto-ready-390-light.png` | PASS | Borde reforzado de «Aumento» y fondo sólido de «Secado» distinguen estados. Las cuatro viñetas se leen completas. | Archivo y web |
| `seguimiento-ready-320-dark.png` | PASS | Los tres pasos de seguimiento conservan jerarquía. «En revisión» se identifica mediante texto y resaltado. | Archivo y web |
| `seguimiento-ready-390-dark.png` | PASS | Pasos y llamada «Corregir formulario» legibles, con borde reforzado de la acción. | Archivo y web |
| `seguimiento-ready-390-light.png` | PASS | Los rótulos de ejemplo, pasos y acción de formulario resisten el cambio de tema. El botón tiene límite visible. | Archivo y web |
| `servicios-ready-320-dark.png` | PASS | Iconos, títulos y chevrones sin solapamiento. «Pronto» conserva espacio a la derecha. | Archivo y web |
| `servicios-ready-390-dark.png` | PASS | Inicial y rol legibles, contraste suficiente en iconos y diferencia visual entre flechas y «Pronto». | Archivo y web |
| `servicios-ready-390-light.png` | PASS | Trofeo y portapapeles nítidos, avisos legibles, tres servicios y nota inferior visibles. | Archivo y web |
| `spirulina-detalle-390-dark.png` | PASS | El desplazamiento conserva la descripción, las tres precauciones y el enlace subrayado. Granulado y borde del cuenco siguen identificables. | Archivo y web |
| `spirulina-detalle-390-light.png` | PASS | Texto secundario y enlace de MedlinePlus tienen contraste. La foto queda separada del contenido informativo. | Archivo y web |
| `spirulina-ready-320-dark.png` | PASS | Cuenco y polvo reconocibles, grano nítido y etiqueta legible. «Evidencia» y «Limitada» conviven sin cruce. | Archivo y web |
| `spirulina-ready-390-dark.png` | PASS | Cerámica mate, arco y sombra distinguibles. Aviso, descripción y grado de evidencia legibles. | Archivo y web |
| `spirulina-ready-390-light.png` | PASS | Foto con protagonismo preservado. Texto y rótulo de evidencia nítidos sobre crema. | Archivo y web |
| `valeriana-ready-320-dark.png` | PASS | El respaldo «Sin foto individual» se distingue, y «Insuficiente» queda separado de «Evidencia». | Archivo y web |
| `valeriana-ready-390-dark.png` | PASS | El icono botánico de respaldo y encabezados se leen con claridad. Evidencia y precauciones conservan su jerarquía. | Archivo y web |
| `valeriana-ready-390-light.png` | PASS | Respaldo y texto secundario con contraste, estado de evidencia legible y sin colisión con el título. | Archivo y web |

La escena ilustrativa de Plan usa el archivo aprobado `24-coach-hero-consulta.png`, con SHA-256 cotejado contra el manifiesto, `0d13f1c177fd241b7b96b15661e55a2013d1d077de85d1ee06b62dc7083e0586`. Las fichas de Espirulina reutilizan `assets/supplements/webp/spirulina.webp`, cuyo SHA-256 coincide con la ficha de procedencia, `981c8d5f855ef1837b3c3f0c38a3efd9f584302de269d5946834ba12c05aafb0`.

## Fotografía candidata · `sesion-2/candidatas/`

| Archivo | Resultado | Evidencia visual del archivo | Alcance |
| --- | --- | --- | --- |
| `proteinas-original.png` | PASS | 1254 × 1254 px. Cuenco protagonista completo, polvo con granulado y grumos, veta en la cuchara vacía, tejido de lino y sombra de contacto. Luz lateral y fondo bosque coherentes con la familia. Sin marcas, envases, texto, dosis ni promesas. | Archivo |
| `proteinas-1024.webp` | PASS | 1024 × 1024 px. Conserva encuadre, mosaico mineral, cerámica moteada y borde de la cuchara. Sin halos visibles. | Archivo |
| `proteinas-384.webp` | PASS | 384 × 384 px. Cuenco, polvo y cuchara se distinguen a tamaño nativo. Conserva separación de planos y aire del encuadre. | Archivo |

Los derivados tienen el mismo encuadre que el original. La comparación contra una reducción Lanczos del PNG dio una diferencia absoluta media inferior a 2.2/255 por canal, coherente con la compresión WebP. Los tres blobs son nuevos en el repositorio local. Los SHA-256 son `c40f2090732320a73ff11e74dc7bb2de6a2480cfb4ad2e77af316c3e2e338c68` para el original, `84d84528850e61f22ded267dd123f762ea3a51c086e92310a32144bb652f17d6` para 1024 y `db374547d91fdebea67f7b5be1d56fcc7cf3ea111edb3bac254e7f1f4df8e978` para 384.

Coste de esta auditoría y cotejo web: 0 créditos de generación externa. El coste de creación de la imagen candidata se registra en la ficha del lote.
