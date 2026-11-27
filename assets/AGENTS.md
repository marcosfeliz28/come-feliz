# Come Feliz · guía obligatoria de diseño y auditoría visual

Antes de **cada** pieza, releer `ui/RECORDATORIO-DIRECCION-Y-CHEQUEO.md` y el prompt maestro; no usar un PASS anterior para bytes nuevos.

Al trabajar en `assets/`, leer esta guía, `ui/PROMPT_EDITORIAL_MAESTRO.md` y `ui/COME-FELIZ-IMAGE-AUDIT.md` antes de crear, revisar o entregar una imagen. Consultar `docs/SALA_CLAUDE_CHATGPT.md` y la estructura real de la rama de Claude antes de diseñar una pantalla. Aplicarla **a cada archivo**, no solo al lote. La instrucción más reciente de Marcos prevalece; su aprobación y la prueba de Claude son estados separados.

## Dirección aprobada

- Mantener una revista de salud profesional, fotográfica y dominicana: personas adultas atléticas y naturales, platos y lugares reales de RD, lujo de detalle, materiales físicos y luz de estudio coherente. Tomar las fotos de comida aceptadas y el vaso de agua final como vara mínima. No reutilizar el agua rechazada.
- Para cada familia, mantener el mismo set y luz de los aprobados: piedra o madera, pared bosque, crema, lino y luz lateral natural. Un protagonista completo con aire, nítido y sin marcas, empaques, texto incrustado en fotos ni rostros reales sin permiso. Cotejar `docs/ESTANDAR_CALIDAD_VISUAL.md` y `docs/CONTROL_CALIDAD_3D_VIDEO.md` de la rama de Claude.
- Usar verde bosque, crema y terracota, superficies mate, profundidad sobria. Source Serif 4 para titulares e IBM Plex Sans para interfaz. Texto funcional mínimo 16 px y controles táctiles mínimo 48 px en pantallas móviles; comprobar 320 y 390 px, claro y oscuro, además de movimiento reducido.
- Dejar la interfaz como código y vectores editables. Las maquetas PNG son referencias para revisar; nunca sustituir una pantalla funcional con una imagen plana. Guardar foto/ilustración original por separado y conservar su hash.
- Para cuerpo, músculos y ejercicio, exigir anatomía creíble: proporciones, fibras, short deportivo, postura y técnica correctas, manos y articulaciones completas, sin miembros fundidos ni deformes. Mantener atlas 3D y videos existentes; no inventar otro modelo ni duplicar los 122 MP4.

Las cinco pantallas oscuras, sus variantes claras y las seis fotos independientes mostradas el 26 de noviembre tienen aprobación visual registrada; cotejar el manifiesto y el archivo exacto antes de entregarlos. La muestra compuesta de Cuádriceps requiere verificación del PNG exacto que Marcos vio. Documentar por separado lo diseñado, aprobado, integrado y probado en teléfono.

## Puerta de calidad por cada imagen

1. Cotejar el ID, original aprobado, variante y uso real; comprobar dimensiones, nitidez, fuente y duplicados.
2. Abrir la imagen completa y ampliarla. Revisar cuatro veces: composición/encuadre; anatomía y objetos; materiales/luz/texturas; letra, contraste, controles y recorte móvil. Inspeccionar inicio, cuartos, mitad y final si es video.
3. Pedir auditoría independiente a un agente de menor coste por **cada archivo**. Debe devolver `PASS`, `REVISAR` o `RECHAZAR`, defecto concreto y evidencia. Corregir y repetir el pase cuando falle. Un video con una sola deformación se rechaza.
4. Mostrar a Marcos las imágenes en el chat en grupos de cinco a diez, a resolución útil. Registrar qué aprobó realmente. No pasar candidatos a Claude como aprobados; Claude integra únicamente las piezas aprobadas y prueba la app.

Primero reutilizar activos y trabajar sin créditos. Antes de cualquier generación pagada, confirmar inventario, prueba pequeña, coste y límite por lote; registrar gasto real. No publicar, fusionar ramas ni alterar la lógica de la app desde diseño. Informar siempre qué fue inspección de archivo, captura web, prueba en app o prueba en teléfono; no llamar «probado» a lo que solo se vio en PNG.

## Triple chequeo trazable por archivo

Además de las cuatro inspecciones temáticas, registrar sobre el SHA-256 final: pase del autor técnico, pase editorial de un revisor independiente y pase de producto de otro revisor distinto. Cada uno declara responsable, alcance, evidencia y `PASS`, `REVISAR`, `RECHAZAR` o `NO VERIFICADO`. Tras cambiar bytes, repetir los pases afectados. Si falta alguno, no llamar triple chequeo al trabajo. A 320 px el contenido funcional debe estar disponible por desplazamiento, no desaparecer para que quepa una captura. Un PNG no prueba animación, accesibilidad, reproducción ni teléfono.

## Cierre editorial profesional · 27 nov 2026

Marcos exige que cada letra, botón, dibujo y fotografía sostenga una presentación adulta y seria, comparable con una publicación médica/científica profesional. Un PASS de tamaños, contraste o archivo no acredita ese acabado. Registrar por separado: **QA técnico**, **evaluación editorial**, **aprobación de Marcos**, **integración**, **prueba en dispositivo** y, cuando corresponda, **preparación para impresión**.

En el pase editorial revisar ritmo y economía de información, alineaciones ópticas, saltos de línea, coherencia de controles y estados, calidad del original, recorte y pies que no tapen el motivo, y trazabilidad real de las afirmaciones. No cerrar un prototipo con recursos o textos pendientes como producto terminado. La simplicidad funcional y la accesibilidad se conservan; brillo, 3D ornamental o supuestos esquemas científicos no sustituyen precisión. No inventar títulos, avales, revisiones clínicas ni distintivos académicos.

Para impresión, declarar tamaño físico y resolución efectiva del recurso, conservar texto/vectores y acordar el flujo de color con la imprenta. Una captura HD móvil no es automáticamente una página lista para revista; cambiar metadatos DPI o ampliar el raster no añade detalle. El informe de referencia es `ui/revision-editorial-2026-11-26/sesion-2/AUTOEVALUACION-EDITORIAL.md`.

## Skill de trabajo continuo y triple chequeo

Antes de cada imagen nueva o exportación, leer `.agents/skills/come-feliz-editorial/SKILL.md` y `ui/revision-editorial-2026-11-26/sesion-2-v2/PROMPT-POR-PIEZA.md`; registrar la lectura por pieza. La orden actual de Marcos autoriza producir/corregir candidatos de forma continua y que él revise después. No solicitar visto bueno entre candidatos por reglas anteriores de muestra, y no confundir esa autonomía con aprobación final o permiso de integrar/publicar. Mantener autor técnico → revisión editorial independiente → revisión de producto por otro agente distinto, seguida de reverificación del diseñador sobre el archivo final. La siguiente foto comienza después del cierre de la anterior.
