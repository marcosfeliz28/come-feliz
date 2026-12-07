# Biblioteca PDF: puente Android QA

- Base exacta: `candidata-2`, `defd3a51a9c2e25716035016a44cacb76a0411e4`. Preparación previa: `d68af2e73c6fe1f5360daed1fdccc08eb3401e75` sobre `3eabb114`.
- Contrato e insumo de origen: `cc45e2f8022f3ebfeef7054d8ca3dcc589cd6d81`.
- Dependencia: `expo-intent-launcher ~57.0.1`. El lock fija la versión 57.0.1 y la integridad oficial. El manifiesto del paquete no declara permisos; no se toca la configuración del manifiesto de la app.

El fixture sintético es el único ID permitido. Metro admite PDF como asset. Sólo se acepta el recurso empaquetado (nombre de `res/raw` sin esquema, `file:///android_res/…`) o un `file://`; cualquier otro esquema (HTTP de Metro, remoto, `content://` ajeno) se rechaza antes de tocar `Asset.downloadAsync`, que en el APK sólo extrae el recurso a `ExponentAsset-<hash>.pdf` en la caché privada (ese extracto persiste en caché como cualquier asset de Expo). Desde ahí se copia a `cache/library-pdf/`, se abre el `content://` del FileProvider de expo-file-system (rutas `files`/`cache` de la app, sin ampliar) con `ACTION_VIEW`, MIME `application/pdf` y bandera temporal de sólo lectura. Al volver del visor, se elimina esa copia. Fallo de apertura o ausencia de visor limpia la copia y muestra un aviso traducido (`diagnostics.pdfQa*` en `src/i18n`); volver del visor no se trata como fallo. Cualquier fallo de materialización también se muestra como «no hay lector», así que en el ZTE ese aviso no prueba por sí solo que falte un visor.

## Entrada de QA

En la base no hay pantalla de libros: el botón vive en la pantalla existente **Diagnóstico técnico**, y sólo es visible en Android nativo con el ID real `com.marcosfeliz.comefeliz.qa`. No hay nueva ruta, cambio de barra, entrada de tienda ni nombre de archivo seleccionable. La variante normal y .dev no muestran el botón. Si la candidata dispone de una pantalla Biblioteca de libros, Claude puede decidir si mueve el componente a esa pantalla manteniendo la misma barrera. No se anexó ningún recetario ni PDF real.

## Pruebas y límites

Las pruebas de código comprueban contrato de IDs y URI, empaquetado, lock y manifiesto de la dependencia, salida HTTP rechazada, copia local y limpieza, bandera MIME/lectura, regreso, doble toque y reintento. No se compiló una APK, no se verificó el manifiesto combinado de un binario, no se abrió un visor nativo real, ni se instaló/usó el ZTE. Este candidato sólo entrega código a Claude para su integración y validación posteriores.
