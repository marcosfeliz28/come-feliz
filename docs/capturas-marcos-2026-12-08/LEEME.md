# Capturas de Marcos en el ZTE (8-dic-2026), app QA

Marcos usó la app y pidió un levantamiento del diseño y de cada clic. Puntos 194–203 del registro.

| Captura | Pantalla | Lo que se ve |
|---|---|---|
| 01, 13 | Suplementos (oscuro) | Lista con «Evidencia moderada» y la sección «Evita». Correcto. |
| 02 | Lista de ejercicios (oscuro) | **Faltan fotos**: Sentadilla, Sentadilla con barra y Superman muestran solo el ícono de pesa. Algunas miniaturas salen oscuras o en otro estilo (goblet violeta). |
| 03 | Registrar entrenamiento | Bien. Revisar que los botones Favoritos y Buscar no repitan función. |
| 04, 05 | Entrenar (oscuro) | **La cuadrícula está desbalanceada** (una tarjeta muy alta, «Mis récords» vacía). **La lista «paso a paso» repite** las mismas opciones con el mismo ícono. «Rutinas de Marcos: compra no disponible todavía» es un callejón sin salida. |
| 06 | Más / legal (claro) | Correcto. El texto de fuentes al pie es largo. |
| 07 | Inicio «¿Qué quieres hacer?» (claro) | **Diseño viejo y simple**, distinto del editorial del tema oscuro. |
| 08, 09 | Diagnóstico técnico (QA) | «database is locked» con ✓ (prueba esperada) y «module=missing» confunden. Solo debe existir en QA. |
| 10 | Mapa corporal (claro) | Zonas en lista plana, estado vacío sin ayuda e ícono raro en «Sóleo». |
| 11 | Perfil | **«Altura» repetida** (pies / pulgadas sin decirlo). |
| 12 | Entrenar (claro) | **Distinto del oscuro**: le faltan Agenda, Progreso y Herramientas, y tiene otra estructura. |

Pedidos de Marcos:
- títulos y encabezados en **negrita con otro color**, para separarlos de las opciones seleccionables;
- auditar **cada clic** (los que no llevan a nada y las salidas de la app);
- una **prueba de 5 horas seguidas** en el ZTE (encargo 51).
