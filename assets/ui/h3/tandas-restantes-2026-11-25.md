# H3 · Producción de alimentos restantes

Inicio: 2026-11-25. Fuente de verdad: `docs/FOTOS_COMIDA_ESTADO.md` de la rama de Claude.

Reglas: una imagen por ID, Higgsfield `gpt_image_2_6`, 1:1, sin reintentos automáticos; WebP RGB 1024 y miniatura 384; revisión visual antes de importar.

## Lote A · seis básicos

Coste: 4.5 créditos.

| ID | Job | 1024 B | 384 B | QA |
|---|---|---:|---:|---|
| `b-queso-amarillo` | `50ca0afb-6b36-4c84-9f78-f3c842adb8b5` | 68,002 | 9,634 | tres lonjas, plato crema |
| `b-mantequilla` | `e9dd5767-114c-44b4-8ebd-79f403bedce8` | 55,734 | 8,794 | bloque y dos porciones |
| `b-mayonesa` | `99fda8da-6b54-4da8-b41c-201084c9e8f3` | 71,100 | 9,834 | emulsión clara, bol |
| `b-mantequilla-mani` | `fb7185a6-155e-46be-8a38-1bae9daf50be` | 109,476 | 14,310 | textura de maní, bol |
| `b-ketchup` | `3ec974be-62a5-444c-9b80-7857e828e0cf` | 101,714 | 13,960 | salsa roja, bol |
| `b-azucar` | `03107b8a-b384-427c-98f5-afc68dc22496` | 89,192 | 11,182 | cristales blancos, bol |

Todos: fondo bosque/crema, luz lateral, sin texto, envase, marca ni marca de agua. Pendiente: registro y prueba de Claude.

## Lote B · seis alimentos

Coste: 4.5 créditos. `b-chocolate-leche` permaneció en cola varios minutos; se esperó el mismo job y no se duplicó.

| ID | Job | 1024 B | 384 B | QA |
|---|---|---:|---:|---|
| `b-miel` | `a12e946b-daa2-4362-b6df-c79e67d61a72` | 81,878 | 11,110 | miel ámbar en bol |
| `b-chocolate-leche` | `c521fb5f-eb04-46de-8a9a-faf776ae17bf` | 106,334 | 12,102 | barra sin marca, cortes reales |
| `b-galletas-dulces` | `61b74435-4cd8-44a3-af5c-c2127209c46d` | 139,346 | 15,102 | cinco galletas redondas |
| `b-helado-vainilla` | `c22829df-e3c3-4ed6-84b6-d56d2d731939` | 81,980 | 12,060 | dos bolas, textura de pala |
| `b-galletas-soda` | `49d4dce4-707d-4c89-9d11-722ecdaa729f` | 114,060 | 16,626 | seis crackers perforados |
| `b-mani` | `e12f7c4f-7c2d-47f9-bcfa-01b3644de0df` | 129,102 | 18,234 | maní tostado sin cáscara |

Todos pasaron revisión visual 1024 y hoja de contactos. Pendiente: registro y prueba de Claude.

## Lote C · seis alimentos

Coste: 4.5 créditos. El job inicial de `b-tomate` falló terminalmente; se hizo un único reintento con prompt simplificado y terminó correctamente.

| ID | Job | 1024 B | 384 B | QA |
|---|---|---:|---:|---|
| `b-almendras` | `6fe97762-edde-4c1e-888a-981c6c52ec5a` | 145,424 | 18,450 | almendras enteras |
| `b-papitas` | `b20bc1cc-207a-44f1-9bb0-13522cd2a5bf` | 121,132 | 14,330 | chips finos, sin bolsa |
| `b-papas-fritas` | `fec6bfbd-1b2e-4158-8eb2-cbb13baa01b4` | 108,148 | 16,018 | papas medianas, sin salsa |
| `b-pizza-queso` | `c001e8a6-4377-4bac-85ee-dd9964a31d62` | 149,774 | 18,712 | una porción de queso |
| `b-lechuga` | `7f09f8b1-80f4-4863-a629-f7346a251d1a` | 107,228 | 16,734 | cabeza de hojas verdes |
| `b-tomate` | `32a3678a-74bd-43b7-bf55-474c3be11fa4` | 129,042 | 16,372 | dos enteros y una mitad |

Todos pasaron revisión visual a 1024 y 384. Pendiente: registro y prueba de Claude.

## Lote G — cierre de frutas

Coste: 2.25 créditos, sin reintentos.

| ID | Job | 1024 B | 384 B | QA |
|---|---|---:|---:|---|
| `fr-aguacate` | `b972bc18-d780-42d6-b5b7-1e4c2438ff53` | 109,864 | 13,848 | entero, mitad y lonjas |
| `fr-guayaba` | `bfb39bce-f95b-4e9d-a0fe-4c83916ac5e1` | 117,938 | 13,236 | enteras y mitad rosada |
| `fr-nispero` | `8835731b-27b7-4a75-ada1-fc2a5e4c1f71` | 125,844 | 13,976 | enteros y mitad con semillas |

Los tres pasaron revisión visual: color y cortes naturales, fondo consistente, sin texto, envase, marca ni marca de agua.

## Verificación de cierre

- Fuente cotejada: los 45 IDs de `docs/FOTOS_COMIDA_ESTADO.md` en la rama de Claude.
- Archivos comprobados: 90/90 rutas presentes.
- Formato comprobado: 45 WebP RGB de 1024 x 1024 y 45 miniaturas WebP RGB de 384 x 384; 0 errores.
- `b-whey` también tiene reemplazo revisado en sus dos rutas, aunque no pertenece a la lista de 45 faltantes.
- La rama visual contiene los binarios; el registro de aplicación y la prueba en teléfono siguen correspondiendo a Claude.
- Saldo Higgsfield observado al cierre: 57.35 créditos. El lote G costó 2.25; el saldo global se registra como lectura real y no se atribuyen diferencias concurrentes sin recibo.

## Lote F · seis frutas

Coste: 4.5 créditos, sin reintentos. `fr-chinola` permaneció en cola; se conservó el mismo job hasta terminar.

| ID | Job | 1024 B | 384 B | QA |
|---|---|---:|---:|---|
| `fr-fresas` | `153d886e-e59d-4549-b19b-6bcad4979127` | 147,168 | 21,788 | siete fresas y mitad |
| `fr-chinola` | `7906fd6f-6e00-4eec-8b3d-8dc0832c5473` | 109,636 | 15,146 | pulpa y media fruta |
| `fr-guanabana` | `f0841878-e533-4ea0-a33e-fe9879950323` | 153,940 | 19,672 | entera y corte |
| `fr-zapote` | `f4fb1d13-c4ea-4197-bf0c-96346d09df62` | 169,214 | 19,566 | entero y mitad |
| `fr-limon` | `87c75e6b-f03e-478c-b786-0e1d52cb9f87` | 78,020 | 11,316 | jugo y media lima |
| `fr-coco` | `94a702fc-253a-4756-b157-a95a101f5d7e` | 72,244 | 10,634 | pulpa blanca y cáscara |

Todos pasaron revisión visual a 1024 y 384. Pendiente: registro y prueba de Claude.

## Lote E · vegetales y frutas

Coste: 4.5 créditos, sin reintentos.

| ID | Job | 1024 B | 384 B | QA |
|---|---|---:|---:|---|
| `b-vainitas` | `2ba7404c-abca-4c07-9277-0ce2cf1729f2` | 101,536 | 14,430 | vainitas hervidas |
| `b-maiz` | `3b684323-b547-40ff-8203-e7133ff97f5b` | 94,168 | 13,166 | mazorca en dos cortes |
| `fr-sandia` | `ccd04e11-f950-4a12-98ce-13969a6ab5be` | 107,404 | 12,968 | cuña y cubos |
| `fr-melon` | `e5559ef7-10e6-4195-acda-d55d01541fb7` | 85,380 | 11,162 | cuña y cubos |
| `fr-manzana` | `1133c8ca-caf5-4232-9d78-57d625bcd4ce` | 101,268 | 12,094 | entera y mitad |
| `fr-uvas` | `1924689b-f991-4ce9-b22b-0886c77b91a8` | 123,796 | 16,618 | racimo y unidades |

Todos pasaron revisión visual a 1024 y 384. Pendiente: registro y prueba de Claude.

## Lote D · seis vegetales

Coste: 4.5 créditos, sin reintentos.

| ID | Job | 1024 B | 384 B | QA |
|---|---|---:|---:|---|
| `b-pepino` | `fce1aa9b-d0f1-478e-a7c4-b17f253e9e9d` | 106,660 | 12,506 | entero y rodajas |
| `b-zanahoria` | `64de6cfc-10fa-4e30-9b52-d5f4e17681df` | 129,882 | 14,598 | tres enteras y rodajas |
| `b-brocoli` | `548b2fce-298b-4679-8098-e6d5a7ea2b6c` | 133,092 | 20,092 | floretes al vapor |
| `b-repollo` | `7e544ae2-4020-4aed-8205-689b2569c159` | 121,504 | 20,242 | mitad con capas visibles |
| `b-cebolla` | `0f96f96f-4e95-4042-b59b-48b8d02d6073` | 90,042 | 11,212 | entera y mitad |
| `b-aji` | `c9fc2e03-1d28-4004-88ef-600d25375b79` | 124,306 | 14,820 | entero y mitad |

Todos pasaron revisión visual a 1024 y 384. Pendiente: registro y prueba de Claude.
