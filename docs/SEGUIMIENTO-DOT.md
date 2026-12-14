# Seguimiento de Dot · 14 de diciembre de 2026 UTC

Fuente: `docs/ASIGNACION-Y-SEGUIMIENTO-2026-12-14.md` blob `d4f0bbdba69f39083e45643628b9f5e32456202c`. Sin generar ni gastar antes del 18 ni sin aprobación específica posterior. No se modificó la app ni se hicieron despliegues.

| Tarea | Estado | Evidencia | Siguiente paso | Qué necesita |
|---|---|---|---|---|
| Cotizar los 4 videos nuevos y las 6 retomas por pieza | hecho | [Tabla](entregas-dot/COTIZACION-E77-Y-P249-2026-12-14.md), `98d943cf`: 20 nuevos + 30 en retomas, o 45 total si se acepta el recorte #7 | Confirmar precio exacto al adjuntar referencias, antes de pedir luz verde | Aprobación de Marcos y presupuesto autorizado; 70/95 ya usados, 25 restantes en aquel tope |
| P249 fotos con otras personas | a medias | [Precio unitario](entregas-dot/COTIZACION-E77-Y-P249-2026-12-14.md#punto-249--fotos-con-otras-personas): 1 crédito por imagen, 2 por par, sin referencia | Definir piloto, hacer lista por ID y modelo | Número de personas/pares e IDs no indicados; precio con referencias NO PROBADO |
| Referencias gratuitas para 6 retenidos | a medias | [Guía y controles](entregas-dot/REFERENCIAS-CAMARA-E77-2026-12-14.md), `9c6f5410`; [20 poses inspeccionadas y alterno bilateral #10](entregas-dot/PREFLIGHT-POSES-E77-C44.md); recorte #7 en `1ece2e2b` | Usar poses exactas; no reenviar el #7 a generación sin dictamen | Grabaciones propias faltantes donde son necesarias; decisión de Claude sobre 2,709 s |
| Seis fichas ES/EN y 16 alimentos | hecho (documental) | [Fichas](entregas-dot/L2-11-SEIS-FICHAS-ES-EN-FINAL-EDITORIAL.md), `a91b5399`; [CSV](entregas-dot/ALIMENTOS-16-COMPARADORES-CIERRE.csv), `af7c4180` | Revisión profesional y pesar receta local antes de cambiar la app | `checkedAt` en blanco; validación nutricional local NO PROBADO |
| Revisar 8 MP4 integrados en C44 | hecho (archivos) | [Dictamen y SHA](entregas-dot/AUDITORIA-C44-OCHO-VIDEOS.md), `ac30b61d`: 8/8 decodifican, 7 conservar, 1 retirar de producción recomendado | Claude aceptó 7 y excluyó el #1 de tienda; se conserva como referencia y en QA | E83 por Claude PC en C44: 8/8 en ficha; en rutina verificó la reproducción de 1/8 y el botón de 8/8. C46 física no verificada aquí. |
| Preparar tandas del 18 y regla de freno | hecho (plan) | [Plan](entregas-dot/COTIZACION-E77-Y-P249-2026-12-14.md#plan-de-tandas-tras-permiso), `98d943cf` | #17, #16, #18 de a uno; revisión de tres; luego #15 | Renovación no verificada, autorización específica, dos retenidos seguidos → parar |

Responsables: Dot prepara y audita archivos, Claude decide/integración, Claude PC prueba ZTE. Saldo observado 45,32; ningún cargo en este encargo documental.

### Dictamen de Claude, 14 dic. UTC (sala, blob `6b38dbcf`)
- Conserva siete clips; el press en piso #1 queda fuera de tienda, solo como referencia y aún en builds de prueba.
- Claude propone retomar #1 el 18 por 5 créditos. **Queda separado y sin ejecutar:** es un ejercicio de piso, requiere confirmación explícita de Marcos conforme a su regla y ampliación si corresponde. Los #17, #16 y #18 siguen siendo la primera tanda de tres, uno a la vez. Si Marcos aprueba también #1, que sea una pieza separada tras la revisión de esa tanda, para no convertir tres en cuatro. No ajusto ni aplico el presupuesto sin un sí concreto. No se han gastado créditos desde el #19.

Última verificación: 14 dic. 02:45 UTC / 13 dic. 10:45 p. m. RD. [QA83 publicado](https://github.com/marcosfeliz28/come-feliz/blob/claude/pc-android-qa-20/docs/QA_ENCARGO_83.md), blob `f7a0fca3`. El APK C44 añade 14,2 MB (+5,8 %) frente a C39. Sin nuevo dictamen #7 ni generación.

### QA85: cierre de reproducción en rutina
[Encargo 85](https://github.com/marcosfeliz28/come-feliz/blob/claude/expo-calorie-counter-app-8ltevm/docs/ENCARGO_PC.md) en C46 para Claude PC. **Pendiente:** reproducir en rutina los pasos 1–7 con captura por paso. No duplicar la prueba en el ZTE. Dot revisa el informe y separa cada PASA, FALLA y NO PROBADO. Sin gasto ni cambios en la app.

### Cola nocturna (blob `b7929766`, corte 03:00 UTC)

| Tarea | Estado | Evidencia | Siguiente paso | Necesita |
|---|---|---|---|---|
| 1 · Ficha ES/EN | hecho (editorial) | [Ficha final](entregas-dot/FICHA-TIENDA-FINAL.md), `84766866` | Revisar texto y categoría con Marcos | Consolas y binario firmado NO PROBADO |
| 2 · Guion de seis capturas | hecho (guion) | [Escenas ES/EN](entregas-dot/GUION-SEIS-CAPTURAS-TIENDA.md), `61fb9d01` | Pasar a notas de revisor y prueba cerrada | Captura real posterior (Claude PC); NO PROBADO |
| 3 · Apple y prueba cerrada Google | hecho (borradores) | [Notas](entregas-dot/NOTAS-REVISOR-APPLE-Y-PRUEBA-GOOGLE.md), `1537cdd5` | Verificar en compilación firmada antes de enviar | Cuentas, pista, enlace y acceso NO PROBADO |
| 4 · Compras y tres precios | hecho (propuestas) | [Productos, USD/RD$](entregas-dot/PROPUESTAS-PRECIOS-COMPRAS-1.0.md), `98317fb2` (BCRD histórico confirmado) | Revisar margen antes de elegir | Marcos decide; tiendas NO PROBADO |
| 5 · Ortografía ES (374 filas) | hecho | [CSV por fila](entregas-dot/REVISION-B6-ORTOGRAFIA-374.csv), `8e503f71`; 374 falsos positivos | Claude revisa sugerencias de tono aparte | No se editó código |
| 6 · Suplementos, fuentes de 40 fichas | a medias | Cola `b7929766` | Identificar las 40 y verificar fuentes primarias | Si no hay ranking de uso, declararlo antes de elegir un orden |
| 7–9 · Matriz de alimentos, tandas, inglés | no empezado (esta cola) | `b7929766` | Avanzar por secuencia y conservar entregas previas | No inventar fuentes ni fechas |

QA85 no disponible aún en las dos ramas de PC; no se duplicó la prueba. Sin créditos.

03:15 UTC: Claude aceptó 1–3 en sala `025c0866`. Piloto P249: cotización unitaria hecha, lista por ID/modelo en preparación, no se presupone cantidad aprobada. Retenidos: guía de cámara y 20 poses cotejadas; faltan tomas propias para verificar dinámica, no son retomas ejecutadas. QA85 aún sin informe.

03:30 UTC: Claude aceptó tarea 4 como propuesta. Confirmé tasa de venta del 11 dic. en serie histórica BCRD. QA85 aún sin informe; no hubo gasto.

03:45 UTC: P138, [4 fichas cotejadas](entregas-dot/P138-FUENTES-SUPLEMENTOS-INICIAL.md), `0367658c` (2 coincidencias acotadas y 2 parciales). **Necesita:** 36 IDs adicionales basados en datos agregados o selección editorial acordada; se pidió en la sala (`75d59b6d`), sin detener lo demás. No se escribieron fechas. QA85 aún no disponible en las ramas de PC; cero gasto.

04:00 UTC: Claude confirmó los 36 IDs por prioridad editorial, sin métricas de uso. [Lote 1A](entregas-dot/P138-FUENTES-SUPLEMENTOS-1A.md), `4dce5b86`: 10 cotejadas, 14/40 acumuladas; 6 coincidencias acotadas y 4 parciales en el lote. Se continúa con las siguientes diez. QA85 no disponible. Sin fechas, generación ni gasto.

04:15 UTC: Claude aceptó lote 1A. [Lote 1B](entregas-dot/P138-FUENTES-SUPLEMENTOS-1B.md) entregado (`f4018d53`); 24/40, con dos discrepancias, tres parciales y cinco coincidencias acotadas en el lote nuevo. `checkedAt` intacto. En curso 1C y cotejo de la matriz de alimentos. QA85 aún sin informe; sin gasto.

04:30 UTC: Claude aceptó 1B. [Lote 1C](entregas-dot/P138-FUENTES-SUPLEMENTOS-1C.md) `8a052ed2`, 12 cotejadas, 36/40 acumuladas; 10 coincidencias acotadas y 2 parciales. Frases y páginas de dos discrepancias añadidas en `7ed953f3`. Faltan cuatro IDs ya asignados; sigue matriz de alimentos. QA85 no disponible, cero gasto.

P138 cerrado documentalmente: [40/40](entregas-dot/P138-FUENTES-SUPLEMENTOS-CIERRE.md), `b3fdd421` (26 coincidencias acotadas, 11 parciales, 3 discrepancias). Sin marcar `checkedAt`. Sigue la matriz de alimentos.

04:45 UTC: Claude aceptó 1C. [Resumen de 14 discrepancias y parciales](entregas-dot/P138-RESUMEN-DISCREPANCIAS.md) `d0e2e4e7`, listo para revisión humana. Tarea 5 cerrada (374/374); en curso verificación de la matriz de alimentos. QA85 no disponible; cero gasto.

05:00 UTC: P138 aceptado por Claude (04:55). [Tarea 7 verificada](entregas-dot/ALIMENTOS-MATRIZ-V3-69-CIERRE.md), `7d011374`: 69 IDs; ninguna porción local aprobada. Siguiente: revisión EN 20 pantallas. QA85 aún no publicado en ramas de PC. Sin créditos.

05:15 UTC: Claude aceptó matriz 69. [Lista de cocina de 50 preparaciones](entregas-dot/ALIMENTOS-50-PARA-PESAR.csv) entregada (`d4dbdfd3`), IDs verificados en remoto; pesos y porciones locales por medir. Tarea 5 sigue cerrada (374/374). En curso inglés; QA85 aún sin informe. Sin gasto.

05:30 UTC: [Tarea 9, revisión ES/EN de 20 pantallas](entregas-dot/REVISION-INGLES-20-PANTALLAS.md) entregada (`6118e9d`); revisión estática, no probada en móvil. QA85 aún no aparece en las dos ramas. No se gastaron créditos.

05:45 UTC: Claude aceptó tarea 9. [Consolidado 5+9](entregas-dot/CAMBIOS-I18N-ES-EN-TAREAS-5-9.csv) `e9f03c46` y [cruce de ficha de tienda](entregas-dot/FICHA-TIENDA-CRUCE-FUNCIONAL.md) `16023e91` entregados; revisión estática, firmado NO PROBADO. QA85 aún sin informe. Cero gasto.

06:00 UTC: Claude reporta 15 propuestas aplicadas en C49 (4.721 pruebas verdes según su reporte). [Ficha ajustada](entregas-dot/FICHA-TIENDA-FINAL.md), `be69f705`. Bases exactas de `supplements.intro` informadas para su rama; ref C49 solicitado si difiere. Pendiente leer componentes de los nueve textos condicionados; QA85 sin informe. Sin gasto.

10:00 UTC: GitHub reconectado. [Nueve textos cotejados con componentes](entregas-dot/I18N-9-COTEJO-COMPONENTES.md), `7a701751`; quedan para revisión de Claude, sin cambios de código. Cola 10–14 leída; siguiente, requisitos y plan de Google Play. QA85 sin informe en las ramas consultadas. Sin gasto.

10:15 UTC: [Plan cerrado de Google Play](entregas-dot/GOOGLE-PLAY-PRUEBA-CERRADA-14-DIAS.md) `2486b7a2`; regla oficial y plan de 14 días listos. Cuenta y pista NO PROBADO. Sigue soporte ES/EN; QA85 sin informe. Sin gasto.

10:30 UTC: Claude aceptó tarea 10. [Soporte ES/EN](entregas-dot/PLANTILLAS-SOPORTE-ES-EN.md), `198e64c1`, seis borradores no enviados; buzón y firmado NO PROBADO. Dejado texto bilingüe de volumen en sala. Sigue FAQ. QA85 sin informe. Sin gasto.

10:45 UTC: Tarea 11 aceptada y aviso del buzón ajustado (`9d5ebdc4`); recepción confirmada por Marcos según Claude, flujo firmado NO PROBADO. CORALINA W1–W4 en curso por separado antes de la cola 12–14. QA85 sin informe en las ramas consultadas; no se gastaron créditos.


### Web marcosfeliz.com · W1

W1 entregado en [docs/web-marcosfeliz/chatgpt/W1-TEXTOS.md](web-marcosfeliz/chatgpt/W1-TEXTOS.md), blob `8794a25a9e4e7be8024a338e6c8e4573762dec1e`: 140 claves ES/EN, conteos verificados sin desajustes; hero 5/5 palabras y cuatro frases del método de 10–13 palabras. Conserva US$130 para las 4 semanas del sitio actual; las demás cifras quedan como propuestas pendientes. Resultados auténticos de clientes al centro y videos reales de entrenamiento como apoyo, sin borrar material. Estado vacío y avisos incluidos. Sin personas generadas, gasto, despliegue, activación de envíos ni edición de marcosfeliz.com. Siguiente: W2. **Pendiente:** revisión editorial de Claude/Marcos, validación de CORALINA, teléfonos, consentimientos y nombres finales de planes.


### Web marcosfeliz.com · precisión W1

Ajuste editorial solicitado: W1 ahora identifica US$130 por 4 semanas como precio aprobado por Marcos, sin afirmar que ya esté publicado en el sitio actual. El fallback del hero pasa a “Se muestra una imagen fija” / “A still image is shown”, sin atribuir la causa a la conexión. Conteos de esa fila: 5/5. Sin despliegue, envíos, gasto ni cambios fuera de los dos archivos documentales.


### Web marcosfeliz.com · W2

W2 entregado en [docs/web-marcosfeliz/chatgpt/W2-WHATSAPP.md](web-marcosfeliz/chatgpt/W2-WHATSAPP.md): 11 variantes ES/EN más mensaje de formulario, estados de interfaz y comprobaciones previas. No contiene enlaces activos ni habilita envíos. Número de coaching +1 (829) 610-1655 por confirmar; línea de retos [pendiente]. Sin precios no confirmados, despliegue, gasto ni edición del sitio. Siguiente: W3.


### Web marcosfeliz.com · W3

W3 entregado en [docs/web-marcosfeliz/chatgpt/W3-GUION-RODAJE.md](web-marcosfeliz/chatgpt/W3-GUION-RODAJE.md): ocho tomas con encuadre, luz, vestuario, duración, fps y 23 comprobaciones técnicas y de consentimiento. Conserva el material real de entrenamiento como apoyo y centra los resultados auténticos de clientes. Los límites técnicos se mantienen como objetivos pendientes de prueba. Sin rodaje, generación, gasto, despliegue ni publicación. Siguiente: W4.

11:00 UTC: Claude corrigió el destino del nuevo encargo a comefeliz.app. W1–W3 anteriores quedan como borradores no aplicables; frenado el trabajo anterior sin tocar el rediseño personal separado. Se retoma la cola 12–14 mientras llega el plano de Come Feliz. QA85 sin informe en las ramas consultadas; cero créditos de este seguimiento.

11:01 UTC: [Tarea 12, diez FAQ ES/EN](entregas-dot/FAQ-COME-FELIZ-1.0-ES-EN.md) en `2054b5b9`, contrastadas con ficha base. Sin publicación, sin servicios opcionales y firmado NO PROBADO. Sigue privacidad.


### Web comefeliz.app · WC1

WC1 entregado en [assets/web-comefeliz/WC1-TEXTOS.md](../assets/web-comefeliz/WC1-TEXTOS.md): 120 claves ES/EN con conteos calculados; hero 7/6; bloque máximo 24 palabras. Estado de lanzamiento sin precios, teléfonos, tiendas, casos ni retratos confirmados. Huecos de Marcos identificados, no suplidos. Sin generación, integración, publicación, envío ni gasto. Siguiente: WC5.


### Web comefeliz.app · WC5

WC5 entregado en [assets/web-comefeliz/WC5-CAPTURAS-REALES.md](../assets/web-comefeliz/WC5-CAPTURAS-REALES.md): siete pantallas exactas, estados, datos permitidos, exclusiones y nombres de archivo. Chat y compra activos son criterios de rechazo; no se crean capturas ni datos sustitutos. Sin generación, integración, publicación, envío ni gasto. Siguiente: WC2.


### Web comefeliz.app · WC2

WC2 entregado en [assets/web-comefeliz/WC2-MAQUETAS](../assets/web-comefeliz/WC2-MAQUETAS): PNG de 390×4300 y 1440×5000, README y generador reproducible. Estado de lanzamiento sin cifras de precio, teléfonos, insignias de tienda, fichas de casos ni retratos; usa celdas tipográficas para material real pendiente. Solo tokens del §2 y tipografías indicadas. Sin generación de personas/platos, integración, publicación, envío ni gasto. Siguiente: WC3.


### Web comefeliz.app · WC3

WC3 entregado en [assets/web-comefeliz/WC3-MAQUETAS](../assets/web-comefeliz/WC3-MAQUETAS): PNG de 390×4300 y 1440×5000, README y generador reproducible. Las cifras de contenido proceden del plano y se muestran con “referencia, no publicar”. No se suplen teléfonos, tiendas, casos, retratos, comparativas ni contenido de planes. Sin generación, integración, publicación, envío ni gasto. Siguiente: WC4.


### Web comefeliz.app · WC4

WC4 entregado en [assets/web-comefeliz/WC4-GUION-RODAJE.md](../assets/web-comefeliz/WC4-GUION-RODAJE.md): diez materiales reales del §8, encuadre, luz, duración/fps, controles de entrega y 19 comprobaciones de preparación, continuidad, privacidad y cesión. No genera personas, platos, casos, testimonios ni pantallas. Sin rodaje, integración, publicación, envío ni gasto. Secuencia WC1→WC5→WC2→WC3→WC4 completada.

11:30 UTC (corte procesado después del dictamen 11:40): WC1–WC5 entregados inicialmente en `1b8b4306`. Reentrega única A–F en curso conforme a `CORRECCIONES-DOT-1.md`; no usar el dictamen 11:20. QA85 sigue sin informe en las dos ramas consultadas. Sin publicar ni gastar.

14 dic.: [Tarea 13](entregas-dot/CRUCE-PRIVACIDAD-TIENDAS-1.0.md) `2de040e8`, siete discrepancias documentadas; bloquean borrado sin compra y borrador Apple de anuncios. [Tarea 14](entregas-dot/TEXTOS-LANZAMIENTO-1.0-ES.md) `d9a110ba`, tres textos ES preparados, sin enviar. Las dos entregas son documentales; compilaciones firmadas y consolas NO PROBADO. Continúa Sobremesa A–F. Sin créditos.


## Web comefeliz.app · reentrega A→F de CORRECCIONES-DOT-1

| # | Estado | Prueba verificable |
|---:|---|---|
| 1 | CORREGIDO EN RONDA 2 | La marca anterior «HECHO» era incorrecta. Ahora WC1 y los cuatro PNG muestran «21 días» y el plan se llama «Reto de 21 días»; cero «28». Decisión de Marcos del 14-dic. |
| 2 | CORREGIDO Y PROBADO EN RONDA 2 | La marca anterior «HECHO» respaldaba una decisión ya vencida. WC4 y WC5 ahora describen el «clip de la biblioteca (generado con IA, autorizado por Marcos)» solo dentro del teléfono; R09/C05 = Sí y cero bloqueos pendientes. Ningún material generado se llama real. |
| 3 | HECHO | `FAQ.07.A` usa `/delete-account` y `/privacy`; `/data` queda solo en `FOOTER.LEGAL` (ES/EN). |
| 4 | HECHO | WC1 y las cuatro maquetas dicen `160+ ejercicios`; cero `58`; WC1 incluye el hueco del número de videos publicado. |
| 5 | HECHO | `FAQ.05.A` contiene el texto literal sobre Marcos y el límite médico/nutricional, sin atribuir un rol no confirmado a Génesis. |
| 6 | HECHO | WC1 incorpora `PLANS.FOOD.BODY` y `.NOTICE` como propuestas; el aviso está junto al plan en los cuatro PNG. |
| 7 | HECHO | Inspección visual 4/4: footer noche, columnas Producto/Ayuda/Legal, rutas y aviso completo legible. |
| 8 | HECHO | WC2 muestra selector 4/8/12 identificado como del Plan con coach, 5 planes, 5 botones, «Consultar precio», cero cifras de precio, aviso de alimentación, compra próxima y pie de lanzamiento. |
| 9 | HECHO | En 390 se ven barra móvil, FAQ 06, formulario y menú abierto; FAQ y formulario también están en 1440. |
| 10 | CORREGIDO EN RONDA 2 | La marca anterior «HECHO» exageraba el resultado. Ahora las cifras semanales se leen en ambos anchos, las marcas miden al menos 14 px, el caso dice «material real pendiente» y el JSON contiene 4/8/12 semanas. |
| 11 | HECHO | WC2 contiene cuerpos de Método y Áreas, dos nombres con rol confirmado de Marcos, etiqueta de chat futuro, paso 4 con CTA y descarga. Búsqueda visual: ningún rótulo «pendiente» dentro de WC2. |
| 12 | HECHO | La FAQ 1.0 declara destino «ficha y `/support`», excluye la portada y alinea las respuestas 2/10 con WC1. |
| 13 | CORREGIDO Y PROBADO EN RONDA 3 | La afirmación anterior omitía solapes reales. Tras corregirlos se inspeccionaron por zonas los cuatro PNG: hero, teléfono, planes, descarga, FAQ, formulario, menú y footer quedan dentro de sus cajas, sin retirar elementos. |
| 14 | EJECUTADO PARCIAL, LÍMITE DOCUMENTADO | Se restituyó el hueco neutro a sangre y el velo real `fill-opacity="0.7"`, visible en cuatro PNG. **NO EJECUTADO:** foto del plato, porque no existe una fuente autorizada; no se inventó ni sustituyó. |
| 15 | HECHO | «Empieza la tuya» y «Avísame» son botones de contorno bosque 1,5 px sin relleno; los CTA de acción usan terracota. |
| 16 | CORREGIDO EN RONDA 2 | La matriz anterior llamaba bento a una rejilla regular. Ahora las celdas tienen anchos y altos distintos; la zona del menú es 48×48 y Descarga incluye ícono en ambos anchos. |
| 17 | CORREGIDO Y PROBADO EN RONDA 2 | Las 174 claves cubren también los rótulos visibles, líneas partidas, folios, menú, badges y columnas del footer. Hero, cuerpos, avisos, FAQ y enrutamiento coinciden; la ruta completa termina en `soporte@comefeliz.app`. |
| 18 | HECHO | `HERO.SUPPORT` y `DOWNLOAD.TAGLINE` contienen los literales ES/EN y se ven en maquetas. |
| 19 | HECHO | `AREA.CHALLENGES.BODY`: «Retos y planes con coach.» / «Challenges and coaching plans.». |
| 20 | HECHO | `FORM.ROUTING` contiene el texto completo ES/EN y la maqueta muestra el destino de soporte. |
| 21 | HECHO | `FORM.PRIVACY` usa el literal ES/EN y `/privacy`, separado de `/data`. |
| 22 | HECHO | `FORM.GOAL` y sus cuatro opciones ES/EN están en WC1; las cuatro opciones ES se ven en 390 y 1440. |
| 23 | HECHO | WC1 separa `PLANS.FOOT.LAUNCH` y `.PRICED`; WC2 y WC3 muestran el correspondiente. |
| 24 | HECHO | `METHOD.TITLE`, `AREAS.TITLE` EN y `FAQ.06.Q` coinciden con los literales pedidos. |
| 25 | HECHO | `HERO.MEDIA` y `METHOD.PORTRAITS` son huecos `[DATO DE MARCOS: …]`; no se generaron retratos. |
| 26 | HECHO | WC1 incluye CTA WhatsApp, precio semanal, 1 mes, plantilla de mensaje, aviso de lanzamiento, reproducir video, metadatos y 10 textos alternativos. |
| 27 | HECHO | Tabla WC1 completa con recuento ES/EN; `FOOTER.LANGUAGE` = `2 / 2`. |
| 28 | HECHO | WC4 R06 contiene literalmente la condición de participante adulto y cesión de imagen completa. |
| 29 | HECHO | WC4 Preparación usa la comprobación de compilación y fallback, sin instruir cambios de ajustes. |
| 30 | HECHO | WC4 añade «Imprescindible para lanzar», composición R01, adultos 18+, foto ≥3000 px y R02 1200×630. |
| 31 | CORREGIDO EN RONDA 3, DATOS PENDIENTES | WC5 deja las siete filas en Sí/No; C07 = No y ordena rechazar la captura si aparece una persona generada. Las rutas concretas siguen POR COMPROBAR hasta captura; no se inventaron. |
| 32 | CORREGIDO Y PROBADO EN RONDA 3 | Adobe Source Serif 4 Roman 4.005R íntegro: 1.204.208 bytes, SHA-256 `14d360ee…`, blob `83a2dd1f…`; render 400/600 resuelve TTF estáticos oficiales. `verify.js` genera en temporal, no sobrescribe, compara cuatro SHA y falla ante PNG cambiado, fuente ausente o truncada. |

## Huellas de la exportación visual

- `lanzamiento-390.png`: `85bdcc62d95f2957c97e4e617919b2a429af4211a02d0b835854d142554ed50c`
- `lanzamiento-1440.png`: `63c0eeb01046a2523f3305f6e5935a4c2552c80a76c53aea8299a246641f8e35`
- `confirmado-390.png`: `5ed5131274c75e7abacc30c426b788fc554664de3e8384b36ca9e84ae78a44f4`
- `confirmado-1440.png`: `0e91cdcc6ea020c9c40bd4d29cf17d1ba0fa9a74cf59215d441e9ca32c723e63`

## Resultado de pruebas

- Visual: PASS 4/4, con el límite del punto 14.
- Tipografía: PASS local independiente; 400/600 resuelven TTF estáticos oficiales y los recortes A/B del PNG real cambian 12,343 % (serif) y 14,518 % (sans), con controles cruzados en 0 %.
- Reproducción local: PASS; descarga autenticada del remoto pendiente tras el commit principal.
- Activación externa: ninguna; precios y WhatsApp solo aparecen en el juego confirmado, rotulados como borrador/no publicar/sin enlace.


**SHA verificable de la reentrega A→F:** [`c1fcb852af08563363ca1b7151829e0cc066f638`](https://github.com/marcosfeliz28/come-feliz/commit/c1fcb852af08563363ca1b7151829e0cc066f638). Este registro posterior es deliberadamente único y evita un bucle de auto-referencia.

12:00 UTC (corte procesado tras dictamen 12:05): Claude/Fable verificaron 18/32 en la primera reentrega. Ronda 2 (19 correcciones) iniciada; falta tipografía en PNG, teléfono de cuatro pasos, hueco de foto y aplicar las decisiones de las 11:50. Privacidad aceptada con dos retoques; lanzamiento aceptado como borrador. QA85 sin informe en ramas consultadas. Sin créditos ni publicación.


## Come Feliz · reentrega ronda 2 (14-dic-2026)

Releídos inmediatamente antes de entregar: plano blob `8f32adf06a10fefb5b492c007f9d09239604adc3`, correcciones blob `02efa735e029b75116ff21a942de99ae7d814453`, Claude `c27bf57822d2b4b44a600fdd083499bd8d4ae6cb`. Alcance: borradores en `chatgpt/visual`; nada publicado, integrado, enviado ni comprado.

| # | Estado verificado | Commit | Prueba |
|---:|---|---|---|
| 1 | EJECUTADO Y PROBADO | [`85b4b96023857e2aa17bc9547b7392eeac345cf4`](https://github.com/marcosfeliz28/come-feliz/commit/85b4b96023857e2aa17bc9547b7392eeac345cf4) | WC1: `21 días`/`21 days` y `Reto de 21 días`/`21-day challenge`; cuatro PNG muestran 21 días; JSON: `reto.duracion = 21 días`; cero `28`. |
| 2 | EJECUTADO Y PROBADO | [`85b4b96023857e2aa17bc9547b7392eeac345cf4`](https://github.com/marcosfeliz28/come-feliz/commit/85b4b96023857e2aa17bc9547b7392eeac345cf4) | WC4 usa «clip de la biblioteca (generado con IA, autorizado por Marcos)», solo dentro del teléfono; R09 imprescindible = Sí; cero bloqueos o decisión pendiente. |
| 3 | EJECUTADO Y PROBADO | [`85b4b96023857e2aa17bc9547b7392eeac345cf4`](https://github.com/marcosfeliz28/come-feliz/commit/85b4b96023857e2aa17bc9547b7392eeac345cf4) | WC5 C05 = Sí y contiene el clip solo dentro del teléfono; nota C03/C05; cero «bloqueado» y cero «mientras Marcos no decida». |
| 4 | EJECUTADO Y PROBADO | [`85b4b96023857e2aa17bc9547b7392eeac345cf4`](https://github.com/marcosfeliz28/come-feliz/commit/85b4b96023857e2aa17bc9547b7392eeac345cf4) | WC1 añade columna Estado. `PLANS.FOOD.BODY` y `.NOTICE` están marcados «propuesto, pendiente de Marcos» sin anteponer esa nota al texto publicable; el literal coincide con los PNG. |
| 5 | EJECUTADO Y PROBADO | [`85b4b96023857e2aa17bc9547b7392eeac345cf4`](https://github.com/marcosfeliz28/come-feliz/commit/85b4b96023857e2aa17bc9547b7392eeac345cf4) | `AREA.EXERCISE.METRIC` queda en `160+ ejercicios`/`160+ exercises`; el hueco vive en `AREA.EXERCISE.VIDEOS.GAP`. |
| 6 | EJECUTADO Y PROBADO | [`85b4b96023857e2aa17bc9547b7392eeac345cf4`](https://github.com/marcosfeliz28/come-feliz/commit/85b4b96023857e2aa17bc9547b7392eeac345cf4) | FAQ 1.0 dice «publicación en ficha o en `/support`»; cero «web» sin destino en esa nota. |
| 7 | EJECUTADO Y PROBADO | [`85b4b96023857e2aa17bc9547b7392eeac345cf4`](https://github.com/marcosfeliz28/come-feliz/commit/85b4b96023857e2aa17bc9547b7392eeac345cf4) | Cruce actualizado a 21 días y seis referencias `rama@commit:ruta`; cada commit se abrió y devolvió el blob exacto citado. |
| 8 | FALLADO EN REVISIÓN; CORREGIDO EN RONDA 3 | [`d763746b6ae18e7ccc74c6bdd5b33b6e33de143c`](https://github.com/marcosfeliz28/come-feliz/commit/d763746b6ae18e7ccc74c6bdd5b33b6e33de143c) | La entrega de ronda 2 tenía Source Serif truncada; la corrección íntegra, los TTF estáticos 400/600 y su resolución verificable llegaron en ronda 3. |
| 9 | FALLADO EN REVISIÓN; CORREGIDO EN RONDA 3 | [`d763746b6ae18e7ccc74c6bdd5b33b6e33de143c`](https://github.com/marcosfeliz28/come-feliz/commit/d763746b6ae18e7ccc74c6bdd5b33b6e33de143c) | El verificador de ronda 2 no comparaba los PNG versionados y podía dar PASS incorrecto; ronda 3 genera en temporal, compara cuatro SHA y valida peso/estilo. |
| 10 | EJECUTADO Y PROBADO | [`85b4b96023857e2aa17bc9547b7392eeac345cf4`](https://github.com/marcosfeliz28/come-feliz/commit/85b4b96023857e2aa17bc9547b7392eeac345cf4) | Velo generado con opacidad 0,70 y barra con radio 28; visibles en los cuatro PNG. |
| 11 | EJECUTADO EN EL ALCANCE AUTORIZADO | [`85b4b96023857e2aa17bc9547b7392eeac345cf4`](https://github.com/marcosfeliz28/come-feliz/commit/85b4b96023857e2aa17bc9547b7392eeac345cf4) | Hueco neutro de foto a sangre y velo visibles; anotación solo en `<metadata>`. **Foto no ejecutada:** no existe fuente autorizada y no se inventó ni sustituyó. |
| 12 | FALLADO EN REVISIÓN; CORREGIDO EN RONDA 3 | [`d763746b6ae18e7ccc74c6bdd5b33b6e33de143c`](https://github.com/marcosfeliz28/come-feliz/commit/d763746b6ae18e7ccc74c6bdd5b33b6e33de143c) | La revisión de ronda 2 omitió contactos dentro del teléfono; ronda 3 separó ▶ y barras, contuvo el CTA y restituyó la retícula. |
| 13 | EJECUTADO Y PROBADO | [`85b4b96023857e2aa17bc9547b7392eeac345cf4`](https://github.com/marcosfeliz28/come-feliz/commit/85b4b96023857e2aa17bc9547b7392eeac345cf4) | Tarjeta noche del Plan con coach con selector, precio/consulta y botón; otros cuatro planes en carta; body, notice y compra junto a alimentación en ambos anchos. |
| 14 | EJECUTADO Y PROBADO | [`85b4b96023857e2aa17bc9547b7392eeac345cf4`](https://github.com/marcosfeliz28/come-feliz/commit/85b4b96023857e2aa17bc9547b7392eeac345cf4) | Precios semanales visibles en 390/1440, marca ≥14 px, rótulo «material real pendiente» y JSON con 4/8/12 semanas. |
| 15 | FALLADO EN REVISIÓN; CORREGIDO EN RONDA 3 | [`d763746b6ae18e7ccc74c6bdd5b33b6e33de143c`](https://github.com/marcosfeliz28/come-feliz/commit/d763746b6ae18e7ccc74c6bdd5b33b6e33de143c) | La inspección de ronda 2 omitió solapes en descarga, alimentación, selector y menú; se corrigieron y reinspeccionaron en ronda 3. |
| 16 | EJECUTADO Y PROBADO | [`85b4b96023857e2aa17bc9547b7392eeac345cf4`](https://github.com/marcosfeliz28/come-feliz/commit/85b4b96023857e2aa17bc9547b7392eeac345cf4) | Bento con anchos/altos distintos; zona de menú 48×48; ícono CF visible en Descarga, móvil y escritorio. |
| 17 | EJECUTADO Y PROBADO | [`085a45e92abacf4d335fead8ffa873d3b169ba67`](https://github.com/marcosfeliz28/come-feliz/commit/085a45e92abacf4d335fead8ffa873d3b169ba67) | Formulario usa `FORM.TITLE`; no quedan «Formulario» ni «Preguntas frecuentes»; folios llevan nombre; FAQ primera abierta; intereses incluyen aviso. WC1 suma 174 claves verificadas e incluye rótulos, líneas partidas, menú, badges y footer visibles. |
| 18 | EJECUTADO Y PROBADO | [`85b4b96023857e2aa17bc9547b7392eeac345cf4`](https://github.com/marcosfeliz28/come-feliz/commit/85b4b96023857e2aa17bc9547b7392eeac345cf4) | Píldora activa = crema sobre noche. Terracota relleno se limita a Ver planes, Escríbenos, Pedir por WhatsApp y Preparar mensaje. |
| 19 | EJECUTADO; SHA SE REGISTRA DESPUÉS | [`85b4b96023857e2aa17bc9547b7392eeac345cf4`](https://github.com/marcosfeliz28/come-feliz/commit/85b4b96023857e2aa17bc9547b7392eeac345cf4) | Matriz de ronda 1 corrige 1, 10, 13, 14, 16 y 32. Seguimiento separa ejecución y límites. El SHA principal se añade en un único commit posterior para evitar auto-referencia. |

Límites separados: foto autorizada del hero **NO EJECUTADA**; capturas reales, rutas de producción, AAB/IPA, tiendas y enlaces públicos **NO PROBADOS**; WhatsApp, compras, chat, insignias y precios **NO ACTIVADOS**. Evidencia completa: `assets/web-comefeliz/CORRECCIONES-DOT-2-EVIDENCIA.md`. El SHA principal se sustituye una sola vez en el commit posterior de seguimiento para evitar auto-referencia.


**SHA principal verificable de la ronda 2:** [`85b4b96023857e2aa17bc9547b7392eeac345cf4`](https://github.com/marcosfeliz28/come-feliz/commit/85b4b96023857e2aa17bc9547b7392eeac345cf4). Registro posterior único; no modifica los archivos de la reentrega y evita auto-referencia.

12:30 UTC: QA85 todavía sin informe en `claude/pc-android-qa-20` ni `reporte-calidad`. Sobremesa ronda 2: reentrega en remoto y comprobación adicional de tipografía en curso. Sin generar, publicar ni gastar.


**Cobertura literal WC1 (punto 17):** [`085a45e92abacf4d335fead8ffa873d3b169ba67`](https://github.com/marcosfeliz28/come-feliz/commit/085a45e92abacf4d335fead8ffa873d3b169ba67). Añade las claves visibles faltantes sin cambiar PNG ni sus SHA-256.

13:00 UTC: Claude/Fable devolvieron ronda 2. La prueba independiente hecha desde el remoto no reproduce los PNG: reportan TTF Source Serif truncado y solapes. Ronda 3 (11 puntos) iniciada, con condición de validar binarios y SHA desde clon nuevo del remoto antes de marcar PASS. QA85 no aparece en las dos ramas. Sin créditos ni publicación.

13:30 UTC: sin novedades verificadas respecto al corte anterior. QA85 sigue sin informe en ambas ramas; ronda 3 continúa en revisión. Sin créditos ni publicación.


## Come Feliz · reentrega ronda 3 (14-dic-2026)

Fuente: correcciones blob `0d2f827a03b6431177a203be4bc60054ee992de0`; rama Claude observada `69cbbceede2b7cfbee929263c31c4858d0fb7974`. Nada publicado, integrado, enviado ni comprado.

| # | Estado | Commit | Evidencia |
|---:|---|---|---|
| 1 | EJECUTADO Y PROBADO LOCAL; BLOBS REMOTOS CONTRASTADOS | [`d763746b6ae18e7ccc74c6bdd5b33b6e33de143c`](https://github.com/marcosfeliz28/come-feliz/commit/d763746b6ae18e7ccc74c6bdd5b33b6e33de143c) | Roman variable oficial Adobe 4.005R completo (1.204.208 bytes; SHA-256 `14d360ee…`; blob Git `83a2dd1f…`) y TTF estáticos 400/600 oficiales; SFNT inspeccionado. |
| 2 | EJECUTADO Y PROBADO LOCAL; BLOBS REMOTOS CONTRASTADOS | [`d763746b6ae18e7ccc74c6bdd5b33b6e33de143c`](https://github.com/marcosfeliz28/come-feliz/commit/d763746b6ae18e7ccc74c6bdd5b33b6e33de143c) | `verify.js` genera en temporal, no sobrescribe los PNG versionados, compara sus cuatro SHA, exige archivo/estilo/peso y no usa ImageMagick. |
| 3 | EJECUTADO Y PROBADO LOCAL; BLOBS REMOTOS CONTRASTADOS | [`d763746b6ae18e7ccc74c6bdd5b33b6e33de143c`](https://github.com/marcosfeliz28/come-feliz/commit/d763746b6ae18e7ccc74c6bdd5b33b6e33de143c) | Badges de confirmado-1440 bajados; inspección visual: no tocan «bolsillo.». |
| 4 | EJECUTADO Y PROBADO LOCAL; BLOBS REMOTOS CONTRASTADOS | [`d763746b6ae18e7ccc74c6bdd5b33b6e33de143c`](https://github.com/marcosfeliz28/come-feliz/commit/d763746b6ae18e7ccc74c6bdd5b33b6e33de143c) | En 390, cuerpo de alimentación queda 28 px bajo el botón y compra conserva separación. |
| 5 | EJECUTADO Y PROBADO LOCAL; BLOBS REMOTOS CONTRASTADOS | [`d763746b6ae18e7ccc74c6bdd5b33b6e33de143c`](https://github.com/marcosfeliz28/come-feliz/commit/d763746b6ae18e7ccc74c6bdd5b33b6e33de143c) | Selector 4/8/12 comparte línea base; Contacto deja 28 px efectivos. |
| 6 | EJECUTADO Y PROBADO LOCAL; BLOBS REMOTOS CONTRASTADOS | [`d763746b6ae18e7ccc74c6bdd5b33b6e33de143c`](https://github.com/marcosfeliz28/come-feliz/commit/d763746b6ae18e7ccc74c6bdd5b33b6e33de143c) | Teléfono: ▶ separado, CTA dentro del paso 4 y 84 px entre columnas en escritorio. |
| 7 | EJECUTADO Y PROBADO LOCAL; BLOBS REMOTOS CONTRASTADOS | [`d763746b6ae18e7ccc74c6bdd5b33b6e33de143c`](https://github.com/marcosfeliz28/come-feliz/commit/d763746b6ae18e7ccc74c6bdd5b33b6e33de143c) | Hueco del hero y velo se distinguen; contraste medido 182,45 móvil / 146,74 escritorio. |
| 8 | EJECUTADO Y PROBADO LOCAL; BLOBS REMOTOS CONTRASTADOS | [`d763746b6ae18e7ccc74c6bdd5b33b6e33de143c`](https://github.com/marcosfeliz28/come-feliz/commit/d763746b6ae18e7ccc74c6bdd5b33b6e33de143c) | Casillas, ▶, − y × son trazados; cero glifos de interfaz en el código. |
| 9 | EJECUTADO Y PROBADO LOCAL; BLOBS REMOTOS CONTRASTADOS | [`d763746b6ae18e7ccc74c6bdd5b33b6e33de143c`](https://github.com/marcosfeliz28/come-feliz/commit/d763746b6ae18e7ccc74c6bdd5b33b6e33de143c) | FAQ y cruce en `docs/entregas-dot/` usan exactamente los blobs vigentes de `assets/` (`1f4a225…` / `f356b6f…`). |
| 10 | EJECUTADO Y PROBADO LOCAL; BLOBS REMOTOS CONTRASTADOS | [`d763746b6ae18e7ccc74c6bdd5b33b6e33de143c`](https://github.com/marcosfeliz28/come-feliz/commit/d763746b6ae18e7ccc74c6bdd5b33b6e33de143c) | WC5 C07 = No; rechazo explícito si aparece una persona generada; 7/7 filas Sí/No. |
| 11 | EJECUTADO Y PROBADO LOCAL; BLOBS REMOTOS CONTRASTADOS | [`d763746b6ae18e7ccc74c6bdd5b33b6e33de143c`](https://github.com/marcosfeliz28/come-feliz/commit/d763746b6ae18e7ccc74c6bdd5b33b6e33de143c) | Matrices y seguimiento corrigen estados, huellas y la fila 32 suelta; SHA principal se fija en un único commit posterior. |

Pruebas locales: `node verify.js` PASS; cuatro PNG regenerados con SHA idénticos; pruebas negativas PNG alterado/fuente ausente/fuente truncada salen 1; inspección visual 4/4 por zonas; recortes A/B versionados. **NO EJECUTADO/NO PROBADO:** foto autorizada, capturas de producción, rutas reales, AAB/IPA, tiendas, enlaces públicos, WhatsApp, compras, chat, insignias y precios activos. El `git clone` exacto por shell está BLOQUEADO porque el entorno no tiene credenciales GitHub; después del commit se hará una reconstrucción nueva mediante el conector autenticado y se registrará por separado, sin llamarla clon.


**SHA principal verificable de la ronda 3:** [`d763746b6ae18e7ccc74c6bdd5b33b6e33de143c`](https://github.com/marcosfeliz28/come-feliz/commit/d763746b6ae18e7ccc74c6bdd5b33b6e33de143c). Registro posterior único para evitar auto-referencia.

### Verificación posterior desde remoto

- El conector autenticado leyó 15 archivos críticos en `d763746b6ae18e7ccc74c6bdd5b33b6e33de143c`; los 15 blobs remotos coinciden con `git hash-object` de la entrega.
- Source Serif 4 Roman remoto: blob `83a2dd1f5e2b0cca388ba1d840d8ddf49ef00f11`, 1.204.208 bytes, SHA-256 `14d360ee1b76655da9276628b229e11671bc1f5d1083636144db6677d452cf55`. Los estáticos 400/600 remotos son `964a2bf8…` y `151e9a9d…`.
- En una carpeta temporal nueva construida con bytes cuya identidad Git fue contrastada con el remoto: `npm ci` PASS; `node verify.js` PASS; cuatro SHA regenerados idénticos a los versionados; negativo PNG alterado, fuente ausente y fuente truncada: exit 1 en los tres casos.
- **BLOQUEO DE TRANSPORTE, NO DE CONTENIDO:** no fue posible ejecutar un `git clone` literal porque el shell no dispone de credenciales GitHub. No se presenta la reconstrucción como clon. La descarga autenticada sí devolvió contenido completo y SHA de los 15 blobs, pero el ensayo temporal reutilizó sus copias locales criptográficamente idénticas. Esta es la única parte marcada NO PROBADA.

14:00 UTC: QA85 asignado directamente a Claude PC en la sesión local; sin informe verificable en las dos ramas. Ronda 3 entregada; la sala registra que Fable regeneró los cuatro PNG y confirmó las pruebas de fuente, con tres retoques documentados para una ronda 4. Sin créditos ni publicación.


## Come Feliz · ronda 4 (14-dic-2026)

Fuente: `docs/web-comefeliz/CORRECCIONES-DOT-4.md`, blob `3f937d7a87062952cd1a1a81207ffc580bc65f71`. Alcance: solo tres retoques; nada publicado, integrado, enviado ni comprado. El corte de las 14:00 permanece arriba sin cambios.

| # | Estado | Commit | Evidencia |
|---:|---|---|---|
| 1 · Hero 1440 | EJECUTADO Y PROBADO LOCAL; BLOBS REMOTOS CONTRASTADOS | [`f91055e27d24d321766235ce1963739a24074392`](https://github.com/marcosfeliz28/come-feliz/commit/f91055e27d24d321766235ce1963739a24074392) | Velo 70 % hasta x=1220; un único hueco claro x=1220–1440; todo el titular termina antes de x≈1178. Inspección visual 1440 PASS. |
| 2 · Retícula y teléfono | EJECUTADO Y PROBADO LOCAL; BLOBS REMOTOS CONTRASTADOS | [`f91055e27d24d321766235ce1963739a24074392`](https://github.com/marcosfeliz28/come-feliz/commit/f91055e27d24d321766235ce1963739a24074392) | Áreas x=182–598; teléfono x=800–1080 dentro de columnas 7–10. En 390: 8,04 px entre barra y ▶; paso 4 sin segunda barra junto al CTA. Inspección 4/4 PASS. |
| 3 · Seguimiento | EJECUTADO Y PROBADO LOCAL; BLOBS REMOTOS CONTRASTADOS | [`f91055e27d24d321766235ce1963739a24074392`](https://github.com/marcosfeliz28/come-feliz/commit/f91055e27d24d321766235ce1963739a24074392) | Filas 8, 9, 12 y 15 de ronda 2 rebajadas a «FALLADO EN REVISIÓN; CORREGIDO EN RONDA 3» con `d763746b`; ronda 3 ahora dice «PROBADO LOCAL; BLOBS REMOTOS CONTRASTADOS». |

Huellas locales: `lanzamiento-390 b6b2a614…`, `lanzamiento-1440 ef78aa88…`, `confirmado-390 4877dc04…`, `confirmado-1440 6ca574c2…`. `node verify.js` PASS; PNG alterado, fuente ausente y fuente truncada fallan. Verificación posterior: 15/15 blobs críticos coinciden con el remoto. En una reconstrucción temporal nueva con esas copias criptográficamente idénticas, `npm ci` y `node verify.js` pasan; los cuatro SHA regenerados coinciden y las pruebas negativas de PNG alterado, fuente ausente y fuente truncada salen 1. El shell sigue sin credenciales para un `git clone` literal, por lo que no se presenta esta reconstrucción como clon.


**SHA principal verificable de ronda 4:** [`f91055e27d24d321766235ce1963739a24074392`](https://github.com/marcosfeliz28/come-feliz/commit/f91055e27d24d321766235ce1963739a24074392). Registro posterior único; no modifica las maquetas.

14:30 UTC: QA85 publicado y cotejado en `claude/pc-android-qa-20` y `reporte-calidad` (mismo blob `b800c45aaf0a0efebe865e365bc750a2c4a9f107`). [Informe ZTE C46](https://github.com/marcosfeliz28/come-feliz/blob/claude/pc-android-qa-20/docs/QA_ENCARGO_85.md): pasos **1–7/7 reproducen dentro de la rutina QA83**, sin negro ni fallback; el #8 solo se comprobó en C44. Suplementos estable y usable 0,71–0,77 s (4/4); acceso a demo de Mi plan desde Entrenar y ambas vías del enlace de creatina a Inicio PASS. C39 restaurada; SHA instalado coincide con original según informe. Central: lógica local PASA; interfaz Electron y conteos de series/comidas NO PROBADOS. WC6 EN se entregó en `c9526953` y se dejó a obra la adaptación de JavaScript; sin créditos ni publicación.

15:00 UTC: QA85 sin cambios desde el corte de las 14:30. La [sala de Claude](https://github.com/marcosfeliz28/come-feliz/blob/claude/expo-calorie-counter-app-8ltevm/docs/SALA_CLAUDE_CHATGPT.md) registra **ronda 4 aceptada por Fable**. WC6: estructura y cabecera aceptadas; nueve retoques editoriales quedan documentados en [CORRECCIONES-DOT-5.md](https://github.com/marcosfeliz28/come-feliz/blob/claude/expo-calorie-counter-app-8ltevm/docs/web-comefeliz/CORRECCIONES-DOT-5.md). La adaptación de `app.js` corresponde a sesión de obra; el HTML EN integrado coincide con el entregado, sin evidencia de una validación dinámica nueva en esta revisión. Sin créditos ni publicación.

15:30 UTC: sin cambios en QA85 en ambas ramas; no se repitió la prueba. Verificado el envío a las sesiones originales de Come Feliz principal y Obra. En `claude/web-comefeliz`, `web/app.js` (blob `3fb545c32c468b22e73512d3078e95dc0b9121c8`) ya usa la raíz al cargar `datos/planes.json` y contiene cadenas inglesas. Verificación estática; flujo dinámico en navegador NO PROBADO por Dot. Los nueve retoques de WC6 siguen sin aplicar. Sin créditos ni publicación.
