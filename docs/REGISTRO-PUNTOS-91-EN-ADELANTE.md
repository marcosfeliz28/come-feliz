> **Base de datos viva:** https://claude.ai/artifact/NKjMnWZEvpNL51rDR7u1cW (Claude la actualiza al avanzar; copia en `docs/registro/puntos.json`). Numeración: 91–111 puertas, 112–134 Lote 2, 135–184 Lote 3, 185–192 decisiones DM, 193 = L2-25.

# Registro de puntos · del 91 en adelante

Sigue tus puntos aprobados 1–90. Aquí van los **95 trabajos aprobados** de la decisión final sobre las 400 propuestas ([decisión](DECISION-FINAL-PROPUESTAS-2026-12-08.md), [revisión de Fable](REVISION-FABLE-DECISION-FINAL-2026-12-08.md)) y tus **8 decisiones (DM-01…DM-08)**.

- **Números usados (iguales a la base de datos del registro):** 91 a 193.
  - 91–100 Puerta 1A
  - 101–107 Puerta 1B
  - 108–111 Tanda 2, los que no bloquean
  - 112–135 resto del Lote 2 (son 24 puntos)
  - 136–185 Lote 3
  - 186–193 tus decisiones
- Cada número lleva al lado su código de la decisión, por ejemplo «95 (L1-09)».
- **Estado al 8 de diciembre de 2026.**
  - Ramas: wt/cand11 `f27286ed`, wt/lote3a `567cbda3`, wt/lote3b `81c6604a`, wt/cont3 `161cef9d`.
  - Lote 3A, 3B y el contenido 3 siguen en curso: cito la rama, porque sus commits pueden cambiar.
- **Pruebas en el teléfono:** los encargos 48, 49 y 50 todavía no tienen resultado. Por eso **ningún punto está «Probado en el ZTE» todavía**.

## Cómo leer la etapa

Identificado → Programado (en rama) → Unido (en wt/cand11) → Publicado en candidata-N → Probado en el ZTE (encargo N) → Listo.

- Algunos puntos no dependen del código: «Espera a Marcos», «Espera cuentas de tienda» o «Espera Cloudflare».
- La etapa es lo más lejos que ha llegado la parte hecha. Lo que falta va en «Qué se hizo».
- Qué trae cada candidata:
  - **candidata-16:** el arreglo del teclado y los EC.
  - **candidata-17:** el Lote 1.
  - **candidata-18:** el Lote 2 y tus decisiones.
  - **Lote 3C:** unido en wt/cand11, sin publicar todavía.

## Cuántos hay en cada etapa (103 números)

| Etapa | Puntos |
|---|---|
| Publicado en candidata-16 | 1 |
| Publicado en candidata-17 | 9 |
| Publicado en candidata-18 | 32 |
| Unido (en wt/cand11) | 11 |
| Programado (en rama) | 29 |
| Identificado | 11 |
| Espera a Marcos | 4 |
| Espera cuentas de tienda | 2 |
| Espera Cloudflare | 2 |
| Listo | 2 |
| Probado en el ZTE | 0 (encargos 48, 49 y 50 pendientes) |

## Lo que espera a Marcos

- **94 y 97:** las cuentas de desarrollador de Apple y Google, para las compras de prueba y las fichas de las tiendas.
- **96 y 100:** acceso a Cloudflare, para la copia diaria y el aviso por correo. También hace falta para desplegar (95).
- **99:** el dominio, para la dirección propia del servidor.
- **122:** tu sí a las cantidades de las 6 fichas de suplementos «en revisión», cuando Dot las compare.
- **144:** tu visto bueno a las fichas dominicanas (domplines y demás) y a las alternativas de los retos.
- **153:** el mínimo y el máximo de la porción del reto.
- **154:** los gramos de «un chin», «un puñito» y «un pote».
- Tus 8 decisiones (186–193) ya están respondidas: no queda ninguna pendiente.

## Puerta 1A · antes de publicar la 1.0 (91–100)

| # | ID | Qué se identificó | Propuestas de origen | Qué se hizo | Quién | Commit(s) o rama | Etapa |
|---|---|---|---|---|---|---|---|
| **91** | L1-01 | El teclado y la letra muy grande tapaban campos (sobre todo «Anotar serie») | GPT-085 · GEM-078 · DS-092 | Arreglo de «Anotar serie» hecho. Falta la prueba en el ZTE (encargos 48 y 49, pendientes) | Claude código + PC prueba | b5d285eb (wt/teclado) | Publicado en candidata-16 |
| **92** | L1-02 | TalkBack solo se había revisado por encima, no con gestos reales | GPT-083 · GPT-087 · GEM-076 · GEM-081 · DS-091 · CL-075 | Pendiente: pedido a la PC en el encargo 49 | PC prueba | — | Identificado |
| **93** | L1-03 | La memoria del ZTE no se había medido en un uso largo (30 min) | GPT-088 · GEM-082 · GEM-084 · DS-093 · CL-048 | Pendiente: pedido a la PC en el encargo 49 | PC prueba | — | Identificado |
| **94** | L1-08 | Faltan compras de prueba reales en Apple y Google (herramientas, fotos y, en 1B, planes) y comprobar la revocación de Apple | DS-034 · DS-100 · CL-073 | Pendiente: hacen falta las cuentas de desarrollador | PC prueba + Marcos | — | Espera cuentas de tienda |
| **95** | L1-09 | Los cambios de la base del servidor no se habían ensayado en una copia | GPT-066 | Ensayo de las migraciones 0001–0024 en local: OK. Falta desplegar (sin acceso a Cloudflare) | Claude código | 2a915f9f (wt/lote1) | Publicado en candidata-17 |
| **96** | L1-10 | El servidor no tiene copia diaria ni ensayo de restauración | CL-063 | Pendiente | Claude código + Marcos | — | Espera Cloudflare |
| **97** | L1-11 | Las fichas de privacidad, anuncios, salud y edad de las tiendas deben decir lo mismo que la app | GPT-075 · GEM-069 · GEM-100 · DS-036 · DS-037 · CL-057 | Borrador de Dot (ya con DM-08 = A). La revisión pidió correcciones. Faltan las consolas | Dot contenido + Marcos | ea4a6b47 … 20685dca (chatgpt/entrega-total) | Espera cuentas de tienda |
| **98** | L1-12 | El texto decía que solo Marcos lee el formulario de salud (Génesis también) y la política prometía borrar sin red | CL-056 | Hecho: textos y política nombran a Génesis, y el borrado dice «si hay conexión». Ajustado a DM-01 | Claude código + Dot contenido | 063d5173 (wt/lote1); 7aac9567 (wt/dm) | Publicado en candidata-18 |
| **99** | L2-26 | La dirección del servidor queda grabada en la app: hace falta un dominio propio antes de la versión de tienda | CL-079 | Pendiente: falta el dominio | Marcos + Claude código | — | Espera a Marcos |
| **100** | L2-20 | Nadie se entera si falla la tarea diaria del servidor | CL-064 | Pendiente: se configura en Cloudflare | Marcos + Claude código | — | Espera Cloudflare |

## Puerta 1B · antes de vender planes (101–107)

| # | ID | Qué se identificó | Propuestas de origen | Qué se hizo | Quién | Commit(s) o rama | Etapa |
|---|---|---|---|---|---|---|---|
| **101** | L1-04 | La ficha del plan y la pestaña Planes salían en blanco en la versión de tienda | GEM-036 · CL-014 · CL-016 · CL-069 | Hecho | Claude código | ffab79de (wt/lote1) | Publicado en candidata-17 |
| **102** | L1-05 | El chat iba atado a la «vista previa»: en tienda no se podría comprar un plan | CL-015 | Hecho: el chat tiene su propio interruptor | Claude código | ffab79de (wt/lote1) | Publicado en candidata-17 |
| **103** | L1-06 | Textos de ejemplo y la frase de «una nutricionista» en la versión de tienda | CL-077 · CL-086 | Hecho: quitados, y la prueba de tienda los vigila | Claude código | e60ebc15 (wt/lote1) | Publicado en candidata-17 |
| **104** | L1-07 | Si se cancelaba el pago, el cupo de la semana quedaba ocupado 30 min | CL-017 | Hecho: el cupo se devuelve al momento | Claude código | 51f5615d (wt/lote1); 0556f037 (wt/cand17) | Publicado en candidata-17 |
| **105** | L1-16 | `docs/DEVOLUCIONES.md` tenía precios y planes viejos | CL-027 | Rehecho desde el catálogo vigente. Falta la revisión del abogado | Claude código + Dot contenido | 22c32717, e8ba9a73 (wt/lote1) | Publicado en candidata-17 |
| **106** | L2-27 | El revisor de la tienda esperaría 2 días por un plan de prueba | CL-080 | Hecho: plan de demostración solo en pruebas, apagado por defecto. Falta probarlo con compras reales (cuentas) | Claude código | 7a1dc719 (wt/lote2b) | Publicado en candidata-18 |
| **107** | L1-17 | Si un cliente cambia de teléfono, quizá no pueda abrir el plan que pagó | CL-040 | Pendiente: primero comprobar si de verdad lo pierde | Claude código | — | Identificado |
| — | L1-08 (planes) | Compras de prueba de los planes | (las de 94) | Ver 94 | PC prueba + Marcos | — | Espera cuentas de tienda |

## Tanda 2 · no bloquean (108–111)

| # | ID | Qué se identificó | Propuestas de origen | Qué se hizo | Quién | Commit(s) o rama | Etapa |
|---|---|---|---|---|---|---|---|
| **108** | L1-13 | No había prueba automática contra promesas médicas («garantizado», «cura», «24/7») | GPT-098 · GEM-032 · GEM-047 · GEM-089 · GEM-098 · DS-097 | Hecho | Claude código | ac7bd653, 1db06944 (wt/lote1) | Publicado en candidata-17 |
| **109** | L1-14 | No se probaba restaurar respaldos de versiones anteriores de la app | CL-076 | Hecho: versiones v1 a v11 sin perder filas | Claude código | 71c28857 (wt/lote1) | Publicado en candidata-17 |
| **110** | L1-15 | A veces se pierde el primer toque después de desplazar en Suplementos | CL-011 | Pendiente: pedido a la PC en el encargo 49 | PC prueba, luego Claude código | — | Identificado |
| **111** | L3-51 | La gráfica de peso de 30 y 90 días quedaba con candado (el peso es gratis) | CL-003 | Hecho. Falta verlo en el ZTE (encargo 49) | Claude código | 5d2e9157, 98e56198 (wt/lote1) | Publicado en candidata-17 |

## Tanda 2 · resto del Lote 2 (112–135)

| # | ID | Qué se identificó | Propuestas de origen | Qué se hizo | Quién | Commit(s) o rama | Etapa |
|---|---|---|---|---|---|---|---|
| **112** | L2-01 | Al registrar una comida de otro día no se veía para qué día era | GPT-003 | Hecho: «Para el lunes 7 de diciembre» | Claude código | 84d69770 (wt/lote2a) | Publicado en candidata-18 |
| **113** | L2-02 | La confirmación de «Deshacer» no decía la porción | GPT-005 | Hecho | Claude código | 5a7fe86d (wt/lote2a) | Publicado en candidata-18 |
| **114** | L2-03 | «Registrar comida» no mostraba el total del día | DS-070 · CL-002 | Hecho: «Llevas X kcal · te quedan Y» | Claude código | b65175b3 (wt/lote2a) | Publicado en candidata-18 |
| **115** | L2-04 | El chequeo semanal se perdía si se cerraba la app a mitad | GPT-044 | Hecho: guarda borrador | Claude código | b35325b7 (wt/lote2a) | Publicado en candidata-18 |
| **116** | L2-05 | El descanso entre series se perdía al cerrar la app y no avisaba | GPT-018 · CL-004 | Hecho: sigue y avisa al terminar | Claude código | ec41999d (wt/lote2a) | Publicado en candidata-18 |
| **117** | L2-06 | El chat no avisaba cuando se escribe fuera de horario | GEM-044 · CL-009 | Hecho | Claude código | f4f3a815 (wt/lote2b) | Publicado en candidata-18 |
| **118** | L2-07 | La fecha de entrega podía salir de la hora del teléfono | GEM-055 | Hecho: solo la del servidor | Claude código | 63238f42 (wt/lote2a) | Publicado en candidata-18 |
| **119** | L2-08 | El texto decía «después de las 18:00» y el código cuenta las 18:00 justas | GPT-036 | Hecho: «a las 18:00 o después» | Claude código | 656556ef (wt/lote2a) | Publicado en candidata-18 |
| **120** | L2-09 | Nombres mal: «Chequeo directo con Marcos», «Plan aumento de glúteos», «meses de Coach» | GPT-097 · GEM-095 · GEM-099 · CL-084 | Hecho: glosario y textos corregidos | Claude código + Dot contenido | d5c888e9 (wt/lote2a) | Publicado en candidata-18 |
| **121** | L2-10 | No se sabía de dónde sale cada foto IA que queda | GPT-008 · GEM-010 | Hecho | Claude código | 95b40886 (wt/lote2a) | Publicado en candidata-18 |
| **122** | L2-11 | 6 fichas de suplementos siguen «en revisión» (la whey, destacada, sin cantidades) | CL-081 | Pendiente | Dot contenido + Marcos | — | Identificado |
| **123** | L2-12 | Un suplemento retirado desaparecía sin aviso de «Mis suplementos» | GEM-028 | Hecho: sale con un aviso | Claude código | 674a5ae5 (wt/lote2a) | Publicado en candidata-18 |
| **124** | L2-13 | Faltaba probar la pantalla de requisitos cuando el servidor no responde | CL-070 | Hecho: sale «Reintentar» | Claude código | a39e8243 (wt/lote2a) | Publicado en candidata-18 |
| **125** | L2-14 | Las pruebas se corrían solo a mano | CL-068 | Hecho: pruebas en GitHub en cada envío. Aún no han corrido allí | Claude código | e9e1785b (wt/lote2b) | Publicado en candidata-18 |
| **126** | L2-15 | Faltaban recorridos automáticos (Maestro) de letra grande, restaurar y «Lo comí» | CL-071 · CL-072 | Flujos 7, 8 y 9 escritos. Falta que pasen en el ZTE (encargo 50) | Claude código + PC prueba | a865d843 (wt/lote2b) | Publicado en candidata-18 |
| **127** | L2-16 | Restos del escalón «Coach» que ya no se vende | CL-093 | Hecho, sin quitar nada a quien lo compró | Claude código | e703f5c1 (wt/lote2a) | Publicado en candidata-18 |
| **128** | L2-17 | Las pestañas que no se ven siguen gastando memoria | CL-043 | Interruptor listo para medir. Se enciende solo si la medición lo pide (encargo 50) | Claude código + PC prueba | eec906cd (wt/lote2b) | Publicado en candidata-18 |
| **129** | L2-18 | No se mide el tamaño ni el arranque de cada candidata | GPT-091 · GEM-085 · CL-046 | Script y guía hechos. Falta la medición de la PC (encargo 50) | Claude código + PC prueba | 58dce997 (wt/lote2b) | Publicado en candidata-18 |
| **130** | L2-19 | Al terminar un plan no se decía qué se queda y qué termina | GPT-043 · CL-022 · CL-023 | Hecho (chat 7 días, por DM-02) | Claude código | 34634755 (wt/lote2a) | Publicado en candidata-18 |
| **131** | L2-21 | No había botón para renovar el plan | CL-018 | Hecho: «Renovar 1 mes», sin renovación automática | Claude código | d700d41c (wt/lote2b) | Publicado en candidata-18 |
| **132** | L2-22 | No había guía para cambiar de teléfono sin perder nada | CL-010 | Hecho: 4 pasos con su estado | Claude código | 451d5db1 (wt/lote2a) | Publicado en candidata-18 |
| **133** | L2-23 | Hoy no mostraba el día del reto | CL-001 | Hecho: tarjeta «Día N de tu reto» | Claude código | 92511914 (wt/lote2a) | Publicado en candidata-18 |
| **134** | L2-24 | El editor de la Central no avisaba de ejercicios sin video y admitía 16 semanas | CL-030 · CL-032 | Hecho: aviso y máximo de 12 semanas en planes nuevos | Claude código | d3f73ae7 (wt/lote2b) | Publicado en candidata-18 |
| **135** | L2-25 | No había un documento de fases de lanzamiento con marcha atrás | DS-006 · DS-022 | Hecho | Claude código | 6360361b (wt/lote2b) | Publicado en candidata-18 |

## Tanda 3 · Lote 3 (136–185)

| # | ID | Qué se identificó | Propuestas de origen | Qué se hizo | Quién | Commit(s) o rama | Etapa |
|---|---|---|---|---|---|---|---|
| **136** | L3-01 | No se ve si el arroz, las habichuelas o los víveres son crudos o cocidos | GPT-011 | Hecho | Claude código | wt/lote3a | Programado (en rama) |
| **137** | L3-02 | Cambiar la meta recalculaba semanas ya cerradas | GPT-014 | Hecho | Claude código | wt/lote3a | Programado (en rama) |
| **138** | L3-03 | Récords no decía «por lado» en ejercicios de un lado | GPT-017 | Hecho | Claude código | wt/lote3a | Programado (en rama) |
| **139** | L3-04 | Las fuentes de suplementos no muestran la fecha de revisión | GPT-027 · DS-081 · CL-092 | Hecho | Claude código | wt/lote3a | Programado (en rama) |
| **140** | L3-05 | No se ve cuándo toca el próximo ajuste de 28 días | GPT-045 · GEM-050 · DS-044 | Hecho (28 días, por DM-05) | Claude código | wt/lote3b | Programado (en rama) |
| **141** | L3-06 | Falta una lista de medios nuevos con su huella y quién los aprobó | GPT-093 · DS-099 | Pendiente | Claude código | — | Identificado |
| **142** | L3-07 | Las fotos se aprobaban sin verlas a tamaño real (64 px) | GPT-096 | Plancha y proceso de Dot aceptados. Falta actualizar 4 estados | Dot contenido | 2667dd7d (chatgpt/entrega-total) | Programado (en rama) |
| **143** | L3-08 | Faltaba un proceso editorial para textos ES/EN y notas por candidata | GPT-100 · GEM-092 · DS-098 | Proceso de Dot aceptado | Dot contenido + Claude código | af2823d5 (chatgpt/entrega-total) | Listo |
| **144** | L3-09 | Faltan platos dominicanos (yaroa, domplines, chenchén, lerenes) y alternativas en los retos | GPT-092 · GPT-094 · GEM-088 · CL-089 | Dot lo entregó. La revisión pidió correcciones. Las fichas esperan tu visto bueno | Dot contenido + Marcos | 2ba07546 (chatgpt/entrega-total) | Espera a Marcos |
| **145** | L3-10 | No había prueba de los campos ES/EN de cada ficha de suplemento | GEM-027 | Hecho | Claude código | wt/lote3a | Programado (en rama) |
| **146** | L3-11 | Las fotos del chequeo no dicen el ángulo | GEM-031 | Hecho: frente, lado o espalda, opcional | Claude código | wt/lote3a | Programado (en rama) |
| **147** | L3-12 | Solo se exportaba el diario | GEM-034 · DS-085 · CL-066 · CL-067 | Hecho: peso, medidas, series y fotos | Claude código | wt/lote3a | Programado (en rama) |
| **148** | L3-13 | No había prueba automática de contraste de colores | GEM-080 | Hecho | Claude código | wt/lote3a | Programado (en rama) |
| **149** | L3-14 | Faltaba un «¿Qué es esto?» corto en Macros | GEM-090 | Hecho | Claude código | wt/lote3a | Programado (en rama) |
| **150** | L3-15 | El chat vacío no daba ejemplos de pregunta | GEM-093 | Texto de Dot aceptado e integrado | Dot contenido + Claude código | 2e402538 (Dot); wt/cont3 | Programado (en rama) |
| **151** | L3-16 | El semáforo sin datos era una tarjeta de color vacía | DS-073 | Hecho: una línea con el motivo | Claude código | wt/lote3a | Programado (en rama) |
| **152** | L3-17 | La bienvenida no ofrecía recordatorios | CL-005 | Hecho: paso opcional | Claude código | wt/lote3a | Programado (en rama) |
| **153** | L3-18 | La porción del reto no se adapta a la meta de la persona | CL-006 | Pendiente: faltan el mínimo y el máximo | Claude código + Marcos | — | Espera a Marcos |
| **154** | L3-19 | La voz no entiende «un chin», «un puñito», «un pote» | CL-007 | Pendiente: faltan los gramos | Claude código + Marcos | — | Espera a Marcos |
| **155** | L3-20 | Faltan combos de temporada (Nochebuena, Semana Santa, comida de la calle) | CL-008 | Combos de Dot aceptados e integrados. El destacado por fecha queda aparte | Dot contenido + Claude código | cc282d40 (Dot); wt/cont3 | Programado (en rama) |
| **156** | L3-21 | No hay aviso antes del final del plan | CL-019 | Hecho: 5 días antes, una vez | Claude código | wt/lote3b | Programado (en rama) |
| **157** | L3-22 | Sin cupo, no hay forma de que te avisen | CL-020 | Hecho: «Avísame el lunes», sin prometer cupo | Claude código | wt/lote3b | Programado (en rama) |
| **158** | L3-23 | Al terminar el reto no hay resumen ni paso siguiente | CL-021 | Hecho | Claude código | wt/lote3b | Programado (en rama) |
| **159** | L3-24 | Falta una línea de ayuda para pagar sin tarjeta de crédito | CL-025 | Borrador de Dot. La revisión pidió una línea por tienda | Dot contenido + Marcos | 36c3fb12 (chatgpt/entrega-total) | Identificado |
| **160** | L3-25 | «Restaurar compras» solo estaba en Versión completa | CL-028 | Hecho: también en Planes y en la ficha | Claude código | wt/lote3b | Programado (en rama) |
| **161** | L3-26 | El editor de la Central usa texto libre para alimentos y ejercicios | CL-029 · CL-031 | Hecho: listas y totales del día | Claude código | d4cf49fb (wt/lote3c) | Unido (en wt/cand11) |
| **162** | L3-27 | La Central no puede duplicar un día ni copiar una semana | CL-033 | Hecho | Claude código | a75cc47a (wt/lote3c) | Unido (en wt/cand11) |
| **163** | L3-28 | La Central no avisa de chequeos sin revisar o que faltan | CL-035 | Hecho | Claude código | 771a87c8 (wt/lote3c) | Unido (en wt/cand11) |
| **164** | L3-29 | Las notas y borradores de la Central no tienen copia | CL-036 | Hecho: copia cifrada (revisado con DM-01) | Claude código | bda6ec1e (wt/lote3c) | Unido (en wt/cand11) |
| **165** | L3-30 | El panel web `/panel` debe pasar a la Central | CL-037 | «Mensajes para todos» ya está en la Central. `/panel` sigue hasta comprobarla | Claude código | ad86695f (wt/lote3c) | Unido (en wt/cand11) |
| **166** | L3-31 | La Central no se bloquea si se deja abierta | CL-038 | Hecho: bloqueo con tiempo configurable | Claude código | 46ad81f9 (wt/lote3c) | Unido (en wt/cand11) |
| **167** | L3-32 | El cambio de llave de un cliente no tiene comprobación guiada | CL-039 | Hecho: 3 pasos | Claude código | wt/lote3b | Programado (en rama) |
| **168** | L3-33 | La Central se llamaba «Central de Marcos» | CL-042 | Hecho: «Central Come Feliz» | Claude código | 2017f395 (wt/lote3c) | Unido (en wt/cand11) |
| **169** | L3-34 | Índice ligero de suplementos, si la memoria lo pide | CL-044 | Pendiente: espera la medición de memoria (93) | Claude código | — | Identificado |
| **170** | L3-35 | Modo ligero para teléfonos con poca memoria, si hace falta | CL-045 | Pendiente: espera la medición de memoria (93) | Claude código | — | Identificado |
| **171** | L3-36 | Probar imágenes con caché, si la memoria lo pide | CL-047 | Pendiente: espera la medición de memoria (93) | Claude código | — | Identificado |
| **172** | L3-37 | La Central tiene fallos de accesibilidad (avisos, foco, etiquetas) | CL-049 · CL-050 · CL-051 | Hecho | Claude código | 5db03f9c (wt/lote3c) | Unido (en wt/cand11) |
| **173** | L3-38 | Hay textos escritos dentro del código y traducciones sin uso | CL-052 · CL-098 | Pendiente | Claude código | — | Identificado |
| **174** | L3-39 | Las notas de voz del coach no tienen resumen escrito | CL-053 | Hecho: campo opcional | Claude código | aa20bc8b (wt/lote3c) | Unido (en wt/cand11) |
| **175** | L3-40 | El PDF del plan no está preparado para lectores de pantalla | CL-054 | Hecho. Falta comprobarlo con un lector real | Claude código | wt/lote3b | Programado (en rama) |
| **176** | L3-41 | Las fotos de progreso se ven en «Apps recientes» de Android | CL-061 | Hecho: ocultas mientras su pantalla está delante | Claude código | wt/lote3a | Programado (en rama) |
| **177** | L3-42 | El Electron de la Central no tiene revisión periódica | CL-062 | Hecho: documento | Claude código | 2b52dd2a (wt/lote3c) | Unido (en wt/cand11) |
| **178** | L3-43 | No hay recordatorio de respaldo | CL-065 | Hecho: nota suave a los 30 días | Claude código | wt/lote3a | Programado (en rama) |
| **179** | L3-44 | No hay prueba automática de la ventana de la Central | CL-074 | Hecho | Claude código + PC prueba | f27286ed (wt/lote3c) | Unido (en wt/cand11) |
| **180** | L3-45 | Los títulos de resultados usan nombres técnicos | CL-087 | Hecho | Claude código | wt/lote3a | Programado (en rama) |
| **181** | L3-46 | Las porciones por defecto tienen medidas raras de USDA | CL-088 | Hecho | Claude código | wt/lote3a | Programado (en rama) |
| **182** | L3-47 | El PDF del plan solo sale en A4 | CL-090 | Hecho: Carta como opción | Claude código | wt/lote3b | Programado (en rama) |
| **183** | L3-48 | La ficha del reto usa la palabra interna «ronda» | CL-091 | Hecho | Claude código | wt/lote3a | Programado (en rama) |
| **184** | L3-49 | El canje de códigos sigue en el código | CL-094 | Hecho: retirado, sin tocar lo ya canjeado | Claude código | wt/lote3b | Programado (en rama) |
| **185** | L3-50 | Hay código muerto | CL-095 · CL-096 · CL-097 · CL-099 | Hecho: limpieza | Claude código | wt/lote3b | Programado (en rama) |

## Tus decisiones DM-01…DM-08 (186–193)

| # | ID | Qué se identificó | Propuestas de origen | Qué se hizo | Quién | Commit(s) o rama | Etapa |
|---|---|---|---|---|---|---|---|
| **186** | DM-01 | ¿Cada coach con su propia llave en la Central? | GEM-052 · DS-039 | Respondiste: no. Las dos coaches ven a todos los clientes para darse soporte. Textos ajustados | Marcos, luego Claude código | 7aac9567 (wt/dm) | Publicado en candidata-18 |
| **187** | DM-02 | ¿Cuántos días sigue abierto el chat después del plan? | GEM-046 · CL-024 | Respondiste: 7 días. Aplicado | Marcos, luego Claude código | ce50f7a8 (wt/dm) | Publicado en candidata-18 |
| **188** | DM-03 | ¿Cuánto se guarda el formulario de salud? | DS-038 · CL-055 | Respondiste: sin límite, y se pide de nuevo si tiene más de 6 meses. Aplicado | Marcos, luego Claude código | 08d9ead4 (wt/dm) | Publicado en candidata-18 |
| **189** | DM-04 | ¿Los retos tienen grupo de WhatsApp? | GEM-042 · CL-059 | Respondiste: sí, uno por reto. Aviso de no compartir salud ni fotos | Marcos, luego Claude código | c2d9d6d6 (wt/dm) | Publicado en candidata-18 |
| **190** | DM-05 | ¿«1 mes» son 28 días o un mes de calendario? | DS-043 · DS-045 · CL-085 | Respondiste: 28 días. Textos iguales en todas partes | Marcos, luego Claude código | 5032ff83 (wt/dm) | Publicado en candidata-18 |
| **191** | DM-06 | ¿Desde cuándo cuenta un formulario del viernes noche o del fin de semana? | DS-042 | Respondiste: A, el lunes es el día 1 (vence el martes) | Marcos, luego Claude código | 14d7e6ae (wt/dm) | Publicado en candidata-18 |
| **192** | DM-07 | ¿Qué hacer con las 425 fichas de suplementos sin etiqueta? | CL-082 | Respondiste: A, primero fuerte y moderada y luego «Otras fichas» | Marcos, luego Claude código | 8e73aaae (wt/dm) | Publicado en candidata-18 |
| **193** | DM-08 | ¿Se queda la ventana de rastreo en iPhone? | CL-058 | Respondiste: A, se queda. No cambia el código; la ficha de Apple declara el rastreo (97) | Marcos | 4e28e563 (docs/ESTADO-CLAUDE.md) | Listo |

## Anexo A · Ya hecho antes (sin número)

Estos salieron de las mismas 400 propuestas, pero ya estaban arreglados antes de la decisión final (rama wt/fix15 y el arreglo del teclado).

- Todos están publicados en la candidata-16.
- Todos esperan la prueba de la PC (encargo 48, pendiente).

| ID | Qué se arregló | Propuestas | Commit | Etapa |
|---|---|---|---|---|
| EC-01 | El PDF del plan dura lo que el servicio, más el chat | DS-047 | 05aca514 | Publicado en candidata-16 |
| EC-02 | Grupo «Reembolsados» en la Central | DS-058 | 09276197 | Publicado en candidata-16 |
| EC-03 | Registro de lo que se hace en la Central, que no se puede borrar | GPT-060 · GEM-057 · DS-026 · DS-059 | 82969997 | Publicado en candidata-16 |
| EC-04 | La política manda a borrar desde la app, no por WhatsApp | DS-033 | b1605bcd | Publicado en candidata-16 |
| EC-05 | La ficha y el paquete de la tienda, rehechos desde el catálogo | GPT-068 · GPT-071 · GPT-073 · GEM-063 · GEM-066 · GEM-068 · DS-009 · DS-031 · CL-078 | 53b56eeb | Publicado en candidata-16 |
| EC-06 | Las plantillas de la Central, según la línea del plan | GPT-053 · CL-034 | b528acda | Publicado en candidata-16 |
| EC-07 | Hoy enseña primero el diario | GPT-090 | 75649bb4 | Publicado en candidata-16 |
| EC-08 | Una sola forma de decir la actividad y los porcentajes | DS-072 · DS-074 | cbc0e0c6 | Publicado en candidata-16 |
| Teclado | Al anotar una serie, el formulario sube por encima del teclado. Se prueba con el 91 (L1-01) | Las del 91 (encargo 46, flujo 4) | b5d285eb (wt/teclado) | Publicado en candidata-16 |

Además, fuera de las 400: el borrado sin internet ahora se reintenta solo (GPT-C03, commits 58686b49 y 0811bf60). Está publicado en la candidata-17 y se prueba en el encargo 49.

## Anexo B · Rechazadas (no se hacen)

23 puntos (26 de las 400 propuestas). El antiguo RE-22 pasó a ser tu decisión DM-08 (193).

| ID | Qué | Propuestas | Por qué no |
|---|---|---|---|
| RE-01 | Sustituciones de ejercicios por equipo | GPT-019 | Es contenido que tendría que firmar Marcos, y Rutina Avanzada aún no existe. En los planes, la coach ya hace los ajustes. |
| RE-02 | Porción de etiqueta y contenido activo por envase | GPT-024 | El catálogo es por ingrediente, no por marca. Esto acercaría la app a recomendar dosis. |
| RE-03 | Notas de contexto libres en Progreso | GPT-031 | Añade riesgo de privacidad (texto libre de salud) y aporta poco. |
| RE-04 | Acuse de lectura de un ajuste | GPT-042 | Es invasivo, y para confirmar ya está el chat. |
| RE-05 | Bandeja de relevo entre coaches | GPT-055 | Con dos coaches es esfuerzo L sin necesidad. Si hay que reasignar, lo decide Marcos. |
| RE-06 | Tablero de entregas a tiempo | GPT-059 | Con 10 planes por semana no aporta, y en un grupo tan pequeño se podrían adivinar casos. La cuenta atrás ya mide el plazo. |
| RE-07 | Señales de salud del servidor por función | GPT-067 | Hoy no depende del servidor. Las alertas que sí hacen falta van en L2-20. |
| RE-08 | Estados que dependen solo del color | GPT-084 | Suposición no confirmada: los estados revisados llevan texto. Si aparece alguno, lo anota la pasada de TalkBack (L1-02). |
| RE-09 | Ficha de recursos y bibliografía del recetario | GPT-095 | Por ahora no: depende del PDF del recetario y de los permisos, que Marcos aún no ha enviado. Se vuelve a abrir cuando lleguen. |
| RE-10 | Reordenar los bloques de Hoy | GEM-002★ · DS-087 | Hoy ya usa el diseño G1 aprobado, y «Registrar» y «5 + Más» no se tocan. Solo se reabre si una medición cronometrada en el ZTE da un recorrido peor. |
| RE-11 | Aviso de «sin anuncios» en Hoy | GEM-006 | El estado ya se ve en Versión completa, y el anuncio desaparece solo. Le quitaría espacio a Registrar. |
| RE-12 | Espacio vacío para programas futuros | GEM-021 | Sería una tarjeta vacía sin acción. Gemini la retiró. |
| RE-13 | Vigencia de «sin anuncios» en la Central | GEM-053 | Se calcula solo, y las coaches no hacen nada con ese dato. |
| RE-14 | Pruebas automáticas de rendimiento y memoria en la integración continua | GEM-087 | Sin el ZTE no miden lo que importa. La medición real va en L1-03. |
| RE-15 | Resolución de conflictos sin red | DS-024 | El diario no se sincroniza con ningún servidor, así que no hay conflictos que resolver. |
| RE-16 | Calendario de feriados configurable | DS-029 | Choca con una decisión fija: los feriados cuentan. |
| RE-17 | Multiselección «Agregar 3 a Desayuno» | DS-064 | Ya existen «Añadir otro», los combos y «Repetir ayer». Complicaría la pantalla que se acaba de arreglar. |
| RE-18 | Tope de 3 rutinas gratis | DS-075 · DS-076 · DS-077 | Choca con una decisión fija: Rutina es gratis y sin tope hasta que existan los programas. DeepSeek la retiró. |
| RE-19 | Días de fiesta que no rompen la racha | CL-013★ | La racha protegida ya perdona faltas (`computeProtectedStreak`, que usa `src/app/consistency.tsx:65`). |
| RE-20 | Invitación a los planes en Hoy tras 14 días | CL-026★ | Por ahora no: los planes aún no se venden en tienda. Se vuelve a evaluar después del lanzamiento. |
| RE-21 | Aviso de Windows cuando la tienda devuelve una compra | CL-041 | Basta con el grupo «Reembolsados» de EC-02. Son 10 planes por semana. |
| RE-23 | Quitar la elección Simple / Vista completa de la bienvenida | CL-100 | Ya empieza en Simple y se puede cambiar en Ajustes. Cambiarlo no aporta. |
| RE-24 | Borrador al cambiar de pantalla en receta o alimento propio | DS-089 | No hay pruebas de que se pierda nada. El plato y el formulario ya guardan borrador. |

## Nota · «Ya existe» no lleva número

- 183 de las 400 propuestas (16 grupos, EX-01 a EX-16) pedían cosas que la app ya hacía.
- Los otros modelos no tenían el código delante cuando las propusieron.
- No hay trabajo que hacer con ellas, así que no reciben número.
- La cita de dónde está cada una en el código va en la sección «Ya existen» de la [decisión](DECISION-FINAL-PROPUESTAS-2026-12-08.md).
