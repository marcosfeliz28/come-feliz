# H4 V2 · Del atlas real al video local

**Estado:** referencia visual editable, candidata. No instalada. Fuente: [HTML](recorrido-atlas-video-v2.html), [CSS](recorrido-atlas-video-v2.css) y [exportador](render-journey-v2.py). [40 capturas](renders-recorrido-v2/) a 390 × 844 y 320 × 700 CSS, 2×, en claro/oscuro y con recortes superior/intermedio/inferior. [Manifiesto SHA-256](SHA256SUMS-RECORRIDO-H4-V2.txt): `eaa5f5b9b1bd7cb6b5da732ae7f07123ad32e6961913afc48d81466c455a8a1d`.

| ID | Etapa | Claro | Oscuro |
| --- | --- | --- | --- |
| H4-01/02 | Atlas existente, espalda, antes de elegir músculo | [390](renders-recorrido-v2/h4-v2-atlas-light-390.png) | [390](renders-recorrido-v2/h4-v2-atlas-dark-390.png) |
| H4-03/04 | Dorsales y movimiento de la lista | [390](renders-recorrido-v2/h4-v2-zone-light-390.png) | [390](renders-recorrido-v2/h4-v2-zone-dark-390.png) |
| H4-05/06 | Ficha y portada antes de reproducir | [390](renders-recorrido-v2/h4-v2-player-light-390.png) | [390](renders-recorrido-v2/h4-v2-player-dark-390.png) |
| H4-07/08 | Fallo de reproducción con reintento e imagen fija | [390](renders-recorrido-v2/h4-v2-error-light-390.png) | [390](renders-recorrido-v2/h4-v2-error-dark-390.png) |

## Inventario cotejado, sin medios nuevos

| Recurso / contrato | Procedencia y resultado |
| --- | --- |
| Atlas 3D | `assets/atlas/atlas.html`, SHA-256 `f965ad2cf992dbbee3fa6fde162e7a17b7cde8bb7798ec20e3c7a4cfd27ad4c8`, 5,875,588 bytes. El HTML de la muestra lo carga como `iframe` local; Chrome WebGL lo renderizó. No es otro modelo ni prueba del WebView nativo. |
| Foto de Dorsales | `assets/ui/revision-editorial-2026-11-26/aprobados/21-dorsales-hero-espalda.png`, SHA-256 `2a5e58a123a721b52990fd4ab4914bb5897b162bf3ffb53b92243d4abd85a5e4`, 1536 × 1024. Aprobación previa de esa foto; la composición H4 V2 aún requiere revisión. |
| Ruta e ID | En Claude `939186b`, `/workout` ofrece `lats` y abre detalle Dorsales. La fila `remo-a-una-mano` abre `/workout-exercise?id=remo-a-una-mano`; `OWN_EXERCISE_VIDEOS` asocia ese ID con `remo-unilateral-banco`. Título y tres pasos proceden de `src/data/own-exercises.json`. |
| Portada | `assets/come-feliz/exercises/posters/28-remo-unilateral-banco-marcos.jpg`, SHA-256 `63c988212efead1ff69ebe3a4840347da0e4fe795618921b37ff9b8e1e1446ff`, 960 × 540. Es la portada local del medio mapeado; no se extrajo del MP4 ni se generó otra. |
| Video | `assets/come-feliz/exercises/videos/28-remo-unilateral-banco-marcos.mp4`, blob Git `c91fa2be728286036e8bb5275e574450c92fb0f6`, 433,899 bytes. No copiado al lote ni reproducido en esta revisión; el hash SHA-256 del MP4 y la continuidad técnica no se acreditan aquí. |

## Contrato y límites

- La app ya monta `OwnExerciseMedia` en la ficha y al ejecutar una rutina. Su `DEFAULT_CHARACTER` es `marcos`, sin selector de variante en esta ruta. `ExerciseDemo` presenta portada, monta el reproductor solo cuando la persona pulsa, y ofrece Reintentar/Imagen fija tras fallo o espera excesiva del primer cuadro. Con movimiento reducido presenta la imagen fija. Esta muestra no introduce selector ni carga de red.
- Los 122 MP4 del repositorio son medios locales; **sin conexión no es un estado de error específico** para este video. Por eso H4-07/08 representa fallo de reproducción, no una supuesta dependencia de Internet.
- El atlas está en **estado previo a selección**. En una prueba de composición, forzar `lats` resaltó una franja central en vez de delimitar visiblemente ambos dorsales. Se retiró esa falsa afirmación visual. Claude debe comprobar en la app si el atlas selecciona el músculo correcto al tocarlo; no se retocó geometría. El HTML wrapper de la rama visual no tiene el mismo blob que el instalado en Claude; la geometría y su inventario coinciden según el cotejo de producto, pero esta captura no prueba paridad del wrapper nativo. El `summary` «Créditos del modelo 3D» mide 44 px en el atlas existente y requiere 48 px para cerrar el control móvil.
- La fila de zona y los botones del HTML son referencia de código/vector y no navegan ni reproducen. El texto y los controles permanecen editables; la foto y portada son archivos separados. El tema oscuro enmarca el atlas claro existente, como recurso local, sin pintar encima de la anatomía.
- Para un ejercicio sin video mapeado, la app presenta los fotogramas propios, si existen. `levantamiento-en-w` tiene dos esquemas pequeños y no se usó como arte editorial final. No se presenta una pantalla de «sin conexión» ni se simula un clip inexistente.

**Pendiente:** aprobación de Marcos para esta nueva composición; QA nativo de selección real `lats`, regreso por pila, reproductor con sus cuadros de inicio/25/50/75/final, movimiento reducido, lector de pantalla y texto ampliado. Los controles de 320 se verifican solo como capturas desplazadas. Sin cambios en `src`, medios, pagos o permisos; cero créditos de generación.
