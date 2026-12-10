# QA 59 ZTE: candidata-22 (qa-c22.apk, instalada sobre la QA, datos conservados)

Teléfono: ZTE LZ0A56CODE3003563 (720x1600, 320 dpi). Capturas en `capturas/` (JPG ≤540 px).
Nota: la pantalla del Chequeo semanal sale negra en capturas (ventana segura/FLAG_SECURE); se comprobó con volcado de la UI.

| # | Comprobación | Estado | Evidencia |
|---|---|---|---|
| 1 | Hoy con días pasados: meta 2100 y luego 2000 el mismo día | ARREGLADO | Ayer se quedó en 2,200 kcal tras 2100 y tras 2000 (`c1_ayer_despues.jpg`); Hoy mostró 2,100 y 2,000. Antes de ayer muestra 2,690 (valor propio anterior, no el nuevo). Meta restaurada a 2200/165/220/75 (agua 2.8). |
| 2 | Recordatorios: fila = interruptor, hora aparte, ≥48 dp | ARREGLADO | Tocar nombre de Cena lo activó (contador 16 a 24 recordatorios; `c2_cena_on_nombre.jpg`); tocar de nuevo lo apagó. La hora se abre con el chevron aparte (`c2_hora.jpg`, Hora con - / +). Fila 460x112 px (56 dp); chevron 96x96 px (48 dp). Cena restaurada: apagada 19:00. |
| 3a | Guardar con errores en Crear alimento | ARREGLADO | Sube al campo Nombre, lo enfoca y muestra «Obligatorio» (`c3_crear_error.jpg`). |
| 3b | Guardar con errores en Perfil | ARREGLADO | Peso 9999: sube al campo y muestra «Escribe tu peso en libras, entre 67 y 661» (`c3_perfil_9999.jpg`). Detalle menor: la etiqueta «Peso actual» queda medio tapada bajo la barra de estado. Peso restaurado a 174.6. |
| 3c | Guardar con errores en la bienvenida | NO PROBADO | Requiere `pm clear` y rehacer el perfil; no lo hice para no arriesgar los datos. |
| 3d | Peso 9999 rechazado | ARREGLADO | Mensaje en Perfil (arriba). |
| 3e | «Permisos» | ARREGLADO | Abre una hoja con «Abrir ajustes del teléfono», «Qué sale de tu teléfono» y «Cerrar» (`c3_permisos.jpg`). |
| 3f | «Escanear» sin permiso de cámara | ARREGLADO | Explica: «Necesitamos la cámara» + Permitir cámara / escribir código a mano / buscar por nombre (`c3_escanear.jpg`). Permiso devuelto con `pm grant`. |
| 4 | Teclado: el campo sigue sobre y=1089 y no salta al cerrar | ARREGLADO | Metas calorías (y 356-452) y Agua (968-1064); Perfil peso (968-1064); Crear alimento macros (969-1065); Peso (432-528). Al cerrar el teclado la página vuelve a su sitio (Guardar y campos en la misma Y). `c4_*.jpg`. |
| 5 | Barra «‹ Atrás» + marca + título serif | PARCIAL / SIGUE | Correcta (Atrás, COME FELIZ, título serif) en: Perfil, Macros, Recordatorios, Peso, Diagnóstico, Chequeo, Crear alimento, Añadir comida, ficha de ejercicio, Antes de empezar (10). Sin parpadeo de la barra vieja en 0 / 0.3 / 1 s (`c5_flash_*.jpg`; 1.ª captura es la pantalla anterior). Igual con letra Muy grande: la barra sigue en una fila (`c5_flash_todas_muygrande.jpg`). Ver «Nuevos». |
| 6 | Reto Aumento | PARCIAL | Compra: «Comprar · Próximamente» (deshabilitado) y «Compra no disponible»: NO compré. Usé «Ver la guía de ejemplo» (sin pago), Aumento, «Empezar el reto». Con meta aparece «Porciones ajustadas a tu meta de 2,200 kcal» y «Ver porciones originales» (`c6_porciones.jpg`). Alternativa dominicana: Lechosa 109 g bajo Fresas, visible. Pollo a la plancha, maní sin sal y tilapia con aguacate NO se pudieron ver: según el código salen bajo pavo, almendras y salmón, que no están en el Día 1 (no se puede avanzar de día sin cambiar la hora, que no toqué). «Ver cómo se hace» (botón «Músculos y pasos») abre la ficha del ejercicio directo (`c6_vercomo2.jpg`): ARREGLADO. Ejemplo quitado al terminar. |
| 7 | Arranque en frío x10 | OK | Sin «Algo salió mal» en las 10. |

## Arranques en frío (TotalTime, ms)
3226, 3030, 2931, 2945, 2939, 3064, 3049, 3027, 2918, 3096 (media ~3023 ms; con animaciones 0.5x).

## Nuevos
- N1: Metas diarias y Escanear código siguen con la barra vieja (flecha + hoja + «Come Feliz» + chip QC), sin «‹ Atrás» ni título con marca. Lo mismo la pantalla del Reto (guide).
- N2: Ajustes usa imagen de cabecera con botón «Atrás» flotante, sin marca ni barra con título serif.
- N3: Progreso y Entrenar (pestañas) solo muestran la marca, sin «Atrás» (puede ser lo previsto en pestañas).
- N4: En Perfil, al llevar al error, la etiqueta del campo queda bajo la barra de estado.
- N5: Capturas del Chequeo semanal salen negras (ventana segura); confirmar que es intencional.
- N6: Con letra Muy grande y 360 dp no pude comprobar la barra de dos filas: el teléfono tiene 360 dp de ancho y la barra siguió en una fila.

## Restaurado
Letra Normal, tema claro (`uimode night no`), font_scale 1.0, hora y zona automáticas, modo avión apagado, perfil y metas como antes (2200/165/220/75), Cena apagada a las 19:00, cámara concedida, app en Hoy. Pendiente de nota: la app no se cerró en Inicio sino en la pestaña Hoy.
