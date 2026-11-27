# Revisión documental de entrega · suplementos

27 nov 2026 · agente `editorial_supplements` · corte `2026-11-27T10:53:06.962200+00:00`. Comparación de los tres borradores de entrega, implementación y encargo/código exactos de Claude `191584d23a8a4dacf452bc7c91c1018ea431641b`. Soy autor del módulo de suplementos; este es un cotejo documental, distinto de los pases editoriales/de producto de A y B sobre PNG. No modifiqué `CONTRATO-MODULOS.md`, `ENTREGA.md`, `AUTOEVALUACION-V2.md`, CSS, otros módulos ni `src`; no exporté imágenes ni PDF.

**Dictamen: las correcciones principales de alcance y dosis ya están recogidas en los borradores actuales; el cierre de artefactos sigue pendiente.** La omisión de dosis era una discrepancia real con el encargo, no una excepción autorizada para las dos muestras. Root fue avisado inmediatamente, autorizó una corrección acotada del módulo y actualizó las frases de entrega/autoevaluación durante este cotejo. Quedan la precisión del recurso 1024 en el contrato y las evidencias futuras de exportaciones/PDF; no se acredita prueba clínica, nativa o física.

## Versiones cotejadas

| Archivo | SHA-256 al corte |
|---|---|
| `CONTRATO-MODULOS.md` | `e7a97bf171bf6321ab0f70ad16c8ddeca2b82194656dbca506ea37297bf5db17` |
| `ENTREGA.md` | `f9449ffae245c8a959ac7c61ddc3de5a4cb4d967c2a60027e49d1429700cc299` |
| `AUTOEVALUACION-V2.md` | `5087e8a1c949dafdf8c7adafb1b654907b97eba5377c4fda9414fc905202e30a` |
| `core.js` | `0119a8b7210693e1c4bddf028c2b6de3ddb6e1b7c3c9798e55556652c472c507` |
| `modules/supplements.js` | `d47f65b8bf50449bdbf5028e35a6601c96d364c75f23deb71e36e31405a5126b` |

Root actualizó los tres borradores durante este cotejo; la tabla recoge las versiones actuales releídas. La entrega inicial leída tenía SHA `bb21b99cbbf5c3622db8128048d44dee4d7a9f8cfe61c387ebdffd1d358cdd4a` y la autoevaluación inicial `5c19dd65a0c06fbc37e1a6ae0083538e8388f14c47836e0f425f8e314d48c6a0`. El contrato actual incorpora el apartado Navegación y datos de suplementos. El hallazgo de dosis se detectó contra módulo previo `63fd17194db65279cb189adde8e9d685e20715a260d8637e90464115a5448d97`; el módulo actual es el de la tabla. No se ocultan las versiones anteriores.

Fuente primaria del encargo: `git show 191584d:docs/ENCARGO_CHATGPT_SESION_PARALELA.md` (archivo SHA-256 `c4c7be951e45e715170647a26483f61e3d7ff857f4f22420c4c501ccb0999463`). El snapshot contiene los 13 lotes, el acceso desde Progreso, el detalle real y las utilidades de catálogo. La copia previa de contexto no era por sí sola prueba del HEAD: los valores aquí descritos se extrajeron directamente con `git show`.

## Hallazgos concretos y corrección propuesta

| ID | Hallazgo al corte | Evidencia y acción concreta |
|---|---|---|
| D01 · mayor, corregido | Las versiones iniciales de `ENTREGA.md:37` y `AUTOEVALUACION-V2.md:13` presentaban «Sin dosis» como cumplimiento; contradecían el brief, línea 26. Mantener intacta la app no satisfacía conservarlas en el diseño. | Root corrigió ambos textos: ahora declaran cantidades documentadas conservadas y reconocen la interpretación incorrecta. El contrato y módulo concuerdan. El informe anterior queda en historial; exportaciones de las dos fichas requieren nuevos pases. |
| D02 · alcance | Catálogo tiene cabecera solo de marca; no existe un retorno estático válido a Coach. La app lo abre desde Progreso y esa sección no se modela aquí. | `core.js`, `CF.start`, omite Atrás en `categorias`; `src/app/(tabs)/progress.tsx:281` de191584d hace `router.push('/supplements')`. El visor, contrato y ENTREGA actual ya lo informan. Preservarlo en el mapa de navegación; no presentar Progreso como implementado ni certificar Atrás nativo desde HTML. |
| D03 · precisión | Los 512 registros son un índice de referencia con búsqueda/filtro; solo dos detalles están modelados. No son 512 fichas completas revisadas ni 512 fotografías. | `CATALOG` coincide exactamente con ID, nombreES/EN, categoría, grado y alias de los 13 lotes. `modeled` solo enlaza `spirulina` y `valerian`; las otras 510 filas carecen de flecha/enlace. `ENTREGA:33` y el límite de `AUTOEVALUACION:13` ya lo expresan correctamente. Preservar esa precisión. |
| D04 · representación | Las nueve fotografías muestran formas genéricas. Una foto de polvo/cápsula no acredita composición, cepa, especie, cantidad ni eficacia. | `supp-photo-note` visible antes de retícula; pie de Espirulina no identificador; Valeriana sin fotografía individual. `ENTREGA:37` y `AUTOEVALUACION:7` son coherentes. Evitar títulos o diagramas que les atribuyan identificación química/botánica. |
| D05 · navegación de recursos | El contrato inicial menciona solo derivados384. El módulo usa384 nominal y1024 cuando `textScale>1`, para preservar definición del cuadro ampliado. | Actualizar la especificación de recursos con ambos tamaños. [Delta HD](delta-categorias-hd.json) midió fuente, geometría cuadrada y decodificación; el cambio posterior de dosis no toca esta lógica. |
| D06 · comunicaciones, corregido | La versión inicial de `ENTREGA:37` decía «ni realiza comunicaciones», aunque existe un enlace `mailto` de devoluciones y enlaces oficiales externos. | `coach-services.js:155` abre compositor si el usuario activa el enlace; no envía correo por sí mismo. ENTREGA actual distingue ausencia de transmisión y aperturas explícitas de enlaces/contacto. Precisión resuelta, contacto conservado. |
| D07 · cierre de exportaciones | Los documentos se identifican como corte en producción. En ese estado no deben convertir la definición del proceso en afirmación de que toda la cola ya tiene tres pases. | Mantener «en curso» hasta manifiesto y registros exactos finales. Cerrar cada PNG con autor, editorial, producto y reverificación en el mismo SHA; una prueba DOM no sustituye ninguno. `manifiesto.json` y `galeria.html` siguen pendientes al corte de este informe. |
| D08 · PDF | `ENTREGA:43` dice «Las pruebas PDF se entregan», pero al corte hay 0 PDF bajo V2; autoevaluación sí dice «Se preparan». | Root confirmó que son borradores aún no entregados y preparará seis PDF. Ajustar al estado real hasta verificar existencia, fuentes incrustadas, páginas y resolución efectiva. No es fallo de los PDF futuros: es una afirmación no acreditada todavía. |
| D09 · mediciones | Los mínimos4,986/7,103 de autoevaluación proceden del informe de contraste con sus hashes y una delta posterior de pies; no son certificado de cada byte futuro. | Citar su alcance y deltas. El bloque de dosis reutiliza clases actuales y pasó tamaño/scroll/estados, sin cambios de color. La cifra histórica no autoriza afirmar accesibilidad total, lector de pantalla o UI nativa. |

## Cantidades y preservación responsable

El brief, línea 26 exige conservarlas. El detalle real191584d, `src/app/supplement.tsx:100–108`, renderiza `doseTitle`, `doseKind`, texto y nota de fuente cuando existe `s.dose`. Ambos registros de `batch-01.json` tienen `kind: studied` y `reviewed: false`; la fuente de cada cantidad es oficial, no la etiqueta comercial adicional de su lista `sources`.

| ID de catálogo | Texto ES exacto conservado | Fuente de `dose.source` |
|---|---|---|
| `spirulina` | Adultos: según la fuente, se han usado de 1 a 10 gramos al día por hasta 6 meses. | [MedlinePlus · Blue-Green Algae](https://medlineplus.gov/druginfo/natural/923.html) |
| `valerian` | Adultos: según la fuente, se han usado de 300 a 600 mg al día por hasta 6 semanas. | [NCCIH · Valerian](https://www.nccih.nih.gov/health/valerian) |

El JSON de [delta de dosis](delta-dosis-documentadas.json) conserva también textos EN literales, objeto completo, hashes y32 combinaciones de contenido —16 por ficha,320/390 × claro/oscuro × ES/EN × 100/200— más24 casos de vacío/carga/error. Todos pasan sin desborde horizontal ni errores JS. El bloque queda entre Qué es y Precauciones, declara tipo estudiada, no recomendación personal, consulta médica y enlace oficial cercano. La reversión de solo las adiciones reconstruye exactamente el SHA previo: el índice de 512 y el resto del módulo permanecen intactos.

La lectura web actual del 27 nov confirmó en **texto**, además de accesibilidad, ambos rangos y duraciones: MedlinePlus en How is it typically used? y NCCIH en What Do We Know About Safety?. Este último distingue uso corto y desconocimiento sobre seguridad a largo plazo. Se conserva el dato fuente del catálogo, sin transformarlo en eficacia acreditada, seguridad individual o prescripción. La fecha consultada no es una fecha de revisión médica.

## Aspectos correctamente acotados

- La entrega conserva estado candidato, revisión de Marcos pendiente y ausencia de integración en producción.
- Las dos plantillas aportan evidencia con ámbito y límites, precauciones, fuente y consulta médica. No existe revisión clínica acreditada de la plataforma ni de512 entradas.
- Valeriana usa binomio semántico en cursiva y ausencia de foto discreta; Espirulina conserva foto existente con pie ilustrativo. Las fotografías no sustituyen fuente ni precauciones.
- Los tamaños de impresión calculados son límites de resolución del raster completo. No acreditan CMYK/PDF-X, perfil, prueba física ni aceptación por revista. Una captura móvil no se certifica como página editorial a tamaño grande.
- El protocolo corregido exige tres responsables distintos y reverificación adicional; se preserva el anterior PASS documental erróneo sobre dosis en historial. [Verificación vigente](skill-protocolo-vigente-verificado.md).

## Estado para el cierre de root

La corrección de dosis en código y la verificación del skill actual están completas en el alcance técnico/documental. Root ya actualizó dosis, alcance de navegación y contacto de los borradores; consolidará el mapa de rutas y las evidencias de cierre al terminar su cola y PDF. No corresponde a este informe declarar terminado lo pendiente de esos procesos ni otorgar aprobación visual a una exportación nueva.
