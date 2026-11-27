# Come Feliz · Catálogo inglés oscuro a 320 · producto independiente

**REVISAR la affordance de retorno en cabecera.** 27 nov 2026 · revisión independiente B. Abrí `renders/categorias-en-dark-320.png`, 640 × 1400 px, EN oscuro, 320 × 700 CSS px. SHA-256 `fab6f1204c9fcbd2a42001b101e89399ccc72211a81cef96d5b2c90b74ae99ae`.

- **Archivo.** El chevrón y «Progress» se leen como navegación de retorno pese a que el encabezado del catálogo los presenta como referencia estática. Se leen completos el aviso «Representative photographs.», el campo de búsqueda y la primera fila, con Proteins 24 y Amino acids 47.
- **Web.** En Chromium oscuro a 320 al 100 % y 200 %, comprobé nueve categorías y 512 entradas totales. Las miniaturas conservan proporción cuadrada de 138 y 288 CSS px, con fuente de 384 y 1024 px respectivamente. La nota precede las fotos. «Show more» añadió 24 filas, el filtro Plants dejó 191 y al volver de Valerian se conservaron idioma, tema, categoría y búsqueda. Limpiar el estado vacío recuperó las 512 entradas. No hubo desborde horizontal. El retorno desde una ficha sí funciona; la cabecera Progress del catálogo es un `span` estático.
- **Paridad.** El cotejo de los 512 IDs y el alcance de índice con dos fichas modeladas constan en los pases previos. Esta revisión cubre el PNG, el prototipo web y el recorrido en inglés.

