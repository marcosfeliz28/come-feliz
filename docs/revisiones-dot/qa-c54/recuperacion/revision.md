# Revisión visual de letra cruzada · capturas `font-*`

Fecha de revisión: 16-dic-2026  
Fuente exclusiva: `docs/revisiones-dot/qa-c54/app`  
Salida: `qa16-font`  

## Alcance y lectura de la matriz

Se inspeccionaron visualmente los **72 PNG originales**, sin abrir teléfonos, sin red y sin escribir en repositorios. La matriz observada es:

- ajuste de la app según el nombre del archivo: `normal`, `large`, `xlarge`;
- escala numérica del teléfono según el nombre del archivo: `1.0`, `1.3`, `2.0`;
- tema: claro y oscuro;
- pantallas: Mapa corporal, Suplementos, Hoy y Entrenar.

La interpretación de los dos ejes se apoya en los nombres y en el texto del volcado XML: la app ofrece `Pequeña / Normal / Grande / Muy grande` y advierte que el ajuste **se suma** al tamaño de letra del teléfono. El XML no registra el valor de `font_scale`; por eso la atribución exacta del eje numérico al sistema queda **NO VERIFICADA** fuera de los nombres.

Todos los PNG son de **720×1600 px**. Los seis XML también usan coordenadas `[0,0][720,1600]`. No hay modelo, fabricante, número de serie ni huella de compilación en PNG/XML. Por tanto solo puede afirmarse que es un mismo perfil de captura Android de 720×1600; **dispositivo físico o emulador y modelo: NO IDENTIFICABLES con esta evidencia**. Las horas visibles forman tres bloques (aprox. 09:53–09:55, 10:06–10:08 y 10:11–10:12), pero no prueban que sean tres dispositivos.

## Resultado por perfil (8 capturas por fila)

| Perfil | Mapa | Suplementos | Hoy | Entrenar | Resultado real |
|---|---|---|---|---|---|
| normal × 1.0 | Etiquetas visibles y legibles; contenido inferior requiere desplazamiento | Texto superior refluye bien, pero HUD de QA tapa la parte baja | Encabezado y saludo legibles; gran tarjeta central aparece vacía | Tarjetas y barra inferior con texto legible | **PASA lo visible; pantalla completa NO PROBADA** |
| normal × 1.3 | Etiquetas visibles; las inferiores quedan fuera del pliegue | Sin choque superior; HUD tapa contenido inferior | Saludo refluye; barra inferior conserva rótulos | Tarjetas refluye sin corte | **PASA lo visible; pantalla completa NO PROBADA** |
| normal × 2.0 | Cambia a ilustración grande sin etiquetas visibles | Texto refluye; HUD tapa desde la zona de búsqueda/lista | Saludo refluye; barra inferior pasa a iconos sin rótulo visible | Tarjetas refluye; barra inferior solo iconos | **PARCIAL / NO CONCLUYENTE** |
| large × 1.0 | Etiquetas legibles | Sin choque superior; HUD tapa parte baja | Encabezado/saludo legibles; tarjeta vacía | Tarjetas y barra con rótulos legibles | **PASA lo visible; pantalla completa NO PROBADA** |
| large × 1.3 | Etiquetas legibles; las inferiores caen bajo el pliegue | Sin choque superior; HUD tapa parte baja | Saludo y navegación legibles | Tarjetas refluye sin corte; contenido inferior requiere scroll | **PASA lo visible; pantalla completa NO PROBADA** |
| large × 2.0 | Cabecera se divide en dos filas sin solaparse; ilustración sin etiquetas visibles | Cabecera se divide bien; HUD tapa búsqueda/lista | Saludo refluye; barra inferior solo iconos | `Registrar entrenamiento` ocupa dos líneas sin corte; barra inferior solo iconos | **PARCIAL / NO CONCLUYENTE** |
| xlarge × 1.0 | Etiquetas legibles | Texto superior legible; HUD tapa parte baja | Encabezado/saludo legibles; tarjeta vacía | Tarjetas y barra con rótulos legibles | **PASA lo visible; pantalla completa NO PROBADA** |
| xlarge × 1.3 | Etiquetas legibles; parte inferior fuera del pliegue | Reflujo correcto arriba; HUD tapa parte baja | Texto y rótulos de barra inferior caben en el original | Tarjetas refluye; contenido inferior requiere scroll | **PASA lo visible; pantalla completa NO PROBADA** |
| xlarge × 2.0 | Cabecera apilada sin choque; ilustración sin etiquetas visibles | Reflujo grande sin corte horizontal; HUD tapa la parte baja | Saludo en tres líneas; barra inferior solo iconos | Tarjetas en dos líneas donde hace falta; barra inferior solo iconos | **PARCIAL / NO CONCLUYENTE** |

## Hallazgos comprobados

1. **No se observó texto cortado horizontalmente ni componentes superpuestos** en las zonas visibles de Mapa, Hoy o Entrenar, en claro u oscuro. A 2.0 las cabeceras de Mapa/Suplementos se apilan, y `Registrar entrenamiento` usa dos líneas.
2. **A 2.0 cambia la representación**: Mapa ya no muestra en la primera vista el diagrama con etiquetas y la barra inferior de Hoy/Entrenar oculta los seis rótulos, dejando solo iconos. Esto evita choques visuales, pero las capturas no prueban que las etiquetas sigan accesibles a lector de pantalla. Estado: **NO PROBADO**.
3. En las **18 capturas de Suplementos** aparece una franja/HUD con texto técnico (`qa t0=…`, `impl`, `i18n`, `nav0`, etc.). La franja tapa contenido desde distintas alturas y hace imposible revisar la pantalla completa. Esto es un **fallo de la evidencia**, no prueba por sí solo un fallo del producto.
4. En las **18 capturas de Hoy** la tarjeta central grande es un bloque liso sin contenido visible; tampoco se ve completa la fotografía inferior. No se puede revisar tipografía interna de esa tarjeta ni estados cargados/error. Estado: **NO PROBADO**.
5. En Mapa, 1.0/1.3 muestran solo una parte del conjunto de etiquetas y la lista inferior cae fuera del pliegue; 2.0 muestra la ilustración sin etiquetas en el primer pliegue. Las capturas estáticas no prueban las 21 zonas ni el desplazamiento. Estado: **NO PROBADO**.
6. Claro y oscuro presentan el mismo patrón de reflujo. No apareció una regresión exclusiva de un tema.
7. Las aparentes uniones de rótulos vistas en las láminas generales son efecto de reducir capturas contiguas. La inspección del original 720×1600 (por ejemplo `font-xlarge-1.3-dark-today.png`) confirma que `Macros`, `Ejercicios`, `Registrar`, `Planes`, `Coach` y `Más` no se pisan a 1.3.

## Límites y criterio de cierre

- No se ejecutó interacción, desplazamiento, TalkBack, toque ni cambio de ajuste durante la revisión.
- No se midió tamaño físico en dp/sp ni densidad; 720×1600 no basta para deducirlos.
- No se verificaron nombres accesibles cuando el texto visual desaparece a 2.0.
- No se verificó carga de datos en Hoy ni contenido bajo el HUD de Suplementos.
- Los XML son seis instantáneas auxiliares de Ajustes, no una jerarquía por cada uno de los 72 PNG.
- No hay una captura que identifique inequívocamente el dispositivo.

Por tanto, el conjunto sirve para confirmar **reflujo visual sin cortes evidentes en el primer pliegue**, pero no permite declarar aprobada la letra cruzada completa. Resultado global: **PARCIAL; NO PROBADO en accesibilidad semántica, contenido desplazado/cargado y pantalla completa de Suplementos**.

## Artefactos

- `hashes.txt`: SHA-256 de los 72 PNG originales y de los seis XML auxiliares.
- `resumen.txt`: conclusión breve y conteo.
- `sheet-<perfil>.png`: nueve láminas generales de 8 capturas cada una.
- `crops-<perfil>-top.png` y `crops-<perfil>-bottom.png`: 18 láminas legibles; recortan la barra de estado y no incorporan datos personales nuevos.

Los recortes son derivados para lectura. Los originales no se alteraron; la referencia de integridad es `hashes.txt`.
