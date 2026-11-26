# Aprobación visual · tipografía y pantallas v2

**Marcos:** «Perfecto! Continua!» tras ver la foto corregida de Dorsales, su comparación claro/oscuro y la galería de Progreso, Coach y navegación. Se registra la aprobación visual de las piezas 21–32 y la dirección tipográfica de `tipo-nav-v2/`. No equivale a prueba en teléfono ni aprobación del resto del lote de 40.

Los PNG de pantalla son referencias de diseño: texto, gráfica, controles e iconos siguen editables en `tipo-nav-v2/preview.html`, `pantallas-v2.html` y `iconos/`. Claude debe integrar los recursos sueltos y construir la interfaz en código, sin rasterizarla.

| Archivo | Uso | Dimensiones | SHA-256 | Blob Git |
|---|---|---:|---|---|
| [21-dorsales-hero-espalda.png](21-dorsales-hero-espalda.png) | Dorsales, foto independiente | 1536 × 1024 | `2a5e58a123a721b52990fd4ab4914bb5897b162bf3ffb53b92243d4abd85a5e4` | `7ba962447352b550df7484387f44944ba2d6ee12` |
| [22-oblicuos-hero-corto.png](22-oblicuos-hero-corto.png) | Oblicuos, plancha lateral corta | 1536 × 1024 | `7adc668b52606135d1d2201dd9ed56fa69d10efd7c61f920f28d4e9c6bf45cdc` | `6961451c346972bca08bb34fd12cd0eb9bb2d286` |
| [23-progreso-hero-rd.png](23-progreso-hero-rd.png) | Progreso, foto independiente | 1536 × 1024 | `f16513a6ddb003cca0b7960aeea925274b8b39454ff1f00b0d415b8a66638b62` | `6c3b344197086e98d05121d96ad8cd1fa60a9a86` |
| [24-coach-hero-consulta.png](24-coach-hero-consulta.png) | Coach, escena ilustrativa independiente | 1536 × 1024 | `0d13f1c177fd241b7b96b15661e55a2013d1d077de85d1ee06b62dc7083e0586` | `da1e1aa6aa8393aff3b22d1b1a3caa3d8fabdbe5` |
| [25-progreso-v2-claro.png](25-progreso-v2-claro.png) | Progreso claro, referencia de interfaz | 780 × 1688 | `b2749a32587b496d06736b3bfc638b328a6768bb827fd6d6eeadedf5da9234e0` | `1ea2383b92a5508212090b350ebc970e08486ac5` |
| [26-progreso-v2-oscuro.png](26-progreso-v2-oscuro.png) | Progreso oscuro, referencia de interfaz | 780 × 1688 | `3bac840e4c4ecbf4a29539cb1a74915ce9ab2ca929892cbbb5855fbcb39a0263` | `271cb91a982765c89448767ebb80cf122c7a7fda` |
| [27-coach-v2-claro.png](27-coach-v2-claro.png) | Coach claro, referencia de interfaz | 780 × 1688 | `143ff105ddae014199d691fa172cb3a18c8794de97faaddda3d896985f80131d` | `f2a52db54fbfd15eef304b13483d703990ac8384` |
| [28-coach-v2-oscuro.png](28-coach-v2-oscuro.png) | Coach oscuro, referencia de interfaz | 780 × 1688 | `e34814ea517b1dd4b2a71e7ab20ccdd18c3ba81403cb81ba115136ec8108067f` | `3e15a18904a81dca14bfe98cf5c343ba75102d8f` |
| [29-navegacion-v2-claro.png](29-navegacion-v2-claro.png) | Navegación claro, referencia de interfaz | 780 × 1688 | `29a2f2e36a0096660d5b287db419783c4d946195565648b2253473e6bff98b12` | `be426507862582ecc4444b540b13fb08074563b2` |
| [30-navegacion-v2-oscuro.png](30-navegacion-v2-oscuro.png) | Navegación oscuro, referencia de interfaz | 780 × 1688 | `a5c973f82590b9b0cb40505dbb1f43f816065189baba4b7e74c7b19e55c09c62` | `855caba591a4b350c83889d510c615f5f1f6ed00` |
| [31-dorsales-v2-claro.png](31-dorsales-v2-claro.png) | Dorsales claro, referencia de interfaz | 780 × 1688 | `63c5742f9c3d8c1c67c25c9273274ddfbaf4f8c32b4725392a4e14dcc94aa75e` | `717216eb34f4e306838b7a0e4768ae6d02c226af` |
| [32-dorsales-v2-oscuro.png](32-dorsales-v2-oscuro.png) | Dorsales oscuro, referencia de interfaz | 780 × 1688 | `8f4a7f025dcac2c2e600cf79620cbd554d5162c4f058bd2aa431e9dfa6439208` | `a18e689d3e8147cc6dd43c2ee2b255b0c9e158bb` |

## Límites para integración

- `lote-40/candidatas/34-dorsales-hero.png` fue rechazada por deformidad y nunca debe instalarse. La pieza 21 la reemplaza como foto suelta de Dorsales. El compuesto aprobado `16-dorsales.png` sigue intacto.
- Las anatomías candidatas 35 y 36 de Dorsales, y las demás piezas sueltas del lote de 40, no se aprueban con este «Perfecto». Se mostrarán por grupos de 5 a 10 para revisión de Marcos.
- La persona de `24-coach-hero-consulta.png` es ilustrativa y ficticia. La foto real de Marcos sigue pendiente; la pantalla lo indica.
- Claude debe comprobar recorte, contraste, nombres y estados en la app y en teléfono; las capturas aquí solo se probaron en Chrome 390 × 844 @2.

## Entrega

Rama `chatgpt/visual`. Las doce copias fueron comparadas byte por byte con sus originales. La bóveda de PC guarda las doce en `C:/Users/marco/ComeFelizDesignVault/approved/tipo-nav-v2-2026-11-26/` y el catálogo local marca los activos aprobados. No se modificó código de la app, no se generaron videos ni se gastaron créditos de Higgsfield.
