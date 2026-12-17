# P314 · Revisión independiente de tema oscuro

8 de 8 láminas examinadas en esta revisión. Cada imagen contiene seis tomas. El equipo 9 corresponde a ZTE y el 10 a OUKITEL. Normal, Grande y Muy grande se capturan con Android 2,0. Las dos láminas gal corresponden a Android 1,0 y letra Normal antes del cruce, según el script de captura.

Las primeras dos tomas de gal son Antes de cambiar de teléfono y las cuatro restantes son Perfil. Las láminas de letra muestran Hoy, Entrenar, dos vistas de Suplementos y dos de Mapa corporal. La revisión no suma desplazamientos como pantallas distintas.

| Lámina | Resultado visible | SHA-256 JPEG |
|---|---|---|
| 9-Oscuro-Normal.jpg | FALLA en el buscador. «Nombre, ingrediente o» pierde la última palabra. Hoy y Entrenar legibles, mapa con figura grande y botones separados. Dos filtros quedan bajo la barra de estado al desplazar, se leen antes. | 8d28c03e63158de66d13a796db63b56784ae89598b2f73a089af540c700b0bac |
| 9-Oscuro-Grande.jpg | FALLA. El buscador queda en «Nombre, ingrediente o». «Sin registros» está completo. La barra inferior tapa parte de «Rutinas de Marcos» y el indicador gestual roza «Antebrazo» y «Oblicuos». Los filtros del mapa cruzan la barra superior tras desplazar. | 5a6f6841c8d007d517ac841c47345b3b803e581be954c7dd55351f1e1406931f |
| 9-Oscuro-Muygrande.jpg | FALLA. El anillo de Hoy divide «Sin regi / stros». En el buscador solo se ve «Nombre, ingrediente». Barra superior sobre «Todas» tras desplazar el mapa. La figura se ve completa y debajo aparece Cuello. | 401b9aa0d09688bbece3e7f676d717b348842f9af5a405dc61efe956dc0277c5 |
| 9-Oscuro-gal.jpg | PASA visual parcial. Se leen los cuatro pasos de migración entre las dos primeras tomas. En Perfil la barra gestual cruza «Grasa corporal (opcional)» en el borde inferior de la tercera toma y el rótulo se lee entero en la cuarta. No se ve el final del formulario. | 20cf9b107a0e482bada89e3ea621a46b1b30dc7b93a5b106f36cf16ff5c98ead |
| 10-Oscuro-Normal.jpg | PASA parcial en Hoy, Entrenar, marcador completo del buscador y diez etiquetas de Frente. La figura es pequeña y las líneas aparecen muy juntas alrededor del tronco. No se evalúa aquí la precisión táctil. | 40af63fc17bedac255de4ae55162780a3b3aabc83c7dc6eb9f3286c98d8484ca |
| 10-Oscuro-Grande.jpg | FALLA en Suplementos. El buscador termina en «Nombre, ingrediente o». Tras desplazar el mapa la hora tapa parte de «Frente», visible dentro de la toma anterior. La figura es pequeña, los diez rótulos se distinguen. | d358da11ab8cba65eb0ddeaf91494e4e1d678f4d1e47fedfa663913f9b42a5f2 |
| 10-Oscuro-Muygrande.jpg | FALLA. En la vista desplazada del buscador falta «uso». El anillo muestra ambas palabras completas. La barra inferior cubre el borde del botón «Ver detalle del día» y parte de «Rutinas de Marcos». Se distinguen los diez rótulos frontales, muy pequeña la figura. | c56872f4efadcda639d3f6b5cc2dba51a98e4ad4f588527c28f0f91f3623cf25 |
| 10-Oscuro-gal.jpg | PASA visual parcial. La primera toma termina en el paso 4, visible entero en la siguiente. Perfil muestra con claridad selección de sexo, unidades, nivel de actividad, objetivo y ritmo. No se ve el final del formulario. | b8b9833aee31900b687a78137f789c3fd6606af9f6d0aa4d5330e5e5f36bfe79 |

## Alcance y privacidad

Referencia del buscador, «Nombre, ingrediente o uso» (src/i18n/es.ts, línea 2538). Repetir sin el panel de medición QA que oculta parte de Suplementos en las láminas de letra. No atribuir ese panel a la app pública. Verificar palabra por palabra y comprobar tras desplazar que los controles se pueden situar fuera de las barras del sistema.

El texto principal se distingue sobre fondo oscuro. La pesa inactiva de la barra inferior y la pesa de Rutinas de Marcos tienen poco contraste aparente. No se midió la relación de contraste ni se probó interacción. No se acredita el mapa posterior, la selección por zona ni las rutas protegidas.

Uso interno. Se ven indicadores de sistema, datos de los perfiles de QA, nombres de coaches y medición técnica. No se observan fotos personales, direcciones de correo ni un nombre introducido en Perfil. Para difusión externa, retirar barras y mediciones y confirmar que el perfil es ficticio.
