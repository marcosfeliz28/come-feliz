# QA encargo 64 (puntos 3 y 4): ZTE Z2473, candidata 24

## 64.3 «Compartir» (tema claro, letra Normal, español): **PASA, no sale «Algo salió mal»**
- **Ronda 1:** se entró en `comefeliz-qa:///share` 5 veces: 2 en frío (force-stop, unos 4,1 s) y 3 en caliente. Las 5 veces cargó «Compartir mi día» con la vista previa. Capturas `03_compartir_*`.
- **Ronda 2:** se repitió 5 veces (2 en frío y 3 en caliente) y además se pulsó el botón «Compartir». Las 5 veces abrió la hoja del sistema (`com.android.intentresolver`). Se cerró con Atrás, sin enviar nada, y la app volvió bien. Error = 0 antes y después. Capturas `03b_compartir_boton_*`. De la hoja no se hizo captura porque muestra contactos.
- Los `logcat -d` filtrados están en `logs/compartir_*_logcat.txt` y `logs/compartir_resumen.txt`. Se quitaron las líneas de Finsky y PayJoy, que no tienen que ver con la app. No hay ninguna línea de ReactNativeJS ni de AndroidRuntime. Solo aparecen errores del sistema ZTE (SurfaceControl fps, IntelliTextProvider, vold cache), que no afectan.
- Pendiente de antes: esta pantalla sigue con la barra vieja «Come Feliz · QC» arriba.

## 64.4 Visor de fotos de progreso con TalkBack
**Respuesta clave:**
- **¿TalkBack lee la lista de debajo? NO.**
- **¿Lee la barra de arriba (Atrás / COME FELIZ)? NO.**

Esto se probó con el árbol de accesibilidad con TalkBack activado. No se pudo recorrer con gestos, como se explica abajo.

**Cómo se hizo:**
- TalkBack está instalado (com.google.android.marvin.talkback 17.1).
- Valores originales: `enabled_accessibility_services=null` y `accessibility_enabled=0` (`logs/a11y_valores_originales.txt`).
- Foto: PNG sintético azul liso de 800×1000, sin datos personales. Se subió con push a `/sdcard/Pictures/` y se añadió con «De la galería». En el selector solo se miraron las etiquetas de uiautomator, sin capturas.
- Con el visor abierto y TalkBack activo, `uiautomator dump --compressed` (solo los nodos que TalkBack puede usar) muestra únicamente 6 elementos (`logs/visor_uiautomator_compressed_talkback_on.xml`):
  - «Jueves, 10 de diciembre» (encabezado)
  - «1 de 1»
  - «Cerrar»
  - «Foto de progreso del Jueves, 10 de diciembre»
  - «Foto anterior»
  - «Foto siguiente»
- No aparecen Atrás, COME FELIZ, «Fotos de progreso», «Tomar foto», «De la galería» ni los botones de la lista. El volcado completo, sin filtrar, sí los incluye (`logs/visor_uiautomator.xml`). Eso confirma que están ocultos para accesibilidad, no que falten.
- Al cerrar el visor vuelven a aparecer todos (`logs/lista_uiautomator_compressed_tras_cerrar.xml`).
- Volcado del servicio TalkBack (`logs/talkback_dump_visor.txt`): al abrir, el foco inicial cae en un nodo **encabezado** de la app. Con la lista oculta, el único encabezado que queda es la fecha del visor. TalkBack oculta el texto (***), así que esto es una deducción.

**Lo que NO SE PUEDE en este teléfono:**
- **Capturas con el marco verde:** la pantalla usa `useSecureScreen` (FLAG_SECURE), así que todas salen negras (`04_visor_sin_talkback.jpg`, `04_tb_00_activado.jpg`). Es lo esperado por privacidad.
- **Recorrer con deslizar a la derecha:** TalkBack no reconoce como gestos los `input swipe` ni las teclas Alt+→ que manda adb. El historial de foco no cambió. Por eso no hay una lista de «lo que lee» elemento por elemento. Para eso hay que probarlo a mano en el teléfono.

**Limpieza:**
- TalkBack apagado: valores restaurados a `null / 0`.
- La foto sintética se borró dentro de la app (confirmado en el diálogo; no queda ninguna).
- El PNG se borró de `/sdcard/Pictures/` y del índice de MediaStore.
- Se borraron los volcados ui de `/sdcard`.

## Revisión de código (hecha antes)
- `src/app/progress-photos.tsx:115`: con el visor abierto, el contenedor de la lista lleva `importantForAccessibility="no-hide-descendants"` y `accessibilityElementsHidden`.
- `src/components/ProgressPhotoViewer.tsx:67`: el visor es una `View` absoluta con `accessibilityViewIsModal`, hermana de la lista.
- No hay cambios en estos archivos entre c23 y c24.
- **Riesgo que se temía, ya descartado:** la cabecera Atrás/título está dentro de `EdSubScreen`, que va dentro del contenedor oculto. En el ZTE no aparece para accesibilidad.
