# QA 65 · Come Feliz candidata 25 · emulador Android (qa52_E, emulator-5562)

- APK: `qa-c25.apk`, SHA-256 verificado (0afaf484…073b). Instalado con `adb install -r` en el emulador (API 34, 720x1600). El bundle contiene textos nuevos de c25 («Elige cuándo empezar», «Las calorías se muestran redondeadas»).
- Solo se usó `com.marcosfeliz.comefeliz.qa` en `emulator-5562`. Los teléfonos reales no se tocaron.
- Al arrancar, el emulador ya tenía las **tres escalas de animación a 0**. Por eso todas las capturas se hicieron con las animaciones a 0. Al terminar se pusieron a 1, como pide el encargo.
- Capturas en `capturas\` (JPG de 540 px de ancho, calidad 65). Los recortes `*_fig.jpg` muestran la figura a resolución nativa. Las hojas de revisión y los scripts están en `logs\`.

## Resumen (lo más grave primero)

| # | Punto | Resultado |
|---|---|---|
| 2 | «Reducir movimiento» con letra grande | **FALLA**: con letra del sistema 1.3 y 2.0 se parte a media palabra |
| 1 | Mapa: deltoide posterior | **FALLA (desfase)**: el brillo cae sobre la escápula, no sobre el hombro |
| 1 | Mapa: abductores | **FALLA (desfase)**: el brillo cae en la cara lateral del muslo, no en la cadera |
| 1 | Mapa: otras 19 zonas | PASA |
| 1 | Mapa en reposo, claro y oscuro | PASA, con observaciones |
| 4 | Reto | PASA |
| 5 | Barras con el marco nuevo | PASA, con una diferencia en Suplementos |
| extra | Mapa con letra Muy grande | Hecho en parte (ver abajo) |

## 1. Mapa del cuerpo (Entrenar → mapa, `comefeliz-qa:///workout-map`)

### En reposo: PASA, con observaciones
- Capturas: `m_reposo_frente_claro.jpg`, `m_reposo_espalda_claro.jpg`, `m_reposo_frente_oscuro.jpg`, `m_reposo_espalda_oscuro.jpg`.
- El humanoide se ve limpio, sin zonas de color permanentes. Solo aparecen la figura anatómica, las líneas y las etiquetas.
- Observación (oscuro): la figura va dentro de un rectángulo gris claro fijo. Es el fondo de la imagen y no cambia con el tema, así que en oscuro se ve como una tarjeta clara.
- Observación (espalda): las etiquetas «Aductores (zona interna)» y «Abductores (zona lateral)» salen en letra diminuta (encogidas para caber), mucho más pequeñas que las demás. También se ve con letra Normal.

### Resaltes de las 21 zonas
Para cada zona se tocó la etiqueta, se volvió arriba y se hizo la captura. Plancha con las 21: `capturas\plancha_21_zonas.jpg`. Cada zona tiene su captura completa (`zNN_*.jpg`) y su recorte de la figura (`zNN_*_fig.jpg`). Ampliación de los dos desfases: `logs\zoom_hombro_abd.jpg`.

| # | Vista | Zona | Brillo vs. músculo | Captura |
|---|---|---|---|---|
| 1 | Frente | Cuello | OK (cuello y parte alta del trapecio lateral) | z01_frente_cuello |
| 2 | Frente | Deltoide frontal | OK | z02_frente_deltoide_frontal |
| 3 | Frente | Pectoral | OK | z03_frente_pectoral |
| 4 | Frente | Antebrazo | OK (más intenso en la mitad proximal) | z04_frente_antebrazo |
| 5 | Frente | Tibial anterior | OK | z05_frente_tibial_anterior |
| 6 | Frente | Bíceps | OK | z06_frente_biceps |
| 7 | Frente | Oblicuos | OK | z07_frente_oblicuos |
| 8 | Frente | Abdomen | OK | z08_frente_abdomen |
| 9 | Frente | Cuádriceps | OK | z09_frente_cuadriceps |
| 10 | Frente | Sóleo | OK (borde medial de la pierna) | z10_frente_soleo |
| 11 | Espalda | Trapecio | OK | z11_espalda_trapecio |
| 12 | Espalda | Deltoide lateral | OK (casquete del hombro) | z12_espalda_deltoide_lateral |
| 13 | Espalda | **Deltoide posterior** | **DESFASE**: el brillo está sobre la escápula (zona del infraespinoso y el redondo), hacia dentro del hombro. No cubre la parte posterior del casquete deltoideo, que queda sin brillo | z13_espalda_deltoide_posterior |
| 14 | Espalda | Tríceps | OK | z14_espalda_triceps |
| 15 | Espalda | Dorsal ancho | OK | z15_espalda_dorsal_ancho |
| 16 | Espalda | Zona lumbar | OK | z16_espalda_zona_lumbar |
| 17 | Espalda | Glúteos | OK | z17_espalda_gluteos |
| 18 | Espalda | **Abductores (zona lateral)** | **DESFASE**: el brillo es una franja en la cara lateral del muslo, desde debajo del pliegue del glúteo hasta media pierna (cintilla iliotibial y vasto lateral). No cubre la cadera lateral por encima o al lado del glúteo mayor (glúteo medio), que queda sin brillo. Está aproximadamente un glúteo más abajo de lo debido | z18_espalda_abductores |
| 19 | Espalda | Aductores (zona interna) | OK | z19_espalda_aductores |
| 20 | Espalda | Isquiotibiales | OK | z20_espalda_isquiotibiales |
| 21 | Espalda | Pantorrillas | OK | z21_espalda_pantorrillas |

Total: 19 OK y 2 con desfase (deltoide posterior y abductores, las dos que Marcos tiene pendientes).

## 2. Ajustes: «Reducir movimiento» con letra Muy grande. FALLA
- Letra Normal (app Normal, sistema 1.0): `a_ajustes_reducir_normal.jpg`. El nombre ocupa dos líneas («Reducir / movimiento»), pero corta en el espacio. Correcto.
- App «Muy grande», sistema 1.0: `a_ajustes_reducir_muygrande_app.jpg`. No se parte a media palabra, pero el nombre se encoge y queda más pequeño que «Activado» y que «Permisos». La rama nueva (nombre en línea completa) no se activa porque solo mira `fontScale` del sistema (≥ 1.3), no el ajuste «Muy grande» de la app.
- App «Muy grande» y sistema `font_scale` 1.3: `a_ajustes_reducir_muygrande_app_sistema130.jpg` y, tras reiniciar la app, `a_ajustes_reducir_muygrande_sistema130_reinicio.jpg`. **Se parte**: «Reducir / movimi / ento». «Modo oscuro» sale como «Mo / do / osc / uro».
- Sistema 2.0: `a_ajustes_reducir_muygrande_sistema200.jpg`. **Se parte**: «Red / ucir / mov / imie / nto».
- En las tres variantes, el estado («Activado») sigue al lado del nombre en vez de bajar a la línea siguiente, así que el cambio de c25 no se ve en el dispositivo.
- Captura extra del selector de tamaño: `a_ajustes_tamano_muygrande.jpg`.
- Se restauró `font_scale` a 1.0 y la letra de la app a Normal: `fin_estado_ajustes_normal_claro.jpg`.

## 4. Reto. PASA
- El título «Reto de 28 días» sale con serifa: `r_reto_guia_inicial.jpg` (sin reto), `r_reto_ejemplo_elegir_inicio.jpg` y `r_reto_tras_repetir.jpg`.
- Cómo se probó: Planes → Reto de 28 días → «Antes de empezar» (todas las respuestas «No», casilla marcada) → «Ver la guía de ejemplo» → «Empezar hoy» (`r_reto_dia1.jpg`). Luego se adelantó el reloj del emulador 31 días (hora automática desactivada y después restaurada; se comprobó que vuelve al 11-dic-2026).
- El resumen de los 28 días (`r_reto_terminado_top.jpg`, `r_reto_resumen_repetir.jpg`) muestra días, comidas y racha, y **no** muestra la línea de series «0 de 314».
- «Repetir el reto» pide confirmación (`r_reto_repetir_confirmar.jpg`) y abre «Elige cuándo empieza tu reto…» con «Empezar hoy / Empezar mañana» (`r_reto_tras_repetir.jpg`). En Planes → Recursos, la fila dice «Tu reto de ejemplo · **Elige cuándo empezar**» (`r_reto_fila_elige_cuando.jpg`).
- Detalle menor: en `r_reto_ejemplo_elegir_inicio.jpg` (letra Muy grande), la píldora «Empezar mañana» se corta por el borde derecho de la pantalla.

## 5. Barras con el marco nuevo. PASA, con una diferencia
Las seis pantallas muestran el mismo marco: «‹ Atrás» a la izquierda, «COME FELIZ» a la derecha y la línea divisoria, en claro y en oscuro. Hoja comparativa: `logs\rev_barras.jpg`.

| Pantalla | Ruta | Claro | Oscuro |
|---|---|---|---|
| Suplementos | /supplements | b_suplementos_claro | b_suplementos_oscuro |
| Compartir | /share | b_compartir_claro | b_compartir_oscuro |
| Mis alimentos | /my-foods | b_mis_alimentos_claro | b_mis_alimentos_oscuro |
| Versión completa | /premium | b_version_completa_claro | b_version_completa_oscuro |
| Llave | /key-check | b_llave_claro | b_llave_oscuro |
| Antes de empezar | /plan-eligibility | b_antes_de_empezar_claro | b_antes_de_empezar_oscuro |

- Diferencia: en **Suplementos** el logotipo «COME FELIZ» sale claramente más pequeño y fino que en las otras cinco, y la barra es algo más alta. En «Antes de empezar» el logo también es un poco mayor que en Compartir y Mis alimentos.
- Llave (con el chat apagado) muestra solo el marco y el título «Código de seguridad del chat», sin contenido, como dice el cambio de c25.

## Extra: mapa con letra Muy grande y animaciones a 0 (hecho en parte)
- Capturas: `x_mapa_muygrande_frente_arriba.jpg`, `x_mapa_muygrande_frente.jpg`, `x_mapa_muygrande_espalda.jpg`, `x_mapa_muygrande_deltoide_posterior.jpg` y `x_mapa_muygrande_abductores.jpg`. Hoja: `logs\rev_muygrande.jpg`.
- Solo se repitieron el reposo y las dos zonas pendientes, no las 21.
- Los resaltes de esas dos zonas son iguales que con letra Normal, con el mismo desfase.
- Las etiquetas crecen de forma desigual: «Deltoide frontal», «Tibial anterior», «Deltoide lateral» y «Deltoide posterior» se quedan pequeñas, y «Aductores/Abductores» siguen diminutas.
- En la lista, «Deltoide posterior ✓» parte la marca a otra línea.

## Estado final
- Tema claro (`uimode night no`), letra de la app Normal y `font_scale` del sistema 1.0.
- Las tres escalas de animación a 1 (al inicio estaban a 0) y hora automática activada.
- El emulador queda encendido.
- Datos de prueba que quedan en la app: un reto de ejemplo sin empezar.
- Logcat de la app: `logs\logcat_app.txt`. Sin cierres inesperados ni FATAL; solo avisos normales de WindowManager al forzar el cierre.
