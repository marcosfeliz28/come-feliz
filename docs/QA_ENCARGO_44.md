# QA Encargo 44: candidata-10 en el ZTE (7 de diciembre de 2026)

**Resultado: 5 pasos PASAN, 3 FALLAN y 1 no se puede probar.**

| Pasan | Fallan |
|---|---|
| Destello oscuro | Memoria |
| Videos | PDF |
| Enlace al arrancar | Restaurar copia |
| Macros | |
| «Más» y «Deshacer la restauración» | |

- Los fallos de memoria son el mismo problema de fondo: Android sigue cerrando la QA (`LOW_MEMORY`) cuando se abre otra app encima.
- El chat no se puede probar porque sigue apagado en la QA.

## Qué se probó
- **Candidata-10:**
  - bundle `candidata-10-210a476d.bundle`, 45 900 bytes, SHA-256 `eda1717e…72d4d60921`. Coincide con el LEEME;
  - es incremental sobre la candidata-9 y `git bundle verify` dio OK;
  - cabeza `210a476d`, árbol `7ea5a754c4556267e8643b0b62090d2a31b25b81`.
- **Instalación y compilación:**
  - `npm ci` real en una copia nueva (`cand10`), sin enlaces;
  - `verify:qa-config` en verde;
  - compilé solo la QA con el perfil `qa`, sin parches; `git status` quedó vacío. Gradle tardó 9,7 min.
- **APK: 204 485 785 bytes (195,0 MB)**, SHA-256 `b77b1dc8…a4a41c60`.
  - Son **+41,0 MB** sobre la candidata-9 (153,9 MB), porque ahora lleva **93 archivos .mp4 (37,1 MiB)**. En la 9 no había ninguno.
  - `aapt`: `com.marcosfeliz.comefeliz.qa`, «Come Feliz QA».
- **Instalación:** solo la QA. La app normal sigue con su fecha (3-oct).
- El teléfono ya estaba limpio tras el encargo 43: 7 apps del usuario y 86 GB libres.
- Capturas en `assets/ui/qa/encargo-44/`.

## Maestro (los 6 flujos del encargo 40)
| Flujo | Resultado | Tiempo |
|---|---|---|
| 1 inicio → Hoy | **FALLA** (del flujo, no de la app) | 89 s |
| 2 registrar → buscar arroz | PASA | 83 s |
| 3 ficha de ejercicio | PASA | 75 s |
| 4 anotar serie | PASA | 92 s |
| 5 ajustes | PASA | 75 s |
| 6 PDF | **FALLA** (del flujo, no de la app) | 88 s |

- **Flujo 1:**
  - busca «Añadir 250 ml de agua» en la primera pantalla de Hoy;
  - con los datos restaurados (357 kcal y el saludo), la tarjeta de Agua queda más abajo y el botón ya no cabe (`maestro/f1-fallo.png`);
  - el botón sigue en el código (`hoyEditorial.tsx:256`);
  - arreglo: añadir `scrollUntilVisible` antes de esa línea en el flujo.
- **Flujo 6:**
  - espera el selector «Lector de PDF de Drive»;
  - tras la limpieza del encargo 43 ya no está WPS, así que Android abre el PDF directamente en el visor de Drive, sin preguntar;
  - además, el toque de Maestro llegó justo tras cargar la pantalla y no hizo nada (ver la nota del primer toque, abajo) (`maestro/f6-fallo.png`);
  - esta vez no hubo cierre por memoria durante el flujo.

## Los 9 pasos
| # | Paso | Resultado |
|---|---|---|
| 1 | Memoria | **FALLA**: no baja frente al encargo 38 y crece al navegar |
| 2 | PDF con Drive (3 veces) | **FALLA**: la 2.ª vez Android cerró la QA |
| 3 | Restaurar copia sin `am kill-all` (2 veces) | **FALLA**: el 1.er intento cerró la QA; el 2.º funcionó |
| 4 | Destello oscuro | **PASA** |
| 5 | Videos | **PASA** |
| 6 | Enlace al arrancar | **PASA** (3 de 3) |
| 7 | Macros | **PASA** (nueva nota P3) |
| 8 | «Más» y «Deshacer la restauración» | **PASA** (con nota) |
| 9 | Chat | **NO SE PUEDE PROBAR**: está apagado en la QA |

### 1. Memoria: FALLA
`dumpsys meminfo com.marcosfeliz.comefeliz.qa`, tras un arranque en frío:

| Momento | Encargo 38 (PSS / RSS) | Encargo 44 (PSS / RSS) |
|---|---|---|
| Inicio, 15 s tras arrancar | 176 / 284 MB | **185 / 285 MB** |
| Tras Mapa → Glúteos → ficha (Puente de glúteos) | Mapa: 287 / 399 MB | **267 / 374 MB** |
| Después, en Hoy | Hoy: 191 / 301 MB | **307 / 415 MB** |

- En el 38 los recorridos fueron otros (Hoy antes del Mapa), así que la última fila no es comparable uno a uno.
- Pero se ve que la memoria **no se libera** al salir del Mapa: Hoy queda en 307 MB, 120 MB más que al arrancar.
- Capturas: `1-inicio.png`, `1-mapa-gluteos.png`, `1-ficha.png`, `1-hoy.png`.
- El LEEME ya avisa de que falta vaciar la caché de imágenes al ir a segundo plano; eso explica que los pasos 2 y 3 sigan fallando.

### 2. PDF con Drive: FALLA
- Diagnóstico técnico → «Abrir PDF de prueba (QA)» abre el visor de Drive con «Fixture sintetico Come Feliz» (`2-pdf-visor-1.png`).
- **1.ª vuelta:** Atrás vuelve al Diagnóstico con el mismo proceso. PASA (`2-pdf-vuelta-1.png`).
- **2.ª vuelta:** mientras estaba el visor, Android **cerró la QA** (`LOW_MEMORY`, 12:30:17) y Atrás la abrió de nuevo desde cero (`2-pdf-vuelta-2.png`).
- En una prueba anterior, a las 12:27:21, pasó lo mismo.
- Antes de abrir el visor, la app ocupaba 221–230 MB (PSS) y 314–321 MB (RSS).
- **TalkBack:** no repetí la prueba con TalkBack, porque ya falla sin él y los toques que manda la PC no se activan con TalkBack encendido.

### 3. Restaurar copia sin `am kill-all`: FALLA (1 de 2)
- **Intento 1:**
  - Ajustes → «Restaurar respaldo del dispositivo» → se abre el selector con el archivo (`3-selector-1.png`);
  - con el selector abierto, Android **cerró la QA** (`LOW_MEMORY`, 476 MB de RSS, 12:33:59).
- **Intento 2**, recién abierta la app (menos memoria):
  - la app aguantó y salió el aviso con 2 alimentos, 1 peso, 11 series y 2 rutinas (`3-aviso-2.png`);
  - confirmé y salió «Datos restaurados.» (`3-restaurado-2.png`).
- Igual que en los encargos 41 y 42: funciona solo si la app tiene poca memoria ocupada.

### 4. Destello oscuro: PASA
- Activé el modo oscuro del sistema (`cmd uimode night yes`) e hice 3 arranques en frío. Saqué una captura cada ~122 ms y medí el brillo de cada una (0 = negro, 255 = blanco).
- Resultados:
  - arranque 1: 171 171 **29** 32 32 32…
  - arranque 2: 171 171 171 **32** 32 32…
  - arranque 3: 171 171 171 **32** 32 32…
- 171 es la pantalla de inicio del teléfono. Después todo es oscuro (29–32), **sin ningún fotograma claro**; en el encargo 41 había uno de 202–235.
- Capturas: `4-arranque-fotogramas.png` (fotogramas 4, 12 y 22 del arranque 1) y `arranque/`.
- El modo oscuro volvió a «no» al terminar.

### 5. Videos: PASA
- **Saltos de tijera, press plano con barra y caminata con mancuernas:**
  - al pulsar «Ver la demostración» se ve «Reproduciendo» y aparece el botón «Pausar»;
  - dos capturas separadas 1,5 s son distintas, así que el video se mueve;
  - capturas: `5-saltos-de-tijera.png`, `5-press-plano-con-barra.png`, `5-caminata-con-mancuernas.png`.
- **Patada de glúteo en cuatro:** muestra **«Video en revisión»** (`5-patada-de-gluteo-en-cuatro.png`).

### 6. Enlace al arrancar: PASA
`am force-stop` y después `am start -a android.intent.action.VIEW -d "comefeliz-qa:///workout-exercise?id=squat"`. **3 de 3 veces** abrió la ficha de **Sentadilla** (`6-enlace-1.png`).

### 7. Macros: PASA (con nota P3)
- «Ritmo aproximado por semana» muestra **«1.1 lb»**, con 1 decimal (`7-macros-ritmo.png`).
- Ya no aparece el texto interno «Simple funciona sin cuenta…»: lo busqué en toda la pantalla.
- **Nueva nota (P3):** en la misma pantalla, el campo **Peso** muestra **«159.98946 lb»**, con 5 decimales (`7-macros-peso.png`).
  - El perfil se creó con 160 lb, así que parece la misma deriva de unidades que se arregló en el ritmo: se guarda en kg y se vuelve a pasar a lb.

### 8. «Más» y «Deshacer la restauración»: PASA (con nota)
- En Ajustes, con letra Normal y tema claro, la etiqueta **«Más»** se lee completa (`8-barra-recorte.png`).
- **«Deshacer la restauración»** abre un aviso titulado **«Deshacer la restauración»** (`8-deshacer-aviso.png`). Lo cancelé.
  - Detalle (P3): el texto de debajo sigue siendo el de restaurar («Respaldo del 07/12/2026: 2 alimentos… ¿Continuar?»), no explica qué hace deshacer.
- **TalkBack:** en las pantallas de Ajustes revisadas no hay ninguna etiqueta que empiece por coma (0 casos; en el encargo 41 había varias).

### 9. Chat: NO SE PUEDE PROBAR
- Sigue mostrando «Chat no disponible» y «Función no habilitada» (`9-chat.png`), porque el perfil `qa` tiene `COME_FELIZ_CHAT=0`.
- El texto nuevo está en el código (`es.ts:814`): «Respondemos de lunes a viernes de 9:00 a 18:00 y los sábados de 9:00 a 12:00 (hora de República Dominicana). Domingo libre.»

## Otros detalles
- **El primer toque no responde (P2).** Justo después de cargar una pantalla o de desplazarla, el primer toque a menudo no hace nada y hay que tocar otra vez. Pasó en:
  - «Abrir PDF de prueba»;
  - las pestañas Frente/Espalda del Mapa;
  - «Restaurar respaldo»;
  - las tarjetas de Suplementos (encargo 42).

  También hace fallar a Maestro.

## Lo más importante para corregir
1. **P1 Memoria.** Hay que vaciar la caché de imágenes al ir a segundo plano (pendiente nativo del LEEME).
   - Hoy la app pasa de 185 a 307 MB al navegar y no los suelta.
   - El PDF y el selector de archivos siguen cerrando la QA en un teléfono de 4 GB.
2. **P2 El primer toque se pierde** tras cargar o desplazar una pantalla.
3. **P3:**
   - «159.98946 lb» en el peso de Macros;
   - el texto del aviso de «Deshacer la restauración».
4. **Flujos de Maestro.** Actualizar el 1 (`scrollUntilVisible` para el agua) y el 6 (aceptar el visor de Drive directo, sin selector).
