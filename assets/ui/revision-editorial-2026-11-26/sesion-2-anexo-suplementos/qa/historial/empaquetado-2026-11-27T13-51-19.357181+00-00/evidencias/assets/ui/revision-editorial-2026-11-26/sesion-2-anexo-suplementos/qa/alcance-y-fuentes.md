# Continuación de Suplementos · alcance comprobado

27 nov 2026 · `editorial_supplements` · auditoría original de lectura y corrección posterior limitada a estos archivos QA. V2 y app permanecen intactos. Snapshot original de diseño: `191584d23a8a4dacf452bc7c91c1018ea431641b`; contexto actual de la rama solicitada: `6a0024145335609478cd5acc7ad45521d075e993`. Los registros originales se conservan y el nuevo contexto se añade por separado.

**Faltan cuatro patrones de presentación respecto a V2.** La matriz de sala tiene cinco casos, mientras V2 modela Espirulina y Valeriana, ambas de tipo `studied`. Los cuatro adicionales son `reference`, `label`, `none` y ausencia de `dose`. Las cinco entradas solicitadas todavía carecen de candidato de detalle en V2; whey repite el patrón estudiado con otro contenido.

La evidencia literal completa está en [procedencia-catalogo.json](procedencia-catalogo.json). Cada `rawCatalogEntry` conserva todos los campos del lote, con ruta, Git blob y SHA-256 del lote; incluye nombres ES/EN, descripción `what`, alias, evidencia, precauciones, uso, formas, fuentes y el objeto `dose` exactamente cuando existe. `dose.sourceUrl` no existe: el campo real es `source`. No se añadió ese alias al objeto original.

## Cinco casos de sala

La matriz está en `docs/SALA_CLAUDE_CHATGPT.md:1246`, con la distinción expresa entre fuente sin cantidad y ausencia de tarjeta.

| ID | Nombre ES / EN | Categoría | Patrón y contenido que debe conservarse |
|---|---|---|---|
| `vitamin-d` | Vitamina D / Vitamin D | `vitaminas` | `reference`: 600 UI (15 mcg), 19–70 años; 800 UI (20 mcg), después de 70, según MedlinePlus. Texto ES/EN literal en JSON. Es referencia poblacional, no pauta individual. |
| `whey-protein` | Proteína de suero de leche (whey) / Whey protein | `proteinas` | `studied`: hasta 30 gramos al día, hasta 6 meses, según MedlinePlus. No sustituir por la porción de la etiqueta comercial. |
| `shatavari` | Shatavari (raíz) / Shatavari (root) | `plantas` | `label`: texto literal «Según la etiqueta del fabricante: 2 cápsulas, dos veces al día (cada 2 cápsulas traen 1000 mg de raíz en polvo).» No presentarlo como referencia oficial ni generalizarlo a toda preparación de la planta. |
| `b-complex` | Complejo B / B-complex | `vitaminas` | `none`: conservar bloque y texto «La fuente citada no indica una cantidad para adultos.» No mostrar cero ni derivar una cantidad de las vitaminas individuales. |
| `phytoceramides` | Fitoceramidas / Phytoceramides | `otros` | El registro no tiene `dose`: omitir la sección de cantidad. No añadir un bloque `none`, una pauta del artículo o una tarjeta vacía. |

En el catálogo total de 512 registros hay 248 `reference`, 66 `studied`, 52 `label`, 131 `none` y 15 sin campo `dose`. Estos son conteos de datos, no 512 revisiones científicas.

## Aviso médico y revisión

Ninguna de las cinco entradas contiene un campo `medicalDisclaimer`; el aviso procede del componente global `SupplementNotice`. El JSON extrae íntegramente sus textos ES/EN desde `src/i18n`, incluidos `noticeShort`, `notice`, `reviewNotice`, etiquetas de tipo y nota de dosis.

El aviso completo español es: «Información general, no es consejo médico. Marcos es coach de entrenamiento, no médico ni nutricionista. Habla con tu médico antes de tomar cualquier suplemento, sobre todo si estás embarazada, das el pecho, tomas medicamentos o tienes una condición de salud.» Su equivalente inglés está conservado literalmente en el JSON.

**Contexto actual confirmado:** Marcos declaró «hay un nutricionista que revisa todo». La confirmación está registrada en el commit `6c42bbf6f27c63dc88569e08f5488410c1447cff` y forma parte de la fuente actual `6a0024145335609478cd5acc7ad45521d075e993`, `docs/SALA_CLAUDE_CHATGPT.md:1407`. Se reconoce ese proceso y que el profesional es otra persona: Marcos sigue siendo coach, nunca médico ni nutricionista. No se exige evidencia adicional al dueño para reconocerlo.

La recomendación inicial de no afirmar la revisión profesional queda superada por esta confirmación. Su versión anterior está preservada con SHA en `qa/historial/actualizacion-revision-profesional-6a00241/antes/`; no se atribuye la información nueva a la auditoría del snapshot `191584d`. El campo `reviewNoticeVerifiedAsTrue: false` se conservó únicamente con nombre y contexto históricos en el JSON; el contexto actual declara `professionalReviewOwnerConfirmed: true`.

Los cinco registros siguen teniendo `reviewed: false`: ese valor almacenado no niega un proceso externo de revisión. Tampoco convierte la revisión confirmada en certificación clínica o en revisión oficial de cada ingrediente o marca. Las precauciones específicas y la consulta con el médico se conservan. En Shatavari, «sin revisión oficial» describe la procedencia de fabricante y no niega el trabajo del nutricionista del proyecto.

Root comparó la fuente actual con el snapshot de diseño; este auditor verificó de nuevo los 20 archivos idénticos de [la evidencia](actualizacion-fuente-6a00241.json), incluidos 13 lotes, y los cinco objetos completos contra ambos commits. Ningún dato requiere modificación por este contexto. [Actualización de fuente y revisión profesional](ACTUALIZACION-FUENTE-Y-REVISION-PROFESIONAL.md).

## Fuentes verificadas por lectura

Se hicieron nueve GET sin cookies de cuenta, formularios, compras ni escrituras externas. Siete devolvieron HTTP 200. Se distingue accesibilidad del enlace, contenido confirmado y procedencia de la información; el JSON guarda fechas, estados, URL final, hash de los bytes leídos y límite de cada comprobación.

| Fuente | Resultado y límite |
|---|---|
| [MedlinePlus · Vitamina D](https://medlineplus.gov/ency/article/002405.htm) | 200 y lectura del texto actual: valores y edades del registro confirmados. La referencia de ingesta total no prescribe qué suplemento comprar o tomar. |
| [MedlinePlus · Whey](https://medlineplus.gov/druginfo/natural/833.html) | 200 y lectura de la sección de uso: máximo y duración del registro confirmados. La evidencia está acotada al uso indicado; no garantiza masa muscular ni resultados. |
| [Etiqueta Shatavari · PDF 243652](https://api.ods.od.nih.gov/dsld/s3/pdf/243652.pdf) | 200, PDF escaneado de una página. La afirmación anterior de lectura visual verificable quedó retirada: el registro web solo acreditaba `ImageDisplayed`, sin datos de imagen para este auditor. En la corrección del 27 nov se abrió explícitamente el PNG local renderizado por root del mismo PDF: la tabla dice raíz en polvo, 1000 mg por 2 cápsulas; las instrucciones indican 2 cápsulas dos veces al día o según indicación médica. No dice rizoma. Los hashes y el método actual quedan en el informe de corrección. Es etiqueta de fabricante, no revisión oficial ni aval por alojarse en NIH/DSLD. |
| [MedlinePlus · Vitaminas](https://medlineplus.gov/ency/article/002399.htm) | 200; artículo general y lectura de recomendaciones. No da una pauta única de complejo B. Conserva `none`; los enlaces a vitaminas individuales no autorizan calcular una mezcla. |
| [PMC · Revisión sistemática de hidratación](https://pmc.ncbi.nlm.nih.gov/articles/PMC9201759/) | 200, artículo 2022 confirmado. Incluye ceramidas, heterogeneidad y límites; es literatura científica alojada en un repositorio, no recomendación institucional NIH. Sus cantidades de estudios no rellenan el `dose` ausente del catálogo. |
| [PubMed · 28407621](https://pubmed.ncbi.nlm.nih.gov/28407621/) | GET 203 con respuesta limitada; la herramienta web solo mostró enlace HHS. Contenido del artículo no confirmado en esta sesión. Conservar URL y nombre del catálogo con esta limitación, sin afirmar «fuente verificada» para su contenido. |
| [Health Canada · Vitamina D de concentración alta](https://webprod.hc-sc.gc.ca/nhpid-bdipsn/atReq?atid=vitamin.d.hd&lang=eng) | GET directo 503; la herramienta web sí leyó la monografía fechada 26 jun 2026. Trata productos >1000–2500 UI y solicitudes/etiquetas para industria; no mezclar ese alcance con la referencia poblacional de MedlinePlus. |
| [Fabricante · Whey](https://www.bulksupplements.com/products/whey-protein-powder-isolate-90-percent-clean) y [fabricante · Vitamina D3](https://www.bulksupplements.com/products/vitamin-d3-softgels) | Ambos 200 y producto reconocible. Son páginas comerciales multivariantes; la de whey advierte que las porciones pueden cambiar. No son las fuentes de `dose.source` de esos dos registros, ni avales del producto o de la app. |

**Rectificación del auditor:** retiré la supuesta diferencia raíz/rizoma: era falsa. El PNG local abierto en esta corrección muestra «Organic Shatavari Root Powder (Asparagus Racemosus)». El catálogo ya dice raíz en polvo y sus objetos literales no cambian. El PDF y el PNG local son referencias de QA; contienen marcas y promesas excluidas y no se usan como arte de la interfaz. Las versiones erróneas permanecen byte a byte en `qa/historial/correccion-etiqueta-243652/antes/`, con sus hashes. [Informe de corrección](correccion-etiqueta-243652.md).

La localización del fabricante mencionada como defecto en la sala ya está resuelta en `191584d`: `sourceDisplayName` produce ES «Etiqueta del fabricante» / EN «Manufacturer label» en nota de dosis, botones y etiqueta accesible. No cambiar nombre ni URL guardados.

## Fotografías: fuente real y decisión del anexo

El código del snapshot registra una imagen individual solo para `whey-protein`, WebP 1024 y miniatura 384. Las otras cuatro entradas resuelven a imagen de categoría, también 1024/384: vitaminas, plantas o varios. El JSON contiene rutas y hashes de ambos tamaños. Este inventario no acredita su acabado ni su aprobación.

Root inspeccionó la ilustración de whey y la rechazó para el nuevo anexo por su acabado plano; este auditor no hizo esa evaluación visual. Decisión recibida: las cinco nuevas fichas usarán el estado discreto «Sin fotografía individual.» / «No individual photograph.», coherente con Valeriana. No se modifica ni elimina el archivo antiguo; tampoco se generan fotos nuevas ni se hace pasar una categoría por retrato del ingrediente.

## Anexo independiente autorizado a root

Destino hermano: `sesion-2-anexo-suplementos`, con guía, prompt, HTML/CSS editable y manifiesto propios. Fuentes locales de V2 por referencia inmutable. V2 cerrado, su manifiesto, el skill global y `src` permanecen intactos. Este auditor no creó esos archivos ni produjo exportaciones.

Cola acordada de 20 PNG, uno a la vez:

- Diez vistas nominales 390: cinco fichas en claro y oscuro.
- Cinco controles EN a 320 centrados en la cantidad o su ausencia.
- Cinco controles ES a 320 centrados en precauciones.

El cuerpo de cada ficha preserva `what`, evidencia con límites, la variante de cantidad que corresponda, precauciones completas y fuentes por su origen real. El grado del catálogo no es un aval. Los contenidos ampliados siguen disponibles mediante scroll; el control de ausencia no fabrica una tarjeta para que la captura parezca llena.

Antes de exportar, comprobar DOM en ambos temas, ES/EN, 320/390 y texto 100/200 %, enlaces, foco, reducción de movimiento y los estados propuestos sin fingir peticiones. Cada PNG necesita autor, editorial y producto por tres responsables distintos y reverificación del archivo final por SHA. Un PASS anterior de V2 no se hereda al anexo. La revisión por nutricionista está confirmada por Marcos. Se mantienen separados ese proceso, la aprobación visual de Marcos, la validación clínica, la integración y las pruebas en teléfono.
