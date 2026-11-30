# QA — Bloque G

Fecha: 2026-11-30.  
Dictamen: **PASS estático como paquete candidato**, incluida la corrección responsiva a 320. No equivale a prueba nativa.

## G1

| Control | Resultado | Evidencia |
|---|---|---|
| Claro 390 | PASS | 780 × 1688 RGB = 390 × 844 @2x |
| Oscuro 390 | PASS | 780 × 1688 RGB = 390 × 844 @2x |
| Claro 320 | PASS | 640 × 1400 RGB = 320 × 700 @2x |
| Oscuro 320 | PASS | 640 × 1400 RGB = 320 × 700 @2x |
| Inicio/paridad | PASS | Los cuatro exportes comienzan en y=0 con foto, marca y perfil; claro y oscuro conservan el mismo contenido. |
| Navegación | PASS | Macros, Ejercicios, Registrar, Planes y Coach; Macros activo y Registrar central. |
| Datos ilustrativos | PASS | Chip visible en los cuatro exportes; 1,120/2,000/880 kcal y tres macros completos. |
| Reflujo 320 | PASS | Sin recorte de chip, cifras o barras. `Ejercicios` refluye dentro de su columna; no solapa otras pestañas. |
| Texto mínimo | PASS de código | Texto funcional y navegación en 16 px o más a 390 y 320. |
| Objetivos | PASS de especificación | Perfil, selector, detalle y pestañas conservan 48 px o más. |
| Editable | PASS | HTML/CSS + SVG; los PNG son solo referencia. |
| Movimiento reducido | PASS de código | Regla `prefers-reduced-motion` presente. |

## G2

| Control | Resultado | Evidencia |
|---|---|---|
| Máster | PASS | 1536 × 1024 RGB |
| Horizontal | PASS | 1200 × 800 RGB; conserva plato y contexto. |
| Cuadrado | PASS | 800 × 800 RGB; conserva los cuatro alimentos. |
| Realismo/materiales | PASS visual | Granos, habichuelas, pollo, aguacate, cerámica, lino y mesa diferenciables. |
| Marcas/texto | PASS visual | No se observan marcas, texto ni marca de agua. |

## Triple revisión

1. Técnica: dimensiones, nombres, reproducción y SHA-256.
2. Visual: claro/oscuro, 390/320, cortes, jerarquía y alimento.
3. Trazabilidad: fuente G2, derivados, navegación y hashes.

## Límites

- No se probó en iOS/Android físico ni con escalado de texto nativo superior a 100 %.
- El PASS de 320 corresponde a Chrome local y bytes finales, no a una integración.
- No se validaron cálculos; los valores son ejemplos rotulados.
- No hubo integración, merge, commit ni publicación.
