# QA encargo 59: galería del emulador (candidata-22)

**Qué se revisó:** 280 capturas (70 pantallas × 4 combinaciones: claro/oscuro × Normal/Muy grande), 751 PNG convertidos a JPG de 540 px (calidad 65) en `galeria/`. Revisé a mano 26 capturas en 3 planchas (setA, setB, setC) y los `.txt` de texto de las 280 capturas. El resto de las capturas no se ha mirado una a una.

**Lo más grave primero:**
1. **Palabras partidas en Muy grande, SIGUE:** «Sancoc / ho» y «Carbohidra / tos» en Comparar (oscuro MG). La etiqueta «Carbohidratos» en Metas sale muy pequeña en MG.
2. **Rutina en curso (MG):** la captura muestra «Esta rutina ya no existe». Es el id de prueba, no el estado de la rutina de la galería 55, así que **no se puede comparar** con «Anterio / r» de la 55.
3. **«Algo salió mal»: no aparece** en ninguna de las 280 capturas. En la 55 salía una vez en Planes/premium y en Arma tu plato. **ARREGLADO** en esta galería (un solo barrido, no prueba de repetición).
4. **Texto «No disponible»:** aparece en premium, chat y not-found. Son textos de diseño («No disponible en esta versión», «Chat no disponible», «Esta pantalla no existe»). No son fallos.
5. **Pantallas sin «Atrás»:** 86 capturas no tienen la palabra «Atrás» en el texto. La mayoría son pantallas raíz (Inicio, Hoy, Entrenar, Ajustes, Coach, Progreso). Las subpantallas que revisé en planchas («Crear alimento», «Peso», «Perfil», «Macros») sí tienen «Atrás». No lo tomo como fallo, pero conviene confirmar el resto.

## Comparación con la galería 55 (candidata-21)

| Problema de la 55 | Estado en la 59 | Detalle |
|---|---|---|
| Palabras partidas MG en Comparar («Sancoc ho», «Carbohidra tos») | SIGUE | Visto en `compare_oscuro_muygrande` |
| Etiqueta «Carbohidratos» en Metas MG | SIGUE | Sale muy pequeña (`goals_oscuro_muygrande`) |
| «Desayun o / Almuerz o / Merienda s» (Proteína por comida, MG) | ARREGLADO en lo visible | El título y las filas se ven bien en `protein-split_oscuro_muygrande` |
| «Anterio r / Siguien te» (Rutina en curso, MG) | NO VERIFICADO | La captura muestra «Esta rutina ya no existe» |
| «Reducir movimi ento», «telé fono» (Ajustes, MG) | ARREGLADO en lo visible | En `ajustes_oscuro_muygrande` no hay cortes; el pie no se ve en la captura |
| «(ha mburguesa» (Qué como ahora, MG) | No visible | No aparece en la parte capturada |
| «07: 00» (Recordatorios, MG) | ARREGLADO en lo visible | `reminders_oscuro_muygrande` |
| «Carbohidrato s» (Crear alimento, Normal) | NO VERIFICADO | La captura de Normal no llega a esa etiqueta |
| «Algo salió mal» en Planes/premium y Arma tu plato | ARREGLADO | Ninguna captura lo muestra |
| Barra inferior MG solo íconos | IGUAL | `inicio_oscuro_muygrande`, `hoy_oscuro_muygrande` |
| Plural «1 registro» | IGUAL | `weight_claro_normal` |
| «Estatura» vs «Altura» en Perfil y Macros | NO VERIFICADO en esta galería | No se ven ambas pantallas en las planchas |
| Pie largo de fuentes en Ajustes | NO VERIFICADO | Está fuera de la parte capturada |

## Otros detalles
- `exercise?id=barbell-glute-bridge` dice «no está en la lista» y `exercises` dice «no está disponible en esta versión». Igual que en la 55.
- `not-found` muestra su pantalla de error a propósito, con «Atrás» e «Ir a Inicio».
- Los reintentos «COLD_NODISPONIBLE» del log de 59 son falsos positivos del script: buscan «No disponible» y lo encuentran en textos de diseño. Por eso `nodisp.log` no es una lista de fallos.

## Entregables
- JPG: `galeria/` (751 archivos, 27,57 MiB con calidad 65).
- Planchas: `planchas/setA_mg_oscuro.png`, `planchas/setB_normal_claro.png`, `planchas/setC_mg_tabs.png`.
- Nota: `tojpg59.ps1` deja calidad 72 y pesa 30,14 MiB, por encima del límite de 30 MB. Lo volví a generar con calidad 65 desde una copia del script en el scratchpad. El script original no se tocó.
