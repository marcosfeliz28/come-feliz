# Triage de la entrega de Dot (entrega-total-2026-12-06) — solo lectura

Rama `origin/chatgpt/entrega-total` @ `915808e0`. Repo HEAD local `7e0674c7`. Todo lo extraído está en `/tmp/claude-0/s/955045635210/scratchpad/triage/x/` (datos no confiables). No se editó el repo ni se gastó nada.

Verdictos: INTEGRAR / REVISAR-MARCOS / ARCHIVAR / RIESGO.

## 1. `conversaciones/work/` (69 archivos)

| Conversación (archivos) | Qué es | Relevancia hoy | Verdicto | Motivo |
|---|---|---|---|---|
| Crear imagen moderna (4 PNG) | Cuatro maquetas de «Tu día, de un vistazo» (verde bosque/crema/terracota, aro de kcal + barras P/C/G, rótulo «DATOS DE EJEMPLO»). 01 plana; 02 relieve 3D; 03 plato cenital con pollo, arroz y aguacate; 04 igual con la referencia 20. Imágenes de IA con cifras inventadas (1,120 kcal). | Dirección visual de Hoy. Marcos dijo el 28 nov «Toma de esa imagen el patrón…» y la aprobación final sigue pendiente. | REVISAR-MARCOS | Es una decisión visual del dueño. No son especificaciones de píxeles. Las referencias de terceros no están en la entrega. |
| Describe imagen detallada (1 PNG «Photorealistic fitness meal editorial») | Collage de estudio H-0.2: «Come bien. Entrena mejor.», plato dominicano con mancuernas, tarjetas «Tu día, claro» y «Agua de hoy». | Mood board de identidad. | REVISAR-MARCOS | Dirección alternativa a la de Hoy, sin aprobación. No hay código. |
| Diseño pantalla bienvenida (18) | Lámina «galáctica» de Bienvenida (esferas neón, «Quiero un plan con Marcos» / «Quiero llevar mi nutrición»). Incluye guía de estilo, 4 instrucciones, revisión de 40 ejercicios, estado de integración (42 videos de 21 ejercicios), ZIP Android_iOS (8,5 MB), ZIP de 37 auxiliares históricos y 10 MP4 de Marcos en `archivo-privado-marcos/no-publicar/`. | Superada. Marcos rechazó esa primera página el 3 oct y Inicio se rehízo en 1/6. Los 122 clips ya están en el repo. | ARCHIVAR (los 10 MP4 de Marcos: ver RIESGO en sección 9) | Histórico de octubre. El #62 es RETAKE y no se integra. La guía de estilo es lectura opcional. |
| Auditoría de seguridad app (5) | `COME_FELIZ_PROPUESTA_VISUAL_PARA_CLAUDE.md` (revisión de 6 bocetos del 1 oct, con hallazgos reales). ZIP de diseño v2 con 6 HTML y fuentes con licencia, 2 renders («Propuesta visual» naranja/crema con «¿Qué como ahora?») y `DISENO_VISUAL.png`. | Los HTML tienen una paleta naranja/crema distinta a la actual verde/terracota. El .md señala fallos útiles: fecha de peso mal extrapolada, nota 72/100 sin fórmula, color verde/amarillo sin criterio, % de plato por peso y no por kcal. | ARCHIVAR (leer el .md como lista de chequeo) | Las pantallas son de octubre y la propuesta fue superada. Los hallazgos de contenido (no mostrar scores sin fórmula, no extrapolar fechas) siguen siendo válidos. Los informes sensibles no se copiaron. |
| Semáforo nutricional (1 DOCX) | Instrucciones para corregir `src/lib/foodQuality.ts` y el Excel de revisión: casos de clasificación incoherente (agua de coco, mantequilla, leche de avena, huevo frito), motor central con regla+motivo+versión, distinguir 0 de dato ausente, NRF8.3 como criterio experimental, azúcares añadidos. | `foodQuality.ts` y su test existen en la app. Es un backlog técnico concreto. El Excel de origen NO está en la entrega. | INTEGRAR (como backlog) | Tomar solo la prioridad 1 y 2 (consistencia y trazabilidad del motor, `foodQuality.ts`). Los cortes nutricionales no deben inventarse sin decisión. |
| Auditoría web, alimentos (40) | Guía de micronutrientes (DOCX; USDA CC0: 13.588 alimentos, SQLite en 4 partes de ~34 MB), guía de rediseño (DOCX 7,5 MB), paquete de rediseño ZIP, 3 instrucciones de fotos (18/21/93), anexos de 43 archivos y 29 partes de ZIP con los PNG originales de las 93 fotos de comida generadas con IA. | Micronutrientes: la app no los guarda, es una función de producto. Fotos: los 228 WebP ya coinciden con archivos del árbol, así que los originales son respaldo. | Micronutrientes: REVISAR-MARCOS. Rediseño, instrucciones y partes de fotos: ARCHIVAR | Micronutrientes necesita decisión de alcance y migración. No es aprobación clínica. Las fotos son respaldo que ya está en el repo. 55 propuestas nunca se produjeron. |

## 2. Parche `0001-fix-media-restore-exact-still-aliases.patch` / commit `79a06213`

- **Qué es:** corrige un bug real. `ownStills(id)` busca `OWN_EXERCISE_STILLS[canonicalOwnId(id)]`. Los stills están indexados por id de biblioteca (`sentadilla-al-aire`, `puente-de-gluteos`, `flexion-en-el-piso`, `plancha-en-antebrazos`). Pero `canonicalOwnId` convierte esos ids a `squat`, `glute_bridge`, `pushup` y `plank`. Resultado: `ownStills` devuelve `null` para los 4 ejercicios del reto cuando no hay video.
- **Efecto en la app:** esos 4 ejercicios pierden la foto de inicio/final. El video, cuando existe, no se ve afectado.
- **Parche:** añade el fallback por `CHALLENGE_EQUIVALENTS` (solo los 4 alias exactos) y 2 tests. 2 archivos, +34/-3.
- **Estado en el repo:** el HEAD actual NO lo tiene (comprobado en `src/components/OwnExerciseMedia.tsx` línea 14). El commit existe en el repo (`refs/aud/win/*`, autor «OpenAI Codex», fecha 5 dic 20:28) pero no es ancestro de HEAD. `git apply --check` pasa limpio sobre HEAD.
- **Verificación declarada:** 198 suites en copia aislada (`espacios/06` y `05`).
- **Verdicto: INTEGRAR.** Hace falta: aplicar el parche, o cherry-pick de `79a06213`, y correr el test focal de `ownExerciseMedia`. Es de bajo riesgo y no toca medios.

## 3. `prueba-macros-flujo-7e329787.patch`

Solo test: el resultado de invitado sobrevive a Simple→Avanzado→Simple y ES→EN→ES. **No aplica a HEAD** (falta `src/components/macros/__tests__/MacrosScreen.test.tsx`; requiere el código de Macros de la candidata Windows). **ARCHIVAR por ahora.** Reevaluar si la candidata de Macros entra: el test es un candidato para sumar con esa integración.

## 4. `historicos/06-planes-chat/*`

| Pieza | Qué es | Verdicto | Motivo |
|---|---|---|---|
| `0001-feat-reconcile-restored-plan-routine-delivery.patch` (31 KB) | Tras restaurar compra, reconcilia la entrega de la rutina de plan: cambios en `premium.tsx`, i18n es/en, `routineDeliveryRefresh.ts` y `restorePurchasePresentationContract.ts`. | ARCHIVAR (por ahora) | No aplica a HEAD: faltan `routineDeliveryRefresh` y `restorePurchasePresentationContract`. El catálogo de Planes está desactivado por defecto. Reabrir si se activa la tienda de planes. |
| `0001-test-cover-premium-restore-delivery-states.patch` | Test de `premium.tsx` para estados de restauración. | ARCHIVAR | Depende del feature anterior. |
| ZIP `Restore-Delivery-Review` | Revisión y manifiesto de lo anterior. | ARCHIVAR | Solo documentación. |

## 5. Chat: `0003-test-exercise-chat-retry-through-real-view.patch` y `chat-690f715f-desde-9d9c1b3f.bundle`

- **0003:** añade solo un test nuevo, `chatRetryView.test.tsx` (143 líneas). Monta la pantalla real de Chat con transporte simulado y comprueba que el reintento conserva el mismo ID y deja una sola burbuja. 3 pruebas.
- **Estado:** `git apply --check` pasa sobre HEAD, porque solo crea un archivo.
- **¿Vale la pena?** Sí, pero **después de integrar 0001 y 0002**, que ya tiene el lead. Sin ellos el test fallaría o no probaría nada.
- **Bundle `chat-690f715f`:** contiene `refs/heads/entrega/chat-690f715f` (los 3 parches). Requiere el prerrequisito `9d9c1b3f`, que no está en este clon. Eso lo cubre `prerrequisitos/puente-chat-*.bundle`. Es solo una forma de transporte.
- **Verdicto: INTEGRAR 0003** (junto a 0001/0002, y ejecutarlo para confirmar). **ARCHIVAR el bundle**, porque duplica los parches.

## 6. Videos

**Contexto:** lote de 48 originales del repo. 21 pasan de forma preliminar y 27 quedan retenidos. Ese lote se separa de las 16 retomas prioritarias y de los 48 externos. Todo es de revisión por fotogramas (12 por video) y decodificación completa. Ningún dictamen es dinámico ni ZTE.

| Pieza | Qué es | Verdicto | Acción pendiente |
|---|---|---|---|
| `Auditoria-Movimiento-48` (+ `RETENIDOS-27`, `CRUCE-27`, `CRUCE-14`, ya tratados los 27 de coste) | 21 PASS_PRELIMINAR: `10-hip-thrust-mujer`, `13-abduccion-cuadrupedia-mujer`, `16-sentadilla-sumo-mancuerna-mujer`, `20-subida-banco-marcos`, `22-sentadilla-goblet-mujer`, `32-patada-triceps-mujer`, `41-flexiones-pared-mujer`, `45-crunch-inverso-mujer`, `46-plancha-lateral-rodillas-mujer`, `47-plancha-lateral-piernas-marcos`/`-mujer`, `abduccion-en-maquina`, `curl-en-maquina`, `dominada-asistida`, `estiramiento-de-cadera-arrodillado`, `extension-de-rodilla`, `levantamiento-en-w`, `press-de-hombros-con-mancuernas`, `press-de-hombros-en-maquina`, `press-de-pecho-en-maquina`, `remo-en-maquina-con-apoyo`. | REVISAR-MARCOS | El lead debe decidir si pasan a revisión dinámica de las 4 fases (inicio, carga, pico, retorno) y prueba ZTE antes de enlazarlos por ID. No hay que sustituir originales ni integrar sin cotejo en la app. |
| `Reconciliacion-IDs-Externos-V4`, `Registro-Maestro-V2`, `Revision-Dinamica-V3` | 47 videos externos recuperados de Higgsfield (0 duplicados SHA; 1 NSFW sin medio `70bd6397`). V2 retiene 4: 3 press cerrados con la barra alta (`2b7b092d`, `dd4678da`, `eb798b26`) y 1 press plano que muestra mancuerna (`7cc57b04`). | ARCHIVAR (evidencia) | Los externos NO están en el repo, solo hay SHA y job IDs. Son la base de V5. |
| `Cierre-Repo48-Recomendaciones-V5` (`RECOMENDACIONES-36-ID.csv`) | 36 fichas sin medio aprobado: 32 con un solo candidato y 4 con duplicados. Equipo: 21 máquina, 6 barra, 6 sin equipo, 3 mancuerna. Todas marcadas PASS_TECNICO_PROVISIONAL, con `integration_action = NINGUNA`. 48/48 SHA del repo coinciden. | REVISAR-MARCOS (con INTEGRAR potencial) | **Acción del lead:** (1) aprobar o no los 36 candidatos por ficha; (2) como el repo no puede abrir los binarios de Higgsfield, descargarlos y materializar los 36 SHA; (3) revisión dinámica y ZTE; (4) vincular por ID en `OWN_EXERCISE_VIDEOS`. Cada candidato tiene una columna `recommended_candidate_job_id`. El externo de marcha con mancuernas queda excluido por falta de ficha. |
| Marcha sentada #60 (ZIP + `Marcha-Sentada-Piloto-Full-HD.mp4`) | Dictamen HOLD de variante: alterna rodillas pero las manos no están en los lados del asiento como dice la ficha. | ARCHIVAR (HOLD) | O se pide retoma, o se cambia el criterio de la ficha. Es decisión del lead o de Marcos. No integrar. |
| Press plano piloto 1080p + 3 planchas (`videos/press/`) | Piloto de press plano y comparación de agarres. | REVISAR-MARCOS | Press plano y press cerrado con barra siguen sin clip exacto. Decidir si se acepta el piloto. |
| `Prueba-Compresion-H264` | Prueba desechable con 1 MP4 (empuje de cadera): 3,05 MB a 1,10 MB (-63,8 %), SSIM 0,992 a 1080p. | REVISAR-MARCOS | Relevante para el peso del APK. Falta permiso para probar los otros 3. La fuente no se sustituyó. |
| `Video-Combined-Review-f0a23a65` (11,6 MB) | Parches de video y QA con verificador. | ARCHIVAR | Duplica lo ya cubierto por 159/48. |
| `Auditoria-159-Videos` | 159 originales: 16 retomas, 48 por verificar, 95 sin defectos evidentes. | ARCHIVAR | Es inventario base. |

**Gasto:** ningún candidato requiere nueva generación. Las retomas propuestas (506,25 a 596,25 créditos) quedan bajo la regla de Marcos de no gastar sin su «sí» por tanda.

## 7. Auditorías, ZTE, remo-aire, fotos/historico, espacios

| Carpeta | Contenido | Verdicto | Acción abierta |
|---|---|---|---|
| `historicos/11-auditorias` | Anexo privado de validación física ZTE (candidata `a01e16ed`, APK QA `4288FF81…`, PASS-FÍSICA de comida ficticia, serie, mapa, récords y ES/EN), paquete técnico DeepSeek (parcial, sin APK), ZIP visual R2 en 2 partes (SHA `ef0e7561…`). | ARCHIVAR | Falta el dictamen de Claude sobre R2 (8 medios), la simetría del #33 y la reproducción física. Los dípticos de Gemini no son aprobación. |
| `historicos/12-zte` | `apk_weight_audit.py` (script de peso de APK, solo lectura), informe de peso para `7e329787` (el APK exacto no se encontró), 2 TXT de pruebas 2–4 y rutina/reloj, fixture. | INTEGRAR (script) | Usar `apk_weight_audit.py` para validar D2 `d2b2a694` (212.344.399 B esperados, 0 MP4). Falta TalkBack, reloj/contador, Chequeo y rendimiento en el ZTE. El resto es ARCHIVAR. |
| `media/remo-aire` | Evidencia saneada (README + MANIFEST) de una propuesta privada de par inicio/fin para `remo-en-maquina-de-aire` extraído del MP4 propio. | ARCHIVAR | Marcada NO aprobada / NO integrada / NO publicable. Cuenta como candidato de par. |
| `fotos/historico` | CSV/MD del manifiesto de integración segura de imágenes y ZIP privado de 2 pares (pantorrilla sentada y tríceps con mancuerna). | ARCHIVAR | Los 2 pares siguen como candidatos sin aplicar. Forman parte de las 33 fotos que el lead ya trató. |
| `espacios/01` banco y abducción | Preproducción de 2 correcciones focales. | ARCHIVAR | No autoriza generación. |
| `espacios/02` seguimiento por frentes | Tablero de frentes. | ARCHIVAR | Informativo. |
| `espacios/03` validador SW15 | Reglas del validador (33 fichas, código 0/2). | ARCHIVAR | Bloqueo estructural vigente. |
| `espacios/04` cuatro pares | Cuatro pares WebP elegibles para incorporación aislada. **Ya tratado en la sección de fotos.** | ARCHIVAR | — |
| `espacios/05` tablero 12 frentes | Resumen de estado por frente (hay 82 pruebas de perfiles, 18 de Macros y 3 de Chat). | ARCHIVAR | Es la mejor lista de pendientes por frente. |
| `espacios/06` parche de dos pares | Decisiones por ID de 2 pares. | ARCHIVAR | Marcos autorizó el conjunto mostrado, pero no sustituir variantes que no coinciden. |

## 8. Pendientes de `CONVERSACIONES.md` fuera de la lista «ya tratado»

1. **Prueba física en ZTE de la candidata** que designe el lead: D2 `d2b2a694`, TalkBack y foco, reloj y contador (`1/3→0/3`), Chequeo con 2 perfiles, rendimiento, Hoy/Deshacer y Macros Avanzado (el APK QA instalado no tiene acceso al formulario).
2. **Compilación con el lector PDF.** El puente Android no está en el candidato `cc45e2f8`. Se necesita el PDF original autorizado (ver Dominicano).
3. **Planes/Chat:** backend de Chat, tienda real y compras reales sin probar. Tras 0001/0002, 0003. No hubo cobros.
4. **Mapa SW-15:** prueba táctil/TalkBack y el par final de pantorrilla en hack (los retenidos están en `fotos/retenidos/`, ~30 MB PNG).
5. **Videos:** los 27 retenidos (ya costeados), los 21 preliminares y los 36 externos de V5, por ficha y con ZTE.
6. **Auditorías:** dictamen de Claude sobre R2 y simetría del #33.
7. **Semáforo y micronutrientes:** el Excel corregido y la validación en la app no existen. Nada de esto se ha implementado.
8. **Crear imagen moderna / Describe imagen:** aprobación final de Marcos.
9. **Perfiles:** falta un respaldo de series por perfil (nota de `espacios/05`).
10. **Los 10 MP4 y másteres** de Marcos: ver la sección siguiente.
11. **Derechos de las 18 fotos de suplementos** (RIESGO, ver abajo).

### Derechos de fotos de suplementos (el punto de tienda)

- **Hecho:** el 3 dic, 02:18 RD, Marcos escribió: «Autorizo los suplementos, ya conseguí los permisos, ya los tengo, así que puedes publicarlo.» La matriz lo reconoce (06:18:37 UTC) y aclara que no incluyó adjuntos ni localizador.
- **Documento de permiso escrito en la entrega:** **NO existe.** Busqué en todos los `.md`, `.txt`, `.csv`, `.json`, `.patch` y en los nombres de miembros de todos los ZIP de menos de 30 MB. Solo hay una plantilla sin rellenar (`BIBLIOTECA_MATRIZ_PERMISOS_FOTOS_CATEGORIAS.md` y `.template.json`) con 9 categorías: Optimum Nutrition (proteinas), NOW Foods (aminoacidos, minerales, otros), Thorne (vitaminas, rendimiento), Klean Athlete (acidos-grasos, probioticos) y Nature's Way (plantas). Todas con `evidence_uri` «Pendiente». Mi búsqueda no abrió las partes de ZIP de más de 10 MB (fotos de comida, micronutrientes, candidatos R2), y ninguna parece contener permisos.
- **Estado en el repo:** `assets/supplements/category/sources.json` sigue en `reuse_rights_clearance.status: "pending"`. Dice que las páginas oficiales prueban la identidad, no los derechos de reutilización. Son productos comerciales reales identificables. `scripts/check-supplement-photo-rights.mjs` bloquea el build de tienda («Obtain written permission covering the exact image files or replace them with cleared assets»).
- **Conclusión:** la declaración oral de Marcos no puede satisfacer esa comprobación. Marcos tiene que aportar los 5 permisos escritos (uno por marca/imagen, con uso `app` + `store`, territorio y duración). Luego un revisor identificado rellena `evidence_uri`, `covered_sha256` y `reviewed_by`/`reviewed_at`, y se corre el script. Alternativa: sustituir las fotos por imágenes propias o neutras.

## 9. RIESGO

| Elemento | Motivo |
|---|---|
| 18 fotos de categorías de suplementos (`assets/supplements/category/`) | Productos reales de marcas con derechos sin acreditar (ver arriba). Bloquea tienda. Ya estaba marcado, pero el «permiso» de Marcos sigue sin documento. |
| `diseno-bienvenida/archivo-privado-marcos/no-publicar/` (10 MP4, ~27 MB) | Imagen de Marcos como personaje, subida a una rama del repo. Marcos autorizó archivarlos en privado, pero no deben llegar a `main`, al APK ni a una rama pública. El `.gitattributes` o una exclusión de build debe impedirlo. |
| Parches con identidad de autor (`codex@openai.com`; `codex@local.invalid` en 07) | Menor. Metadatos sin dato personal. |
| Candidatos de video externos (36 + 47) | Los medios están solo en Higgsfield. Cuidado con las cuentas y el uso comercial del proveedor. No integrar sin cotejo de licencia de salida. |

## 10. Cuentas

| Verdicto | N.º de piezas/grupos | Elementos |
|---|---|---|
| INTEGRAR | 5 | Parche `79a06213`; 0003 (chat, tras 0001/0002); `apk_weight_audit.py`; semáforo DOCX (backlog `foodQuality.ts`); (V5, condicionado a la aprobación) |
| REVISAR-MARCOS | 8 | 4 maquetas de imagen moderna; imagen editorial; micronutrientes; 21 preliminares; 36 externos V5; piloto press; compresión H.264; (Marcha #60, decisión de ficha) |
| ARCHIVAR | resto (~45 grupos) | Histórico, superado o duplicado |
| RIESGO | 4 | Fotos de suplementos; 10 MP4 de Marcos; metadatos de autor; licencias de externos |
