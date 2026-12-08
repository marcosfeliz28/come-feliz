# QA encargo 46: candidata-14 en el ZTE (2026-12-07)

- **APK:** QA `com.marcosfeliz.comefeliz.qa` compilada en la PC a partir de la candidata-14 (HEAD `d87df923`, árbol `3eff5992`; el bundle pasó sha256 y `git bundle verify`).
- **Teléfono:** ZTE Z2473 (4 GB). **No se reinició** en todo el encargo. Come Feliz normal no se tocó.
- **Capturas y scripts:** `assets/ui/qa/encargo-46/`. No se incluyen capturas de Chrome, YouTube ni Maps, porque pueden mostrar contenido de la cuenta.

## Resumen

| Paso | Resultado |
|---|---|
| Maestro (6 flujos) | **5/6 PASA**. Flujo 4 (anotar serie) **FALLA**: el teclado tapa el campo de repeticiones. |
| 1. «Registrar comida» en Normal y Muy grande | **PASA** |
| 2. Memoria sin reiniciar (PDF ×3, restaurar ×2) | **PASA**, con una nota |
| 3. Toque perdido en Suplementos | **NO CONCLUYENTE** |
| 4. % de grasa | **PASA**, con dos notas |
| 5. Suplementos | **PASA** |
| 6. Fotos de comida | **PASA**, con una nota sobre los combos |
| 7. Videos | **PASA** |
| 8. Planes (vista previa) | **PASA** |
| 9. Central | **PASA** (arnés simulado), con una nota sobre la altura de los días |
| 10. TalkBack en «Registrar comida» | **PASA** (árbol de accesibilidad) |

## Maestro

Flujos de `.maestro` de la candidata-14. Los registros están en `maestro/`.

- 1 inicio-hoy, 2 registrar-buscar, 3 ficha-ejercicio, 5 ajustes y 6 pdf: **PASAN**.
- 4 anotar-serie: **FALLA**, y es un fallo real de la app, no del flujo:
  - al escribir las repeticiones, el teclado tapa el campo y la pantalla no sube;
  - por eso el flujo no encuentra «Anotar serie»;
  - en el encargo 45 este flujo pasaba;
  - no encontré la causa en lo que cambió desde la candidata-11;
  - capturas: `f4-teclado.png` y `f4-fallo.png`.

## 1. «Registrar comida»

**PASA.** Con letra Normal y con Muy grande se llega a todo bajando la pantalla:

- «Crear receta», «Recientes», «Favoritos» y «Míos»;
- los combos;
- al añadir un alimento sale «Deshacer», y al pulsarlo, Hoy vuelve a quedar como estaba.

Capturas: `1-add-normal-abajo.png`, `1-add-muygrande-2.png`, `1-deshacer.png` y `1-hoy-tras-deshacer.png`. La letra quedó otra vez en Normal (`font_scale 1.0`).

## 2. Memoria sin reiniciar

**PASA**, con Chrome, YouTube y Maps abiertos en segundo plano y sin `am kill-all`.

- **PDF:** 3 de 3 se abren en el visor de Drive y se vuelve a la app. Capturas: `2-pdf-visor-1..3.png` y `2-pdf-vuelta-1.png`.
- **Restaurar:** 2 de 2 sin cierres; el selector abre la copia de prueba, se ve el aviso y la restauración termina. Capturas: `3-selector-1.png`, `3-aviso-1.png` y `3-restaurado-1/2.png`.
- **Nota:**
  - Android cerró la QA una vez con `am_kill` mientras estaba guardada en segundo plano, justo al abrir Maps.
  - No hubo ningún `am_kill` de la QA durante los PDF ni durante las restauraciones.

## 3. Toque perdido en Suplementos

**NO CONCLUYENTE.** Toqué un chip del filtro justo después de deslizar y otra vez esperando 2 s. Captura: `3-tras-3-toques.png`. Desde adb no se puede leer con fiabilidad:

- el atributo `selected` de los chips no cambia de forma fiable en el árbol de accesibilidad;
- el filtro hace saltar la página;
- el índice de la lista se quedaba igual incluso con toques sin deslizar.

Hace falta probarlo con el dedo.

## 4. % de grasa

**PASA**, con dos notas.

**Cómo se probó:** en Sobre ti, con reparto «Equilibrado»:

- sin grasa: sin nota (`4-eq-vacia-perfil.png`);
- con 20 %: la proteína no cambia y no hay nota (`4-eq-20b-perfil.png`);
- con 25 %: la proteína cambia y sale la nota «con el % de grasa corporal que escribiste» (`4-eq-25-perfil.png` y `4-eq-25-hoy.png`);
- al borrarlo, vuelve al valor de antes.

**Notas:**

1. Con el reparto «Alta en proteína», la grasa corporal no tiene ningún efecto, porque la proteína es un % de las calorías (`src/lib/nutrition.ts`).
2. Con «Equilibrado» y 20 % no cambia nada, porque 2 g/kg de masa magra supera el tope de 1,6 g/kg de peso. Así, el ejemplo del encargo (20 %) no muestra la nota con este perfil; con 25 % sí.

El perfil quedó como estaba.

## 5. Suplementos

**PASA.**

- Solo salen «Evidencia fuerte» y «Evidencia moderada». El filtro tiene Todos, Fuerte y Moderada.
- Creatina: «fuerte» (`5-creatine.png`).
- DMAA y efedra: no se pueden marcar «Lo tomo» y muestran el aviso (`5-dmaa.png` y `5-ephedra.png`).
- 5 fichas al azar (cinnamon, l-proline, pygeum, raspberry-ketone y zinc-lozenges): ninguna dice «sin evidencia» ni «insuficiente».
- En `5-cetona-fuerte.png` se ve «fuerte» en la ficha de la cetona de frambuesa. Ese «fuerte» viene de la tarjeta de «Relacionados» (Fibra), no de la propia ficha.

## 6. Fotos de comida

**PASA.** Mangú, queso frito, guineítos hervidos, concón, plátano maduro hervido y habichuelas negras tienen su foto y corresponden al plato (`6-fotos-resumen.png`).

**Nota:** los combos «La bandera» y «Mangú con los tres golpes» salen con un icono genérico de cubiertos, no con foto.

## 7. Videos

**PASA.** «Abdominal en máquina» y «Estiramiento de pantorrilla en pared» se reproducen en vertical, con barras a los lados y sin audio. Ningún reproductor de audio estaba sonando según `dumpsys audio` (`7-videos-resumen.png`).

## 8. Planes (vista previa)

**PASA.**

- La tarjeta dice «Seguimiento por el chat de la app».
- El horario lleva «(hora de República Dominicana)».
- Aparece «2 días laborables».
- Los retos dicen «28 días».
- «Mi plan» muestra el aviso, no una pantalla en blanco.

Capturas: `8-Plan-personalizado.png`, `8-Reto-de-28-días.png` y `8-mi-plan.png`.

## 9. Central (arnés simulado, 1366×768)

**PASA.** Archivos en `central/`: `run46.js`, `harness46.ts` y `results46.json`.

- **Red:** el servidor está simulado y la red está bloqueada (comprobado antes de abrir la app). No se entregó nada.
- **Compras de prueba:** se añadió una compra de prueba (`test: true`) a 4 compras normales.
  - Sin la casilla salen 4 y ninguna «[Prueba]» (`46-9-lista-sin-prueba.jpg`).
  - Con «Mostrar compras de prueba» salen 5, exactamente una con «[Prueba]», y la nota «Se ven también las compras de prueba» (`46-9-lista-con-prueba.jpg`).
  - Al quitar la casilla vuelven a salir 4.
- **Caja de días con la plantilla «Base · 4 semanas»** (28 días):
  - no hay una caja con scroll dentro de otra, y cada día ocupa su altura completa (741 px), en vez de salir aplastado;
  - la letra es de 16 px y se lee bien.
  - Capturas: `46-9-editor-plantilla.jpg` y `46-9-editor-plantilla-dentro.jpg`.
- **Nota:** cada día mide 741 px y el cuerpo del panel 618 px, así que **a 1366×768 cabe un solo día por pantalla**, no varios a la vez.
  - Cada comida es un cuadro de 66 px (unas 2,5 líneas) con scroll propio.
  - Si se quería ver varios días a la vez, habría que compactar la tarjeta del día.
- **Detalles del arnés:**
  - En la copia de la candidata-14, npm 11 no descargó Electron, porque se salta los scripts de instalación. Usé el mismo Electron 45.5.0 que ya estaba en la copia de la candidata-11 (misma versión del `package.json`).
  - El arnés rechaza todos los avisos. Solo acepta «¿Reemplazar lo que tiene este plan por la plantilla?», que cambia únicamente el borrador local.

## 10. TalkBack en «Registrar comida»

**PASA**, revisado en el árbol de accesibilidad (lo que lee TalkBack) bajando toda la pantalla. Script: `talkback.sh`.

- Ningún elemento pulsable queda sin nombre.
- Ninguna etiqueta empieza con coma ni con espacio.
- Los nombres son claros. Por ejemplo:
  - «Mangú. 1 taza (230 g) · Come Feliz. 357 kcal»;
  - «La bandera dominicana: Arroz blanco (con aceite), Habichuelas rojas guisadas, Pollo guisado, Ensalada verde (sin aderezo). Anotar en Cena».
- Las pestañas activas («Cena» y «Recientes») están marcadas como seleccionadas.
- **Nota:** el buscador se anuncia con su texto de ejemplo, «Busca: mangú, arroz…».
- No activé TalkBack de verdad, porque sus gestos no se pueden hacer con fiabilidad desde adb.

## El teléfono al terminar

- Letra Normal, modo noche apagado, TalkBack apagado, hora automática.
- `stay_on_while_plugged_in` volvió a 0.
- Se borró `/sdcard/Download/comefeliz-respaldo-2026-12-07.json`.
- Chrome, YouTube y Maps quedaron cerrados.
- No se reinició el teléfono.
