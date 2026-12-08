# QA encargo 49: candidata-17 en el ZTE (2026-12-08)

- **Candidata-17:**
  - bundles 15 → 16 → 17 traídos de `assets/ui/qa/candidata-15..17/`;
  - los tres coinciden en SHA-256 y pasan `git bundle verify`;
  - cabeza `0556f037`, árbol `69f08efd` (coinciden con el LEEME).
- **Compilación:** `npm ci` real, `verify:qa-config` OK, `prebuild --clean` y solo la QA (`com.marcosfeliz.comefeliz.qa`, arm64). Instalada con `install -r`.
- **Teléfono:** ZTE Z2473 con Android 15. **No se reinició.** Come Feliz normal no se tocó.
- **Capturas, scripts y datos:** `assets/ui/qa/encargo-49/`.

## Resumen

| Paso | Resultado |
|---|---|
| 1. Teclado (pasos del 48), Normal y Muy grande, español e inglés | **PASA** |
| 2. TalkBack con gestos reales (L1-02) | **PENDIENTE**: necesita una persona con el teléfono |
| 3. Memoria en uso largo, 30 min (L1-03) | **PASA**: 38 vueltas, ningún `am_kill`, PSS estable |
| 4. Toque perdido con el dedo (L1-15) | **PENDIENTE**: necesita una persona con el teléfono |
| 5. Peso: gráfica de 30 y 90 días sin candado | **PASA** |
| 6. Borrar todos mis datos sin internet | Borrado local **PASA**. El aviso del servidor **no se puede probar en la QA** (no tiene URL de servidor) |

## 1. Teclado al anotar series

Se repitieron los pasos del encargo 48. Script: `kb.sh`.

**Cómo se midió:** se toca el campo, se guarda el árbol de accesibilidad y se miran los límites del campo enfocado y del botón «Anotar serie» / «Log set».

- El teclado empieza en y≈1090 de 1600.
- En todos los casos, el campo queda entre y≈814 y 929, y el botón termina como mucho en y=1064, es decir, por encima del teclado.
- «Muy grande» = `font_scale 2.0`. La app limita el aumento, así que la letra crece menos que en el sistema.

| Caso | Normal ES | Muy grande ES | Normal EN | Muy grande EN |
|---|---|---|---|---|
| Sentadilla al aire: tocar «Repeticiones» | PASA | PASA | PASA | PASA |
| Pasar de Peso a Repeticiones con el teclado abierto | PASA | PASA | PASA | PASA (Weight) |
| Cerrar con Atrás, bajar y volver a tocar: sube otra vez | PASA | PASA | — | PASA (plancha) |
| Plancha en antebrazos (campo «Segundos») | PASA | PASA | — | PASA |
| Rutina en curso (el campo empieza en y=1382 y sube a 828) | PASA | PASA | — | — |
| Guardar una serie: sale la confirmación y nada salta | PASA | PASA | — | — |

Detalle de «Guardar una serie»:

- En la ficha sale «Serie 1 anotada.», el teclado se cierra y la tarjeta queda en su sitio.
- En la rutina sale «Serie 1: 8 reps con 20 lb», «1 / 3» y el descanso.

Capturas: `1-sent-normal`, `1-sent-guardada`, `1-plancha-tras-atras`, `1-rutina-*`, `1-G-*` (Muy grande) y `1-EN-*` (inglés).

**Nota aparte (no es del teclado):** en «Nueva rutina», el buscador no encuentra «sentadilla al aire», ni siquiera con «sentad». Solo salen ejercicios con «sentado». En cambio, la ficha `sentadilla-al-aire` sí existe y se abre por enlace. Para la prueba se creó la rutina «QA49 prueba» con «Curl femoral sentado»; luego se borró con el paso 6.

## 2. TalkBack con gestos reales: PENDIENTE

- Encendí TalkBack 17.1 en la QA (`2-tb-on.png`, foco en «Come Feliz»).
- Desde la PC **los gestos no llegan a TalkBack**:
  - deslizar a la derecha con `input swipe` no mueve el foco (`2-tb-swipe.png`);
  - el atajo de teclado Alt+→ con `input keycombination` tampoco (`2-tb-teclas.png`).
- El encargo pide gestos reales, así que hace falta una persona con el ZTE en la mano. La revisión por árbol de accesibilidad de «Registrar comida» ya se hizo en el encargo 46.
- TalkBack quedó apagado.

## 3. Memoria en uso largo (30 min)

Script: `mem49.sh`.

- **Vuelta:** Hoy → Mapa corporal → ficha de sentadilla → Suplementos → Macros → Diagnóstico → «Abrir PDF de prueba» en el visor de Drive → Atrás.
- En cada pantalla se baja y se sube.
- Al final de cada vuelta se midió:
  - el PSS de la QA (`dumpsys meminfo`);
  - `MemAvailable`;
  - si el PDF llegó a abrirse;
  - los `am_kill` de la QA (registro de eventos, borrado al empezar).

**Resultado:**
- 38 vueltas en 30 minutos (06:22–06:52), todas con el mismo proceso (PID 6689): la QA nunca se cerró.
- **0 `am_kill`** de la QA, y ninguno de nada en el registro de eventos (`amkill49.txt` vacío).
- El PDF se abrió las 38 veces.
- **PSS:** mínimo 294 MB, máximo 353 MB, media 327 MB. Sube y baja entre vueltas, pero no crece a lo largo de los 30 minutos (vuelta 1: 307 MB; vuelta 38: 323 MB).
- **MemAvailable:** entre 1468 y 1665 MB.
- Chrome, YouTube y Maps no estaban abiertos en esta prueba.


## 4. Toque perdido con el dedo: PENDIENTE

El encargo pide expresamente tocar con el dedo y no por adb: 10 toques en un chip justo después de deslizar y otros 10 esperando 2 s, en Suplementos. En el encargo 46, por adb, el resultado fue no concluyente. Hace falta una persona con el teléfono.

## 5. Peso: gráfica de 30 y 90 días

**PASA.** En Progreso → «Más datos de tu progreso»:

- **90 días** (`5-peso-90.png`, `5-90-4.png`): se ven las calorías del 10 sept al 8 dic, «Días completos 0/90» y la tarjeta «Peso» con su gráfica («1 registro · Aún sin tendencia», punto en 160 lb). No hay candado.
- **30 días** (`5-peso-30-grafica.png`): «Días completos: 0 de 30» y la misma tarjeta «Peso» con su gráfica. Tampoco hay candado.

## 6. Borrar todos mis datos sin internet

1. **Modo avión:** `cmd connectivity airplane-mode enable`; `ping` devuelve «Network is unreachable».
2. Ajustes → «Borrar todos mis datos de este teléfono» → «Continuar» → escribir BORRAR → «Borrar todo» (`6-confirmar.png`).
3. **Resultado:** «Listo: se borraron los datos de este teléfono. Empezamos de cero.» (`6-tras-borrar.png`). La app vuelve a la bienvenida (`6-tras-ok.png`).
4. Se quitó el modo avión (`ping` OK) y se abrió la app: pide empezar de cero. Hice la bienvenida con datos de prueba para llegar a Ajustes.
5. **En Ajustes no aparece ningún aviso del paso del servidor** (`6-ajustes-13.png`). En la alerta del borrado tampoco salió «No pudimos borrar ahora lo que nuestro servidor guarda…».

**Por qué:**
- La QA se compila con el perfil `qa` de `eas.json`, que deja `EXPO_PUBLIC_API_URL` vacío.
- Sin servidor, `deleteServerDeviceData()` sale al principio (`if (!API_URL) return;`, `src/lib/deleteAllData.ts`). No guarda la marca pendiente ni falla, así que no hay nada que avisar.
- **Conclusión:**
  - el borrado local sin internet funciona;
  - el aviso de «pendiente» o «terminado» **no se puede comprobar en la QA**. Hace falta un build con URL de servidor, por ejemplo uno que apunte a un servidor de pruebas, sin cuenta vinculada.

## El teléfono al terminar

- Letra Normal (`font_scale 1.0`), app en español, TalkBack apagado, modo avión apagado y `stay_on_while_plugged_in` en 0.
- La QA quedó con un perfil de prueba nuevo (los datos de prueba anteriores se borraron en el paso 6, como pide el encargo).
- No se reinició el teléfono.

## Tabla de memoria (paso 3)

| Vuelta | Hora | PID | PSS (MB) | MemAvailable (MB) | PDF abierto | am_kill de la QA |
|---|---|---|---|---|---|---|
| 1 | 06:22:44 | 6689 | 307 | 1472 | si | 0 |
| 2 | 06:23:32 | 6689 | 317 | 1530 | si | 0 |
| 3 | 06:24:21 | 6689 | 318 | 1526 | si | 0 |
| 4 | 06:25:09 | 6689 | 322 | 1504 | si | 0 |
| 5 | 06:25:57 | 6689 | 294 | 1552 | si | 0 |
| 6 | 06:26:46 | 6689 | 319 | 1483 | si | 0 |
| 7 | 06:27:34 | 6689 | 348 | 1499 | si | 0 |
| 8 | 06:28:23 | 6689 | 338 | 1471 | si | 0 |
| 9 | 06:29:11 | 6689 | 316 | 1492 | si | 0 |
| 10 | 06:30:00 | 6689 | 343 | 1539 | si | 0 |
| 11 | 06:30:48 | 6689 | 312 | 1563 | si | 0 |
| 12 | 06:31:36 | 6689 | 332 | 1551 | si | 0 |
| 13 | 06:32:25 | 6689 | 320 | 1545 | si | 0 |
| 14 | 06:33:13 | 6689 | 347 | 1513 | si | 0 |
| 15 | 06:34:02 | 6689 | 339 | 1545 | si | 0 |
| 16 | 06:34:50 | 6689 | 345 | 1468 | si | 0 |
| 17 | 06:35:39 | 6689 | 315 | 1518 | si | 0 |
| 18 | 06:36:27 | 6689 | 321 | 1574 | si | 0 |
| 19 | 06:37:16 | 6689 | 343 | 1573 | si | 0 |
| 20 | 06:38:04 | 6689 | 332 | 1586 | si | 0 |
| 21 | 06:38:52 | 6689 | 341 | 1566 | si | 0 |
| 22 | 06:39:41 | 6689 | 340 | 1545 | si | 0 |
| 23 | 06:40:29 | 6689 | 338 | 1577 | si | 0 |
| 24 | 06:41:18 | 6689 | 321 | 1547 | si | 0 |
| 25 | 06:42:06 | 6689 | 315 | 1573 | si | 0 |
| 26 | 06:42:54 | 6689 | 322 | 1606 | si | 0 |
| 27 | 06:43:43 | 6689 | 332 | 1634 | si | 0 |
| 28 | 06:44:31 | 6689 | 340 | 1594 | si | 0 |
| 29 | 06:45:20 | 6689 | 328 | 1642 | si | 0 |
| 30 | 06:46:08 | 6689 | 322 | 1594 | si | 0 |
| 31 | 06:46:57 | 6689 | 320 | 1609 | si | 0 |
| 32 | 06:47:45 | 6689 | 314 | 1550 | si | 0 |
| 33 | 06:48:33 | 6689 | 353 | 1665 | si | 0 |
| 34 | 06:49:22 | 6689 | 336 | 1635 | si | 0 |
| 35 | 06:50:10 | 6689 | 324 | 1649 | si | 0 |
| 36 | 06:50:59 | 6689 | 334 | 1621 | si | 0 |
| 37 | 06:51:47 | 6689 | 319 | 1645 | si | 0 |
| 38 | 06:52:35 | 6689 | 323 | 1639 | si | 0 |
