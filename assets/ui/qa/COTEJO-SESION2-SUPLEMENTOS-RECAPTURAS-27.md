# Sesión 2 — Suplementos y recapturas (27 nov 2026)

**Alcance.** Comparación estática de los PNG aprobados en `assets/ui/revision-editorial-2026-11-26/aprobados/sesion-2-62-pantallas-27/` con las capturas web de Claude en `assets/ui/qa/sesion2-suplementos-2026-11-27/`, commit `91b03f0`. Los 29 originales y sus candidatos se abrieron; dos candidatos están en otra posición de scroll. `PASS visible` significa que el contenido comparable del recorte conserva razonablemente orden y lectura; no acredita pantalla completa, interacción, contenido clínico ni teléfono. La aprobación de los 62 diseños permanece; este dictamen es sobre la implementación.

| PNG aprobado | Captura de Claude (`sesion2-suplementos-2026-11-27/`) | Cotejo |
| --- | --- | --- |
| 01 vitamin D claro 390 | `vitamin-d-es-390-light.png` | PASS visible |
| 02 vitamin D oscuro 390 | `vitamin-d-es-390-dark.png` | PASS visible |
| 03 vitamin D EN oscuro 320 cantidad | `vitamin-d-en-320-dark-amount.png` | PASS visible |
| 04 vitamin D ES claro 320 cautelas | `vitamin-d-es-320-light-cautions.png` | PASS visible |
| 05 whey claro 390 | `whey-protein-es-390-light.png` | REVISAR: fotografía añadida |
| 06 whey oscuro 390 | `whey-protein-es-390-dark.png` | REVISAR: fotografía añadida |
| 07 whey EN oscuro 320 cantidad | `whey-protein-en-320-dark-amount.png` | PASS visible en cantidad; no acredita cabecera |
| 08 whey ES claro 320 cautelas | `whey-protein-es-320-light-cautions.png` | PASS visible en cautelas; no acredita cabecera |
| 09 shatavari claro 390 | `shatavari-es-390-light.png` | PASS visible |
| 10 shatavari oscuro 390 | `shatavari-es-390-dark.png` | PASS visible |
| 11 shatavari EN oscuro 320 cantidad | `shatavari-en-320-dark-amount.png` | PASS visible |
| 12 shatavari ES claro 320 cautelas | `shatavari-es-320-light-cautions.png` | PASS visible |
| 13 B complex claro 390 | `b-complex-es-390-light.png` | PASS visible |
| 14 B complex oscuro 390 | `b-complex-es-390-dark.png` | PASS visible |
| 15 B complex EN oscuro 320 cantidad | `b-complex-en-320-dark-amount.png` | PASS visible |
| 16 B complex ES claro 320 cautelas | `b-complex-es-320-light-cautions.png` | PASS visible |
| 17 phytoceramides claro 390 | `phytoceramides-es-390-light.png` | PASS visible |
| 18 phytoceramides oscuro 390 | `phytoceramides-es-390-dark.png` | PASS visible |
| 19 phytoceramides EN oscuro 320 cantidad | `phytoceramides-en-320-dark-amount.png` | PASS visible |
| 20 phytoceramides ES claro 320 cautelas | `phytoceramides-es-320-light-cautions.png` | PASS visible |
| 37 categorías claro 390 | `catalogo-es-390-light.png` | REVISAR: Atrás/cabecera/encuadre |
| 38 categorías oscuro 390 | `catalogo-es-390-dark.png` | REVISAR: Atrás/cabecera/encuadre |
| 39 espirulina claro 390 | `spirulina-es-390-light.png` | REVISAR: jerarquía y orden |
| 40 espirulina oscuro 390 | `spirulina-es-390-dark.png` | REVISAR: jerarquía y orden |
| 41 valeriana claro 390 | `valerian-es-390-light.png` | REVISAR: jerarquía y orden |
| 42 valeriana oscuro 390 | `valerian-es-390-dark.png` | REVISAR: jerarquía y orden |
| 52 categorías EN oscuro 320 | `catalogo-en-320-dark.png` | REVISAR: Atrás/cabecera/encuadre |
| 54 espirulina EN oscuro 320 | `spirulina-en-320-dark-amount.png` | NO COMPARABLE: scroll de cantidad, falta cabecera/evidencia |
| 62 valeriana EN oscuro 320 | `valerian-en-320-dark-amount.png` | NO COMPARABLE: scroll de cantidad, falta cabecera/evidencia |

**Hallazgos para Claude.**

1. **Whey (05/06).** Los diseños aprobados dicen «Sin fotografía individual.»; la app carga `SUPPLEMENT_PHOTOS['whey-protein']` y presenta una ilustración de polvo/frasco bajo la leyenda «Fotografía representativa». El bloque nuevo desplaza «Qué es» y evidencia fuera del primer viewport. Retirar esa sustitución en la ficha o someter la fotografía individual a aprobación separada; no modificar los PNG aprobados.
2. **Categorías (37/38/52).** Se reconocen las fotos, pero la app agrega Atrás, desplaza la marca y cambia espaciado/encuadre. Atrás tiene justificación de navegación; verificar retorno real sin perder categoría/búsqueda. Registrar la excepción visual deliberada y recuperar el encuadre de tarjetas donde sea posible.
3. **Espirulina (39/40) y valeriana (41/42).** La app antepone título largo, términos/aviso y «Qué es» a la evidencia. En el original la evidencia es prioritaria en el primer viewport. Mantener la información necesaria sin desplazar la jerarquía aprobada. Valeriana ES 390 sí muestra «Sin fotografía individual.» y no sustituye la portada. Capturar cabecera/evidencia EN 320 de ambas (54/62) en la misma posición del original.
4. **Nueve fotos de categorías.** El mapa en `src/components/supplementImages.ts` contiene los nueve IDs `proteinas`, `aminoacidos`, `vitaminas`, `minerales`, `acidos_grasos`, `rendimiento`, `plantas`, `probioticos`, `otros`, cada uno en 384 y 1024 px. Los 18 WebP instalados no son blobs idénticos a `sesion-2-v2/SHA256SUMS.txt`: 0/18 SHA iguales. Comparación RGB: misma dimensión, desviación media de 1,16–1,61/255 por canal, compatible con recompresión. El acta aprobó 62 PNG compuestos, no los 18 WebP por separado; no afirmar identidad exacta de archivo ni aprobación suelta. Las capturas visibles no muestran las nueve tarjetas completas: pedir scroll completo para comprobar presentación y toque de las nueve.
5. **Cobertura.** Hay 34 capturas: catálogo ES 390 claro/oscuro, ES 320 claro e índice oscuro, EN 320 claro/oscuro; siete fichas con ES 390 claro/oscuro, ES 320 claro en cautelas y EN 320 oscuro en cantidad. Faltan catálogo EN 390 claro/oscuro y cabecera de categorías ES 320 oscuro. Para cada ficha faltan ES 320 oscuro, EN 320 claro y EN 390 claro/oscuro; las capturas de scroll parcial tampoco prueban cabecera, CTA final ni Atrás funcional. `router.canGoBack()`/`router.back()` y fallback constan en código, pero no hay ensayo de regreso ni prueba nativa.

## Solo recapturas nuevas de formulario, seguimiento y chat

Fuente: cambios de `78e634a` en `sesion2-formulario-2026-11-27/` y `sesion2-chat-2026-11-27/`; los 33 pares previos están en `COTEJO-SESION2-COACH-FORMULARIO-CHAT-27.md` y no se recalifican aquí.

| Hallazgo previo | Evidencia nueva | Dictamen acotado |
| --- | --- | --- |
| 53/55 preguntas y opciones ES en vista EN | `53-formulario-en-dark-320.png`, `55-formulario-review-en-light-320-text200.png`, muestras `matriz-formulario-*`/`matriz-revision-*` | Corregido en las capturas abiertas: preguntas, opciones, resumen y consentimiento EN. `text200` es captura web; no prueba escala nativa. |
| 60 cabecera ES en seguimiento EN | `60-seguimiento-en-dark-320.png`, `matriz-seguimiento-en-light-390.png` | Cabecera, etapas y aviso de ejemplo EN. Sigue usando fixture «Your form is already with Marcos»; no demuestra envío real. |
| Validación anticipada y error sin borrador | `matriz-formulario-es-dark-320.png`, `validacion-formulario-es-light-390.png`, `45-formulario-send-error-en-dark-320.png` | La entrada limpia no muestra error; la captura tras interacción sí. El error indica que las respuestas permanecen guardadas en este teléfono; no se verificó persistencia reiniciando. |
| Chat sin Atrás y WhatsApp bajo el pliegue | `chat-convo-en-dark-390.png`, `chat-whatsapp-scrolled-es-dark-320.png` y variantes nuevas | Atrás visible y WhatsApp alcanzable al desplazar. Falta pulsar regreso/WhatsApp en dispositivo. La UI EN está traducida, pero los tres mensajes de fixture siguen ES; revisar si el ejemplo EN debe tener contenido coherente, sin traducir mensajes reales. |
| Toast rojo RN Web sobre Coach/Servicios | Corrección de props SVG indicada por Claude en `8c68ed8`/`22bada8`; sin nuevas capturas Coach en `78e634a` | Corrección de código reportada; no marcar limpio visualmente hasta nueva captura de esas rutas. |

**Límites.** Auditoría de archivos/capturas web y lectura de código. No se hizo prueba en iOS/Android, Atrás nativo, toque de tarjetas, scroll completo de cada ficha, envío real, reproducción ni revisión clínica. `tsc`/lint/Jest son resultados reportados por Claude, no ejecutados en este cotejo. No se generaron medios ni se modificó `src`.
