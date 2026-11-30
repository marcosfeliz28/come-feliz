# Ficha final A–C

Fecha: 2026-11-30.  
Alcance: archivos candidatos; no acredita integración, app ni teléfono.

## A — objetos P-PC14

| Pieza | Claro SHA-256 | Oscuro SHA-256 | Estado |
|---|---|---|---|
| A1 Tu mes | `F37F2C80921949B1DBF7EFAC36E4A9C05653FBCA4E335EBE5EB24FE4DDDEB20B` | `34DB87AF5087466521082B1B74E4D7D1B939C45A02C4F7D3219E2BCAB5FCEB23` | PASS de archivo |
| A2 Semáforo | `7938672C198DFA69539581577CA910C32D98895B9F6A05E494CE7F26A0B59B78` | `A40251C49841C772077B7A689003211D45541C1B69C778DC3A31EB05D86AF528` | PASS de archivo |
| A3 Diagnóstico | `A687E66D15BB5F2D448A068030A3F5272D243F92D694FF997FE6518D640C00F7` | `A5016E59DDD18876BA951434D0272AD84C8596BC993D462D279341761DAD8869` | PASS de archivo |
| A4 Fósforo opcional | `4E8A888116922555437E0213ECD83A14DB013E3D0F9406CCA6556DEA1A90F222` | no entregado | PASS claro; oscuro excluido |

Los másteres claros conservan el objeto y la sombra del aprobado. A1–A3 oscuros usan el RGB aprobado sin cambios y una nueva máscara alfa local para retirar el piso crema. A4 oscuro quedó fuera del candidato porque no alcanzó el estándar editorial; no debe integrarse aunque existan bytes históricos en el entorno de trabajo.

## B — contraste del logo C

- Máster exacto aprobado: `logo-C-exacto-1024.png`.
- SHA-256: `92CE380BE74B0DFD07F9CFECF9D29A6F968A276F6E53F068E931DDDD05AFB021`.
- `aplicacion-light-1024.png` y `aplicacion-dark-1024.png` muestran la misma geometría, sin regeneración del símbolo.
- Las aplicaciones de contraste son referencias de uso; no sustituyen el máster.

## C — capas de animación

| Archivo | SHA-256 |
|---|---|
| `00-logo-C-exacto-1024.png` | `92CE380BE74B0DFD07F9CFECF9D29A6F968A276F6E53F068E931DDDD05AFB021` |
| `01-C-sola-1024.png` | `1B5A63966CC3E2D59CE1BAEBCEF3AA5883CD388907E2F7F3E77792A7B578ACF9` |
| `02-F-sola-1024.png` | `A7CE0B77590009B197D437C97B90AF7B571BA5EC825A0DE6D48158211116509D` |
| `03-sombra-1024.png` | `5997F0534AF1F818ED69E92C069BB39448F53C91697AFD6AB43BCCE130BF10BF` |
| `04-brillo-1024.png` | `DE631465FED0DEF534BDF3111F93EC8D2C415B6FFBF5927509D2FB323A4B66B2` |
| `05-control-recompuesto-1024.png` | `92CE380BE74B0DFD07F9CFECF9D29A6F968A276F6E53F068E931DDDD05AFB021` |

El control recompuesto coincide byte por byte con el máster. La animación respeta la especificación de duración máxima y la alternativa sin movimiento de `SPEC-MOVIMIENTO-LOGO-C.md`.

## Revisiones

- Revisión de autor: PASS dentro del alcance descrito.
- Revisión editorial independiente: `QA-EDITORIAL-INDEPENDIENTE.md`.
- Revisión de producto independiente: `QA-PRODUCTO-INDEPENDIENTE.md`.
- A4 oscuro: expresamente NO ENTREGADO.
