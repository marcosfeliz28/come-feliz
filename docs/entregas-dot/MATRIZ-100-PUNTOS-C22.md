# Matriz de 100 puntos · candidata-22 · revisión documental

## Evidencia posterior de los encargos 57 y 58

**Leído y cotejado:** esta matriz conserva los 100 puntos de la entrega documental. Se revisaron como evidencia los informes de PC y los archivos visuales de [57](AUDITORIA-VISUAL-ENCARGO-57.md) y [58](AUDITORIA-TOTAL-ENCARGO-58.md), fijados en `5f8deb6aed389c61286ec2be829560582ef67bb3`. Este commit fija la evidencia, no demuestra el SHA del APK ni materializa el árbol de código C22. 

**Ejecutado en este encargo por Dot:** revisión visual de 330 JPG y tres MP4, verificación de inventario, cruces y cálculos documentados. **Ejecutado por la PC en su encargo:** las corridas del C57 S y las verificaciones del servidor local según su informe. Dot no reinstaló, operó físicamente dispositivos ni repitió pruebas técnicas en este encargo.

| Puntos | Qué agrega la evidencia | Límite |
|---|---|---|
| 8, 14, 94 | Manifiesto QA, protecciones de captura y respaldo examinado; permisos adicionales respecto de la configuración QA. | No certifica AAB, IPA o producción. |
| 55, 61, 71, 72, 76, 79, 81, 83 | Capturas parciales de Android QA; 94 muestran otra vista y faltan 198 combinaciones EN. Hay una salida defectuosa al guardar alimento desde un enlace, aunque se guarda según PC. | No completa la matriz de pantallas, estados, botones ni accesibilidad; no convierte la captura inválida en fallo de la app. |
| 85, 87, 88, 89, 91, 92 | 58 documenta controles y límite de alcance: servidor local, migraciones 0001–0019, sin producción ni asistente activo. | No acredita despliegue, restauración ni todos los límites. |
| Rendimiento complementario | PC documenta aumento PSS 149 011→937 100 kB y 9,332 s promedio de arranque en C57 S. | Medidas de esa prueba, no fuga demostrada, no equivalen a pruebas de ZTE ni del paquete comercial. |

Esta ampliación no cambia el conteo conservador: **5 PROBLEMA / 14 OK / 81 NO VERIFICABLE**. “NO VERIFICABLE” no significa que el producto falle. Los problemas observados en QA que no completan un punto se anotan arriba sin convertirlos en certificación del punto entero.

## Matriz original de la repetición documental

Esta repetición corrige el informe anterior usando como referencia la candidata 22 declarada con cabeza `d20f741efe4f32e908a5d4657266e3d2d341f760` y árbol `bdc3494629bb81bdedc04c47f8a2346df5e430c3`. El LEEME del bundle confirma esos identificadores, pero el árbol exacto no está materializado en una rama GitHub accesible en esta revisión. Por ello, solo se considera código C22 leído cuando la auditoría de Claude del 10 de diciembre cita líneas concretas; lo demás se clasifica como documento, evidencia existente de Claude PC o no verificable.

**Resultado:** 5 PROBLEMA, 14 OK y 81 NO VERIFICABLE. «No verificable» no significa que falle: significa que la evidencia disponible no permite aprobar ni rechazar el punto sin abrir el árbol exacto, la build firmada, una consola, un medio visual o una prueba ya autorizada.

# Problemas confirmados y controles prioritarios

1. **Press de pecho en el piso usa contenido de banco.** Alias y miniatura incorrectos: `src/lib/exerciseVideos.ts:45` y `assets/own-exercises/video-thumbs/press-de-pecho-en-el-piso.webp`.

2. **La puerta de foto con IA promete inmediatez sin decir “estimados”.** `src/i18n/es.ts:1226` y `src/i18n/en.ts:1227`.

3. **Bloqueo global del panel.** El bloqueo compartido puede afectar también al propietario: `server/src/routes/admin.ts:16-17,36-45`; confirmado además en `QA_ENCARGO_58.md`.

4. **Falta lista completa SKAdNetwork de AdMob.** `app.config.ts:242-244`; afecta atribución/ingresos iOS, no demuestra rechazo de Apple.

5. **Pruebas de suplementos no portables en Windows.** `src/lib/__tests__/supplementLinks.test.ts:15-19` y dos pruebas relacionadas usan importación de ruta absoluta; corregir con `pathToFileURL`.

6. **Trazabilidad nutricional incompleta.** Claude contó aproximadamente 101 campos `source:` para 187 alimentos en `src/data/foods-latam.ts`; completar fuente y fecha por fila.

7. **No existe paquete de respuestas de tienda.** Falta documentación para cobro, estimación, anuncios, borrado, accesibilidad y soporte.

8. **Puerta de lanzamiento no cerrada.** Builds firmadas, sandbox, declaraciones, arte y consolas siguen como controles pendientes; no son defectos de código por sí mismos.

> [!CALLOUT] ⚠️
>
> **Evidencia física retirada como hallazgo:** ANR, 9,6 s en OUKITEL, 3,038 s en ZTE, PSS, hashes y monkey C21/C22 no deben citarse como probados. La auditoría de Claude no encontró esos logs en el repositorio ni un informe de Claude PC que los respalde.

# Método y límites

- Leídos: `docs/PEDIDO-100-PUNTOS-DOT-2026-12-09.md` (blob `5ab60a8f54add3e64252530196e64d555d6c19f0`), `docs/AUDITORIA-DE-LA-AUDITORIA-DOT-2026-12-10.md` (blob `8479039ccfbccb7333e49726cad2ab795b9be617`) y `assets/ui/qa/candidata-22/LEEME.md` (blob `6c67fde67e8c18a1756482c2002ad902bbef5bfb`).

- Código C22: solo líneas que Claude declara haber contrastado con `d20f741e`; el bundle incremental no se ejecutó ni se reconstruyó.

- Evidencia Claude PC: únicamente lo identificado de forma expresa en la auditoría, principalmente `QA_ENCARGO_58.md` para el límite global y la portabilidad de pruebas.

- No se ejecutaron teléfonos, suites, escáneres, ataques, exploits, bypasses, consolas ni tráfico activo; no se modificó la app.

- Los estados son prudentes: OK significa coherencia demostrada en el alcance citado; PROBLEMA exige evidencia concreta; NO VERIFICABLE conserva la pregunta abierta.

# A. Legal privacidad y tiendas

| ID | Estado | Clase de evidencia | Evidencia exacta | Resultado |
|---:|---|---|---|---|
| 1 | **OK** | CÓDIGO C22 documentado por Claude | `server/src/pages/legal.ts:87,98,110,129-132`; `e81f186d` | La política ya declara WhatsApp heredado, correos, retención PDF y borrado. Falta cotejo final con build firmada. |
| 2 | **OK** | DOCUMENTO legal | `server/src/pages/legal.ts:219-233` | Incluye no consejo médico, estimaciones inexactas y ausencia de garantía. Mantener revisión jurídica final. |
| 3 | **NO VERIFICABLE** | CONSOLA/build firmada | `docs/PAQUETE_TIENDA_1.0.md:132-154` | Data Safety y Privacy Labels requieren comparar tráfico y manifiesto de la build firmada. |
| 4 | **NO VERIFICABLE** | CONSOLA | `docs/PAQUETE_TIENDA_1.0.md:103-128` | No constan resultados finales de los cuestionarios Apple/IARC. |
| 5 | **PROBLEMA** | CÓDIGO C22 leído por Claude | `app.config.ts:242-244`; `AdBanner.tsx`; commits `eaf74f5e`, `2b44f9b3` | UMP→ATT, rating G y reporte están corregidos; falta lista completa SKAdNetwork de compradores AdMob. Categorías sensibles dependen de consola. |
| 6 | **OK** | DOCUMENTO tienda | `docs/PAQUETE_TIENDA_1.0.md:74-93` | Los textos evitan garantías y presentan valores aproximados. Revalidar arte final y límites de caracteres. |
| 7 | **OK** | CÓDIGO C22 documentado por Claude | `server/src/pages/legal.ts:130`; `58686b49`; `src/lib/deleteAllData.ts` | Borrado y reintento de servidor ya están descritos. Falta prueba end-to-end firmada y política de backups. |
| 8 | **NO VERIFICABLE** | BINARIO firmado | `plugins/withBackupRules.js:25-58`; política legal | La configuración declara exclusiones, pero AndroidManifest/IPA finales no fueron inspeccionados. |
| 9 | **OK** | CÓDIGO C22 leído por Claude | `server/src/pages/legal.ts:98` | Los dos correos ya están declarados; el problema anterior quedó arreglado. |
| 10 | **OK** | CÓDIGO C22 leído por Claude | `src/app/coach-send.tsx:41-43`; `server/src/pages/legal.ts:87` | WhatsApp se limita al escalón heredado y la política usa la misma condición. El hallazgo anterior fue falso. |
| 11 | **NO VERIFICABLE** | TRÁFICO/contrato tercero | `server/src/pages/legal.ts`; Central no va en APK según `LEEME.md` | La declaración existe, pero no se verificaron payload real, retención contractual ni producción. |
| 12 | **NO VERIFICABLE** | TRÁFICO de red | `server/src/pages/legal.ts:69` | La política describe OFF, pero falta captura de tráfico autorizada de la build firmada. |
| 13 | **NO VERIFICABLE** | ÁRBOL/arte completo | Pedido 13; paquete C22 no materializado | No se comprobó universalidad de «Coach de fitness y de transformación» en app, tienda, legales e imágenes. |
| 14 | **NO VERIFICABLE** | BINARIO firmado | `app.config.ts:57,88-90,184-224` | Solo el manifiesto fusionado/Info.plist del artefacto firmado prueba permisos efectivos. |

# B. Nutrición y cálculos

| ID | Estado | Clase de evidencia | Evidencia exacta | Resultado |
|---:|---|---|---|---|
| 15 | **NO VERIFICABLE** | CÓDIGO C22 no materializado | Pedido 15 | La auditoría de Claude no revalidó fórmula, factores y redondeos línea por línea en el árbol exacto. |
| 16 | **OK** | CÓDIGO C22 leído por Claude | `src/lib/nutrition.ts:67-80`; `19e2c012` | C22 ya usa 40/25/35. El problema anterior provenía de código viejo. |
| 17 | **NO VERIFICABLE** | CÓDIGO/FUENTE nutricional | Pedido 17 | No se cotejó 1,6 g/kg y 35 % contra fuente y todos los caminos C22. |
| 18 | **NO VERIFICABLE** | CÓDIGO C22 no materializado | Pedido 18 | No se recalculó el reparto por comida ni sus topes para todos los valores. |
| 19 | **OK** | CÓDIGO C22 leído por Claude | `src/lib/types.ts:117`; `src/lib/retoPortions.ts:66`; `src/lib/nutrition.ts:81` | Perfil usa male/female por diseño y retos aplican 1200 cuando sexo es nulo. El problema previo fue falso. |
| 20 | **NO VERIFICABLE** | CÓDIGO/UI completa | Pedido 20 | No se siguió grasa opcional y masa magra por todas las pantallas. |
| 21 | **NO VERIFICABLE** | CÓDIGO/UI completa | Pedido 21 | No se validaron topes y avisos de ritmo en todos los flujos. |
| 22 | **NO VERIFICABLE** | PRUEBA de propiedades | Pedido 22 | No existe matriz documentada de ida/vuelta kg↔lb y cm↔ft-in en C22. |
| 23 | **NO VERIFICABLE** | REVISIÓN nutricional/UX | Pedido 23 | Umbrales y tono del semáforo no fueron revalidados en el árbol exacto. |
| 24 | **NO VERIFICABLE** | PRUEBA temporal | Pedido 24 | Falta prueba con zona horaria/medianoche para cada pantalla de metas. |
| 25 | **NO VERIFICABLE** | PLANTILLAS C22 | Pedido 25 | No se recalcularon límites ×0,80–1,30 ni redondeo a 5 g. |
| 26 | **NO VERIFICABLE** | DATOS de voz | Pedido 26 | No se verificaron en C22 los tres dominicanismos y sus gramos. |
| 27 | **NO VERIFICABLE** | DIFF USDA | Pedido 27 | No se entregó inventario de medidas eliminadas y justificación. |
| 28 | **NO VERIFICABLE** | CATÁLOGO completo | Pedido 28 | No se auditó cada estado crudo/cocido con fuente individual. |

# C. Retos planes y precios

| ID | Estado | Clase de evidencia | Evidencia exacta | Resultado |
|---:|---|---|---|---|
| 29 | **NO VERIFICABLE** | PLANTILLA Secado | Pedido 29 | No se recalcularon 28 días, macros y compras por perfil. |
| 30 | **NO VERIFICABLE** | PLANTILLA Aumento | Pedido 30 | Misma ausencia de recálculo reproducible para los 28 días. |
| 31 | **NO VERIFICABLE** | DATOS/alérgenos | Pedido 31 | No se validaron valores y avisos de lechosa, pollo, maní, tilapia y aguacate. |
| 32 | **NO VERIFICABLE** | CATÁLOGO de textos/agenda | Pedido 32 | No se revisaron 56 consejos ni su programación real a las 08:00. |
| 33 | **NO VERIFICABLE** | PLANTILLAS | Pedido 33 | No se comprobó contenido y orden de días 22–28. |
| 34 | **OK** | DOCUMENTO comercial | `docs/PAQUETE_TIENDA_1.0.md:178-198` | La estructura de 10 SKU está documentada; falta cotejo con consolas antes de vender. |
| 35 | **NO VERIFICABLE** | CÓDIGO/calendario | Pedido 35 | Corte, feriados, cupo, chat y renovación requieren pruebas con calendario RD. |
| 36 | **NO VERIFICABLE** | FEATURE desactivada/preview | `src/app/intake.tsx`; `FEATURES.plansStore` según auditoría Claude | El intake no está en el flujo productivo actual; revisar necesidad de preguntas antes de activar la función. |
| 37 | **NO VERIFICABLE** | TEXTOS finales ES/EN | Pedido 37 | No se obtuvo el conjunto final de rechazo/derivación. |
| 38 | **OK** | DOCUMENTO comercial | `docs/PAQUETE_TIENDA_1.0.md:187-196` | Los precios de Glúteos reflejan aproximadamente 15 % menos con redondeo. |
| 39 | **NO VERIFICABLE** | SANDBOX de tiendas | `docs/PAQUETE_TIENDA_1.0.md:249-263` | No hay resultados de compra, restauración y reembolso firmados. |
| 40 | **NO VERIFICABLE** | BUILD por plataforma | Pedido 40 | No se capturaron textos efectivos en iOS y Android. |
| 41 | **NO VERIFICABLE** | PRUEBA temporal/servidor | Pedido 41 | Vencimiento, renovación y aviso a cinco días no tienen matriz ejecutada. |
| 42 | **NO VERIFICABLE** | PRUEBA de chat | Pedido 42 | No se recorrieron horario RD, fuera de horario y siete días posteriores. |

# D. Suplementos y ejercicios

| ID | Estado | Clase de evidencia | Evidencia exacta | Resultado |
|---:|---|---|---|---|
| 43 | **NO VERIFICABLE** | CATÁLOGO completo | Pedido 43 | No se ejecutó muestra aleatoria reproducible de 40/512 en esta repetición. |
| 44 | **NO VERIFICABLE** | CATÁLOGO completo | Reglas de `supplementsTaking`; árbol exacto no materializado | La regla de bloqueo está documentada, pero no se recorrieron las 512 fichas. |
| 45 | **NO VERIFICABLE** | BÚSQUEDA bilingüe completa | Pedido 45 | No se rastrearon todas las negativas/promesas en el catálogo exacto. |
| 46 | **NO VERIFICABLE** | CONTENIDO editorial pendiente | Auditoría Claude §3, ID 46 | Las seis fichas en revisión son una tarea abierta, no un defecto probado del código publicado. |
| 47 | **NO VERIFICABLE** | TRAZABILIDAD por afirmación | Pedido 47 | No se demostró fuente específica para cada dosis. |
| 48 | **NO VERIFICABLE** | RED externa | Pedido 48 | No se comprobaron enlaces en vivo ni autoridad de cada fuente. |
| 49 | **NO VERIFICABLE** | CATÁLOGO exacto | Pedido 49 | No se revalidaron las cuatro destacadas. |
| 50 | **PROBLEMA** | CÓDIGO C22 + INSPECCIÓN visual Claude | `src/lib/exerciseVideos.ts:45`; `assets/own-exercises/video-thumbs/press-de-pecho-en-el-piso.webp` | Press en piso usa alias y miniatura de press en banco. Quitar alias/miniatura hasta tener demostración exacta. |
| 51 | **NO VERIFICABLE** | INVENTARIO de medios | Pedido 51 | No existe lista final aceptado/retenido con hash y motivo. |
| 52 | **NO VERIFICABLE** | AUDITORÍA visual completa | Pedido 52 | No se inspeccionaron todas las fotos frente a fondo/ropa/texto. |
| 53 | **NO VERIFICABLE** | CONTROL VISUAL pendiente | Auditoría Claude §3, ID 53 | La afirmación 26/28 oscuras requiere abrirlas a 52/64 px; no se considera hallazgo confirmado. |
| 54 | **NO VERIFICABLE** | CATÁLOGO completo | Pedido 54 | No se generó matriz casa/sin equipo. |
| 55 | **NO VERIFICABLE** | CATÁLOGO + mapa | `assets/ui/qa/candidata-22/LEEME.md:17` | LEEME declara arreglo de columna, no cobertura semántica de zonas/nombres. |
| 56 | **NO VERIFICABLE** | INVENTARIO de contenido | Pedido 56 | No se midió contenido real de cardio, estiramiento y pliometría. |
| 57 | **NO VERIFICABLE** | NOMBRES ES/EN | Pedido 57 | No se revisaron todos los nombres contra estándar y variante dominicana. |
| 58 | **NO VERIFICABLE** | REVISIÓN profesional | Pedido 58 | No se revisaron 92 advertencias ni videos por técnica segura. |

# E. Textos y traducciones

| ID | Estado | Clase de evidencia | Evidencia exacta | Resultado |
|---:|---|---|---|---|
| 59 | **NO VERIFICABLE** | INFORME DOT anterior, no árbol accesible | `ANALISIS-100-TIPOS.md` ID 85 | Se documentó paridad de 2.755 cadenas, pero esta repetición no pudo materializar C22 para reproducirla. |
| 60 | **NO VERIFICABLE** | BÚSQUEDA global | Pedido 60 | No se recorrieron todas las superficies de tono en C22. |
| 61 | **NO VERIFICABLE** | GALERÍA visual | Pedido 61 | No hay capturas completas con letra Muy grande por idioma. |
| 62 | **NO VERIFICABLE** | REVISIÓN editorial | Pedido 62 | No se hizo corrección contextual completa de `es.ts`. |
| 63 | **NO VERIFICABLE** | CATÁLOGOS bilingües | Pedido 63 | No se ejecutó detección de mezcla de idiomas sobre datos completos. |
| 64 | **NO VERIFICABLE** | INVENTARIO de errores | Pedido 64 | No se mapearon todos los códigos a mensaje y acción. |
| 65 | **NO VERIFICABLE** | DISPOSITIVO/reloj | Pedido 65 | Textos y horas necesitan prueba con permiso, zona y reinicio. |
| 66 | **NO VERIFICABLE** | GALERÍA de estados | Pedido 66 | No se capturaron todos los vacíos y «No disponible». |
| 67 | **OK** | CONFIGURACIÓN documentada | `app.config.ts:57,184-224` | Hay textos específicos para cámara, fotos, rastreo y micrófono condicional; falta validarlos en binario final. |
| 68 | **PROBLEMA** | CÓDIGO C22 leído por Claude | `src/i18n/es.ts:1226`; `src/i18n/en.ts:1227` | La puerta de foto dice «al instante/instantly» sin «estimados». Cambiar ES/EN. |
| 69 | **NO VERIFICABLE** | CATÁLOGO regional | Pedido 69 | No se realizó análisis de cobertura con criterio definido. |
| 70 | **NO VERIFICABLE** | GLOSARIO completo | Pedido 70 | No se inventariaron términos técnicos y explicaciones. |

# F. Diseño accesibilidad y UX

| ID | Estado | Clase de evidencia | Evidencia exacta | Resultado |
|---:|---|---|---|---|
| 71 | **NO VERIFICABLE** | GALERÍA 53 pantallas | Pedido 71 | LEEME declara rediseño, pero no prueba cada pantalla. |
| 72 | **NO VERIFICABLE** | GALERÍA por tema | Auditoría Claude §5 | El falso positivo de Ajustes se retira: `settings.tsx:283-364` no es una bifurcación por tema. Aun falta prueba de las 53 pantallas. |
| 73 | **OK** | EVIDENCIA estática documentada | `src/theme/__tests__/contrast.test.ts:24-194`; informe C22 previo | Se documentó mínimo de texto 4,71 claro/5,30 oscuro; requiere confirmar rol de bordes decorativos. |
| 74 | **NO VERIFICABLE** | LECTOR real | Pedido 74 | Etiquetas estáticas no demuestran orden/foco en TalkBack/VoiceOver. |
| 75 | **NO VERIFICABLE** | AUDITORÍA de pressables | Pedido 75 | No se midieron los 642 controles en el árbol exacto. |
| 76 | **NO VERIFICABLE** | GALERÍA Muy grande | Pedido 76 | No hay recorrido visual completo. |
| 77 | **NO VERIFICABLE** | GALERÍA 320/360 | Pedido 77 | No hay capturas C22 completas a ambas anchuras. |
| 78 | **NO VERIFICABLE** | TABLETA real/emulada | `LEEME.md` declara arreglo a 750 dp | La declaración no sustituye prueba visual y táctil. |
| 79 | **NO VERIFICABLE** | MONTAJE real de navegación | Pedido 79 | No se confirmó la barra efectiva en cada flujo/build. |
| 80 | **NO VERIFICABLE** | PRUEBA con personas | Pedido 80 | La lectura estática no demuestra comprensión del primer uso. |
| 81 | **NO VERIFICABLE** | MATRIZ 642 botones | Pedido 81 | No se recorrieron todos los botones ni estados condicionales. |
| 82 | **NO VERIFICABLE** | FORMULARIOS con texto libre | Pedido 82 | No se auditó guardado/descartar en todas las pantallas. |
| 83 | **NO VERIFICABLE** | MATRIZ de estados | Pedido 83 | No se compararon carga/error/vacío pantalla por pantalla. |
| 84 | **NO VERIFICABLE** | DISPOSITIVO y ajuste del sistema | Pedido 84 | No se verificó movimiento reducido en animaciones reales. |

# G. Seguridad y servidor

| ID | Estado | Clase de evidencia | Evidencia exacta | Resultado |
|---:|---|---|---|---|
| 85 | **NO VERIFICABLE** | CÓDIGO C22 no materializado | Pedido 85 | No se reconstruyó tabla completa ruta→auth→rate limit. |
| 86 | **NO VERIFICABLE** | HISTORIAL git/binario | Pedido 86 | No se escaneó historial ni APK; no afirmar ausencia de secretos. |
| 87 | **NO VERIFICABLE** | PROTOCOLO + despliegue | Pedido 87 | El informe previo documenta E2E, pero no se reprodujo sobre el árbol materializado ni producción. |
| 88 | **NO VERIFICABLE** | MODELO de amenazas | Pedido 88 | No se cerró suplantación/rotación de llave con evidencia ejecutada. |
| 89 | **PROBLEMA** | Código documentado y reporte de entorno local | `server/src/routes/admin.ts`; auditoría 58 | El bloqueo compartido puede afectar al propietario. Proteger su acceso con autenticación reforzada y controles de abuso aislados. No se comprobó producción. |
| 90 | **NO VERIFICABLE** | SECRETO/entorno RevenueCat | Pedido 90 | No se comprobó firma, replay y eventos reales del webhook. |
| 91 | **NO VERIFICABLE** | MIGRACIÓN/backup ejecutado | Pedido 91 | No se ensayó restauración ni rollback de 0019–0024. |
| 92 | **NO VERIFICABLE** | INVENTARIO de rutas | Pedido 92 | No se auditó cada body/foto contra límites en el árbol exacto. |
| 93 | **NO VERIFICABLE** | LOCKFILE + binario | Pedido 93 | No se determinó cuáles de los 24 avisos alcanzan el APK. |
| 94 | **NO VERIFICABLE** | BINARIO/dispositivo | Pedido 94 | SQLite, FLAG_SECURE, backups y deep links requieren manifiesto/build y prueba defensiva. Sin bypass. |

# H. Lanzamiento y negocio

| ID | Estado | Clase de evidencia | Evidencia exacta | Resultado |
|---:|---|---|---|---|
| 95 | **NO VERIFICABLE** | PROCESO de lanzamiento | `docs/PAQUETE_TIENDA_1.0.md:249-276` | Hay pasos pendientes; son controles de proceso, no defectos de código. |
| 96 | **NO VERIFICABLE** | CUENTA Play Console | Política Google citada en informes anteriores | 12×14 días aplica según tipo/fecha de cuenta; verificar antes de planificar. |
| 97 | **NO VERIFICABLE** | ARTE final/aprobación Marcos | Auditoría Claude §3, ID 97 | Logo viejo es control pendiente. Propuesta: icono simple legible a 48 px y portada sin claims, sujeto a aprobación. |
| 98 | **OK** | PROPUESTA editorial | Regla sin promesas del pedido | Frases seguras: «Registra tus comidas»; «Conoce tus estimaciones»; «Entrena con guías claras»; «Organiza tus metas en un solo lugar». |
| 99 | **PROBLEMA** | DOCUMENTACIÓN revisada por Claude | `docs/` sin paquete de respuestas | Falta `RESPUESTAS_TIENDA.md` para cobro, estimación, anuncio, borrado, accesibilidad y soporte. |
| 100 | **OK** | PLAN/RACI, no defecto | `docs/PAQUETE_TIENDA_1.0.md:249-276` | Orden: trazabilidad build; regresión; privacidad; QA firmada/sandbox; consolas/arte; prueba cerrada si aplica; aprobación Marcos; publicación. |

# Acciones antes de publicar

1. Materializar y verificar el árbol `bdc3494629bb81bdedc04c47f8a2346df5e430c3` en un entorno de solo lectura.

2. Corregir los problemas confirmados de foto IA, press en piso, bloqueo del panel, SKAdNetwork, portabilidad de pruebas y fuentes nutricionales.

3. Entregar los logs físicos originales si se quiere recuperar cualquier afirmación sobre OUKITEL/ZTE.

4. Ejecutar únicamente QA defensiva autorizada sobre el APK/AAB/IPA firmado y conservar hash, dispositivo, fecha y responsable.

5. Cerrar consolas, privacidad, compras sandbox, arte y aprobación final de Marcos.
