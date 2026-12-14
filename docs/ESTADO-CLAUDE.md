# Estado de Claude (cerebro/integrador) · actualizado 2026-12-10

Archivo de continuidad: si la conversación se compacta, leer esto primero.

## Hecho
- **candidata-11** publicada (`assets/ui/qa/candidata-11/`, cabeza e39b8dda, incremental sobre candidata-10) con el **encargo 45** para la PC en `docs/ENCARGO_PC.md`.
  - Trae Macros 67–90, tipografía, Suplementos tanda 2, Planes 48/53/60/65 (PDF, dos coaches, versiones, chequeo semanal), memoria nativa (`plugins/withLowMemoryRelief.js` + `ScreenImage`), colores de la cuenta atrás en la lista de la Central, Maestro en `.maestro/` y el sábado 9–12 en `withinCoachHours`.
  - Checks: tsc app y servidor limpios, Jest 301 suites/2831, vitest 927, verify:store y verify:qa-config OK.
- Worktree de integración: `/home/user/wt/cand11` (rama local wt/cand11; ya contiene plan2b, plan2a, mem y fix11).

## En curso (actualizado)
- Los datos de Dot (29, 31, 32, 50, 78, 79 y 80) ya están unidos. **candidata-12** está publicada en `assets/ui/qa/candidata-12/`, rama wt/cand12, incremental sobre la 11, con todos los checks OK.
- Va al teléfono **después del encargo 45**: escribir el encargo 46 según su resultado.
- Pendiente para Marcos:
  - Unas 14 fichas muestran un nivel general distinto de su mejor nivel por uso, como creatina, cafeína o l-arginina. ¿Se alinean?
  - Horarios (81), RESUELTO por Marcos: «no veo necesario poner tope de horario». Se queda la sugerencia por hora tal cual (nunca bloquea; de noche sugiere merienda). No se adopta el «nada de noche» de Dot.
  - RESUELTO por Marcos: nivel general = mejor nivel por uso, y quitar toda frase negativa de evidencia («sin evidencia científica», «insuficiente», «limitada»…), conservando los avisos de seguridad. Un agente lo hace en wt/evi (desde wt/cand12) y después va en la candidata-13.
  - Tanda 2 de medios dictaminada (sala fb4c7be4): abdominal en máquina y pantorrilla en pared APROBADOS, para integrar. Agentes en curso: privacidad (docs/revisiones-dot/2026-12-07-PRIVACIDAD-Y-CORRECCIONES.md) y selección 86 (docs/medios/SELECCION-86-FOTOS-COMIDA.md).

- **candidata-13** publicada (wt/cand13, 2212a1c4, incremental sobre la 12): niveles de evidencia, frases negativas fuera y horario en la pantalla del plan. El encargo 46 cubrirá la 12 y la 13 juntas.
- **Fase de áreas y cobro:** docs/LEVANTAMIENTO-AREAS-Y-COBRO.md (111 puntos) y docs/BENCHMARK-COBRO-APPS-FITNESS.md. Fable audita (AUDITORIA-INDEPENDIENTE-AREAS-Y-COBRO.md); Dot lo pasa a Gemini y DeepSeek y busca la auditoría anterior.
- Por integrar: los 2 videos aprobados de la tanda 2 y las fotos del 86 cuando Dot las entregue.

- **Decisiones de Marcos (noche del 7-dic):**
  - Se mantiene el tope de proteína para personas delgadas.
  - Campo opcional de % de grasa: aprobado.
  - Las 4 destacadas aprobadas: whey, creatina, vitamina D y omega-3.
  - Glúteos cuesta **15 % menos** que el plan personalizado.
  - **Retos de 28 días** y ajuste cada 28 días.
  - **Los feriados SÍ cuentan** para los 2 días de entrega (se deja como está).
  - Un agente lo implementa en wt/dec2 (desde wt/cand13), junto con los arreglos de la auditoría: compras de prueba en la Central, contenido de ejemplo y canje apagados en tienda, «él mismo revisa» y DEVOLUCIONES.
  - **Decidido después:**
    - Opción A: las sustancias peligrosas NO se pueden marcar «Lo tomo». Se añadió al agente de wt/dec2.
    - **Precios de referencia mantenidos:**
      - Plan completo de 1, 2 y 3 meses: 150, 285 y 330 USD.
      - Glúteos: 15 % menos, es decir 127,50, 242 y 280 USD.
      - Retos: 30 USD.
    - **10 fotos IA** incluidas con Macros avanzada.
    - **Estructura de AUDITORIA-INDEPENDIENTE §7 aprobada:**
      - 10 SKUs de planes;
      - Rutina gratis hasta que existan programas;
      - un plan activo incluye la versión completa sin anuncios.
  - **Falta el precio de:** Solo rutina, Solo dieta, Macros avanzada, Versión completa y el paquete de fotos.
  - **Siguiente:** cuando termine wt/dec2, un agente implementa la estructura (entitlements, IDs de producto, catálogo único y Central) en una rama nueva.

- **candidata-14** publicada (wt/cand14, incremental sobre la 13). Trae los arreglos del 45, las decisiones de Marcos (wt/dec2), 12 fotos del 86 y 2 videos. El **encargo 46** cubre la 12, la 13 y la 14.
- Encargo 45: la memoria PASÓ (PDF 3/3, restaurar 2/2). P1 de «Registrar comida» arreglado en la 14.
- **Servidor:** plan en docs/DESPLIEGUE-SERVIDOR-2026-12-07.md.
  - Pendientes: migraciones 0019 a 0022. La base de producción no tiene usuarios. Las funciones nuevas suben apagadas.
  - **Bloqueado:** wrangler no tiene sesión y Marcos rechazó el formulario del token de Cloudflare. No volver a pedirlo; Marcos puede añadirlo en la configuración del entorno.
- **Síntesis de Gemini, DeepSeek y la auditoría anterior:** docs/SINTESIS-GEMINI-DEEPSEEK-AREAS-2026-12-07.md, con una lista de 13 puntos. Decisiones pendientes de Marcos:
  - precios que faltan y cómo redondear Glúteos;
  - los 7 días que faltan de contenido de los retos de 28 días, y quién los revisa;
  - si «1 mes» son 4 semanas;
  - la hora límite del formulario;
  - fotos IA con planes;
  - límite semanal de planes;
  - a nombre de quién van las cuentas de desarrollador.
- **Siguiente código:** la estructura de cobro (10 SKUs exactos, sin plan de 16 semanas, Solo rutina y Solo dieta, plan activo sin anuncios y 10 fotos).

- **Decisiones de Marcos (8-dic, madrugada):**
  - Precios de referencia elegidos por Claude («a tu entender»):
    - Glúteos 128 / 242 / 280; Solo rutina 70; Solo dieta 70.
    - Macros avanzada 19,99; Versión completa 29,99; Rutina avanzada 14,99 (sin publicar).
    - Paquete de 30 fotos IA a 4,99.
  - Días 22–28 de los retos: los prepara Claude (agente en wt/reto28) y Marcos los revisa.
  - Hora límite del formulario: 18:00 hora de República Dominicana.
  - Los planes NO incluyen fotos IA.
  - Límite semanal de planes nuevos: sí, configurable, 10 por defecto.
  - Cuentas de desarrollador a nombre personal de Marcos.
  - Todo esto se añadió al agente de wt/cobro.
- Los 5 créditos que pidió Dot siguen sin el sí explícito de Marcos.

- **Mensajes diarios del reto con notificación: APROBADO por Marcos.**
  - Una notificación local a las 8:00 con «Día N de tu reto» y el consejo del día; se puede apagar en Ajustes y se edita desde la Central.
  - Un agente lo hace en wt/retotips, desde wt/reto28.
  - El texto de los 56 consejos se le enviará a Marcos para revisar.
- **Días 22–28 de los retos: APROBADOS por Marcos** (wt/reto28, para unir en la candidata-15).
- Marcos aprobó los 5 créditos de Dot (3 claves y la retoma del dulce de leche).
- Fase de 300 propuestas: protocolo en docs/PROTOCOLO-300-PROPUESTAS-2026-12-08.md. Dot coordina con Gemini y DeepSeek.

- **candidata-15** publicada (wt/cand15):
  - estructura de cobro completa, con pantallas de compra para los 10 planes y candados de Macros avanzada que solo se activan si hay clave de RevenueCat;
  - retos de 28 días con consejo diario a las 8:00;
  - borrado de datos para usuarios gratis.
  - El **encargo 47** la prueba, después del 46.
- **300+100 propuestas:**
  - Las 3 auditorías de Claude están subidas: AUDITORIA-CLAUDE-GPT, -GEMINI y -DEEPSEEK.
  - Dot corre R2 y R3 con las CL- y las respuestas a Claude.
  - Después viene la decisión final de Claude con Fable.
- **Decisiones pendientes de Marcos:**
  - clave propia por coach en la Central;
  - chat 30 días después del plan;
  - guardar el formulario de salud 6 meses;
  - grupo de WhatsApp de los retos;
  - 1 mes = 4 semanas;
  - corte del viernes y domingo al siguiente día laborable.
- Hallazgos para corregir:
  - PDF del plan borrado a los 90 días: debe durar el servicio más el chat;
  - plan reembolsado invisible en la Central;
  - sin registro de acciones en la Central;
  - legal.ts:126 todavía dice que el borrado es por WhatsApp;
  - PAQUETE_TIENDA y FICHA_TIENDA_BORRADOR están viejos;
  - las plantillas de la Central no filtran por línea;
  - Hoy espera las estadísticas antes de mostrar el diario.

- **wt/fix15 unido a wt/cand11** (cbc0e0c6), pendiente de publicar en la candidata-16:
  - PDF del plan guardado mientras dura el servicio;
  - «Reembolsados» en la Central;
  - registro de acciones (migración 0024, aplicarla ANTES del Worker);
  - privacidad y /delete-account;
  - documentos de tienda con los 14 SKUs y el tipo de producto;
  - plantillas por línea;
  - Hoy abre primero el diario;
  - vocabulario y formato de % unificados.
- **Encargo 46: PASA** (memoria sin reiniciar, Registrar comida). El fallo del teclado en «anotar serie» se arregla en wt/teclado. **46-A:** 0 enlaces rotos.
- **Decisión final de las 400 propuestas:** la hace un agente (docs/DECISION-FINAL-PROPUESTAS-2026-12-08.md) y después la revisa Fable.
- **Pendiente fuera de alcance:** TIENDAS.md y PUBLICAR.md con el catálogo viejo; los planes terminados no están en TODO_GROUPS.

- **Decisión final de las 400 propuestas** (docs/DECISION-FINAL-PROPUESTAS-2026-12-08.md), revisada por Fable (docs/REVISION-FABLE-DECISION-FINAL-2026-12-08.md, «aprobada con cambios») y ya aplicada.
  - Puerta 1A: antes de la 1.0. Puerta 1B: antes de vender planes.
  - 8 decisiones (DM-01 a DM-08) enviadas a Marcos.
- **candidata-17** (wt/cand17): Lote 1 de código hecho. El encargo 49 la prueba en el teléfono (TalkBack con gestos, memoria en uso largo, toque perdido, borrar datos sin internet).
- El ensayo de migraciones 0001–0024 en local salió OK (docs/ENSAYO-MIGRACIONES-2026-12-08.md). El despliegue sigue bloqueado por el token de Cloudflare.

- **Respuestas de Marcos a las DM (8-dic):**
  - DM-01: clave compartida; las dos coaches ven a todos los clientes para darse soporte.
  - DM-02: el chat sigue abierto 7 días después del plan.
  - DM-03: el formulario se guarda sin límite y se pide de nuevo si tiene más de 6 meses.
  - DM-04: hay un grupo de WhatsApp en cada reto nuevo, con aviso de no compartir datos de salud.
  - DM-05: 28 días.
  - DM-06: opción A (el lunes es el día 1).
  - DM-07: opción A (separador «Otras fichas»).
  - DM-08: opción A (se queda la ventana de rastreo de Apple; anuncios personalizados para quien acepte). La etiqueta de privacidad de Apple debe declarar el rastreo (L1-11, Dot).
  - Un agente lo implementa en wt/dm.
- **Lote 2** en curso: wt/lote2a (app) y wt/lote2b (chat, Central, CI, demo para el revisor).

- **candidata-18** (wt/cand18, 65185ba7): Lote 2 completo (2A y 2B) y DM-01…07 en el código. Encargo 50 para la PC.
  - Hay CI en GitHub (.github/workflows/pruebas.yml); todavía no ha corrido.
  - **Siguiente:** Lote 3 (51 ítems) y los resultados de los encargos 48, 49 y 50.

- Marcos aprobó 3 videos (unos 37,50 cr): paso lateral, levantarse del piso y tríceps en máquina. Dot los genera.
- Lote 3C (Central) unido a wt/cand11 (f27286ed). Siguen en curso lote3a, lote3b y la revisión del contenido del lote 3 de Dot.

- **REGISTRO DE PUNTOS (base de datos viva):** https://claude.ai/artifact/NKjMnWZEvpNL51rDR7u1cW, colección `puntos`, documentos p001…p193 con los campos n, codigo, titulo, detalle, quien, estado (listo/hecho/curso/otro/marcos/espera/rechazado), etapa y actualizado.
  - **Regla de Marcos:** actualizarla con ArtifactData cada vez que se avance un punto, y añadir los nuevos desde el p194.
  - Copia en docs/registro/puntos.json. Detalle en docs/REGISTRO-PUNTOS-91-EN-ADELANTE.md.

## Siguiente
1. Esperar `docs/QA_ENCARGO_45.md` en `origin/claude/pc-android-qa-20`. Clave: si la app ya no se cierra con el PDF y el selector, y si compila el Kotlin del plugin.
2. Si el 45 pasa: desplegar el servidor (aprobado por Marcos, «HAZLO») con checklist y rollback: migraciones 0020–0022, después el Worker y después la Central.
3. Revisar las entregas nuevas de Dot en entrega-total: el cribado de 161 generaciones sin clasificar y la custodia del piloto de las etapas 3/4.
4. Del punto 86, Dot espera mi selección de fotos de comida antes de generar.
5. Unir a la rama principal cuando todo esté probado.

## Pendiente de Marcos (esta noche)
- Cuentas de desarrollador de Apple y Google, y el dominio del correo.
- Datos legales: nombre, dirección, correo de soporte y edad mínima.
- El PDF del recetario.
- Decisiones:
  - qué 4 o más suplementos van destacados;
  - si las sustancias de riesgo se pueden marcar «Lo tomo»;
  - si se queda el tope de proteína para personas delgadas;
  - si se agrega un campo de % de grasa;
  - si se confirma el tope de grasa en 35 %.

## Reglas vigentes
- Sin publicar, desplegar, borrar datos ni gastar créditos sin el sí de Marcos para esa tanda.
- Preservar compras, privacidad, historial y respaldos.
- RepDB nunca va en tienda.
- Marcos es «Coach de fitness y de transformación», nunca médico. Nada «garantizado».
- Hacer push solo a claude/expo-calorie-counter-app-8ltevm.

## Modo de ahorro (orden de Marcos, 9-dic-2026, hasta nuevo aviso)
- Se le acaban los tokens hasta que se resetee el límite.
- Los agentes nuevos van con modelo de bajo costo (`haiku`, o `sonnet` si la tarea lo necesita), con encargos cortos y concretos.
- **No usar Fable** («Flavor») ni revisiones caras hasta que Marcos lo autorice.
- Respuestas cortas a Marcos.


## Estado al 10-dic-2026 (tarde)
- **Servidor:** segundo despliegue hecho con permiso de Marcos. Worker `cfe72418-b61d-4ba9-84b5-0914956a0938` (candidata 23). Punto de restauración previo `000025ad-…`. Chat y planes siguen apagados. Detalle en `docs/DESPLIEGUE-HECHO-2026-12-09.md`.
- **Candidata 24** (`5d05eb1b`, bundle en `assets/ui/qa/candidata-24/`): 53 fotos de Dot (3 reemplazan, 50 nuevas) y 50 fichas ES/EN. 4577 pruebas OK. Rama de integración `wt/cand11` en `/home/user/wt/cand11`.
- **Registro** (artefacto NKjMnWZEvpNL51rDR7u1cW, 232 puntos): listo 144, hecho 52, curso 10, marcos 10, otro 9, espera 7.
- **Esperando a ChatGPT (sala):** humanoide 21 zonas con Higgsfield (tope 30 cr, cotizar antes); rehacer 33 fotos + retenidas (versión gratis, hombre fijo); correcciones de Marcos: patadas de glúteo, sentadilla en Smith y un curl de bíceps con la mano mal (falta que Marcos diga cuál); videos de todos (sin gastar hasta aprobar); referencias de máquinas de pie (#173/#176) ya publicadas.
- **Esperando a Claude PC:** encargos 56, 57, 58 (teléfono), 59 (galería), 61, 62 (auditar evidencia OUKITEL/ZTE) y 63 (candidata 24).
- **Decisiones de Marcos hoy:** fondos de las fotos se dejan; hombre único de ahora en adelante; fotos de mujer actuales se quedan según su género.
- **Pendiente mío:** la foto `sentadilla-hack-smith` está mal (Marcos); quitarla o sustituirla cuando llegue la nueva; integrar las fotos rehechas; mapa de 21 zonas cuando exista el humanoide; punto nuevo en el registro con las 3 correcciones.
- **Pendiente de Marcos:** cuentas Apple/Google, dominio, RevenueCat, clave Anthropic, correo de avisos; borrar el token «come feliz» (177 permisos) y la clave NEXORA del script del entorno; decir cuál curl tiene la mano mal.
- **Modo de ahorro sigue activo** (agentes baratos, sin Fable).

## Estado al 11-dic-2026 (tarde)
- **Candidatas:** c25 (`2bcc77f5`) humanoide 21 zonas; c26 (`8c924d85`) 23 fotos de ChatGPT + 20 fichas + mapa accesible; **c27 (`0e7efd29`)** arreglos del QA 65. Cadena de bundles en `assets/ui/qa/candidata-25/`, `26/`, `27/`. Encargo vigente para la PC: **67**.
- **Humanoide:** 78,5 cr gastados en total; saldo ~207,8 cr.
- **Dominio:** `comefeliz.app` libre a 8,20 USD; la compra debe hacerla Marcos (la herramienta de Cloudflare bloquea gastos).
- **Nemotron:** encargo en `docs/ENCARGO_NEMOTRON.md` (T1 a T4); esperando rama `nemotron/trabajo-1`.
- **ChatGPT:** debe 7 pares sin barba y 7 del lote de 33; sus verificaciones de hoy están leídas y coinciden con la PC.
- **Instrucción de Marcos (11 dic):** menos resúmenes, solo lo tangible; seguir con lo pendiente sin consultarle (excepto dinero, publicar, desplegar, borrar datos, claves). Recordatorio por hora creado (`trig_018v8wbPMyErv148uFESCAu5`); el de 15 min fue bloqueado por el clasificador y queda pendiente de su permiso.

## Estado al 12-dic-2026 (madrugada)
- **Candidatas nuevas:** c28 (`aab4e52c`), c29 (`93bb92b1`, fusiona la rama `claude/pc-imagenes-letras` de la PC: 24 objetos realistas, Entrenar en una columna, ficha arena en oscuro) y **c30 (`0cc6ad91`)**: círculo «GV» de Coach con letra grande, interlineado con tope (1,5 cuerpo / 1,25 grande), libreta de «Tu constancia» sobre ficha arena en oscuro. Bundles en `assets/ui/qa/candidata-28/`, `29/`, `30/`. Encargo vigente para la PC: **70** (sustituye 65–69).
- **Comprobaciones de c30:** tsc limpio · jest 431 suites, 4694 OK, 0 fallidas · verify:store OK · verify:qa-config OK. Nada probado en móvil por mí.
- **Mapa 21 zonas:** abductores y deltoide posterior corregidos (polígonos y resaltes nuevos).
- **Créditos Higgsfield:** saldo hoy 175,32. Un video de 5 s cuesta 35 cr, así que los 74 videos (≈2.590 cr) y las ~300 imágenes realistas no caben. Marcos aprobó el gasto en general; falta que elija en qué usar los 175 (recomendado: icono y portada de tienda, ~100 cr). No se ha gastado nada.
- **Decisión de Marcos:** fotos de suplementos con marcas reales se dejan; si Apple/Google piden permiso de marca, se cambian antes de publicar.
- **Esperando:** ChatGPT (7 pares sin barba, #2 #5 #6 #9 #82 #165 #180, fuentes de 83 alimentos, fichas whey, icono/portada), Claude PC (pruebas de c30 en ZTE/OUKITEL, TalkBack, Compartir, memoria), Nemotron (T2–T4). Sin entregas nuevas desde las 17:26 del 11-dic.
- **Recordatorio:** cadena de 15 min activa (send_later) + respaldo por hora `trig_018v8wbPMyErv148uFESCAu5`.
- **Pendiente de Marcos:** comprar `comefeliz.app`, cuentas Google Play/Apple Developer, borrar token «come feliz» y clave NEXORA, elegir uso de los créditos.

## 12-dic (mañana)
- **QA 70/71 de la PC** (candidata 30): pasan GV a 1,3/2,0, interlineado, Entrenar en una columna, libreta en oscuro, mapa 21 zonas (claro), Compartir y TalkBack. Fallaban «Reducir movimiento» (título invisible a 1,3/«Muy grande») y GV tapando la «F». Arreglados en **candidata 32 (`4e128d45`)**, bundle en `assets/ui/qa/candidata-32/`; encargo **72**. tsc, jest (4700 OK), verify:store y verify:qa-config OK. Sin probar en móvil.
- **Memoria:** `freezeOnBlur` no baja el PSS >10 MB: se queda apagado. El crecimiento viene de apilar pantallas (+50–110 MB en 4 niveles).
- **Aviso técnico:** para revisar ramas hay que traerlas con refspec completo (`git fetch origin '+refs/heads/X:refs/remotes/origin/X'`); `git fetch origin X` no actualizaba `origin/X` y dio «sin novedades» falsas la noche del 11-dic. ChatGPT solo subió una nota (guineítos); la PC subió `6492a071` (no fusionado) y el QA 70/71.
- **Hecho hoy:** T4 (83 alimentos, `docs/nemotron/T4-*`: 10 exactas, 4 aproximadas, 69 sin coincidencia) y L3-06 (`docs/medios/REGISTRO-MEDIOS.csv`, 3240 medios, 47 grupos de duplicados). Videos e imágenes realistas asignados a Dot (sala).

- **13-dic:** el cargo de 35 cr de Seedance (11-dic 8:46 p. m. RD) lo hizo Dot (ChatGPT) en un piloto de press de pecho en el piso, retenido. Marcos debe decidir si lo da por bueno. Saldo Higgsfield 140,32 cr. Regla: gasto solo con «sí» de Marcos por tanda.

## 13-dic (noche) — candidata 36 y 37
- QA 74 (c35): PASA TalkBack (árbol), spinner Suplementos, «Marcos», voz «sal», fotos #5/#6/#48. FALLA: Suplementos en frío ~10 s, «Isquiotibiales» partida, cabecera «7 anteriores», miniatura elevación lateral (gimnasio).
- c36 (39cd3e9f): copia diaria D1→R2 (servidor desplegado, versión 360caa01; primer respaldo a verificar a las 08:37 UTC), 4 duplicados quitados, diseño de mensajes por cliente. 
- c37 (68e8a644): arreglos de los 3 fallos de QA 74 (miniatura v3, WordFitText); Suplementos solo mejora parcial. Encargo 75 escrito. P-223 cerrado. Nemotron: encargo 3 (29 tareas).

## 13-dic (tarde) — candidata 39 (ea184d28)
- c38 (3eb0c7a4): medidor de Suplementos solo QA; el PC lo mide (encargo 76).
- c39: perfil qa-compras (plan de demostración local) + Central: mensaje a cada cliente (apagado con el chat). Encargo 78 escrito.
- Decisiones de Marcos tomadas por Claude (13-dic): mensaje por cliente se SUMA al aviso; cliente activo = plan personalizado vigente; horario 8:00-19:59 RD; perfil de pruebas con plan demo SÍ; cobro doble de 5 cr no se reclama.
- Videos: 19 clips autorizados (tope 95 cr, 16:9, presentador de la biblioteca); serie a cargo de Claude PC (encargo 77, lista en docs/LISTA-19-VIDEOS-2026-12-13.md). Saldo 120,32 cr.
- Nemotron: encargo 3 (13 aceptadas, 9 devueltas), encargo 4 (12 difíciles), encargo 5 (herramientas).

## 14-dic-2026 (madrugada) — estado al corte de las 04:40 UTC
- Candidatas: c40 (demo Mi plan en Windows y por interfaz), c41/c43 (Suplementos: sin Intl; causa confirmada en ZTE, pantalla a 0,76 s), c42 (navegación), c44 (8 videos nuevos, +14,5 MB), c45 (soporte@comefeliz.app y texto de borrado), c46 (Mi plan en Entrenar, sonda `cmp` fuera, flecha de enlace profundo), c47 (solo servidor: aviso por correo si falla; migración 0025; NO desplegado), c48 (política y términos publicados con la revisión del abogado; NO desplegado). HEAD de integración `wt/cand11` = c48 + comentario del índice de videos.
- Dominio: `comefeliz.app` comprado; `api.comefeliz.app` conectado al Worker; Email Routing activo (soporte@, privacidad@ → Gmail verificado); alerta de incidentes de Cloudflare por correo.
- Legal: el abogado dio por buenos los borradores con sus correcciones (aplicadas en `docs/legal-para-abogado`). Falta el WhatsApp del negocio (en el código: +1 829 610 1655, por confirmar).
- Equipo: Claude PC entregó y fue aceptado en los encargos 73 a 84 (85 en curso); Dot: ficha de tienda, guion de capturas, notas de revisor, propuestas de precio, P138 lotes 1A a 1C; Nemotron: encargo 5 aceptado, encargos 3 y 4 pendientes (sin seguimiento aún).
- Créditos Higgsfield: saldo 45,32; en pausa hasta el 18-dic (llegan 3.000). Videos: 7 aceptados de Dot + #1 de PC; el press en el piso se rehace el 18.
- Pendiente de Marcos: aprobación de Apple y Google, WhatsApp del negocio, orden de desplegar (plan en `docs/PLAN-DESPLIEGUE-2026-12-14.md`), luz verde del 18.
- Seguimiento automático: tareas a los :07, :22, :37 y :52 (cola en `docs/COLA-DE-TRABAJO-2026-12-14.md`).

## Corte 14-dic, 16:40 UTC
- **Web comefeliz.app:** obra aceptada en ES y EN (`claude/web-comefeliz`, ab4bae8f). Dot: maquetas cerradas (ronda 4) y WC6 aceptado. Vista previa privada: artefacto 9Hotkmke27mvFxVaNoHBgw. Falta: prueba del formulario sin JS en Android e iPhone reales, datos de Marcos (precios, WhatsApp, método, rol de Génesis, fotos) y orden de publicar.
- **App:** candidata 51 (c532683c) con la línea QA `qa-conteos`. Bundle completo desde la c46 para Claude PC, que ahora está en el barrido de 58 ejercicios en el ZTE. Pendiente: entrega 85b (conteos, Central con capturas, C39 restaurada).
- **Nemotron:** redirigido a N1 de comefeliz (`PARA-PEGAR-EN-NEMOTRON-N1.md`); sin entrega nueva.
- **Regla vigente:** toda corrección pasa antes por Fable.
