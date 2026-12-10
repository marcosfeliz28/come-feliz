# QA 61 ZTE: candidata-23 (qa-c23.apk, instalada sobre la QA, datos conservados)

Teléfono: ZTE LZ0A56CODE3003563 (720x1600). Instalada el 2026-12-10 a las 09:36 (`lastUpdateTime=2026-12-10 09:36:36`). La app normal no se tocó.
Capturas en `capturas/` (JPG ≤540 px). El punto 8 (Maestro) lo hace otro agente.

## Lo más grave primero
1. **FALLA (punto 2): Ajustes con letra Muy grande.** La etiqueta «Reducir movimiento» se encoge a letra diminuta y se parte en «movimient / o», porque «Desactivado» le quita el sitio. Pasa en claro y en oscuro (`p2_FALLA_reducir_movimiento_muygrande_claro.jpg`, `..._oscuro.jpg`). Con letra Normal se ve bien.
2. Aviso (punto 4, accesibilidad): con el visor de fotos abierto, `uiautomator dump` seguía dando la lista de debajo y no el visor («Cerrar», «Foto anterior», «Foto siguiente» no aparecen). Comprobé el visor con `dumpsys activity top`. Conviene confirmarlo con TalkBack.
3. Aviso (punto 4): una vez se abrió la hoja de compartir del sistema al tocar en esa pantalla. La cerré con Atrás sin compartir nada y no hice captura. Creo que fue por tocar con coordenadas de un volcado desfasado, no por un fallo de la app.
4. Detalle (punto 1): el título «Reto de 28 días» sale en letra sin serifa, mientras que «Metas diarias» y «Sentadilla» salen con serifa.

## Resultados
| Punto | Resultado | Evidencia |
|---|---|---|
| 1 Barra vieja: Metas | PASA | `p1_metas_flash.jpg` (0 / ~0.5 / ~1.5 s). La 1.ª imagen es el fundido desde Inicio, no la barra vieja. |
| 1 Reto: guía | PASA | `p1_reto_flash.jpg` (sin reto) y `p1_guia_flash.jpg` (guía de ejemplo de Secado, sin pagar) |
| 1 Reto: ejercicio («Músculos y pasos») | PASA | `p1_guiaej_flash.jpg` (Sentadilla, barra nueva desde el primer cuadro) |
| 1 Reto: ejercicios (biblioteca) | PASA | `p1_ejercicios_flash.jpg`. En la QA dice «no está disponible en esta versión», pero con la barra nueva. |
| 1 Ficha de ejercicio | PASA | `p1_ejercicio_flash.jpg` |
| 1 Escanear sin permiso | PASA | `p1_scan_flash.jpg`, `p1_scan_permitir.jpg`. Hay «Atrás» flotante, el botón «Permitir cámara» pasa a «Abrir ajustes» y «Atrás» funciona. |
| 1 Escanear con cámara y en carga | NO SE PUEDE | La QA quita el permiso CAMERA del manifiesto (`QA_BLOCKED_PERMISSIONS` en `app.config.ts`), así que `pm revoke`/`grant` no aplican y no hay estado inicial que restaurar. En el código, `<ScanBack />` está en los 4 estados (carga, sin permiso, cámara y web; `scan.tsx` líneas 100, 113, 120 y 151). El estado de carga dura demasiado poco para capturarlo. |
| 2 Ajustes: marca y «‹ Atrás» sobre el fondo | PASA | `p2_ajustes_oscuro_normal_top.jpg`, `p2_ajustes_claro_muygrande_top.jpg` |
| 2 Descripciones a todo el ancho | PASA | `p2_ajustes_oscuro_normal_desc.jpg` |
| 2 Pie corto | PASA | `*_pie.jpg`: «Come Feliz · Versión 1.0.0» |
| 2 Muy grande (claro y oscuro) | **FALLA** | Etiqueta «Reducir movimiento» partida (ver arriba) |
| 3 Perfil: error en «Peso actual» | PASA | `p3_perfil_error.jpg`. Con 9999, la etiqueta queda visible en y=174 px, debajo de la barra de estado, y se ve el mensaje «entre 67 y 661». Salí sin guardar: el peso sigue en 174.6. |
| 4 Fotos de progreso: 3 fotos sintéticas | PASA | 3 JPG de color hechos con PIL, sin personas, elegidos con el selector. La pantalla dice «Guardar todas (3)» (`p4_lista_ui.txt`). |
| 4 Visor: siguiente, anterior y cerrar con Atrás | PASA | Visto con `dumpsys activity top` por el estado activado o desactivado de los botones: al abrir, siguiente desactivado (3/3). Luego 2, 1 (anterior desactivado), 2 y 3. Atrás cierra el visor y te deja en la lista. |
| 4 FLAG_SECURE | PASA | `p4_secure_visor.txt`: `fl=... SECURE ...` con el visor abierto. Las capturas salen negras (por eso no hay JPG). |
| 4 Borrar las fotos de prueba | HECHO | Borradas en la app («Todavía no tienes fotos de progreso») y del teléfono (`/sdcard/Pictures/QA61`; MediaStore 0). |
| 5 Versión completa, 20 veces en claro y 20 en oscuro | PASA | 20/20 y 20/20, ningún «Algo salió mal» (`p5_premium_no.jpg`, `p5_premium_yes.jpg`) |
| 5 Arma tu plato, 20 veces en claro y 20 en oscuro | PASA | 20/20 y 20/20, ningún «Algo salió mal» (`p5_plate_no.jpg`, `p5_plate_yes.jpg`) |
| 5 logcat | PASA | 0 líneas FATAL, ANR ni errores de ReactNativeJS (`p5_logcat.txt` vacío) |
| 6 Foto con IA: «estimados» | PASA | «…obtén calorías y macros **estimados**; revisa y ajusta…» (`p6_foto_ia.jpg`) |
| 7 Press de pecho en el piso | PASA | Fotos Inicio y Final, acostado en el piso con mancuernas. Sin video ni banco (`p7_ficha_fotos.jpg`). |

Scripts: `q.sh` (ayudantes) y `p5.sh` (bucle de 20 aperturas).

## Estado del teléfono al terminar
- Letra de la app: Normal. `font_scale` 1.0. Tema del sistema claro (`uimode night no`); la app sigue en «Sistema». Idioma es-US.
- Hora y zona automáticas (1/1).
- Metas 2200/165/220/75 (agua 2.8). Peso del perfil 174.6, sin cambios. Cena apagada a las 19:00.
- Reto de ejemplo quitado («Quitar el ejemplo»). 0 fotos de progreso. Fotos de prueba borradas del almacenamiento.
- Permiso de cámara: la QA no lo declara, así que no hubo nada que cambiar.
- App en segundo plano; teléfono en Inicio.
- En `/sdcard/Pictures` queda una carpeta `QA51` de un encargo anterior. No es mía y no la toqué.
