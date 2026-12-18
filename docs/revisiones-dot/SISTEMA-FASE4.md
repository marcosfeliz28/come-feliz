# Fase 4 · Descargar mi dieta

Base de `claude/correcciones-c51` en `3d54fa98ceb1161a894cb470a3b9ebc969ac8d81`. Candidata de revisión. No hay cobro, publicación, integración en producción ni dependencia nueva.

## Entrega

- `src/app/plan-eligibility.tsx` conserva la entrada de vista previa. En `src/components/Plan21Preview.tsx`, la tarjeta aparece en Dieta con `plansPreview` activo y tienda apagada. Usa los mismos datos de `preview21` que el día seleccionado.
- `src/components/DietImage.tsx` muestra la hoja en texto nativo, con encabezados, horas, alimentos, gramos, cifras por comida y suma diaria. El PNG captura esa vista completa sin dimensiones fijas, campo de edición ni botones. Las etiquetas adaptan el tema y el tamaño de letra. `src/lib/preview21Copy.ts` reúne los textos ES/EN. Se conserva el aviso de ejemplo sin indicaciones médicas. Si se ocultan las cifras, se omiten los macros de la tarjeta y de las metas en pantalla, manteniendo las porciones.
- Se tomó como día 1 la fecha local de apertura del ejemplo. Se conserva durante la sesión. El alias es opcional y de uso local en la tarjeta del día. Por defecto se muestra Alex. No se lee un nombre de la cuenta, no se registra el alias en el diario ni se usa en la ruta del archivo.
- `src/lib/saveDietImage.ts` usa las dependencias existentes react-native-view-shot 5.1.0, expo-file-system y expo-sharing. Android elige carpeta, iOS ofrece la hoja del sistema para Guardar en Archivos y web inicia una descarga local. En móvil se libera la captura temporal al terminar. Solo se confirma guardado si termina la escritura en Android. No hay subida automática.

## Evidencia

| Estado | Alcance | Evidencia |
|---|---|---|
| PASA | Lectura del menú como texto, alias, cambio de año, doble toque, ocultación de números y fallo de guardado | 2 pruebas nuevas en `src/components/__tests__/DietImage.test.tsx` |
| PASA | Escritura en carpeta elegida, cancelación, error de permisos, escritura incompleta, liberación temporal y entrega a iOS | 5 pruebas nuevas en `src/lib/__tests__/saveDietImage.test.ts` con captura y sistema de archivos simulados |
| PASA | Recorrido de entrada, elegibilidad, navegación e idiomas, calendario y comprobación de traducciones | 16 pruebas existentes en plan21Preview, preview21 e i18nUsage |
| PASA | Tipos y lint de los archivos de código de esta fase | `tsc --noEmit` y ESLint focal con salida 0 |
| NO PROBADO | PNG real, fidelidad y legibilidad en equipos físicos, descarga web e iOS, lector de pantalla y paquete de tienda | No se instalaron estas modificaciones en los equipos de Fases 1 a 3. Pendientes capturas y revisión visual sobre los bytes exportados. |

## Repetición física pendiente

1. En una instalación QA de esta fase, abrir Plan completo → requisitos → ejemplo de 21 días. Completar el cuestionario con datos ficticios. Elegir la semana 3, día 21 y Dieta.
2. Escribir un alias ficticio, pulsar «Descargar mi dieta» y cancelar el selector. Repetir y elegir una carpeta de prueba. PASA si la cancelación no indica éxito y la segunda acción produce un PNG legible sin controles, con día y fecha correctos.
3. Comparar todas las comidas, horarios, cantidades, totales y aviso de ejemplo con el texto visible. Verificar la última fila en el archivo completo. Cambiar a tema oscuro, letra Muy grande y escala del sistema 2,0. FALLA ante recortes, pérdida de contraste o elementos montados.
4. Activar ocultación de cifras y repetir. Comprobar ausencia de energía y macros, y lectura de la información equivalente con TalkBack. Restaurar los ajustes. Adjuntar por equipo versión, SHA-256 de APK y PNG sintético, dimensiones, tema y tamaño de letra. No adjuntar datos personales.
