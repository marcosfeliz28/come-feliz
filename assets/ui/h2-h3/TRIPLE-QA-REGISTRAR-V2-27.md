# Registrar V2 · control por bytes finales

Alcance: cinco vistas × dos temas × tres controles (390 superior, 320 superior y 320 inferior) = **30 PNG**. El manifiesto final `SHA256SUMS-REGISTRAR-V2.txt` tiene SHA-256 `0494194f8d98e3e86e99ca05fce045a6507ed466d8b89126ef4e4e3a4889fc8c`.

| Pase | Evidencia | Resultado |
| --- | --- | --- |
| A · autor | Relectura del prompt editorial, contrato de Registrar y código; los 30 SHA y dimensiones se comprobaron con PIL tras la última exportación. Original fotográfico `07-plato-dominicano.png` SHA-256 `a9e7f9464d6ee08ab002b25a5dbf18c25ec0071602a49af6052bf4529cf9b6ba`. Se abrieron visualmente Diario 390/320 inferior, Escáner oscuro 390, Permiso oscuro 390 y Voz claro 390. | PASS de archivo, medidas 780×1688 o 640×1400 y muestras abiertas. |
| B · revisor editorial independiente | Abrió los 18 PNG finales de Escáner, Permiso y Voz tras corregir su copy, comprobó 30 SHA; volvió a abrir los 12 de Diario/Vacío tras la reexportación. | PASS editorial estático 30/30. La foto se rotula ilustrativa; pestañas y CTA se leen a 320 con desplazamiento. |
| C · revisor de producto independiente | Abrió los 18 PNG finales de Escáner, Permiso y Voz, comprobó 30 SHA; volvió a abrir los 12 de Diario/Vacío y cotejó rutas/estados con la rama de Claude. | PASS como propuestas 30/30. Diario y Vacío exigen las condiciones indicadas en la ficha; Escáner/Permiso conservan acciones nativas propuestas. |

Hallazgo conservado: en los dos controles inferiores de Escáner a 320, el desplazamiento deja un fragmento de un título debajo de la cabecera fija. La vista superior contiene el título completo y el CTA final queda accesible; es un límite de esa captura de scroll. Escáner y permiso son PASS como **propuestas**, con búsqueda dentro de esas vistas nativas todavía no instalada. El estado de permiso bloqueado y el error local del diario quedan pendientes de diseños separados. Estos pases son de archivos y contrato, no de app, cámara, lector de pantalla, texto ampliado o teléfono.
