# Atlas 3D · prueba de integración

Entrenar usa el atlas WebGL como mapa principal en iOS/Android. El modelo rota y tiene zoom; al tocar una zona, el resultado alimenta la biblioteca nativa de ejercicios. La lista por nombre permite usar los mismos filtros con lectores de pantalla o si el dispositivo no puede renderizar el atlas. La web conserva los filtros por nombre; esta integración es móvil.

El componente WebView recibe un documento HTML autocontenido, sin solicitudes externas. El módulo `atlas3d.html.ts` contiene el documento generado (incluidas las geometrías comprimidas); se puede exportar a HTML leyendo `atlasHtml`. Base del activo: candidata visual Come Feliz del 24 de noviembre, 37 mallas externas / 345676 triángulos. Conviene medir tiempo de carga y memoria de este primer empaquetado en dispositivos reales antes de optimizar o distribuir.

Modelo adaptado de [open-anatomy-3d](https://github.com/MervinR07/open-anatomy-3d/blob/main/ATTRIBUTION.md). BodyParts3D © The Database Center for Life Science, licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Se conservó el subconjunto muscular externo; material y fibras ilustrativas, cubierta neutra y vestuario ajustados para Come Feliz. El archivo no contiene datos de clientes.

## Para revisar
1. En una compilación instalada de prueba, activar modo avión antes de abrir **Entrenar**. Verificar carga, giro, zoom y ángulos extremos.
2. Tocar el límite entre deltoides y pecho en ambos lados, comprobar selecciones distintas y las listas correctas. Abrir un ejercicio y volver sin perder el filtro.
3. Repetir en español/inglés y probar controles y el selector accesible. Registrar dispositivo, versión, carga y fluidez.
4. Comparar contra el [estándar visual y funcional](ATLAS_3D_ESTANDAR_Y_EVALUACION.md).

En la vista independiente se verificó Chrome de escritorio con toque emulado a 390 px. El adaptador se comprobó con TypeScript de forma aislada (React Native 0.86.3 y WebView 13.16.1); el manifiesto y lockfile pasaron npm ci en modo dry-run, no en una compilación móvil. No hay aprobación de publicación ni pruebas reportadas en iPhone/Android físicos. El flujo presente filtra ejercicios y abre su ficha de registro; no añade una función nueva de rutina.
