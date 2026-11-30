# H — Auditoría de iconos y fotografías débiles

Fecha de revisión: 2026-11-30  
Alcance: **solo archivos y capturas**. No se modificó `src`, no se generó arte y no se autoriza integración.  
Dirección aplicada: Come Feliz editorial, materiales reales, relieve mate, legibilidad móvil y distinción estricta entre archivo, web y teléfono.

## H1 — Evidencia reciente auditada

### Prueba nativa principal

- Informe: `C:\Users\marco\come-feliz-chatgpt\assets\ui\qa\android-punta-2026-11-30\INFORME.md` · SHA-256 `4370AB335617FC9791994A12D86C0EBC33436DBCC73962ED4CB7785B8F11C773`.
- Entorno declarado por el informe: Oukitel C1, Android 15, build de desarrollo, letra 1.1, commit instalado `404ef3bc`.
- Capturas representativas abiertas y revisadas:

| Ruta | SHA-256 | Nivel | Hallazgo |
|---|---|---|---|
| `...\android-punta-2026-11-30\claro-1.jpg` | `7D1BD634B79F1D6CBE34B743364314F851F8CB347032D42510B2ABE7A72BB1C9` | teléfono | Hoy y Progreso: fósforo de racha muy fino; `Tu mes` parece papel/cartón sin lectura clara de calendario. |
| `...\android-punta-2026-11-30\claro-2.jpg` | `3A660669B385B81C332402EFDF14F18B89713B096A0D19CDA62AA8782EF11E8C` | teléfono | Constancia: insignias pálidas; Coach conserva varias filas con pictograma lineal. |
| `...\android-punta-2026-11-30\claro-3.jpg` | `CB16BAA19F79C6D27A3AC7133995103CF8998829682ADA95C87F9C94E50782F0` | teléfono | Ajustes: Semáforo y Diagnóstico quedan visualmente débiles frente al resto del sistema. |
| `...\android-punta-2026-11-30\claro-5.jpg` | `60514CE2901CCD108717B7058FAE3F0A767E1550260DBAC822CB659309709811` | teléfono | Mis alimentos/recetas: el libro conserva un fondo cuadrado; no se integra como objeto recortado. |
| `...\android-punta-2026-11-30\oscuro-2.jpg` | `5B90B0074F9C5DC64498ADAC14272D308C20FFB16F9651069B684740E89C62C7` | teléfono | En oscuro, el contraste general mejora, pero las insignias pequeñas siguen suaves y no alcanzan detalle editorial. |
| `...\android-punta-2026-11-30\oscuro-3.jpg` | `93A8F474A39F247C0A470F7F267DE69F1DCCB86ECBAE82ACBD513F76B5D04A0F` | teléfono | Coach/Ajustes: los glifos lineales se distinguen como una familia de menor calidad que los objetos fotográficos. |
| `...\android-punta-2026-11-30\comidas-y-listas.jpg` | `5DCF237FC2702FEC6B78134638A69885CC6D71E281028FABB956F31D24B69A4F` | teléfono | Néctar de papaya usa una imagen genérica de bebida naranja con cítrico; es legible, pero semánticamente no acredita papaya. Las miniaturas de ejercicio funcionan, aunque el atleta queda pequeño. |
| `...\android-punta-2026-11-30\noche-4-areas-1.jpg` | `3B9D60BF0CEFCBEAA5AD701D71CEEBF0D83E6AE0FCA9F55A637E3B0F365B3A75` | teléfono | Ejercicio: la correspondencia visual existe, pero varias miniaturas requieren mayor escala de presentación, no otro medio por defecto. |

### Prueba nativa posterior

- Informe: `C:\Users\marco\come-feliz-chatgpt\assets\ui\qa\android-arreglos-2026-11-30\INFORME.md` · SHA-256 `0368930D28505F4318701E621B06121C5A2B7D93E23219F7A85FD2000C86560A`.
- Captura: `...\android-arreglos-2026-11-30\arreglos.jpg` · SHA-256 `B82ACAC410FC3DBEF48251D4EF51137E7931CCD3853C131971A3575575B48097` · nivel teléfono.
- Resultado vigente: `Días que anotaste` ya tiene foto y las insignias crecieron; **medalla y vaso siguen suaves**. En Planes, las tres imágenes siguen pequeñas y más planas que las fotografías. El engranaje sin overlay de desarrollo no se probó en `preview`.

### Captura web / archivo

Las capturas web anteriores son útiles para localizar los activos, pero no reemplazan la evidencia nativa anterior.

| Ruta | SHA-256 | Nivel | Hallazgo |
|---|---|---|---|
| `...\qa\higgsfield-fotos-2026-11-29\constancia-insignias-light.jpg` | `99415006D011CB7685522DA4D92FDED8909A71897E419309A1615AE60E06DF82` | web/captura | Confirma que medalla, sello y vaso pierden detalle sobre crema incluso antes de la prueba nativa. |
| `...\qa\objetos-aprobados-2026-11-29\vacio-comidas-guardadas-es-320-dark.jpg` | `C049B584A673333A75D245C310333454A8E3AC31B6D2C104F8B485802381285B` | web/captura | El contenedor sigue dentro de un recuadro fotográfico cuadrado. |
| `...\qa\objetos-aprobados-2026-11-29\vacio-crear-receta-es-390-light.jpg` | `60A0021633301A9945635496A399968D9C945C0B47BBE92695A1998BAD203508` | web/captura | El libro conserva fondo mineral cuadrado; coincide con el defecto observado en teléfono. |
| `...\qa\servicios-v3-2026-11-30\plans-320-light.jpg` | `3BF347FBEFBBA7CE492E31BFA3E64058247146204B20FCE261E850F67F836D1E` | web/captura | Trofeo y checklist pierden masa sobre crema; el short se reconoce mejor. |
| `...\qa\servicios-v3-2026-11-30\plans-320-dark.jpg` | `ABEB4F8230CAEAF0A8065F73AE9465AA8B7741EAE75D3C325781989A950D46E8` | web/captura | Los tres motivos son reconocibles, pero la escala de fila impide apreciar el relieve. |

Los WebP de `higgsfield-tanda3-2026-11-29` y `higgsfield-iconos-2026-11-30` también fueron cotejados por bytes y por apariencia de archivo; no se afirma prueba interactiva por ese cotejo.

## H2 — Reemplazos y reutilización

Estados: `REUTILIZAR` significa que ya existe un archivo exacto apto para evaluación/integración; `REVISAR` exige una decisión o activo de producción adicional; `NO DUPLICAR` indica que el defecto es de escala/presentación y no justifica generar otra imagen.

| Área / defecto observado | Dictamen | Reemplazo o activo reutilizable | Evidencia y límite |
|---|---|---|---|
| Constancia — `Días que anotaste` | **REUTILIZAR** | `assets/ui/higgsfield-tanda3-2026-11-29/cuaderno-marcador-168.webp` · SHA `A5D5638B67DD5391756D1F33C0EA6FC693EC83E1F5252EB8DC86DF7EFB209AF8` | Ya aparece como foto en la prueba nativa posterior. No volver a generar. |
| Coach — Mensajes | **REUTILIZAR** | `assets/ui/higgsfield-iconos-2026-11-30/mensajes.webp` · SHA `76EA52A9266B3BE1A01F37D33289D091EF0A1C6A699DAE529B59B1EA75B3B8FB` | WebP 168×168 con alfa; requiere cotejo nativo tras conectar. |
| Coach — Resumen antes de enviar | **REUTILIZAR** | `.../higgsfield-iconos-2026-11-30/resumen-enviar.webp` · SHA `D8138E1B1EF86378028104520C6F56750D7D0594FBD26E60E0B8C8DC5F2E664D` | Sustituto exacto por uso; solo archivo verificado. |
| Coach — Tú eliges qué compartir | **REUTILIZAR** | `.../higgsfield-iconos-2026-11-30/eliges-compartir.webp` · SHA `AC3FEF073AB362E68FFED944CD2C3E5571FC287C77B9C3B8E0A27ACEE4E331C3` | Sustituto exacto por uso; solo archivo verificado. |
| Coach — Conoce cómo funciona | **REUTILIZAR** | `.../higgsfield-iconos-2026-11-30/como-funciona.webp` · SHA `57A9D7A068607840C5B3B9E806F328BC1E9FB53608CECDAD42FB6D84C2F71172` | Sustituto exacto por uso; solo archivo verificado. |
| Ajustes — Política de privacidad | **REUTILIZAR** | `.../higgsfield-iconos-2026-11-30/politica.webp` · SHA `422FAA77E07F8E96388AC0065508C677E260D25D06E698A58F00F1B42B948AFC` | Objeto 168×168; falta teléfono. |
| Ajustes — Fuentes de datos | **REUTILIZAR** | `.../higgsfield-iconos-2026-11-30/fuentes.webp` · SHA `E8F6390DD5EEAD4BF0E131A30A49B0B3A2C4CA0DBCF6FBC8CA4BF566FD4CB7C1` | Objeto 168×168; falta teléfono. |
| Ajustes — Aviso de notificaciones | **REUTILIZAR CON COTEJO** | `assets/ui/higgsfield-tanda3-2026-11-29/campana-168.webp` · SHA `93E22864C360FFEDCF844C104BACB2B3EDF123F792034F3ABD000E36B6C01E56` | La campana es reconocible a tamaño de archivo; confirmar que no compita con el estado/botón al implementarla. |
| Mis alimentos — vacío | **REVISAR / NO REUTILIZAR V2 PARA ESTE DEFECTO** | `assets/ui/fase2-calidad-global/hoy-vacios-objetos-v2/comidas-guardadas-v2-168.png` · SHA `2A49E6683535CE50D269C6943BC1726E0CF82196D9E7D153E0CD0147AB68739A` conserva una escena cuadrada. | Es un original válido, pero no corrige el problema solicitado. La alternativa aprobada solo está dentro de P-PC14; falta el activo suelto idéntico. |
| Crear receta — vacío | **REVISAR / NO REUTILIZAR V2 PARA ESTE DEFECTO** | `.../hoy-vacios-objetos-v2/crear-receta-v2-168.png` · SHA `F11D89B3FAB694FF017EE9FECD2E29BA0DD5F28570668180DA5921B785EA7A80` también conserva fondo mineral cuadrado. | No reemplazar por el mismo problema. La alternativa aprobada solo está dentro de P-PC14; falta el activo suelto idéntico. |
| Fósforo de racha, `Tu mes`, Semáforo, Mis alimentos vacío, Crear receta vacío y Diagnóstico | **REVISAR / NO EXTRAER DE LÁMINA** | La lámina P-PC14 aprobada existe como composición, SHA `4CF23EF1FC6D915275294791476B8C544966BBC5767AAA0EA7A2318B0F5E26BE`; no hay en este alcance seis activos sueltos de producción idénticos. | No recortar una lámina de aprobación ni reinstalar `fosforo-168`, `calendario-168`, `semaforo-168` o los vacíos V2, que conservan los defectos señalados por teléfono. |
| Constancia — medalla y vaso suaves | **REVISAR** | Los actuales `racha-3-168.webp` y `agua-7-168.webp` se reconocen, pero la prueba posterior confirma suavidad. | No hay máster de mayor resolución comprobado en la familia. Priorizar fuente de más detalle o ajuste de presentación; no declarar reutilización apta como está. |
| Planes — trofeo/checklist/glúteos pequeños y planos | **NO DUPLICAR** | Conservar originales de Servicios V3; evaluar escala, superficie y contraste con la comparación H3. | El informe nativo indica problema de tamaño/presentación. No prueba que el máster esté defectuoso. |
| Ejercicios — atleta pequeño en miniaturas | **NO DUPLICAR** | Reutilizar medios exactos ya vinculados; aumentar el área visible/encuadre en la UI si el flujo lo permite. | Evidencia de teléfono, no fallo del MP4 ni autorización para reemplazarlo. |
| Néctar de papaya — bebida genérica con cítrico | **REVISAR** | No se encontró en este cotejo una foto exacta de papaya apta para sustituirla. | No reutilizar una bebida parecida. Mantener rótulo `Imagen ilustrativa` no corrige la discrepancia semántica. |

### Archivos de procedencia de los reutilizables

- `assets/ui/higgsfield-iconos-2026-11-30/FICHA.md` · SHA-256 `3ED6B207723F60F9E2F25148B1CD4C2E4225082CC8337835D8135B5CD1392B7A`.
- Los hashes de cada WebP anterior fueron recalculados sobre los archivos locales y coinciden con la ficha.
- Coste de esta auditoría: **cero créditos**; no se generó ni retocó ningún activo.

## H3 — Comparación opcional de relieve Servicios V3

Archivo preservado byte por byte en este paquete:

- `H/H3-Servicios-V3-relieve-escala-real.png`
- 1536×1210 px, 1,523,661 bytes.
- SHA-256 `43F9C7355B1A9719B82E496841A1B2BDF87F35827FB12447A52D651084DD170B`.
- Fuente exacta: `C:\Users\marco\cf-ppc15\assets\ui\editorial-premium-v2\candidatas-relieve-servicios-v4\Come Feliz - Lamina Relieve Servicios V3 - escala real.png`.

**Dictamen: PASS como lámina comparativa.** Incluye muestras físicas 56×56 en claro y oscuro; a esa escala se distinguen trofeo, checklist y short. El fondo verde oscuro se usa únicamente como soporte de contraste: no se confunde con el volumen del objeto. Los rótulos son exactos: `Reto 21 días`, `Plan personalizado` y `Glúteos`.

**Límite:** la lámina no contiene tres activos de producción sueltos con alfa, no prueba animación, app ni teléfono y **no autoriza integración**. Sirve para decidir escala/relieve conservando los originales aprobados; cualquier cambio de bytes exige nueva revisión.

## Cierre H1–H3

- **PASS:** trazabilidad de evidencia, activos reutilizables identificados por hash y comparación H3 preservada sin cambios.
- **REVISAR antes de integrar:** seis activos P-PC14 aún no separados, medalla/vaso suaves, foto exacta de papaya y prueba nativa de los reemplazos propuestos.
- **No se hizo:** cambios de código, integración, publicación, regeneración, uso de créditos o afirmación de paridad completa.
