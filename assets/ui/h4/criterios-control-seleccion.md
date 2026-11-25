# H4 · Control de estados de selección

Esta lámina no entrega ni afirma un modelo 3D nuevo. Define el contrato visual reutilizable para la base neutra futura y el mapa 2D.

## Estados

- **Libre:** rotar o desplazar no cambia selección.
- **Pulsada:** respuesta temporal al contacto; terracota más contorno.
- **Seleccionada:** verde, contorno, etiqueta ES/EN e ID; abre ejercicios del mismo ID.
- **Sin coincidencias:** conserva la zona, no inventa ejercicios y ofrece zona simple o limpiar.
- **Respaldo 2D:** mismo ID y acción; contorno discontinuo además del color.

## IDs cotejados con `src/lib/muscles.ts`

`deltoids`, `pectorals`, `biceps`, `triceps`, `forearms`, `abs`, `obliques`, `lats`, `lowerBack`, `glutes`, `quads`, `hamstrings`, `calves`.

## Integración/QA para Claude

- Rotar no selecciona; tocar y soltar sí.
- Un solo ID seleccionado a la vez.
- ES/EN y zona simple salen del catálogo, no del SVG.
- Probar WebView no disponible, sin ejercicios, texto ampliado y lector de pantalla.
- La figura incluida es un esquema de estados, no anatomía final ni diagnóstico.
