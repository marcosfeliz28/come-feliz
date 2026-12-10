# Auditoría visual · Encargo 57 · Come Feliz

**Resultado:** la galería existe y se abrió completa, pero no demuestra paridad visual ni que los tres flujos grabados hayan finalizado. Los problemas de captura se separan de defectos observados en la app.

- Evidencia de la candidata-22 QA en C57 S físico, fijada en `5f8deb6aed389c61286ec2be829560582ef67bb3`. El commit fija el expediente, no la huella del APK.
- 330 JPG decodificados a 540 × 1200, 66 rutas nominales × 5 configuraciones. Revisión visual humana-asistida por tres revisores por rangos; ejemplos contrastados en el archivo. La ausencia de observaciones en una imagen no significa que su ruta, texto fuera de pantalla o funcionamiento estén aprobados.
- Los cinco grupos presentes por ruta: claro/Normal ES, claro/Normal EN, oscuro/Normal ES, claro/Muy grande ES y oscuro/Muy grande ES. **198 configuraciones EN faltan**: oscuro/Normal, claro/Muy grande y oscuro/Muy grande. Las rutas mal rotuladas o capturadas antes de carga tampoco cuentan como cobertura.
- 325 blobs distintos. Los cinco duplicados exactos se documentan al final. Ninguna grabación nueva, ni prueba en dispositivo durante esta auditoría.

## Videos: 3 abiertos, ninguno acredita el resultado final

| Archivo | Evidencia revisada | Dictamen y siguiente toma |
|---|---|---|
| `1_registrar_comida.mp4` (28,98 s) | Búsqueda ~12–20 s; ficha del arroz ~25 s. Termina en «Agregar a Almuerzo». | No se ve agregar ni el alimento en el diario. Grabar confirmación y persistencia. |
| `2_anotar_serie.mp4` (31,63 s) | Sentadilla ~3 s; abre Registrar ~25 s. El historial y la sección Hoy están parcialmente fuera del encuadre. | No se ve guardar la serie. Grabar edición, guardado y serie visible al volver. |
| `3_ficha_suplemento.mp4` (30,20 s) | Muestra Sentadilla hasta ~22 s; Suplementos desde ~23 s; termina en la lista. | No abre ficha de un suplemento. Grabar desde la lista hasta la ficha esperada. |

Se examinaron 45 fotogramas a intervalos de 1–2 s y se amplió el final de cada clip. H.264, 576 × 1280, sin audio. Los videos 2 y 3 exceden los 30 s nominales; esto no es el bloqueo principal. Una miniatura oscura con botón de reproducción no prueba la ejecución del video.
## Hallazgos, los más graves primero

| Prioridad | Área | Evidencia | Acción |
|---|---|---|---|
| Alta | Galería mal ruteada | `formulario_oscuro_muygrande_es.jpg` abre «Reto de 28 días»; `mensaje-coach_oscuro_muygrande_es.jpg`, «Diagnóstico técnico»; `alimento_claro_muygrande_es.jpg`, Retos; `ajustes_claro_muygrande_es.jpg`, Entrenar. | La captura debe esperar el identificador de la pantalla y su estado estable. Si no coincide, marcarla inválida y repetir solo esa combinación. |
| Alta | Apariencia y tamaño | `inicio_claro_muygrande_es.jpg` y `hoy_claro_muygrande_es.jpg` muestran tema oscuro y otra pantalla. `registrar_claro_muygrande_es.jpg` queda oscuro con encabezado, sin evidencia del flujo. | Verificar tema, escala y ruta antes de cada captura. No clasificar cabeceras vacías como pantallas protegidas sin corroborarlo. |
| Alta | Privacidad sin paridad | `privacidad_claro_normal_en.jpg` y `privacidad_claro_normal_es.jpg` sí muestran contenido; las otras tres capturas rotuladas Privacidad muestran otra ruta. | Rehacer únicamente las combinaciones faltantes o inválidas; no quitar el bloqueo de capturas de las pantallas sensibles. |
| Media | Hábitos: texto dentro de campo | `habitos_claro_normal_en.jpg` corta «Or write your own: «early dinne»; `habitos_oscuro_muygrande_es.jpg` corta el ejemplo «cené tempr…» sin un indicador de continuación visible. | Mover el ejemplo a texto de ayuda de varias líneas o usar un marcador breve; validar ambos idiomas y tamaño grande. |
| Media | Reparto de proteína | `reparto-proteina_claro_normal_en.jpg` separa «234» de «g.» y la barra de gestos se superpone visualmente al borde de Save; en `reparto-proteina_oscuro_muygrande_es.jpg` solo se ve parte de Guardar. | Evitar separar cantidad y unidad; respetar el área segura inferior y probar disponibilidad del botón tras desplazamiento. No se demostró bloqueo táctil. |
| Media | Mapa corporal Muy grande | `mapa-corporal_oscuro_muygrande_es.jpg` muestra una figura grande sin rótulos visibles, frente a cinco rótulos en Normal. | Mantener lista accesible de zonas y verificar en dispositivo si queda fuera de la vista o se pierde. No se probó interactividad en la captura. |
| Media | Mis alimentos: estado de evidencia | En Normal ES/EN se ven nombres de prueba y registros `-5`. La galería no representa el estado limpio; no demuestra una vulnerabilidad ni mala validación nutricional. | Repetir con conjunto ficticio limpio; guardar las pruebas de validación por separado. |
| Observación | Guardar comida vacío | `guardar-comida_claro_normal_es.jpg`, su par EN y oscuro Normal muestran lista vacía y «Guardar (0)» inactivo sin explicación de cómo llenarla. | Dar orientación si no hay alimentos y capturar estado poblado; distinguir la condición vacía de un fallo de guardado. |
| Observación | Qué comer | `que-comer_oscuro_muygrande_es.jpg` corta el borde del filtro «Latina»; no se probó desplazamiento horizontal. | Dejar indicio de desplazamiento y comprobar acceso al filtro. |

| Observación | Inglés: comparación incompleta | En Hábitos, «I slept what I need» suena poco natural. En algunas capturas de escáner y Mis alimentos, Atrás es visible en ES pero no en EN. Varias parejas Normal difieren en escala o estado (p. ej., Premium cargando frente a precio no disponible en QA); incluso las comidas de referencia pueden ser distintas entre idiomas. | Corregir la frase; volver a capturar con escala efectiva, historial de navegación y datos de prueba iguales. Los nombres de platos dominicanos no se traducen por defecto. |

## Control de cobertura

Los IDs son el orden alfabético del nombre de archivo dentro de la galería fijada. Los 105 archivos #121–225 se abrieron y 28 mostraron otra pantalla; seis se quedaron incompletos y diez eran ambiguos por ruta inicial o pantalla vacía. Los 105 archivos #226–330 se abrieron: 26 son inequívocamente otra ruta, cuatro muestran el catálogo sin evidenciar una rutina, cinco se quedan cargando, uno solo muestra encabezado con tema incorrecto y 69 se alinean con el nombre. Estos conteos registran el estado de la evidencia, no el total de defectos de software.

En #001–120 se abrieron 120 capturas: 40 de otra vista, 44 con vista concordante sin observación en la zona visible, 12 con observaciones, nueve con estado inconsistente o sin fixture válido, cinco de carga, cuatro ambiguas, cuatro parciales y dos con Chat restringido. En Ajustes `ajustes_oscuro_normal_es.jpg` la cabecera no presenta la foto visible en otras capturas; en Coach se vio un marcador visual en archivos no equivalentes. No atribuirlo a falta de archivo sin una toma correcta y estabilizada. Cabeceras principales de color verde bosque en claro, pero crema en oscuro (algunos subtítulos en menta): si el requisito es verde en ambos modos, validar un tono verde con contraste suficiente. Los controles se distinguen en las pantallas válidas; no hay evidencia para afirmarlo en las rutas inválidas. En #001–120 no se vieron superficies ajenas involuntarias.

**Otra vista, IDs confirmados (94 en total):**
- 001–120: 001, 006, 009, 011–012, 014, 016, 019, 031, 034, 036, 039–041, 044–046, 049, 051, 054, 056, 059, 062–066, 071, 074–076, 081, 086, 091, 094–096, 101, 106, 119.
- 121–225: 134, 135, 136, 141, 144, 145, 146, 149, 151, 155, 166, 169, 171, 174, 179, 180, 181, 186, 191, 196, 201, 204, 205, 206, 211, 216, 221, 224.
- 226–330: 231, 241, 244, 246, 251, 256, 259–261, 264–266, 269, 271, 276, 281, 285–286, 294, 296, 301, 304–305, 316, 319, 326.

**Carga, incompletas y ambiguas:** #002–005, #017–018, #020–021, #061, #084, #104, #111, #116, #121–126, #131, #156, #161–165, #176–178, #226, #236, #291, #306, #311–315 y #321. «Sin serie visible», «Sin respuesta de carga» y «Vista alternativa» no equivalen a defecto probado. Estado inconsistente o sin datos adecuados en #026, #067–070 y #112–115; acceso restringido en Chat #042–043.

**Límite de privacidad y contenido:** las protecciones informadas para Fotos de progreso, Chequeo y Exportar se evalúan en [AUDITORIA-TOTAL-ENCARGO-58.md](AUDITORIA-TOTAL-ENCARGO-58.md); no se atribuye a esa protección cualquier pantalla vacía. La ausencia de reclamos médicos o «garantizado» no se certifica para textos fuera del primer encuadre, rutas inválidas o combinaciones ausentes. El rótulo completo de Coach queda por recapturar en tema/tamaño equivalentes si no se ve íntegro.

**Para cerrar:** recapturar las 94 discrepancias y los estados dudosos con una prueba de ruta, más las combinaciones EN no entregadas; seleccionar datos de prueba comunes, aguardar contenido estable y registrar cada guardado en pantalla y después de reabrir.


**Duplicados exactos por contenido:**
- `agenda_oscuro_muygrande_es.jpg` = `anotar-serie_oscuro_muygrande_es.jpg`
- `agenda_oscuro_normal_es.jpg` = `herramientas_oscuro_normal_es.jpg`
- `comidas-guardadas_claro_muygrande_es.jpg` = `guardar-comida_claro_muygrande_es.jpg`
- `inicio_claro_muygrande_es.jpg` = `llave_oscuro_muygrande_es.jpg`
- `mis-suplementos_oscuro_normal_es.jpg` = `recordatorios_oscuro_normal_es.jpg`

**Fuente:** [informe 57](https://github.com/marcosfeliz28/come-feliz/blob/5f8deb6aed389c61286ec2be829560582ef67bb3/docs/QA_ENCARGO_57.md), [galería fijada](https://github.com/marcosfeliz28/come-feliz/tree/5f8deb6aed389c61286ec2be829560582ef67bb3/assets/ui/qa/encargo-57/galeria) y [videos fijados](https://github.com/marcosfeliz28/come-feliz/tree/5f8deb6aed389c61286ec2be829560582ef67bb3/assets/ui/qa/encargo-57/videos).

### Índice completo de la evidencia

| Ruta nominal | Claro Normal ES | Claro Normal EN | Oscuro Normal ES | Claro Muy grande ES | Oscuro Muy grande ES |
|---|---:|---:|---:|---:|---:|
| agenda | 003 | 002 | 005 | 001 | 004 |
| ajustes | 008 | 007 | 010 | 006 | 009 |
| alimento | 013 | 012 | 015 | 011 | 014 |
| anotar-serie | 018 | 017 | 020 | 016 | 019 |
| ayuno | 023 | 022 | 025 | 021 | 024 |
| biblioteca | 028 | 027 | 030 | 026 | 029 |
| buscar | 033 | 032 | 035 | 031 | 034 |
| cambiar-telefono | 038 | 037 | 040 | 036 | 039 |
| chat | 043 | 042 | 045 | 041 | 044 |
| coach | 048 | 047 | 050 | 046 | 049 |
| comida | 053 | 052 | 055 | 051 | 054 |
| comidas-guardadas | 058 | 057 | 060 | 056 | 059 |
| comparar-records | 063 | 062 | 065 | 061 | 064 |
| comparar | 068 | 067 | 070 | 066 | 069 |
| compartir | 073 | 072 | 075 | 071 | 074 |
| constancia | 078 | 077 | 080 | 076 | 079 |
| copiar-comida | 083 | 082 | 085 | 081 | 084 |
| crear-alimento | 088 | 087 | 090 | 086 | 089 |
| diagnostico | 093 | 092 | 095 | 091 | 094 |
| dictar | 098 | 097 | 100 | 096 | 099 |
| editar-rutina | 103 | 102 | 105 | 101 | 104 |
| ejercicio | 108 | 107 | 110 | 106 | 109 |
| ejercicios | 113 | 112 | 115 | 111 | 114 |
| entrenar | 118 | 117 | 120 | 116 | 119 |
| entreno-en-curso | 123 | 122 | 125 | 121 | 124 |
| escanear | 128 | 127 | 130 | 126 | 129 |
| formulario | 133 | 132 | 135 | 131 | 134 |
| foto-comida | 138 | 137 | 140 | 136 | 139 |
| fotos-pendientes | 143 | 142 | 145 | 141 | 144 |
| guardar-comida | 148 | 147 | 150 | 146 | 149 |
| guia | 153 | 152 | 155 | 151 | 154 |
| habitos | 158 | 157 | 160 | 156 | 159 |
| herramientas | 163 | 162 | 165 | 161 | 164 |
| hoy | 168 | 167 | 170 | 166 | 169 |
| inicio | 173 | 172 | 175 | 171 | 174 |
| llave | 178 | 177 | 180 | 176 | 179 |
| logros | 183 | 182 | 185 | 181 | 184 |
| macros | 188 | 187 | 190 | 186 | 189 |
| mapa-corporal | 193 | 192 | 195 | 191 | 194 |
| medidas | 198 | 197 | 200 | 196 | 199 |
| mensaje-coach | 203 | 202 | 205 | 201 | 204 |
| mes | 208 | 207 | 210 | 206 | 209 |
| metas | 213 | 212 | 215 | 211 | 214 |
| mi-plan | 218 | 217 | 220 | 216 | 219 |
| mis-alimentos | 223 | 222 | 225 | 221 | 224 |
| mis-suplementos | 228 | 227 | 230 | 226 | 229 |
| perfil | 233 | 232 | 235 | 231 | 234 |
| peso | 238 | 237 | 240 | 236 | 239 |
| planes | 243 | 242 | 245 | 241 | 244 |
| plato | 248 | 247 | 250 | 246 | 249 |
| premium | 253 | 252 | 255 | 251 | 254 |
| privacidad | 258 | 257 | 260 | 256 | 259 |
| producto-plan | 263 | 262 | 265 | 261 | 264 |
| progreso | 268 | 267 | 270 | 266 | 269 |
| que-comer | 273 | 272 | 275 | 271 | 274 |
| receta | 278 | 277 | 280 | 276 | 279 |
| recordatorios | 283 | 282 | 285 | 281 | 284 |
| records | 288 | 287 | 290 | 286 | 289 |
| registrar | 293 | 292 | 295 | 291 | 294 |
| reparto-proteina | 298 | 297 | 300 | 296 | 299 |
| requisitos-plan | 303 | 302 | 305 | 301 | 304 |
| resumen-semanal | 308 | 307 | 310 | 306 | 309 |
| rutina-hoy | 313 | 312 | 315 | 311 | 314 |
| rutinas | 318 | 317 | 320 | 316 | 319 |
| suplemento | 323 | 322 | 325 | 321 | 324 |
| suplementos | 328 | 327 | 330 | 326 | 329 |

### Recaptura dirigida antes de repetir toda la galería

| Configuración | Otra pantalla / 66 archivos |
|---|---:|
| ES claro Normal | 1 |
| EN claro Normal | 2 |
| ES oscuro Normal | 14 |
| ES claro Muy grande | 49 |
| ES oscuro Muy grande | 28 |

77 de los 94 rótulos incorrectos se concentran en Muy grande. La asociación no prueba que el tamaño de letra rompa la navegación. Faltan **al menos 292 celdas de evidencia**: 94 rutas incorrectas más 198 combinaciones EN que no se capturaron, aparte de estados dudosos o incompletos.

Antes de recapturar en bloque, hacer un piloto con Comparar récords, Ajustes, Mapa corporal y Privacidad en ES claro/Muy grande y EN oscuro/Muy grande, más un control Normal por pantalla. Fijar y comprobar el idioma, tema y escala reales; validar el identificador de pantalla y el estado listo antes de guardar. Conservar los rechazos de la prueba en el registro, no contarlos como capturas válidas.
