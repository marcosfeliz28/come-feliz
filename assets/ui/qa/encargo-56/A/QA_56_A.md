# QA 56, lista A: el ZTE (candidata-22)

Teléfono: ZTE `LZ0A56CODE3003563`. App: QA `com.marcosfeliz.comefeliz.qa` 1.0.0, candidata-22 (`d20f741e`). Fecha: 10/12/2026, de 07:53 a 09:33 (hora de Santo Domingo).
No toqué Come Feliz normal, el OUKITEL ni los emuladores. No compré, no envié nada y no reinicié el teléfono.

## Lo más importante primero

1. **Leve: en Hoy, el título «Come Feliz» no lleva a Inicio (A-6).** En Macros, en las fichas y en Ajustes, el logo «COME FELIZ» sí lleva a Inicio («¿Qué quieres hacer?»). En Hoy, el «Come Feliz» de arriba es solo texto (`clickable=false`): al tocarlo no pasa nada. `a6_hoy_cabecera.jpg`, `a6_logo_a_inicio.jpg`
2. **Leve: con letra Muy grande no se ve la confirmación al guardar una serie (A-2.4).**
   - Con la plancha y con la rutina, «Serie N anotada.» queda debajo del borde de la pantalla y hay que desplazar para verla.
   - En la rutina, además, sale arriba la tarjeta «Descanso» y el formulario baja unos 370 px, fuera de la pantalla. La página no salta, pero el formulario deja de verse.
   - Con letra Normal, en la ficha sí se ve. `a2-mg_rutina_guardada.jpg`, `a2-mg_rutina_bajando.jpg`
3. **Sin confirmar: «Anotar serie» no guardó en los primeros intentos (A-2).**
   - Pasó en la ficha abierta con `workout-exercise?id=squat&intent=log`: varios toques seguidos no guardaron nada, incluso con 10 lb y 12 repeticiones escritos y el teclado cerrado.
   - Después, abriendo la ficha desde la Biblioteca o con `id=sentadilla-al-aire`, guardó siempre: 3 de 3 intentos controlados, más la plancha y la rutina.
   - No lo pude reproducir. Puede ser mi forma de tocar (posiciones viejas del árbol de la pantalla), pero lo anoto. `a2-4_normal_guardar_2do_toque.jpg`
4. **Una vez se abrió el navegador de ZTE sin pedirlo, al tocar «Explorar» en Entrenar.** Lo cerré enseguida y borré la captura. Al repetirlo, «Explorar» abrió la Biblioteca. No se pudo reproducir.
5. Detalle en Pliometría: debajo de «Por ahora la biblioteca no tiene ejercicios de este tipo» sale el enlace «Ver la lista de ejercicios». Se entiende, pero ofrece una lista para un tipo que no tiene ejercicios.

Todo lo demás pasa: los 9 flujos de Maestro (el 9 desde cero, por «Comprobar requisitos»), el teclado, Pliometría, las alternativas de Aumento en español y en inglés, Registrar en claro y oscuro, los títulos, la estatura, el aviso del reto y «Descanso terminado».

## Tabla

| Punto | Qué | Resultado | Evidencia |
|---|---|---|---|
| A-1 [21, 126] | Maestro, 9 flujos en el ZTE | **PASA** (9/9) | `maestro/ronda1/resumen.txt` |
| A-2.1 [91] | Campo y «Anotar serie» por encima del teclado, Normal y Muy grande | **PASA** | `a2-1_normal_peso.jpg`, `a2-mg_ficha_teclado.jpg` |
| A-2.2 [91] | Atrás cierra el teclado sin saltar; al volver a tocar, sube | **PASA** | `a2-2_normal_tras_atras.jpg` |
| A-2.3 [91] | Plancha («Segundos») y rutina en curso | **PASA** | `a2-3_*`, `a2-mg_plancha_teclado.jpg`, `a2-mg_rutina_teclado.jpg` |
| A-2.4 [91] | Guardar: sale la confirmación y nada salta | **PASA en Normal / FALLA leve en Muy grande** | Lo más importante, puntos 2 y 3 |
| A-3 [200] | Mapa corporal → Pliometría | **PASA** | `a3_pliometria.jpg` |
| A-4.1 [198] | «Ver cómo se hace» abre la ficha directamente | **PASA** | `a4-1_vercomo_ficha.jpg` |
| A-4.2 [143] | Alternativas en Aumento | **PASA** | `a4-2_*.jpg` |
| A-4.3 [143] | Las mismas alternativas en inglés y vuelta a español | **PASA** | `a4-3_*.jpg` |
| A-5 [194] | Registrar comida igual en claro y oscuro, Normal y Muy grande | **PASA** | `a5_*.jpg` (4) |
| A-6.1 [208] | Barra 5 + Más en Hoy y en Macros | **PASA** | `a6_hoy_barra.jpg`, `a6_hoy_barra_mg.jpg`, `a6_macros_barra.jpg` |
| A-6.2 [208] | El logo lleva a Inicio | **PASA en Macros / FALLA leve en Hoy** | `a6_logo_a_inicio.jpg`, `a6_hoy_cabecera.jpg` |
| A-7.1 [197, 209] | «Porción», «Cantidad» y «Comida» en verde y negrita | **PASA** | `a7_alimento_*.jpg` |
| A-7.2 [197, 209] | Los subtítulos de Perfil y Macros se distinguen de las opciones | **PASA** | `a7_perfil_*.jpg`, `a7_macros_*.jpg` |
| A-7.3 | Claro, oscuro, Normal y Muy grande | **PASA** | Las 4 combinaciones |
| A-7.4 [199] | La misma estatura en Perfil y Macros | **PASA** | Las dos dicen 5 pies 10 pulg. |
| A-8.1 [17] | «Día N de tu reto», una vez al día hacia las 7:55–8:00 | **PASA** | `a8-1_alarmas_resumen.txt`, `alarm_*.txt` |
| A-8.2 [17] | «Descanso terminado» con la app en segundo plano por Inicio | **PASA** | `a8-2_descanso_notif.txt`, `a2-4_normal_rutina_guardada_descanso.jpg` |
| A-9 [13, 129] | Tamaño | **PASA** (medido) | `a9_tamano.txt`, `tamanos.jsonl` |
| P-1 [14, 92] | TalkBack con gestos reales | **PENDIENTE: persona** | |
| P-2 [110] | Toque perdido en Suplementos | **PENDIENTE: persona** | |

## Detalle

**A-1. Maestro en el ZTE.**
- Todos terminaron con rc=0. Tiempos: 1 (92 s), 2 (51 s), 3 (44 s), 4 (59 s), 5 (60 s), 6 (54 s), 7 (209 s), 8 (136 s) y 9 (130 s).
- Después del 7 corrí `e55/MAESTRO/prep/letra-normal.yaml` (rc=0) y la letra quedó en Normal. Por eso el 8 pasó a la primera.
- Para el 8 copié antes `respaldo-sintetico-maestro.json` a `/sdcard/Download`.
- El 9 lo corrí sin reto. El registro muestra «Antes de empezar» y «Ver la guía de ejemplo», así que pasó por «Comprobar requisitos».
- Ningún flujo falló, así que no hay culpa que repartir. Ojo: el flujo 4 no guarda la serie (su nombre dice «sin guardar»).

**A-2. Teclado.** El teclado del ZTE empieza en y ≈ 1087.
- Con teclado abierto:
  - **Normal:** el campo queda en 829–925 y el botón «Anotar serie» en 953–1057, en la ficha, la plancha y la rutina.
  - **Muy grande:** el campo queda en 823–925 y el botón en 949–1056.
- Al cerrar con Atrás, todo vuelve a donde estaba. Por ejemplo, Peso pasa de 1121 a 1121 y el botón de 1243 a 1247. Al tocar otra vez, vuelve a subir.
- Al guardar, el formulario solo baja lo que ocupa la fila nueva de «Hoy». En la rutina sale además la tarjeta «Descanso · 0:59».

**A-3. Pliometría.** Dice «Estos ejercicios no van por zona» y «Por ahora la biblioteca no tiene ejercicios de este tipo». No sale ninguna zona con «0 ejercicios». Se entiende.

**A-4. Reto de ejemplo.**
- Quité el ejemplo de Secado que deja el flujo 9 y empecé Aumento con «Ver la guía de ejemplo» → «Empezar hoy». No compré nada: «Comprar · Próximamente».
- Avancé con «Día siguiente», sin cambiar la hora:

| Día | Alimento | Alternativa en español | En inglés |
|---|---|---|---|
| 1 | Fresas | «Lechosa 109 g» | «Papaya 109 g» |
| 2 | Almendras | «Maní tostado sin sal 30 g. No uses maní si tienes alergia al maní.» | «Unsalted roasted peanuts 30 g…» |
| 2 | Salmón | «Alternativa voluntaria: Tilapia a la plancha 162 g y Aguacate 139 g.» | «Grilled tilapia 162 g and Avocado 139 g» |
| 3 | Pavo | «Pechuga de pollo a la plancha, sin piel 182 g» | «Grilled skinless chicken breast 182 g» |

- Al terminar, el idioma volvió a «Del teléfono» (español).

**A-5. Registrar comida.** Las 4 capturas tienen la misma estructura: el buscador «Buscar alimento», luego «Escanear código», «Registrar con voz» y «Añadir manualmente», y la foto abajo. En claro ya no sale la lista vieja.

**A-7. Títulos y estatura.**
- «Porción», «Cantidad» y «Comida» salen en verde y en negrita.
- Los subtítulos de Perfil y Macros también salen en verde y en negrita, y las opciones van dentro de cápsulas: Sexo, Unidades, Actividad habitual, y en Macros «Sexo (para la fórmula)».
- La estatura sale igual en las dos pantallas: 5 pies y 10 pulgadas (Perfil «5 pies / 10 pulg.», Macros «5 ft / 10 in»).

**A-8. Avisos.**
- Antes de que hubiera reto, el teléfono tenía una alarma a las 07:55:39 y otra a las 12:55:39 cada día.
- Con el reto empezado (Secado y luego Aumento), hay una alarma más a las 07:55:39, solo una por día, del viernes 11 al miércoles 16. Son los días de la ventana de 7 (`RETO_TIP_DAYS`) que aún no han pasado.
- No vi llegar el aviso de hoy a las 7:55, porque a esa hora no había reto. Los flujos de Maestro lo quitan y lo crean.
- «Descanso terminado»: guardé la serie en la rutina hacia las 08:44:39 y pulsé Inicio a las 08:45:11. El aviso llegó a las 08:45:39 con la app en segundo plano, sin quitarla de Recientes.

**A-9. Tamaño.**
- `node scripts/measure-size.mjs --label candidata-22 --file qa-c22.apk`: **248,12 MiB** en disco, con las 3 ABI.
- Las librerías nativas pesan 29,53 MiB en x86_64, 27,97 MiB en arm64-v8a y 19,20 MiB en armeabi-v7a.
- Sin x86_64 ni armeabi-v7a quedarían unos **199,39 MiB**, apenas **+0,50 MiB** sobre los 198,89 MiB del 50. Es una estimación hecha restando las librerías nativas.
- El resto: imágenes 83,86 MiB, video 37,58 MiB, dex 25,18 MiB, JS 9,42 MiB y fuentes 3,45 MiB.
- Escribí el resultado en `e56/A/tamanos.jsonl`, no en el repositorio.

## Ya los prueba el 55 (resultados del 55 y del 59 en el ZTE)

| Punto | Qué | Paso | Resultado |
|---|---|---|---|
| [136] | Meta del día del alta | 55-1 | 55: ARREGLADO (1a, 1b, 1c en Progreso). Salió el nuevo N1 (Hoy mostraba la meta actual en días pasados). 59-1: **ARREGLADO**. |
| [17] | Cambio de zona horaria | 55-6 | 6b ARREGLADO al volver al frente. 6a **SIGUE**: en segundo plano los avisos quedan con la hora vieja hasta abrir la app. |
| [197, 209] | Negrita | 55-5 | **ARREGLADO** con Normal y Muy grande. |
| [208] | La barra cabe | 55-8 | 8a **ARREGLADO**. 8b ARREGLADO con nota: con `font_scale` 1,5 solo salen los íconos. |
| [200] | Cardio y Estiramiento | 55-9 | **ARREGLADO**. Pliometría seguía en el 55; hoy, A-3: PASA. |
| [147] | «Deshacer» visible | 55-10 | **ARREGLADO**. |
| [143] | Alternativas en Secado | 55-10 | **ARREGLADO** en Secado. 59-6 vio Aumento solo en parte; hoy, A-4: PASA completo. |
| [152] | Porciones según la meta | 55-10 | **ARREGLADO** («Porciones ajustadas a tu meta de 2,200 kcal»). |
| [153] | «Un chin», «un puñito», «un pote» | 55-11 | **ARREGLADO**. Nota: «un puñito de maní» da 28 g, el puñado propio del maní. |

## Estado final del ZTE

- Letra de la app: Normal.
- Apariencia: Sistema, con el teléfono en claro (`night: no`). Movimiento: Sistema.
- Ajustes del teléfono:
  - `font_scale` 1.0;
  - hora y zona automáticas (America/Santo_Domingo);
  - modo avión apagado.
- Idioma: «Del teléfono» (español).
- Metas sin cambios: 2200 / 165 / 220 / 75 (agua 2.8). Perfil sin cambios: QA Cliente, 1992, 5 pies 10 pulg., 174,6 lb, 25 %.
- Recordatorio de Cena apagado, a las 19:00.
- Borré los datos de prueba:
  - las 7 series de Sentadilla y las 2 de Plancha;
  - la rutina «QA56»;
  - el reto de ejemplo. Queda «Todavía no tienes un reto», como al empezar.
- Sigue en `/sdcard/Download` el `respaldo-sintetico-maestro.json` del flujo 8.
- La app quedó en segundo plano y el teléfono en la pantalla de inicio.

No hay commits. El repositorio `cand22` no lo cambié.
