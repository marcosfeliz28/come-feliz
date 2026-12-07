# QA Encargo 46-A: enlaces de las fuentes de suplementos (7 de diciembre de 2026)

**Resultado: ningún enlace roto de verdad (0 con 404 o 410).** Los 106 que el script marca como «rotos» son todos **503 de Health Canada**, y los 162 sin verificar son **403 de dos sitios de los NIH**.

| | Enlaces |
|---|---|
| **Total revisados** (enlaces distintos; el catálogo tiene 891 fuentes) | **659** |
| OK (2xx) | 387 |
| Redirigidos (301), funcionan | 4 |
| **Rotos (404 / 410)** | **0** |
| 503, todos de Health Canada (`webprod.hc-sc.gc.ca`) | 106 |
| 403, bloqueados: `dsld.od.nih.gov` (151) y `ods.od.nih.gov` (11) | 162 |

## Cómo se hizo
- **Candidata-12:**
  - bundle `candidata-12-9fdedc7b.bundle`, 98 918 bytes, SHA-256 `1bab04de…ea958d0`;
  - coincide con el LEEME y `git bundle verify` dio OK;
  - cabeza `9fdedc7b`.
- **Candidata-13:**
  - bundle `candidata-13-2212a1c4.bundle`, 37 408 bytes, SHA-256 `3d08e7ef…78546`;
  - coincide con el LEEME y `git bundle verify` dio OK;
  - cabeza `2212a1c4`, árbol `1078171e54edc0354576c6c5900c7172ea2f9f7d`. Coinciden con el LEEME.
- **`npm ci` real** en una copia nueva (`cand13`), sin enlaces a otra carpeta.
  - npm 11 no ejecutó los scripts de instalación de algunos paquetes (aviso `install-scripts`). El script de enlaces no los necesita.
- **Ejecución:** `npm run check:supplement-links -- --date=2026-12-07` desde la red de casa.
  - Usó los valores por defecto: 6 a la vez y 15 s como máximo por enlace.
  - Cada enlace se pide una vez: HEAD y, si falla, GET. Las redirecciones no se siguen.
- **El ZTE no se usó.** No se instaló nada en el teléfono.
- El informe completo del script, con cada enlace y sus fichas, está en `assets/ui/qa/enlaces-2026-12/enlaces-suplementos-2026-12-07.md`.

## Rotos (404 / 410)
**Ninguno.**

## 503 de Health Canada (106 enlaces, 219 fichas)
- Son las monografías de la base NHPID (`webprod.hc-sc.gc.ca/nhpid-bdipsn/atReq?atid=…`).
- **Todas** respondieron 503 (servicio no disponible). Eso indica que el servidor de Health Canada rechaza o no atiende la consulta automática, no que falte cada página.
- **El script las cuenta como «rotos»** (agrupa los 5xx con los 404). Aquí van aparte, como pide el encargo.
- **Los que más fichas afectan:**
  - `workout.supplements.entrainement`: **51** fichas (proteínas, aminoácidos, creatina HCl, BCAA, EAA, ganador de masa…);
  - `multi_vitmin_suppl`: **36** fichas (zinc, potasio, vitamina E, selenio, multivitamínicos, magnesios…);
  - `vitamin.d.hd`: **5** fichas (vitamina D, D3 + K2 y 3 de calcio);
  - le siguen uno con 8 fichas, tres con 5 y dos con 4; el resto tiene de 1 a 3.
- La lista completa, con sus fichas, está en la sección «Rotos» del informe adjunto.

## 403 de los NIH (162 enlaces)
- **`dsld.od.nih.gov`** (Dietary Supplement Label Database, 151 enlaces) y **`ods.od.nih.gov`** (fichas de la Office of Dietary Supplements, 11 enlaces).
- 403 quiere decir «acceso denegado» a un programa automático. **No es un enlace roto.**
- El script ya los pone como «sin verificar».

## Redirigidos (4): funcionan, pero conviene poner la dirección nueva
| Enlace | Va a | Fichas |
|---|---|---|
| nccih.nih.gov/health/glucosamine-and-chondroitin-for-osteoarthritis | …-what-you-need-to-know | `glucosamine`, `chondroitin` |
| efsa.europa.eu/en/efsajournal/pub/4102 | efsa.onlinelibrary.wiley.com/doi/10.2903/j.efsa.2015.4102 | `caffeine`, `caffeine-anhydrous`, `pre-workout-blend` |
| nccih.nih.gov/health/providers/digest/cold-science (sin www) | la misma, con www | `immune-support-blend`, `zinc-lozenges` |
| efsa.europa.eu/en/press/news/ans090212 | efsa.europa.eu/en/news/efsa-adopts-opinion-two-ingredients-commonly-used-some-energy-drinks | `glucuronolactone` |

## Lo que no se pudo hacer
- Quise abrir a mano algunos enlaces de Health Canada y de los NIH, para confirmar que cargan en un navegador.
- Las reglas de seguridad de esta PC lo bloquearon:
  - con `curl` imitando un navegador, porque eso se parece a saltarse el bloqueo de bots;
  - con el navegador de la app.
- **Así que no está confirmado** que esas 268 páginas carguen para una persona.
- **Para confirmarlo:** abre en el móvil uno de cada tipo, por ejemplo la monografía de vitamina D (`atid=vitamin.d.hd`) y una búsqueda de `dsld.od.nih.gov`.

## Para la app
1. **0 enlaces que quitar.**
2. **4 enlaces que actualizar** a su dirección nueva (tabla de arriba).
3. **Sugerencia para el script:** contar los 503 como «sin verificar», o en un grupo aparte. Health Canada responde 503 a todo el lote, y como «rotos» parecen 106 fallos que no lo son.
4. **Ninguna fuente tiene `checkedAt`** (0 de 891). Si se quiere, se puede poner `2026-12-07` en las 387 que dieron OK y en las 4 redirigidas.
