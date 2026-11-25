# Estado exacto de medios pendientes de importar

Corte: 25 de noviembre de 2026. No equivale a integración ni aprobación técnica.

## En la rama `chatgpt/visual`

- 15 SVG reutilizables confirmados:
  - `assets/ui/h2-h3/vectors/{water-meter,add,diary,scanner,more}.svg`
  - `assets/ui/h5/vectors/{weekly-calories,progress-trend}.svg`
  - `assets/ui/h6/vectors/{service,plan,chat,empty}.svg`
  - `assets/ui/h8/vectors/{profile,privacy,permissions,diagnostic}.svg`
- Manifiesto del piloto: `assets/ui/h4/piloto-video-bajo-costo-01.md`.
- Manifiesto de whey: `assets/ui/h3/reemplazo-b-whey.md`.
- Whey corregida importada en `assets/food-photos/{webp,thumbs}/b-whey.webp`.
- Tanda H3 04 importada en ambos tamaños: `b-pan-integral`, `b-pan-blanco`, `b-yogur-natural` y `b-queso-cheddar`.

## Solo como medios Higgsfield; todavía no están en Git

- Video final sin audio `puente-con-mancuerna`: media `b25d83a6-57aa-4ec1-85bb-9e1d204a5a31`.
- La whey 1024, media `6580be2d-8c9a-496d-89cf-8dda6b89fc19`, ya fue importada.
- La whey 384, media `9f39a02d-1426-4341-96ff-4ebc10e20b38`, ya fue importada.

Las rutas Git de whey ya contienen los binarios corregidos. El MP4 del piloto sigue fuera de Git y pendiente de aprobación técnica.

## Tanda H3 04 interrumpida

La instrucción de no consumir más créditos llegó mientras el envío estaba activo. No se reintentó nada.

| ID | Estado | Job |
|---|---|---|
| `b-salchicha` | Rechazada por 503 antes de crear job | — |
| `b-pan-integral` | Revisada e importada @1024/@384 | `8658e92f-9ecf-41b3-806b-aaf12d2f2b8a` |
| `b-pan-blanco` | Revisada e importada @1024/@384 | `0bfdb92f-d793-4bfe-bddc-26753be464f2` |
| `b-yogur-natural` | Revisada e importada @1024/@384 | `c0d09fee-098d-42c6-a32f-dd3a1885d36c` |
| `b-yogur-griego` | Rechazada por 503 antes de crear job | — |
| `b-queso-cheddar` | Revisada e importada @1024/@384 | `1b074c64-f2d0-4707-9a54-27d3a4a81b71` |

Saldo: 101.6 → 94.1 créditos. Consumo confirmado por diferencia: 7.5 créditos = piloto 3.75 + whey 0.75 + cuatro imágenes H3 3.0. No se lanzó ningún otro trabajo. El agua rechazado sigue fuera.
