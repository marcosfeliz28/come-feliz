# Encargo 19 — V2 privada de contraste

Estado: **candidatos privados, no integrados y no aprobados por Marcos**. Esta carpeta conserva la V1 en su ruta original y no la sustituye.

## Objetivo y resultado del autor

La V2 aumenta la separación visual al tamaño efectivo de uso sin regenerar ni estirar los objetos. Los cambios son ajustes locales reproducibles de planos, luz y color sobre los cuatro másteres exactos.

| Pieza | Fondo y escala examinada | Dictamen del autor | Evidencia concreta |
|---|---|---|---|
| Crear alimento | marrón Android y `#10201B`, 44 dp | CANDIDATO | portada y lomo más claros; lápiz y cinta intactos; objeto completo |
| Crear receta | crema, 44 dp | CANDIDATO | portada y páginas más cálidas; contorno más separado; alfa limpio |
| Semáforo | `#10201B`, 56 dp | CANDIDATO | carcasa y base más abiertas; proporción natural preservada |
| Semáforo | `#10201B`, 44 dp | **PENDIENTE** | el recorte ya ocupa 40 px de alto con solo 2 px de margen vertical; su ancho visible sigue siendo 22 px por la proporción real. No puede ensancharse más sin estirar o cortar el objeto |
| Diagnóstico técnico | `#10201B`, 56 dp | CANDIDATO | carcasa y bisel se separan mejor; pantalla, check y botón intactos |

No se declara contraste AA: son objetos texturados y el dictamen se basa en inspección a escala real, no en promedios de luminancia.

## Trazabilidad

- Fuentes: copias byte por byte de los cuatro másteres registrados en la V1.
- `MANIFEST.json`: origen, SHA-256, dimensiones, modo, peso y salidas.
- `SHA256SUMS.txt`: huellas de las 17 salidas.
- `build_v2.py`: ajuste reproducible y lámina comparativa.
- Lámina: `LAMINA-ENCARGO19-CONTRASTE-V2-ANTES-DESPUES.png`.
- Dictámenes trazables: `QA.md`.

## Verificación técnica del autor

- PNG RGBA para todos los activos; lámina RGB únicamente para revisión.
- Ningún candidato toca los bordes del lienzo con alfa >= 8.
- Márgenes alfa >= 8 a 44 px:
  - Crear alimento: 7/5/7/6 px.
  - Crear receta: 7/3/7/4 px.
  - Semáforo: 11/2/11/2 px.
- Márgenes alfa >= 8 a 56 px:
  - Semáforo: 14/3/14/3 px.
  - Diagnóstico: 4/6/4/6 px.
- La lámina compara antes y V2 al mismo tamaño efectivo y añade zoom solo como inspección secundaria.

## Límites

- No se cambió código ni se sustituyeron recursos instalados.
- No hay prueba en app o teléfono.
- No se usaron créditos externos.
- D1 no se tocó. H3 no usa derivados antiguos.
- Semáforo a 44 dp queda pendiente; la alternativa honesta es conservar 56 dp o revisar el contenedor en implementación, nunca deformar el objeto desde diseño.

## Resultado de la revisión independiente

- **PASS editorial y técnico de archivo:** Crear alimento 44, Crear receta 44 con rótulo, Semáforo 56 y Diagnóstico 56.
- **PENDIENTE:** Semáforo 44. El archivo es técnicamente válido, pero la base y los planos quedan demasiado estrechos para el nivel editorial solicitado.
- Tras la primera revisión, Crear receta se corrigió y se volvió a revisar sobre los bytes finales; no heredó el PASS anterior.
