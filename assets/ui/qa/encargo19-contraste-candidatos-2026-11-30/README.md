# Encargo 19 — candidatos de contraste

Estado: **candidatos de archivo, no integrados**. No acreditan prueba nativa ni aprobación de Marcos.

## Alcance

Se conservaron los cuatro másteres exactos identificados por el informe Android del encargo 19. Los candidatos aplican únicamente un ajuste tonal local y un reencuadre dentro de un lienzo transparente de 1024 px; no regeneran geometría, no añaden halos ni incorporan fondos cuadrados.

| Pieza | Tema | Tamaño real verificado | Ajuste reversible |
|---|---|---:|---|
| Crear alimento | oscuro | 36 dp | apertura del verde y sombras profundas; cuaderno y lápiz intactos |
| Crear receta | claro | 36 dp | separación de la tapa crema respecto al botón crema |
| Semáforo | oscuro | 56 dp + control 44 dp | apertura del cuerpo verde; proporción vertical preservada |
| Diagnóstico técnico | oscuro | 56 dp | apertura del cuerpo verde; pantalla y botón intactos |

La lámina `LAMINA-ENCARGO19-CONTRASTE-ANTES-DESPUES.png` presenta antes/después a tamaño real y un zoom de inspección. El control de 44 dp es adicional; no reemplaza las medidas observadas en el código.

## Evidencia de origen

- `Crear alimento` y `Crear receta`: controles de 36 dp en `src/app/add.tsx`.
- `Semáforo` y `Diagnóstico técnico`: contenedor de 56 dp en `src/components/ui.tsx` y recursos temáticos de 168 px.
- Informe consultado: `assets/ui/qa/android-paquete-unico-2026-11-30/INFORME.md` de la rama de Claude, prueba Android de desarrollo en Oukitel C1.
- Hojas consultadas: `03-registrar.jpg` y `04-progreso-y-ajustes.jpg`.

## QA ejecutado

1. **Archivo:** todos los candidatos abren como PNG RGBA y conservan transparencia real.
2. **Escala:** inspección visual a 36, 44 y 56 px, según la pieza, en el fondo claro u oscuro afectado.
3. **Composición:** objeto completo, sin recorte de lápiz, marcador, base del semáforo o aparato de diagnóstico.
4. **Superficie:** sin halo añadido, sin fondo cuadrado y sin modificación de la silueta.
5. **Trazabilidad:** `MANIFEST.json` registra fuente, SHA-256, dimensiones, modo y peso; `SHA256SUMS.txt` registra cada salida.

### Revisión independiente

- **Editorial:** PASS de archivo para las cuatro piezas en la segunda ronda. La primera ronda retuvo Crear receta por residuo alfa y Semáforo por una selección tonal irregular; ambos defectos fueron corregidos y revisados nuevamente. A 36 px, Crear receta debe conservar el rótulo visible porque el relieve es deliberadamente sutil.
- **Producto/técnica:** PASS de archivo para las cuatro piezas. Hashes, dimensiones, alfa y márgenes coinciden con el manifiesto. Semáforo a 44 px deja 2 px de margen vertical y debe renderizarse con `contain`, nunca con recorte.
- La corrección final de Crear receta conserva exactamente todo el alfa original con valor >= 8; solo elimina el residuo sub-8 heredado del matte.

## Límites

- No se cambió código ni se sustituyó ningún recurso instalado.
- No se ejecutó la app ni se probó en teléfono; el cierre nativo debe hacerse después de una eventual aprobación e integración por Claude.
- D1 no se tocó. H3 no usa derivados antiguos.
- Coste: 0 créditos externos.

El proceso es reproducible mediante `build_candidates.py` mientras las fuentes verificadas estén disponibles en la ruta registrada.
