# Come Feliz · pendientes de QA móvil

Fecha de corte: 30 de noviembre de 2026. Base documental: `328e6ee0` en `chatgpt/visual` y evidencia disponible en la rama de implementación hasta `214cf78c` o posterior.

Este inventario separa **integración**, **captura web**, **prueba local de archivo** y **prueba en teléfono**. No convierte una captura, una reproducción local de MP4 o una prueba anterior en evidencia nativa de bytes nuevos. El teléfono usado en los informes existentes es un Oukitel C1 con Android 15, 576×1280 y densidad 234, que cubre aproximadamente el ancho móvil de 390; el caso de 320 debe comprobarse aparte en otro dispositivo o emulador.

## P0 · cerrar antes de ampliar el lote

### 1. Tanda 3: 46 objetos fotorrealistas recién integrados

- **Integración:** `5b639219`; prueba de huellas y referencias `f482492`.
- **Manifiesto:** `assets/ui/higgsfield-tanda3-2026-11-29/FICHA.md`.
- **Rutas:** Hoy, Progreso, Constancia, Coach, Ajustes, Recordatorios, Privacidad y vacíos de Hábitos, Mis alimentos, Crear receta y Fotos de progreso.
- **Evidencia disponible:** capturas web en `assets/ui/qa/higgsfield-tanda3-2026-11-29/`.
- **Por qué sigue abierto:** `assets/ui/qa/android-herramientas-2026-11-29/INFORME.md` probó `bb40dbd`, anterior a esta tanda. La sala lo vuelve a distinguir en `214cf78c`.
- **Prueba pendiente:** claro y oscuro; recorrido completo con scroll; letra 1.1 y 2.0; 390 y 320; carga, nitidez, recorte y alineación; entrar y volver con Atrás en las subrutas. El encargo 14 pide esta pasada, pero al corte no existe `assets/ui/qa/android-punta-2026-11-30/INFORME.md`.

### 2. Fotos de alimentos por tipo y clasificación visual

- **Integración:** `569c640`.
- **Manifiesto:** `assets/ui/higgsfield-fotos-2026-11-29/FICHA.md`, fotos 101–121.
- **Evidencia disponible:** capturas web en `assets/ui/qa/higgsfield-fotos-2026-11-29/`.
- **Prueba pendiente:** buscar `arroz`, `néctar de papaya` y `jugo de naranja`; confirmar que las bebidas usan foto de bebida; abrir una ficha y comprobar `Imagen ilustrativa`; cotejar derivados 192/384, claro/oscuro, letra normal/grande y lista → ficha → Atrás. No hay informe nativo específico de estos bytes.

### 3. H4/B2: video exacto desde atlas y rutina

- **Integración ya observable:** atlas, Dorsales, fichas y medios. Los informes `assets/ui/qa/android-real-2026-11-29b/INFORME.md` y `android-real-2026-11-29c/INFORME.md` abren las diez filas de Espalda y comprueban el respaldo estático con movimiento reducido.
- **Evidencia que no es teléfono:** `assets/ui/h4/QA-MP4-FLEXIONES-REMO-27.md` y los informes `QA-PAR-*.md` acreditan archivo/reproducción local. La primera pasada Android reprodujo Flexiones, no la matriz de rutas.
- **Prueba pendiente:** abrir el mismo ejercicio exacto por `atlas/zona → ficha → video` y `rutina → ficha → video`; reproducir inicio, mitad y final; probar variantes autorizadas, selector, poster, carga por demanda, sin conexión/sin medio y movimiento reducido. No usar un clip parecido como sustituto.

## P1 · activos integrados con evidencia parcial

### 4. Zonas, planes, insignias y compartir del paquete fotorrealista

- **Integración:** `569c640`.
- **Manifiesto:** `assets/ui/higgsfield-fotos-2026-11-29/FICHA.md`:
  - zonas 131–136: `assets/zones/{legs,glutes,back,chest,core,arms}@384.webp`;
  - Reto 21: `assets/plans/reto-21.webp`;
  - planes 137–139;
  - insignias de Constancia 151–159;
  - compartir 124.
- **Evidencia disponible:** web. Las pruebas Android anteriores vieron versiones previas o un subconjunto.
- **Prueba pendiente:** claro/oscuro, 390/320, letra grande, zona → lista → Atrás, insignias bloqueadas/desbloqueadas y tarjeta de compartir sin recorte.

### 5. Biblioteca de ejercicios y 21 pósteres

- **Integración de vista previa:** `8a57d74`.
- **Evidencia:** `assets/ui/qa/biblioteca-posteres-2026-11-29/`, solo web.
- **Tienda:** `assets/ui/qa/android-tienda-2026-11-29/INFORME.md` confirma correctamente que Biblioteca/RepDB no aparecen en la compilación de tienda; eso no prueba la vista previa.
- **Prueba pendiente si la vista previa se conserva:** lista, detalle y filtro; correspondencia de los 21 pósteres; claro/oscuro; 320/390; letra grande y Atrás. Mantener separada de la build de tienda.

### 6. Suplementos: fichas completas y ampliación

- **Ya probado:** categorías y navegación básica en teléfono; no repetir esa parte.
- **Cambios posteriores con evidencia web/código:** `af38046`, `15909ba` y `8b78d73`.
- **Prueba pendiente:** Espirulina, Valeriana y ZMA con scroll completo; título, subtítulo, evidencia y fuente; cursiva real; ES/EN; claro/oscuro; texto 2.0; Atrás; y ausencia de foto individual cuando corresponde.

### 7. Arranque, pestañas y lector de pantalla

- **Ya probado:** tiempos de arranque en la compilación equivalente a tienda; no repetir la medición salvo cambio nativo.
- **Referencia:** `assets/ui/QA-INTEGRACION-MOVIL.md`.
- **Prueba pendiente:** icono → splash → transición visual en claro/oscuro; pestaña seleccionada reconocible sin depender solo del color; foco al abrir/cerrar Registrar; TalkBack sobre Hoy, Añadir comida, Progreso, Peso, Ajustes, barra y Atrás.
- **Evidencia ausente:** no existe informe `assets/ui/qa/android-talkback-2026-11-29/`. Las nuevas propuestas M1/M2 no están integradas y quedan fuera de esta cola nativa.

## P2 · estados integrados o funcionales sin recorrido nativo completo

### 8. Servicios, formulario y estados de recuperación

- **Ya probado:** Coach, Planes, producto y Chat no disponible tienen evidencia parcial; no repetir el recorrido básico.
- **Prueba pendiente:** elegibilidad/formulario, borrador, error/reintento y consentimiento con datos ficticios; letra 2.0; claro/oscuro; Atrás; sin enviar datos reales. El informe de tienda fue por muestreo y no tocó todos los botones.

### 9. Progreso y Recordatorios

- **Ya probado:** registro de peso y Progreso con un registro.
- **Prueba pendiente:** vacío, varios registros/tendencia, error/sin conexión, comparación, permisos de Recordatorios bloqueado/concedido, reintento y movimiento reducido.
- **Límite:** Progreso/Recordatorios V7/V8 son candidatos de diseño; no deben contarse como integración nativa hasta que Claude registre el commit correspondiente.

## Casos mínimos por área pendiente

| Caso | Requisito de evidencia |
| --- | --- |
| Claro / oscuro | Captura de los mismos bytes y mismo estado en ambos temas. |
| 390 / 320 | Oukitel cubre aproximadamente 390; 320 requiere otro dispositivo o emulador. No inferirlo de 390. |
| Letra grande | Android 2.0 o máximo disponible, con scroll completo y sin palabras partidas, solapes ni acciones ocultas. |
| Atrás | Botón visible y Atrás nativo desde pantalla apilada; conservar estado/lista/scroll cuando aplique. |
| Movimiento reducido | Respaldo estático correcto, sin desborde; ningún dato o control puede depender de animación. |
| Reproducción | Medio exacto, ruta exacta, selector, inicio/mitad/final, error/sin conexión y retorno. Una reproducción local no acredita app/teléfono. |

## Pruebas ya cerradas que no se repiten

- Agua `+250 ml`, registro de comida y registro de peso.
- Dorsales con siete fotos y lista de diez filas; las diez abren su ficha.
- Atrás desde pestañas y fichas principales.
- Ajustes completo a letra 2.0 en claro y oscuro sobre `61f197452204e12db95ce2aa8d1ee9b8d092fbff`.
- Chat no disponible y retorno a Retos y planes.
- P-REV-PROT, Ayuno ligero y objetos anteriores observados en `bb40dbd`.
- Bienvenida y categorías fotorrealistas ya capturadas en teléfono.
- Compilación equivalente a tienda sobre `f8bd07f3752d2b29fc76dfeb817aea3dd094c115`: sin RepDB/Biblioteca, sin cierres en el recorrido y con tiempos de arranque medidos.
- Corrección de `Añadir manualmente` a 2.0 y respaldo estático con movimiento reducido.

## Siguiente cierre verificable

Ejecutar el encargo 14 sobre `214cf78c` o una punta posterior, registrar el SHA realmente instalado y entregar `assets/ui/qa/android-punta-2026-11-30/INFORME.md`. Ese informe debe distinguir lo observado en teléfono de lo que siga pendiente en 320, iOS, TalkBack/VoiceOver o reproducción completa.
