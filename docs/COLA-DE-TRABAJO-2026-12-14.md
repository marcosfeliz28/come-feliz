# Cola de trabajo (14-dic-2026, Marcos duerme: nadie se detiene)

**Reglas comunes.** Cada quien toma la SIGUIENTE tarea sin hecha de su cola, la trabaja, la sube con evidencia (archivo + SHA o commit) y actualiza su `docs/SEGUIMIENTO-<NOMBRE>.md` (tabla: tarea / estado / evidencia / siguiente paso / necesita). Si una tarea queda a medias, sigue donde la dejó: **está autorizada** mientras respete las reglas. Lo no probado va NO PROBADO. Sin inventar fechas (`checkedAt` en blanco). Nada de «garantizado» ni lenguaje médico (Marcos es coach, no médico). Sin claves en archivos. Sin desplegar ni publicar. **Sin gastar créditos de Higgsfield ni de ninguna herramienta de pago antes del 18-dic.**
**Ritmo:** Claude revisa a ChatGPT cada 15 min (tareas :07, :22, :37, :52) y se autoevalúa cada 30 min. Cuando Marcos pegue «sigue» o la cola, retoma la siguiente tarea de inmediato.
**18-dic (llegan 3.000 créditos):** ese día se hacen los videos que faltan (#17, #16, #18, #15), el rehecho del press de pecho en el piso (#1) y los reintentos de la lista de `COTIZACION-E77-Y-P249-2026-12-14.md`, por tandas de 3, con la regla de freno (2 retenidos seguidos: parar y avisar). Eso lo autorizó Marcos («hacemos los que falten»). Las fotos con otras personas (punto 249) NO están autorizadas hasta que Marcos decida.

## ChatGPT (Dot) — rama `chatgpt/visual` — sin créditos
A medias que se continúan (autorizado): (a) referencias gratuitas de los 6 retenidos (cámara fija, marcas de hombros y cadera); (b) lista por ID y modelo para el piloto de fotos del 249 (solo lista y cotización, sin generar); (c) revisión profesional pendiente de las 6 fichas de whey y los 16 alimentos: dejarlas como «lista para revisión» con las dudas por fuente.
Nuevas, en este orden:
1. **Ficha de tienda final ES y EN** (`docs/FICHA_TIENDA_BORRADOR.md`): nombre (30), subtítulo (30), descripción corta (80), descripción larga, palabras clave (100 en Apple), notas de novedades, categoría, clasificación por edades. Sin promesas de resultados ni términos médicos; edad mínima 18. Entrega `docs/entregas-dot/FICHA-TIENDA-FINAL.md` con conteo de caracteres de cada campo.
2. **Guion de 6 capturas por plataforma** (Hoy, Diario, Comidas, Entrenar, Progreso, Suplementos): qué pantalla, qué estado de demo, texto de pie de foto ES/EN (≤ 40 caracteres), orden y por qué. Claude PC las toma después con la versión final (tarea PC-3).
3. **Notas para el revisor de Apple** y **texto de la prueba cerrada de Google** (cuentas de prueba, cómo llegar a «Mi plan» demo, qué NO está activo en la 1.0: chat, planes, compras de coach). Borradores.
4. **Productos de compra** (Macros Avanzada pago único y paquete de 30 fotos con IA): nombre visible, descripción corta ES/EN, y 3 propuestas de precio en USD con equivalente en RD$ con su razonamiento. Solo propuesta; decide Marcos.
5. **Revisión de ortografía y tono ES** de las 374 filas de `docs/nemotron/B6-ORTOGRAFIA.csv` (rama `nemotron/trabajo-1`): clasifica cada una como error real, falso positivo o duda, con el texto corregido. No editar código.
6. **Suplementos, fechas de revisión (punto 138):** para 40 fichas por tanda, verificar la fuente primaria y anotar en una tabla (id, URL, qué dice, coincide sí/no/parcial). NO escribas fechas; yo dejo `checkedAt` en blanco hasta que una persona las confirme. Tanda 1: las 40 más usadas.
7. **Alimentos:** cerrar la matriz v3 (69 filas): pesos y porciones dudosos con la fuente (USDA/INCAP/tabla dominicana), sin inventar.
8. **Plan de tandas del 18** actualizado con los precios exactos de cada clip y qué ejercicios van primero.
9. **Revisión de textos de la app en inglés** (`src/i18n/en.ts`, 20 pantallas): naturalidad, términos de gimnasio, consistencia ES/EN. Lista de cambios sugeridos, sin editar.

## Gemini — Marcos le pega el texto; sin acceso al repo (pegar fragmentos)
G1. Consulta de ícono y portada (`docs/CONSULTA-ICONO-PORTADA-2026-12-14.md`, ya tiene el texto y las dos imágenes).
G2. Pegarle la ficha de tienda final de ChatGPT (tarea 1) y pedir: 5 mejoras de ASO (palabras clave para «contador de calorías, macros, entrenamiento, República Dominicana»), sin promesas ni lenguaje médico.
G3. Pegarle las notas de revisor y la propuesta de precios (tareas 3 y 4) para una segunda opinión.
G4. Pegarle el paquete `docs/legal-para-abogado` (resumen) y pedir una lista de lo que una app de nutrición en RD debería considerar (sin sustituir al abogado).

## Claude PC — ramas `reporte-calidad` / `claude/pc-android-qa-20`
PC-1. Encargo 85 (candidata 46): lo pendiente tal como está en `docs/ENCARGO_PC.md`.
PC-2. Pruebas de robustez de la candidata 46: `monkey` 5.000 eventos en ZTE y en OUKITEL, `dumpsys meminfo` antes y después, 10 arranques en frío con tiempo, y buscar ANR o cierres en `logcat`. Sin tocar datos reales.
PC-3. **Capturas de tienda:** con el guion de ChatGPT (tarea 2), tomarlas en la versión final en el ZTE (1080×1920) en estado de demo, sin datos personales; guardar con SHA en `assets/ui/qa/capturas-tienda/`.
PC-4. «Diferencia» del QA 75 en el OUKITEL si hay dos sesiones de prueba sin datos reales; si no, NO PROBADO con el motivo.
PC-5. Cuando exista `wrangler dev` local: Central con «Mensajes para todos» y envío a un cliente, con capturas (pendiente del 82).
PC-6. Verificar que `eas.json` y las banderas de la versión de tienda dejan chat y planes apagados (lectura de `app.config.ts`/`eas.json`, sin compilar tienda) y listar diferencias frente a `docs/PAQUETE_TIENDA_1.0.md`.

## Nemotron (si Marcos le pega el texto) — gratis
Las 9 devueltas del encargo 3, H3 y H1/H2, según `docs/ASIGNACION-Y-SEGUIMIENTO-2026-12-14.md`.

## Claude (yo)
Revisar a ChatGPT cada 15 min y a PC/Nemotron cada 30; integrar lo aceptado; candidata nueva cuando haya cambios; actualizar registro y `docs/ESTADO-CLAUDE.md`; preparar el orden de despliegue (servidor, migración 0025, correo de prueba) para cuando Marcos autorice.

## Lo que espera a Marcos
Aprobación de Apple y Google; confirmar el WhatsApp del negocio (+1 829 610 1655); la orden de desplegar el servidor; la luz verde del 18-dic.

## Ampliación 06:25 UTC (ChatGPT, sin créditos; continúa tras las 9 «revisar_antes» de i18n)
10. **Prueba cerrada de Google Play:** verifica en la documentación oficial vigente qué exige Google a una cuenta personal nueva antes de publicar (número de testers y días de prueba cerrada) y escribe el plan: cuántas personas, cómo reclutarlas, qué texto invitarles, qué deben probar cada día. Cita la página oficial; si no puedes confirmarlo, NO PROBADO.
11. **Respuestas de soporte (`soporte@comefeliz.app`):** plantillas ES/EN para devolución de compra, borrar mis datos, no me carga la app, no veo mis compras, problema con una foto con IA, y petición de información de salud. Sin promesas, sin consejo médico (Marcos es coach), con el plazo real de borrado (datos activos al momento; copias hasta 14 días).
12. **Preguntas frecuentes** (10) para la ficha y la web, en ES/EN, solo con lo que la app hace hoy.
13. **Cruce de privacidad:** compara `docs/tiendas/` (Apple y Google) con `docs/entregas-dot/FICHA-TIENDA-FINAL.md` y con la política publicada (`docs/legal-para-abogado/fuentes/`) y lista cualquier contradicción, con archivo y línea.
14. **Textos de la 1.0 para redes** (3 publicaciones de lanzamiento, ES, tono de coach, sin promesas de resultados ni lenguaje médico), para que Marcos las revise. Sin imágenes que cuesten créditos.
