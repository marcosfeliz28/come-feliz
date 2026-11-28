# Come Feliz · borrador para revisión del copy con el nutricionista

**Requiere visto bueno del profesional sobre los textos y versiones concretos. Este paquete no emite aprobación clínica ni cambia copy o datos.** Marcos confirmó «hay un nutricionista que revisa todo», distinto de él. Se reconoce esa participación sin pedir nuevas credenciales; `reviewed:false` en el catálogo no niega ese proceso externo; Marcos continúa como coach. Fuente de la confirmación: `6c42bbf6f27c63dc88569e08f5488410c1447cff`, incluida en la app actual, `docs/SALA_CLAUDE_CHATGPT.md:1407`.

## Qué se entrega y cómo revisarlo

Hay 30 unidades de decisión: 22 de salud/nutrición y 8 generales. Las variantes de tema, tamaño e idioma se agrupan para evitar que el mismo texto se apruebe repetidamente. Las 62 referencias visuales aprobadas por Marcos conservan sus SHA exactos; su aprobación visual no se revoca ni se transforma en validación clínica.

1. Revisar [salud y nutrición](REVISION-SALUD.md), empezando por C01–C06, C08 y C15–C21. Cada unidad presenta frases ES/EN, diferencia, fuentes y pregunta concreta.
2. Consultar el [anexo literal de las siete fichas](ANEXO-SIETE-FICHAS.md) y [las citas](FUENTES-Y-CITAS.md) para resolver el contexto, las poblaciones, advertencias y cantidades. No elegir una frase solo por caber en el diseño.
3. Derivar [copy general](REVISION-GENERAL.md) a Marcos/producto/editorial. El nutricionista revisa únicamente las implicaciones de salud; no se le pide certificar almacenamiento, devoluciones, pagos o ejecución técnica.
4. Completar [HOJA-DE-RESPUESTAS.csv](HOJA-DE-RESPUESTAS.csv): conservar, corregir o pedir información; texto exacto ES/EN, justificación/cita, profesional, fecha y alcance. Las celdas vacías significan pendiente. Un visto bueno no se extiende automáticamente a 512 fichas ni a contenidos ajenos a los ID revisados.

Se conservan los marcadores de traducción como `{{coach}}` y `{{source}}` tal como están guardados; son variables de la interfaz, no texto nuevo ni una persona profesional inventada.

No se envió el paquete ni se contactó al profesional. Es un borrador disponible para la revisión que coordine Marcos. Una respuesta se convierte primero en cambio concreto y trazable; su implementación y nuevo cotejo editorial corresponden después, sin modificar este registro de origen.

## Alcance y cortes exactos

- **App/copy vigente leído:** `e6afdec242768716d3714ae90ee2314f1d277e5b`, punta de Claude observada al preparar este borrador. No se llama captura nueva a un PNG anterior.
- **Editable de diseño de referencia:** `31514e3084149f273380886c946c0b420fb21682`. Los textos se extraen de módulos/catálogo, no mediante OCR exhaustivo de los 62 PNG. Una frase del editable puede quedar bajo scroll; no se declara visible en un encuadre por pertenecer al módulo.
- **62 originales:** [referencias-62.json](referencias-62.json), página, ID, ruta, SHA y registro de captura. Se verificaron hashes sin reabrir ópticamente todas las imágenes. Cobertura: 29 referencias de Suplementos; 10 de Formulario/elegibilidad; 15 de Coach/Servicios/Seguimiento; 8 de Chat.
- **Código/QA histórico:** 9cc y su cotejo de 29 pares; recapturas af380; revisión 15909; cambios posteriores hasta e283/e6afdec. Las fuentes y sus SHA se enumeran en [manifiesto Git](fuentes/manifiesto-git.json) y [reportes/guías](fuentes/manifiesto-reportes-y-guias.json).
- **Trazabilidad:** [apéndice documental](TRAZABILIDAD.md) y [fuentes por captura](fuentes/fuentes-editables-por-captura.json). Se conservan los hashes y se declaran las versiones intermedias de editables no recuperadas; no se atribuye el editable final a cada exportación histórica.

## Pendientes de contenido que motivan la revisión

- Espirulina y Valeriana tienen definiciones, resumen de evidencia y precauciones redactados de forma distinta entre V2 y catálogo. La integración usa el catálogo. Mantener datos no decide automáticamente cuál resumen es apropiado; el nutricionista debe resolver los textos sin borrar cantidades ni restaurar copy a ciegas.
- Whey: la fuente actual dice que falta información fiable en embarazo/lactancia y recomienda evitar su uso; el resumen del catálogo solo indica consulta médica. Se adjunta el inglés literal para decidir si esa síntesis debe corregirse. No se editó el dato.
- Las cantidades conservan su naturaleza: referencia, estudiada, etiqueta, fuente sin cantidad y campo ausente. El grado de evidencia, la procedencia del fabricante y el significado de los resultados del cuestionario requieren contexto; no se presentan como recomendación individual.
- El cuestionario y los requisitos de salud siguen identificados como muestra/provisionales. Se pide visto bueno de las preguntas/opciones/ayudas exactas y de las consecuencias de respuesta, reconociendo el proceso profesional ya confirmado.
- El reparto real entre coach y nutricionista debe coincidir con «dieta personalizada», revisión del plan, consentimiento y privacidad. Este borrador formula preguntas; no inventa quién accede, prepara o firma un caso.

## Antecedentes técnicos que no se remiten como errores clínicos actuales

Whey sin foto, nombre genérico visible/buscable de ZMA, grupos «tu médico»/unidades, cursiva real y portadas 54/62 tuvieron correcciones posteriores documentadas. `e283` recupera los rótulos/subtítulos/fila de evidencia de las dos fichas V2; los párrafos siguen siendo tema de contenido. La localización y rotulación de muestras de Formulario/Seguimiento, el helper condicionado y la recaptura limpia de Coach también tienen evidencia posterior. No se reabren como pendientes del nutricionista por un reporte antiguo.

El acuse de borrador obsoleto fue reproducido y corregido en 817e659, incluido en e6afdec; el retest acotado pasa. Es una afirmación de estado técnico, no una decisión clínica. Las capturas/web, pruebas Jest y teléfono son alcances distintos. El driver de Suplementos (1024 PASS y 90 pruebas) no valida ciencia, párrafos editoriales ni imágenes; sus 994 textos dose incluyen 262 textos none sin cantidad. No se presenta como revisión de 994 posologías.

## Límites de este borrador

No se modifica `src`, catálogo, flags, copy, UI, originales o aprobados. No se generan/exportan imágenes ni PDF. No se prescribe, diagnostica, califica seguridad individual, certifica contenidos del fabricante o emite visto bueno profesional. La consulta documental de una URL no es fecha de revisión clínica. No hay aprobación de impresión, dispositivo o circuito comercial por este trabajo.

Los 31/32/43/44/53/55 muestran solo tramos de un formulario: se incluye aquí su lista completa de preguntas desde la fuente para revisión, sin atribuir cada frase a cada PNG. Los 62 PNG mantienen su aprobación y no representan por sí solos la aprobación clínica de todos los datos de la app. Las cuestiones externas al ámbito de esta Sesión, como alimentos, ejercicio H4/H5/H8 o nuevas imágenes, no se incorporan al paquete.


## Revisión documental del paquete

[Formulario/elegibilidad](qa-formulario.md) conserva los hallazgos iniciales y su resolución: helper real, estructura completa del cuestionario y afirmaciones de privacidad. [Coach/Servicios](qa-coach-servicios.md) coteja 42 cadenas ES/EN, sus fuentes y los responsables. Estos agentes no actúan como nutricionistas y no aprueban contenido sanitario. Sus alcances y cortes SHA están escritos en cada informe; [la delta final de responsables generales](qa-delta-responsables.json) se conserva con el corte anterior en historial. [La comprobación técnica](COMPROBACION-PAQUETE.json) verifica objetos, referencias, citas y destinos locales; no añade aprobación clínica o visual.
