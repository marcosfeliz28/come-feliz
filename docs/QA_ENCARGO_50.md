# QA encargo 50: candidata-18 en el ZTE (2026-12-08)

- **Candidata-18:** rama `wt/cand18`, incremental sobre la 17. `npm ci` real, `verify:qa-config` OK, `prebuild --clean` y solo la QA (`com.marcosfeliz.comefeliz.qa`, arm64).
- **Dos QA:**
  - **A**: perfil `qa` tal cual;
  - **B**: igual, con `EXPO_PUBLIC_FREEZE_ON_BLUR=1` y la caché de Metro limpia.
- **Teléfono:** ZTE Z2473, Android 15. **No se reinició.** Come Feliz normal no se tocó.
- **Pendientes del 47 y del 48:** se hicieron sobre esta candidata (al final).
- **Capturas y datos:** `assets/ui/qa/encargo-50/`.

## Resumen

| Paso | Resultado |
|---|---|
| 1. Maestro, 9 flujos | 6 PASA (1–6). **7, 8 y 9 FALLAN por el flujo, no por la app** (ver abajo) |
| 2. Registrar comida: total, «Para el …», porción | **PASA** |
| 3. Descanso con la app cerrada | App en segundo plano: **PASA**. Quitada de Recientes: **el ZTE no entrega el aviso** (lo bloquea el sistema). La rutina se reanuda bien |
| 4. Hoy: «Día N de tu reto» | **PASA** |
| 5. Chequeo semanal: borrador tras cerrar | **PASA** |
| 6. Suplementos: orden y «magnesio» | **PASA** |
| 7. Chat fuera de horario | **No se puede ver en la QA** (chat apagado en ese perfil); prueba automática 5/5 |
| 8. Mi plan: «Renovar 1 mes» | **Necesita servidor**; pruebas automáticas 23/23 |
| 9. Guía «Antes de cambiar de teléfono» | **PASA** (4 pasos) |
| 10. Memoria con y sin `freezeOnBlur` | **B no mejora**: en los pasos 2 y 4 la PSS no baja (+0 a +8 MB). Según `MEMORIA_ANDROID.md`, `freezeOnBlur` **se queda apagado** |
| 11. Tamaño y arranque | APK 198,89 MiB (solo arm64); arranque en frío: mediana 2985 ms |

**Hallazgo nuevo, el más serio:** al arrancar, la app a veces muestra «Algo salió mal / Reintentar» por un error de SQLite. Salió 2 veces en el ZTE y 1 en la tableta del encargo 52. Se provoca con arranques en frío seguidos (`force-stop` + `am start -W`). Detalle abajo.

## 1. Maestro

El 8 se corrió con el respaldo sintético copiado antes con `adb push`, como pide su cabecera.

| Flujo | Resultado | Causa |
|---|---|---|
| 1 Inicio → Hoy | PASA | |
| 2 Registrar → arroz → ficha | PASA | |
| 3 Ficha sentadilla al aire | PASA | |
| 4 Anotar serie | PASA | |
| 5 Ajustes | PASA | |
| 6 Diagnóstico → PDF | PASA | |
| 7 Registrar con letra Muy grande | FALLA | El flujo espera volver a «¿Qué quieres hacer?», pero la app ya no vuelve a Inicio al cambiar la letra. El texto de ayuda de Ajustes todavía dice que sí vuelve |
| 8 Restaurar respaldo | FALLA | `scrollUntilVisible` se queda sin tiempo a mitad de Ajustes. En el emulador B, con `timeout: 60000`, **pasa** |
| 9 Reto: Lo comí y deshacer | FALLA / PASA | Falla en la rama de requisitos; si el reto ya existe, pasa entero. A mano, el camino completo funciona (abajo) |

**Camino del flujo 9 hecho a mano:**
1. «Comprobar requisitos» → «No detectamos señales de alerta»;
2. «Ver la guía de ejemplo» → «Empezar hoy» → «Día 1 de 28»;
3. «Lo comí» → «Anotado en tu diario» → Deshacer.

Todo OK.

Registros: `maestro/`.

## 2. Registrar comida

- «Llevas 309 kcal» sube a 538 al añadir.
- La confirmación nombra la porción: «1 taza de Arroz blanco (con aceite) quedó en Desayuno».
- Al deshacer, vuelve a 309.
- Con `add?date=` para otro día sale «Para el lunes 7 de diciembre».

Capturas: `2-*`.

## 3. Descanso con la app cerrada

- **App en segundo plano (botón Inicio):** «Descanso terminado» llegó a las 08:55:41, a su hora. Al tocarlo se abre la rutina en «3 / 3» (`3-tras-aviso.png`).
- **App quitada de Recientes:** el aviso **no llega**. El registro del sistema dice:
  - `ZteBrSlowDetect: all receivers are skipped! … expo.modules.notifications.NOTIFICATION_EVENT`.

  Es la capa de ZTE, que descarta las alarmas de una app cerrada a la fuerza desde Recientes. No es la app.
- **Al volver a abrirla:** sale Inicio. Con «Empezar» la rutina sigue en «2 / 3», con la serie guardada (`3-reabrir.png`, `3-reanuda.png`).
- Si se quiere que funcione también en ZTE con la app quitada de Recientes, habría que mirar la exención de batería o avisar al usuario. Queda a decisión.

## 4. Hoy

Sale la tarjeta «Día 1 de tu reto», y «Abrir el día 1» abre ese día (`4-*`).

## 5. Chequeo semanal

1. Escribí «Prueba QA50 borrador».
2. `am force-stop` y volví a abrir.
3. El borrador sigue ahí (`5-*`).

## 6. Suplementos

- Sin buscar, primero salen las fichas con valoración y luego «Otras fichas» (`6-orden.txt`).
- Con «magnesio» se encuentran las 12 de 12 (`6-magnesio.txt`).

## 7 y 8. Chat y Mi plan

- **Chat:** el perfil `qa` compila con `COME_FELIZ_CHAT=0`, así que el chat no aparece (`7-chat-domingo.png`). La prueba `chatOffHours` pasa 5/5.
- **Mi plan:** «Renovar 1 mes» depende del servidor, y la QA no tiene URL de servidor. Las pruebas `planRenewal` y `myPlanRun` pasan 23/23 (`8-miplan.txt`).

## 9. Antes de cambiar de teléfono

Ajustes › Tus datos › la guía con sus 4 pasos (`9-guia*.png`).

## 10. Memoria con y sin `freezeOnBlur`

- **A** = QA tal cual; **B** = QA con `EXPO_PUBLIC_FREEZE_ON_BLUR=1`. B se comprobó comparando el SHA-256 del APK instalado (`pm path`) con `qa-B-con-freeze.apk`. El `console.info('[memoria] freezeOnBlur=1')` no sale en el logcat de una compilación release.
- **Recorrido** de `docs/MEMORIA_ANDROID.md`: 2 pasadas por QA, con arranque en frío en cada una y 15 s de espera antes de medir. Cada paso comprueba la pantalla en el árbol de accesibilidad: todas dieron «ok». Script: `walk2.sh`.

| Paso | A (pasada 1 / 2), MB | B (pasada 1 / 2), MB | Diferencia B − A (media) |
|---|---|---|---|
| 1 Inicio, 15 s | 173 / 174 | 180 / 180 | +6 |
| 2 Ficha de alimento (arroz) | 265 / 273 | 273 / 273 | +4 |
| 3 De vuelta en Hoy | 285 / 285 | 288 / 291 | +4,5 |
| 4 Mapa › Glúteos › ficha › «Añadir a una rutina» | 304 / 312 | 310 / 316 | +5 |
| 5 Botón Inicio, 3 s | 240 / 244 | 247 / 250 | +6,5 |

- **30 minutos de vueltas** (las del 49: Hoy, Mapa, ficha, Suplementos, Macros, Diagnóstico y el PDF en el visor):

| | A | B |
|---|---|---|
| Vueltas | 33 | 34 |
| PSS mínima / máxima / media | 306 / 351 / 331 | 286 / 345 / 320 |
| Primera / última vuelta | 349 / 343 | 319 / 341 |
| PDF abierto | 33 / 33 | 34 / 34 |
| `am_kill` de la QA, procesos | 0, un solo PID | 0, un solo PID |

- **Conclusión:**
  - En las vueltas, B tiene una media unos 11 MB más baja, pero está dentro del ruido: el rango es el mismo y no hay tendencia.
  - En el recorrido controlado, los pasos 2 y 4 no bajan, incluso suben 4–5 MB.
  - El criterio del documento (más de unos 10 MB menos en los pasos 2 y 4) no se cumple: **`freezeOnBlur` se queda apagado**.
  - Por eso no se hicieron las tres comprobaciones funcionales con B (temporizador, restauración y estado conservado): con la memoria sola ya no se activa.
- Ninguna de las dos QA crece con el tiempo ni fue cerrada por el sistema.
- Datos: `mem/walk2-A.csv`, `mem/walk2-B.csv`, `mem/loop-A.csv`, `mem/loop-B.csv`, `mem/amkill-*.txt`.
- Los intentos anteriores (`mem/intento1..3/`) no valen: había scripts pisándose y una comprobación mal escrita. Se dejan solo como registro.

## 11. Tamaño

`node scripts/measure-size.mjs` sobre el APK A, que es solo arm64. No se generó AAB.

| Parte | MiB |
|---|---|
| **Total en disco** | **198,89** (256,28 sin comprimir) |
| Imágenes | 83,86 |
| Vídeo | 37,58 |
| Nativo arm64 | 27,97 |
| dex | 25,18 |
| JS (bundle) | 9,30 |

Lo más pesado:
- `index.android.bundle` 9,3;
- `libreactnative.so` 6,7;
- `libbarhopper_v3.so` 4,7;
- `res/TV.html` 4,5.

Línea añadida a `docs/reportes/tamanos.jsonl` de la candidata.

## Error al arrancar: «Algo salió mal / Reintentar»

- **Cuándo:** 09:33:18, PID 18136, en un arranque en frío durante las pruebas de memoria.
- **Registro:** `'Startup failed'`, luego `NativeDatabase.prepareAsync has been rejected`, luego `Cannot use shared object that was already released` (`ERR_USING_RELEASED_SHARED_OBJECT`).
- **Dónde:** lo captura `src/app/_layout.tsx` (60–66, `load().catch(... setError(true))`), y la app enseña «Algo salió mal».
- **Reproducción:**
  - no se repitió en 2 intentos a mano;
  - a las 09:55 se volvió a ver «Reintentar» en un arranque en frío, con arranques muy seguidos;
  - **a las 11:29:57 salió otra vez**, durante `measure-size.mjs --cold-start --runs 5`, que hace 5 veces `am force-stop` + `am start -W` seguidas. Esta vez el código fue `ERR_INVALID_SHARED_OBJECT_ID` («doesn't contain valid id»), con la misma llamada (`NativeDatabase.prepareAsync`, 2.º argumento no es `NativeStatement`);
  - el agente D del encargo 52 lo vio 1 vez en unos 25 arranques en la tableta Android 13 (candidata-19).
- **Hipótesis:** una sentencia preparada que sobrevive a la conexión de SQLite cuando el proceso arranca dos veces seguidas, o un cierre de la base durante la carga.
- «Reintentar» lo arregla. Pero un usuario que abre la app y ve «Algo salió mal» lo vive como un fallo.
- Registros: `mem/err-startup-0933.txt` y `mem/err-startup-1129.txt`.

## Pendientes del 47 y del 48 (sobre la candidata-18)

### Encargo 47

| Paso | Resultado |
|---|---|
| 1. Consejo diario del reto | **PASA**. Consejo encima del día 1. Alarmas diarias hacia las 07:55. Con la hora puesta a las 08:01 del día siguiente llegó «Día 2 de tu reto», y al tocarlo se abrió «Día 2 de 28». Hora automática restablecida |
| 2. Interruptor «Mensajes diarios del reto» | **PASA**. Al apagarlo, las alarmas pasan de 10 a 0. Se volvió a encender |
| 3. Semana 4 | **PASA**. El día 22 es distinto del 1, con «Plancha 3 × 40 s» |
| 4. Pantallas de compra | **PASA**. Glúteos con 4/8/12 semanas. Solo rutina y Solo dieta con «1 mes (4 semanas)», «Qué incluye» y «Entrega en 2 días laborables … 18:00». Ningún «16 semanas» |
| 5. Premium | **PASA**: Macros avanzada y «30 fotos con IA», sin Coach ni WhatsApp directo. **Nota:** el título de la pantalla sigue siendo «Versión completa», y las páginas de los planes dicen «La Versión completa y el «sin anuncios»…» |
| 6. Macros avanzada sin candado | **PASA**: revisión semanal, proteína por comida y fibra/azúcar/sodio |
| 7. Borrar todos mis datos | **PASA**. Usuario sin cuenta, con datos de prueba: Ajustes → «Borrar todos mis datos de este teléfono» → «Continuar» → escribir BORRAR → «Borrar todo». Sale «Listo: se borraron los datos de este teléfono. Empezamos de cero.» y la app vuelve a la bienvenida. Ningún error en el registro (`47-7-*.png`) |
| 8. Central (arnés simulado) | **PASA**: tipo de plan (plan, glúteos, solo rutina, solo dieta, reto), «Cupo semanal» (cambiado a 12) y el rechazo de un segundo plan con mensaje claro |

### Encargo 48

| Paso | Resultado |
|---|---|
| 1. Teclado al anotar series | **PASA** (hecho en el 49) |
| 2. Buscador fijo en «Registrar comida» | **PASA**: el buscador queda fijo (y 228–324) al desplazar y con el teclado abierto |
| 3. Maestro | Ver el paso 1 de este informe |
| 4. Hoy: comidas al instante y «Cargando…» | Las comidas salen enseguida. El «Cargando…» dura tan poco que **no se pudo capturar** por adb: no concluyente |
| 5. Central | **PASA**: grupo «Reembolsados», historial («Entregado», «Reembolsado») y, en «Solo dieta», solo plantillas sin rutina |

El arnés de la Central bloquea toda la red y no entregó nada. Resultados: `central/results50.json` y `central/50-c-*.jpg`.

## El teléfono al terminar

- La QA de la candidata-18 (A) quedó **vacía** (paso 47.7). Después se instala la candidata-20 para los encargos 51 a 54.
- Hora automática, letra Normal, español y modo avión apagado. **No se reinició.**
