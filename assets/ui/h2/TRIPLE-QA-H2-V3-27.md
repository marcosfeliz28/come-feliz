# Triple revisión H2 V3

**A · autor:** reexportó 18 PNG a 390/320, claro/oscuro, parte superior e inferior de 320. Abrió las seis vistas principales y tres controles de 320. Midió el relleno del agua en 37.5 % para 750/2,000, verificó 18 SHA-256, tamaños de 780 × 1688 o 640 × 1400, y el SHA del vaso. Detectó y corrigió el desborde de Movimiento, el bajo contraste de la etiqueta sobre cielo y «Quitar un vaso» visible fuera del editor.

**B · editorial independiente:** revisión de fotos, letras, márgenes, icono de Movimiento y capturas 320/390. Halló valores vacíos no sustentados en la primera versión del error; el prototipo final delimita el ejemplo a una lectura previa correcta. Dictamen final y SHA en sala.

**C · producto independiente:** cotejo con `AUDITORIA-CLAUDE-LOTE-B-27.md`, `WaterCard`, `diary.loadError` y estados de agua. Halló icono fuera de tarjeta, «Quitar un vaso» prematuro y error sin condición de lectura previa; se corrigieron. Dictamen final y SHA en sala.

**Resultado final:** manifiesto SHA-256 `059D9A9BE70ADE9F055BBDFA5D35E6DED243A710DDF3EB1D04F6BD041D7F222B`; A/B/C verificaron 18/18 hashes y B/C abrieron los 18 PNG finales. B y C dieron **PASS estático** a las tres vistas en ambos temas. El vaso tiene blob Git `1afed7d3163e596e44f302f210ba9f0dc050e7d9`, igual que en la rama de Claude; no se auditó aquí el original anterior al WebP.

**Límite:** revisión estática y visual de referencia. Sin prueba de Expo, gesto de edición, agua persistida, lector de pantalla, texto ampliado ni teléfono. El estado sin meta es de componente y no una ruta normal del formulario. El error de primera lectura y el esqueleto futuro de carga siguen pendientes; no presentarlos como resueltos por este lote.

## Revisión correctiva posterior · conjunto vigente

El dictamen anterior corresponde al manifiesto histórico de 18 archivos. La corrección actual retira el vaso medio lleno de las dos vistas de 0 ml y añade seis controles `320-middle` para acreditar la escala, tarjeta de Agua y «+ 250 ml» completos. Renderizado con Playwright tras comprobar carga de fotos y fuentes. Manifiesto vigente SHA-256 `35bed1ff64fc435e1f89925be024035b5193003dd3b8eaff4f0f7a03846af420`: 24/24 nombres, dimensiones y hashes verificados por A, B y C. B abrió individualmente los 24 PNG finales; C cotejó las seis capturas intermedias del conjunto final y había abierto los otros 18 en la exportación correctiva anterior. Ambos dieron PASS estático, con botón completo a 320 y cero sin vaso.

El agua de 750 ml conserva el mismo WebP aprobado; la foto se usa como viñeta y la cifra/escala son código. Ni este control ni las capturas prueban teléfono, gestos, persistencia o funcionamiento de la app. La carga inicial y el primer fallo sin lectura previa se diseñan por separado en H2 V4 y requieren cambios de lógica antes de integrar.
