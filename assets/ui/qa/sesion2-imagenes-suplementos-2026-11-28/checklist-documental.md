# Cotejo documental de alcance y estado

**PASS documental limitado, con suplemento posterior de cierre.** Se mantienen las conclusiones y límites del corte original: cero recursos de los 80 aptos como fotografía, cinco propuestas alimentarias sin aprobación para Suplementos y una regresión funcional del formulario todavía reproducida. El PDF de cinco propuestas se cerró después del corte de 03:08 UTC; véase el suplemento al final. Este pase posterior solo coteja registros y hashes, sin nueva inspección visual.

Responsable: ChatGPT · Sesión 2 · `/root/editorial_forms_chat`. Corte: 28 de noviembre de 2026, UTC; fechas exactas y hashes de los 19 documentos leídos, incluida la reverificación, en [checklist-documental.json](checklist-documental.json). Fuente declarada: `e2832b5d855a60692af14e2f948c78b3bc53d36d`. Este pase lee documentos y registros existentes: **cero pruebas nuevas, imágenes abiertas, PDF abiertos, exportaciones o cambios de app**. No es una tercera auditoría óptica. Soy autor de la reproducción funcional del formulario y del módulo Forms V2; el cotejo de su resumen contra los registros no es una revisión visual independiente de mi trabajo.

| Comprobación documental | Estado y evidencia |
| --- | --- |
| Alcance de los 80 recursos | Correcto. Los 80 ID únicos tienen `photographicFit=false`, `appVisible=false` y aprobación de Marcos pendiente. Hay 79 hashes de contenido. Autor/editorial rechazan el uso fotográfico; producto conserva 52 REVISAR y 28 RECHAZAR para otro criterio. Ninguno se convierte en aprobación fotográfica. |
| Cinco candidatos alimentarios | Correcto tras aclarar D01. Los cinco SHA coinciden entre matriz, autor y revisores. La aprobación para Suplementos sigue pendiente en los cinco. Editorial conserva 4 PASS/1 REVISAR de archivo; producto 3 PASS/2 REVISAR de uso condicionado. El resumen no fabrica unanimidad. |
| Alimento frente a extracto | Correcto. Zanahoria solo como raíz alimentaria en contexto separado y rotulado; papaya madura no representa hoja/papaína; uvas no representan extracto de semilla. Agua de coco mantiene las reservas de origen joven frente al coco maduro y de familia visual. Miel no certifica composición ni producto terapéutico. |
| Reproducción del formulario | Exacta en `INFORME-SESION2.md:35–37`: 27 pruebas nativas PASS en cinco suites; cinco controles adicionales PASS y una regresión FAIL. Los 820 archivos originales permanecen intactos. ES y fixtures sintéticos, límites simulados; sin persistencia física, apariencia, teléfono o transmisión real acreditados. El fallo es B pendiente con confirmación antigua de A; los casos B fallido ya resuelto y B confirmado se distinguen correctamente. |
| PDF de 80 recursos | Cerrado como empaquetado digital, según autor, dos revisores y reapertura sobre el mismo SHA `88c3bf97df8e5d9f151e6ed01a712b2178244eab7f267e61eef321a8fd07bf14`. No aprueba los recursos ni acredita imprenta. Root confirmó la entrega Drive; este pase no abrió Drive. |
| PDF de cinco propuestas | **EN CURSO al corte histórico 03:08 UTC.** El cierre posterior se registra en el suplemento fechado 10:44 UTC: PDF, pases de empaquetado, reapertura y readback de Drive con SHA idéntico. |
| Nueva comprobación de Suplementos | Terminó durante este cotejo: 1024 casos PASS y siete suites nativas/90 pruebas PASS. El informe conserva el primer resultado 1020 PASS/4 FAIL como incompatibilidad de expectativas para las dos fichas V2 y documenta la adaptación. El PASS es lógico y de contenido, sin aprobación óptica, clínica o de dispositivo. Los 994 textos `dose` se distinguen de cantidades numéricas. |

## D01 · Nota anterior al pase visual: resuelto mediante aclaración

En `reuso-alimentario/matriz-5.json:37`, `:166`, `:204` y `:242`, miel, agua de coco, papaya y uva conservan: «Candidato de origen alimentario; no se ha verificado visualmente ni aprobado específicamente para la ficha de suplemento.».

En la lectura inicial faltaba contextualizar ese fragmento: autor, editorial y producto registran apertura individual de los mismos hashes. La ausencia de aprobación para la ficha sigue siendo correcta. Root aclaró en el informe actual y en el nuevo `reuso-alimentario/README.md` que son notas históricas anteriores al pase, y enlazó los informes posteriores. Releí ambos ajustes: resuelto sin alterar el SHA de la matriz que ya usaron los revisores. No corregí archivos ajenos ni retiré condiciones.

## D02 · Estado del PDF pequeño: resuelto, continúa en preparación

La primera lectura de `INFORME-SESION2.md:31` decía: «El PDF pequeño conserva cada condición fuera de las imágenes y se entrega como propuesta separada.» Ese presente podía interpretarse como entrega terminada. Root lo cambió a «se prepara como propuesta separada» y precisó que el cierre y entrega se registran después de revisar el empaquetado. Releí el cambio: resuelto como redacción; el PDF5 aún no se declara cerrado. El PDF80 ya cerrado no sustituye esos pasos.

La reverificación también cotejó la nueva sección de Suplementos: 1024 casos finales y 90 pruebas nativas separados; historia 1020/4 preservada; 994 textos `dose` = 732 comprobaciones con cantidad + 262 `none`; 1001 archivos intactos = 820 iniciales + 181 recuperados de Git. No presenta esos resultados como reparación de la regresión del borrador.

Los 80 recursos y las cinco propuestas siguen sin aprobación de Marcos para los usos examinados. Este cotejo no cambia dictámenes ni elimina hallazgos. Los hashes y el corte del JSON permiten distinguir esta lectura de cualquier actualización posterior.


## Suplemento posterior · cierre del PDF5 (2026-11-28, cierre 10:44 UTC)

Este suplemento preserva sin cambios el cotejo documental original de 03:08 UTC y su JSON de hashes. A la hora de cierre posterior, el PDF5 quedó empaquetado y distribuido privadamente; los registros de autor, editorial y producto muestran PASS de empaquetado con alcance condicionado. La reapertura final del autor registra las cinco páginas y cinco colocaciones; la revisión independiente de Sesión 2 también abrió las cinco páginas y cotejó títulos/notas con el guion. No equivale a aprobar el uso en Suplementos.

- Informe principal vigente: `INFORME-SESION2.md`, SHA-256 `64d5137df4f1874dfd377863f24adf59ba21920c1553933dc3016aef0dd372f2`.
- PDF: `Propuestas-reutilizacion-alimentaria.pdf`, SHA-256 `2572eb0e85f037fe48fc5ebd2748a434c1bdab03a4c9db4b2ac9acbc2bd579cd`, 8.460.815 bytes, cinco páginas. Los informes de autor, editorial independiente y producto refieren a ese mismo hash.
- Readback de Drive: `reuso-alimentario/entrega-drive-5.json`, SHA del registro `b8c02127882c0d1a2e18f34228ca574becd4ed71b40ca5e70b967b76a00cea7e`; informa cuenta propietaria Marcos, archivo privado, cinco páginas, y hash descargado idéntico al PDF. El readback abrió las páginas 1, 2, 3 y 5; no constituye una segunda inspección visual exhaustiva desde Drive.
- Registros de empaquetado: `reuso-alimentario/reporte-pdf/autor-qa.json`, `editorial-pdf.json`, `producto-pdf.json`, `revision-independiente.json` y `reapertura-final.json`. La revisión documental actual no reabrió sus imágenes ni el PDF; se limita a verificar que los dictámenes/hashes reportados concuerden y que los límites no cambien.
- Se conservan las advertencias: zanahoria como materia prima, no extracto; agua de coco con REVISAR y sin representar coco joven; fruta madura/uva separadas de sus extractos. La aceptación de Marcos para uso en Suplementos permanece pendiente.



## Suplemento técnico · fix de confirmación de borrador (28 nov)

La punta Claude e6afdec incorpora 817e659. El driver aislado del caso reproducido antes pasó 6/6 y la suite nativa de Intake pasó 8/8. El [informe principal actualizado](INFORME-SESION2.md) lleva SHA `e503e97fb5e643f3affe6de8cff7a3bcfc0a89a7741aa7f24ad83e9ceda8f05c`; el JSON del retest tiene SHA `b0bfda1a8af268bfeb461f8d238d2e556494825feed573a57ef57663862e5d8c`. La revisión documental anterior conserva su corte y no fue una ejecución de código; no acredita dispositivo ni persistencia física.
