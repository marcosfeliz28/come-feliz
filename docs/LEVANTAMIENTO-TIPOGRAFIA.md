# Levantamiento tipográfico de Come Feliz (solo lectura)

Código: worktree `cand9`, commit `a1f81fc8`. No se editó, confirmó ni subió nada del repositorio. Exportación web en `tipografia/web`; capturas en `shots/` (primer pliegue) y `shots2/` (ventana alta de 2400 px, claro y oscuro); medidas en `measure.json` y `measure2.json`. Maqueta: `comparacion.html` y `comparacion-escala.png`.

**Aviso de entorno.** Al terminar, `git status` del worktree mostraba 38 archivos modificados que yo no toqué (empezó limpio). Otro proceso está editando ese worktree. Mis conteos coinciden con `git grep` sobre el commit `a1f81fc8`. Lo único que generé fue `.expo/` (ignorado por git).

## Límites de la medición

- Es la versión web de Expo: no hay escala de fuente del sistema, y la altura de línea y el render difieren de Android e iOS. Nada se verificó en teléfono.
- Hoy y Registrar se midieron con un perfil recién creado y sin comidas, así que no hay cifras reales de kcal ni de macros. Los números de ejemplo salen de la maqueta.
- Se hizo una pasada en oscuro a 390 dp. Los tamaños y pesos son idénticos a los de claro, así que las recomendaciones de modo oscuro son criterio de diseño, no medida.
- 1.438 de los 3.113 nodos de texto tienen `line-height: normal` (sin interlineado explícito); en nativo se comportarán distinto.
- La «Maqueta» no son los componentes reales: reproduce los tamaños de Normal en HTML con las fuentes de la app.

## 1. Inventario (commit `a1f81fc8`, sin pruebas)

### 1.1 Cómo se calculan los tamaños hoy

- `font.*` = `round(BASE_FONT × TEXT_SCALES)`.
- `edType()` y `sz()` = `round(ED_TYPE.size × 14/16)`, es decir 0,875. Por eso aparecen los 15 (17×0,875) y los 22 (25×0,875) en lugar de 14 y 20.
- Las dos familias de tamaños no coinciden: de ahí salen los grupos 14/15/16/18/19/22/25.
- `meta = small = body = 16` en base, es decir 14 en Normal. No hay jerarquía de tamaño entre cuerpo, secundario y metadato; solo se distingue por color y peso. Es una decisión del plan del 25 nov («texto mínimo 16 px en todo», `docs/PLAN_REDISENO_AUDITORIA.md` línea 10), no un descuido.

| Escala | font.body / small / meta | large | title | page | hero | edType body / label / button | screenTitle | cardTitle |
|---|---|---|---|---|---|---|---|---|
| Pequeña 0,8 | 13 | 14 | 18 | 22 | 29 | 14 / 13 / 13 | 41 | 20 |
| **Normal 0,9** | **14** | 16 | 20 | 25 | 32 | 15 / 14 / 14 | 45 | 22 |
| Grande 1,05 | 17 | 19 | 23 | 29 | 38 | 18 / 17 / 17 | 54 | 27 |
| Muy grande 1,2 | 19 | 22 | 26 | 34 | 43 | 20 / 19 / 19 | 61 | 30 |

### 1.2 Uso de tokens (código)

| Token | Usos | Token | Usos |
|---|---|---|---|
| `font.body` | 183 | `edType('body')` | 38 |
| `font.small` | 159 | `edType('label')` | 31 |
| `font.large` | 49 | `edType('button')` | 11 |
| `font.small + 1` | 21 | `edType('screenTitle')` | 10 |
| `font.title` | 12 | `edType('cardTitle')` | 10 |
| `font.meta` | 10 | `edType('note')` | 9 |
| `font.hero` | 5 | `edType('overline')` | 8 |
| `font.page` | 4 | `edType('brand')` | 5 |
| `font.title ±n` (+6 ×2, −2, +2) | 4 | `edType('sectionTitle')` | 4 |
| `font.hero` ±n (−4, +6, +20) | 3 | `edType('dataSecondary')` | 3 |
| `font.small + 2`, `font.page + 2`, `font.body + 1` | 1 cada uno | `edType('tab')` / `dataMain` / `metric` | 2 / 2 / 1 |
| `sz(16)` ×14, `sz(21)` ×2, `sz(17)` ×2, `sz(18)`, `sz(25)`, `sz(27)` | 22 | | |

- Pesos declarados: 700 ×245 (73 %), 600 ×58, 400 ×10, 800 ×7, 500 ×3. El 700 domina en todo.
- Interlineado literal: 23 (×14), 20 (×3), 22 (×2), 28 (×3) y otros sueltos. El resto se deriva (`size × 1,4 / 1,45 / 1,5`).
- `letterSpacing` literal: 20 valores distintos, entre −1,3 y +3 (1,4 ×4, −0,4 ×3, 1 ×3, …). No hay criterio común.
- `tabular-nums`: 30 usos.

### 1.3 Valores fijos fuera de tokens (42 `fontSize:` numéricos)

| Valor | N | Dónde (archivo:línea) | Comentario |
|---|---|---|---|
| 11 | 1 | `components/macros/MacrosAreaNav.tsx:43` | Pestañas Estimar / Resultado / Ayuda a 11 dp en 700. Es lo único bajo 12 dp. |
| 13 | 1 | `components/Sw15BodyMap.tsx:159` | Etiquetas del mapa corporal. No escala con el ajuste. |
| 14 | 1 | `components/chatView.tsx:167` | Horario del chat. |
| 16 | 15 | `chatView.tsx:148,165,187,234,241,310,330,353,428,450,471,481,488`; `BackPhotoRow.tsx:63`; `BodyMap.tsx:94` | El chat se dibuja a 16 en todas las escalas, mientras el resto está en 14. **No obedece al ajuste «Tamaño de letra».** |
| 17 | 4 | `chatView.tsx:130`; `BackPhotoRow.tsx:62`; `coachServicesEditorial.tsx:244`; `chatUnavailable.tsx:171` | Botones y filas fijas, sin escalar. |
| 18 | 1 | `app/workout-library.tsx:202` | Letra de sección. |
| 19 | 1 | `components/LockedCard.tsx:18` | |
| 24 | 2 | `macros/MacrosAdvanced.tsx:66`; `supplementsEditorial.tsx:230` | Glifos ◇ / › (iconos). |
| 25 | 2 | `BackPhotoRow.tsx:65`; `coachEditorial.tsx:55` | Un glifo y un nombre de coach. |
| 26 | 3 | `coachEditorial.tsx:52`; `chatView.tsx:235`; `coachServicesEditorial.tsx:101` | Iniciales, glifo y título. |
| 38 | 2 | `macros/MacrosAdvanced.tsx:90`; `MacrosSimple.tsx:219` | Kcal grande (700/800). |
| 48 | 2 | `GalaxyParts.tsx:51`; `app/onboarding.tsx:121` | Número hero de 48 dp. |
| 14·s, 13·s, 16·s, 28·s, 30·s, 32·s | 7 | `app/share.tsx:137-162` | Tarjeta para compartir (imagen): escalada a propósito; **no migrar**. |

- SVG: `charts.tsx` `AXIS_FONT = 16`, `dayLabelSize` 14–16, `progresoEditorial.tsx:171` 16, `chatUnavailable.tsx:57` 21. Los ejes de las gráficas están a 16 dp, **más grandes que el cuerpo (14)**. Es un resto de la regla de 16 y no escalan con el ajuste ni con el sistema.
- Otros usos con aritmética: `font.hero + 20` (`consistency.tsx`), `font.title + 6` (`what-to-eat.tsx`, `fasting.tsx`), `font.hero + 6` (`meal.tsx`).
- Barra inferior: etiquetas fijadas a 16 con `edType('tab')` y `TAB_SCALES` (14/16/18/21). **No se toca.**

## 2. Medición del render web (claro; 360, 390 y 1280)

### 2.1 Tamaños renderizados (nodos de texto, sin iconos)

| Pantalla | Tamaños dp (390, claro) | Observaciones |
|---|---|---|
| Inicio `/` | 14 ×12, 16 ×8, 18 ×7, 19–24 | Tarjetas de navegación a 18–19; buen aire. |
| Hoy `/today` | 14 ×37, 15 ×6, 22 ×7, 24 ×4, 25–27 | Cuerpo y secundario iguales (14). Sin comidas no se ve el caso denso. |
| Registrar `/log` | 15, 16, 22 ×4, 24 ×4, 45 | Título 45/43: ocupa ~60 dp con interlineado casi igual al cuerpo. |
| Macros `/macros` | 11 ×3, 14 ×29, 15, 22 ×9 | Único texto < 12 dp (pestañas de área, 11/700). |
| Entrenar `/training` | 14, 15, 16, 20, 22, 24, 30 | Etiquetas «Registrar entrenamiento» a 14/700; correcto. |
| Mapa `/workout-map` | 13 ×5, 14 ×17, 16, 22 | Etiquetas del atlas a 13/700 (fijas). |
| Ficha `/supplement?id=whey-protein` | 14, 15, 17, 22 (título serif), cuerpo 14 | En 1280 el cuerpo sale a ~106 caracteres por línea. |
| Chequeo `/checkin` | 14 ×15, 15 ×5, 20, 22, 24 | Sin hallazgos. |
| Ajustes `/settings` | 14 ×49, 15 ×19, 16 ×15, 18 ×11, 45 | Título 45 pegado al subtítulo 14/15. |
| Suplementos `/supplements` | 14 ×47, 18 ×21, 22 ×25, 32 | Lista de 500+ ingredientes: serif 18 (600) + línea de 14. Buen ritmo. |

Distribución global a 390 dp (claro): 14 dp ×346, 15 ×42, 16 ×44, 18 ×102, 22 ×29, 11 ×3, 13 ×5. Peso: 14 dp en 400 ×228, 500 ×34, 600 ×34, 700 ×50. La pasada oscura da la misma distribución.

### 2.2 Longitud de línea (caracteres por línea completa, párrafos de ≥2 líneas, cuerpo 13–16 dp, última línea excluida)

| Ancho | Línea completa mediana | p90 | Máxima | Detalle por pantalla (máx.) |
|---|---|---|---|---|
| 360 | 37 | 50 | 52 | Ajustes 52, Ficha 51, Suplementos 51 |
| 390 | 43 | 53 | 56 | Ficha 56, Chequeo 55, Ajustes 55 |
| **1280** | **99** | **109** | **109** | Ajustes 109, Ficha 106, Hoy 63 |

- Teléfono: 37–56 caracteres, dentro del rango cómodo de 35–60. No hay que tocar nada.
- Portátil: ~100 caracteres (columna de 680 dp con cuerpo 14) para texto corrido. Es el doble del límite cómodo (60–75). Es el problema real de legibilidad en laptop.

### 2.3 Truncamientos y problemas observados

- **Barra inferior en web (observado, nativo sin verificar).** A 360 y 390 dp las etiquetas se cortan: «Mac…», «Ejercic…», «Regist…», «Plan…», y la pestaña «Coach» queda semioculta bajo «Más» (capturas `shots/entrenar-360.png`, `entrenar-390.png`, `ajustes-390.png`). A 1280 solo se corta «M…». Las etiquetas van fijadas a 16/700; la barra no cambia sin aprobación del dueño (ver propuestas en 3.9).
- Jerarquía débil: caption = cuerpo = 14 (distinguidos solo por color). Los títulos serif sí marcan jerarquía (45/25/22), pero con interlineados ajustados: 22/23 (1,05) y 45/43 (0,96).
- Los títulos de pantalla de 45 dp consumen ~60–70 dp de alto con subtítulo pegado: es lo que más espacio vertical le quita a «que se vea más cosas en el celular».
- Sin truncamientos de contenido en las demás pantallas (los «trunc» de la barra eran los únicos).
- Texto bajo 12 dp: solo MacrosAreaNav (11). Texto bajo 14 dp: 13 en Sw15BodyMap y en la escala «Pequeña».
- Modo oscuro (390 dp): se lee bien; sin problemas de desbordamiento. El 700 en 14 dp se ve algo más denso que en claro.

## 3. Propuesta de sistema tipográfico

Todo lo marcado **[aprobación del dueño]** revierte una decisión documentada (plan del 25 nov: «mínimo 16»; tabla editorial V1 aprobada por Marcos el 28 nov). Más abajo se ofrece una variante conservadora.

### 3.1 Principios

1. Mantener cuerpo 14 en Normal. Marcos pidió letra más pequeña («la letra está muy grande», 1 dic) y 14 dp es el cuerpo estándar de Material; iOS usa 17 pt, pero con otra densidad.
2. Más jerarquía con **menos** tamaños: pasar de ~14 valores sueltos (11–48) a 9 escalones.
3. Escalera: **12 · 13 · 14 · 16 · 20 · 24 · 29 · 35 · 42**. Pasos pequeños tipo Material por abajo; desde 16 sube ≈1,2×. Es una escala «aprox. 1,2», no un 1,2 puro. Los redondeos actuales 15/17/18/19/21/22/25/27 se encajan en estos escalones.
4. Los pesos bajan de 700 a 600 para énfasis de UI (700 solo para h1, display y números grandes).
5. El interlineado se fija por rol (≈1,4–1,45 para cuerpo, ≥1,2 para títulos); los títulos de una línea nunca bajan de 1,1 (hoy 22/23 = 1,05).

### 3.2 Roles (Normal, teléfono). En laptop todo igual salvo h1/display (+1 escalón)

| Rol | Tamaño/interlineado | Peso | Interlineado × | Tracking | Fuente | Sustituye a |
|---|---|---|---|---|---|---|
| display | 42/44 | 700 | 1,05 | −0,02 em | Plex (números) o Serif | `hero` (32), kcal 38/48 fijos |
| h1 (título de pantalla) | 35/38 | 700 | 1,09 | −0,02 em | Source Serif 4 | `screenTitle` (45/43), `page` (25) **[aprobación del dueño]** |
| h2 (sección) | 24/28 | 600 | 1,17 | −0,01 em | Source Serif 4 | `sectionTitle` (25/29), `font.title` (20) en encabezados |
| title (tarjeta) | 20/25 | 600 | 1,25 | −0,01 em | Source Serif 4 | `cardTitle` (22/23), `font.title` |
| subtitle (fila/lista) | 16/22 | 600 | 1,38 | 0 | Plex | `font.large` (16) ×49, 17 fijos, `sz(17/18)` |
| body | 14/20 | 400 | 1,43 | 0 | Plex | `font.body` ×183, `edType('body')` (15/20), `note` |
| body-strong | 14/20 | 600 | 1,43 | 0 | Plex | cuerpo en 700 |
| body-small / label | 13/18 | 400 / 600 | 1,38 | +0,005 em | Plex | `edType('label')` (14/19), `font.small + 1` ×21 |
| caption | 12/16 | 400 | 1,33 | +0,01 em | Plex | `font.small` ×159 / `font.meta` ×10 en notas, ejes de gráficas **[aprobación del dueño]** |
| overline | 12/16 | 700, MAYÚSCULAS | 1,33 | +0,08 em | Plex | `edType('overline')` (14/18, +0,04 em) |
| button | 14/20 | 600 | 1,43 | 0 | Plex | `edType('button')` y 17 fijos |
| num-lg | 29/34 | 700 | 1,17 | −0,02 em | Plex | `dataMain` (30/35), 38 fijos |
| num-md | 20/24 | 600 | 1,2 | −0,01 em | Plex | `dataSecondary` (21/26) |
| num-sm | 14/18 | 600 | 1,29 | 0 | Plex | `metric` (15/18), kcal por fila |
| tab (barra inferior) | 16/20 | 500 | 1,25 | −0,03 em | Plex | sin cambios; fuera de este sistema salvo aprobación |

El `letterSpacing` de React Native va en dp: calcular `round(size × em × 100) / 100`.

**Laptop.** Cuerpo 14/20 (igual que en teléfono). Un cuerpo de 15/22 con tope de lectura de 32 em ocupa más líneas (5 frente a 4 en la maqueta) y contradice «que quepa más», así que se deja como opción. Solo h1 y display suben un escalón (h1 42/44, display 50/52 en laptop). El ancho que sobra se usa para segunda columna o panel lateral, no para letra más grande.

### 3.3 Escala del dueño y de Android: tabla completa (tamaño/interlineado)

Factores relativos a Normal: Pequeña 0,93, Normal 1, Grande 1,2, Muy grande 1,35. Se escogieron para que el cuerpo salga igual que hoy (13 / 14 / 17 / 19). Suelos mínimos: caption, label, body-small y overline ≥ 12; body y button ≥ 13; subtitle ≥ 14 (con 0,93 el 11,2 de caption, sin suelo, saldría casi 11).

| Rol | Pequeña | **Normal** | Grande | Muy grande |
|---|---|---|---|---|
| display | 39/41 | **42/44** | 50/52 | 57/60 |
| h1 | 33/36 | **35/38** | 42/46 | 47/51 |
| h2 | 22/26 | **24/28** | 29/34 | 32/37 |
| title | 19/24 | **20/25** | 24/30 | 27/34 |
| subtitle | 15/21 | **16/22** | 19/26 | 22/30 |
| body, button | 13/19 | **14/20** | 17/24 | 19/27 |
| body-small, label | 12/17 | **13/18** | 16/22 | 18/25 |
| caption, overline | 12/16 | **12/16** | 14/19 | 16/21 |
| num-lg | 27/32 | **29/34** | 35/41 | 39/46 |
| num-md | 19/23 | **20/24** | 24/29 | 27/32 |
| num-sm | 13/17 | **14/18** | 17/22 | 19/24 |

En la escala del dueño se pasa de `Math.round(base × k)` por clave a `Math.max(suelo, Math.round(size × k))`, con un interlineado proporcional.

### 3.4 Interacción escala de la app × escala del sistema

- Hoy: tamaño final = base × escala de la app (0,8–1,2) × fontScale del sistema, con tope `maxFontSizeMultiplier = 1.5` (`typography.tsx`) solo sobre la parte del sistema. El tope efectivo es 1,2 × 1,5 = 1,8.
- La barra inferior ya tiene su propia lógica (`maxFontSizeMultiplier={2}` y `TAB_SCALES`); no se toca.
- `edType('tab')` ya está fuera de `TEXT_SCALES`.
- Propuesta: mantener ambos factores, pero con tope por rol.
  - Cuerpo, etiquetas y captions: 1,5, como ahora.
  - h1, display, overline, num-lg: 1,25. Ya son «texto grande» (≥ 24 dp) y a 1,8× se rompen los diseños (h1: 35 × 1,2 × 1,8 ≈ 76 dp). Los componentes que ya usan `fitMultiplier` (`editorial.tsx`, `zoneDetailEditorial.tsx`) siguen mandando.
- Los SVG (ejes de gráficas) no reciben el multiplicador del sistema. Pasar sus tamaños a `type.caption` calculado por `fontScale` en JS, como ya hacen WordFitText y `hoyEditorial`.

### 3.5 Mínimos de accesibilidad

- No hay mínimo WCAG de tamaño en dp. La referencia práctica: cuerpo ≥ 14 en Normal, captions ≥ 12 (Material), suelo duro 12 dp en cualquier escala.
- El plan del 25 nov dice «texto mínimo 16 px en todo» y la auditoría que lo originó detectó etiquetas de 12–15 px (`assets/ui/editorial-premium-v1/README.md`). Pasar el caption a 12 revierte esa regla por decisión de densidad del dueño: **[aprobación del dueño]**.
- Variante conservadora: caption = body-small = label = 13/18 (mínimo 13 en Normal, 12 en Pequeña por suelo). Pierde algo de jerarquía y ahorra menos alto, pero no baja de 13.
- Contraste: ya validado por `contrast.test.ts`; el texto secundario no debe bajar de 4,5:1 al achicar.
- Objetivos táctiles: se mantienen en 48/52 (`TOUCH`); nada cambia.

### 3.6 Longitud máxima de línea (laptop)

- Medido: mediana 99 y máximo 109 caracteres con cuerpo 14 en columna de 680 dp (Ficha 106, Ajustes 109).
- Propuesta: `READING_MAX_WIDTH = round(fontSize × 32)` para párrafos corridos (14 → 448 dp ≈ 65–70 caracteres, medido con Plex ≈ 0,47 em por carácter). Se aplica a texto de ficha, ayuda y chat, no a listas ni formularios.
- Las columnas actuales (`CONTENT_MAX_WIDTH` 720, `WIDE_CONTENT_MAX_WIDTH` 1080) se quedan; solo se limita el párrafo, y el resto del ancho se aprovecha con una segunda columna.

### 3.7 Fuentes y cifras

- IBM Plex Sans (variable, `wght` 100–700 y `wdth` 75–100) para UI y números. Source Serif 4 (variable, `wght` 200–900 y eje óptico `opsz` 8–60) para títulos. DM Serif Display solo para la tarjeta de compartir.
- Legibilidad de números: Plex tiene cifras diferenciadas, `zero` (cero con barra) y fuerte contraste 1/l/I. Es buena opción para kcal y macros.
- **Cifras tabulares (medido):** Plex no tiene la característica `tnum` en GSUB y sus dígitos ya son de ancho fijo (1111 y 0000 miden 48 px a 20 px). Source Serif 4 también salió igual (1111 = 0000 = 40 px). Entonces `fontVariant: ['tabular-nums']` es solo una salvaguarda (fuentes de reserva antes de cargar), no la solución. Seguir usándola en números de columnas, pero no esperar un cambio visual.
- Plex trae un eje `wdth` (condensado hasta 75). Solo web, pero permitiría probar `font-stretch: 92 %` para las etiquetas de la barra inferior que hoy se cortan: sería una propuesta para el dueño.
- El eje `opsz` de Source Serif 4 se aplica solo en la web (`font-optical-sizing: auto`); en nativo no. No contar con él.

### 3.8 Modo oscuro

- Pasada medida: mismos tamaños y pesos que en claro; el 700 en 14 dp se ve más denso sobre fondo oscuro.
- Propuesta (criterio de diseño, sin medida): en oscuro bajar un paso de peso en texto pequeño (700→600, y cuerpo 400 se mantiene), sumar +0,005 a +0,01 em de tracking en ≤ 14 dp, y usar texto principal algo menos puro que `#F7F5F1` sobre `#10201B` (contraste ~15:1, riesgo de halación). Los títulos serif en oscuro 600 en vez de 700.
- En nativo, `fontWeight` solo admite escalones de 100 (la web con fuente variable admite 450, etc.). Los pesos 650/630 de ED_TYPE ya están mapeados a 700/600.

### 3.9 Barra inferior (sin cambios; propuestas solo con aprobación del dueño)

Se observó el corte de etiquetas en la web a 360–390 dp. Sin tocar el código, opciones para el dueño: (a) probar `font-stretch` en web (3.7); (b) etiquetas más cortas («Ejerc.»); (c) 4 destinos + «Más»; (d) bajar el mínimo de 16 a 14 (revierte la regla). Verificar primero en teléfono real.

## 4. Plan de migración

### 4.1 Qué prueba fija valores hoy (riesgo al cambiar)

| Archivo de prueba | Qué fija |
|---|---|
| `src/lib/__tests__/accessibility.test.ts` | `TEXT_SCALES` exacto {0,8; 0,9; 1,05; 1,2}, `BASE_FONT` exacto, `font.body` 13/17/19 |
| `src/theme/__tests__/edType.test.ts` | `edType('brand').fontSize === 22`, `tab` 14/16/18/21, tracking de brand, `tabular-nums` en metric |
| `src/components/__tests__/editorialA11y.test.tsx` | Etiquetas de la barra = 16 |
| `src/components/__tests__/edTabBarLargeText.test.tsx`, `src/lib/__tests__/bottomTabs.test.ts` (`SW16_*`) | Tamaños de la barra y anchos de celda |
| `src/components/__tests__/hoyG1Fix.test.tsx` | Tamaño de etiquetas del balance en Hoy |

Los valores fijos de la fase 3 (cambio de escala) obligan a reescribir las dos primeras pruebas; las otras dependen de la barra, que no cambia.

### 4.2 Fases

| Fase | Qué | Archivos | Riesgo | Esfuerzo | Cambio visible |
|---|---|---|---|---|---|
| 0. Tokens sin efecto | Crear `type` (roles y escalones) junto a `font`/`ED_TYPE` con alias: `font.body → body`, etc.; pruebas nuevas | `theme/index.ts` | Bajo | 0,5 día | Ninguno |
| 1. Fugas de escala | 42 `fontSize` fijos: `chatView.tsx` (14 usos a 16 → `body`), `BackPhotoRow`, `coachServicesEditorial`/`chatUnavailable` (17 → `button`), `LockedCard` 19, `workout-library` 18, `MacrosAreaNav` 11 → 12 (mínimo), `Sw15BodyMap` 13, `BodyMap` 16, kcal 38/48 → `display`/`num-lg`. **No** tocar `share.tsx` ni glifos de icono. | ~12 archivos | Bajo-medio (el chat baja de 16 a 14 y empezará a obedecer el ajuste) | 0,5–1 día | Chat y fichas coach más pequeños |
| 2. Aritmética y `sz()` | `font.small + 1` ×21 → `label`; `font.title ±n`, `font.hero ±n`; `sz(n)` ×22 de suplementos → roles; ejes de gráficas `AXIS_FONT` 16 → `caption` (con `fontScale`) | ~20 archivos | Medio (reflujo de textos; probar 360 dp y Grande) | 1 día | Ejes y chips algo menores |
| 3. Cambio de escala **[aprobación del dueño]** | Caption 12 / label 13 / h1 35 / title 20 / `READING_MAX_WIDTH`; factores 0,93·1·1,2·1,35 con suelos; reescribir `accessibility.test.ts` y `edType.test.ts` | `theme`, `editorial.tsx`, componentes editoriales | Alto (revierte decisiones del 25/28 nov; capturas a Marcos) | 1–1,5 días + prueba en teléfono | Pantallas ~6 % más cortas; títulos menores |
| 4. Pesos y tracking | 700 → 600 para énfasis, tracking en em por rol, ajustes de oscuro | todo | Medio (percepción de marca) | 0,5–1 día | Texto más ligero |

Regla: cada fase sale con capturas 360/390/1280 claro y oscuro y prueba en teléfono real antes de la siguiente.

## 5. Maqueta antes/después

`comparacion-escala.png`: pantalla de muestra a 390 dp con la escala actual (Normal) y la propuesta, más un párrafo en laptop.

- Contenido de la maqueta 42 dp más corto en la propuesta (669 → 627 dp hasta la última tarjeta, 6 %). Salen del título (45 → 35) y de los títulos de tarjeta; el resto del ahorro es pequeño.
- En laptop la propuesta ocupa 5 líneas frente a 4 en el mismo párrafo (columna limitada a ~450 dp); el ancho libre debe pasar a una segunda columna.
- Hay límites: la maqueta no usa los componentes reales ni una pantalla con datos reales.
