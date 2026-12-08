# QA encargo 53: candidata-20 en el ZTE (2026-12-08)

El 53 pedía la candidata-19. Como llegó el encargo 54 («desde ahora, el 51, el 52 y el 53 se hacen sobre la 20»), **se probó sobre la candidata-20**, que contiene la 19.

- **Candidata-19:**
  - bundle `assets/ui/qa/candidata-19/` incremental sobre la 18;
  - cabeza `c4723f06`, árbol `44e6ad0d`, SHA-256 `d19d5a35…` (coinciden con el LEEME);
  - compilada con `npm ci` real, `verify:qa-config` OK, `prebuild --clean`, solo la QA, arm64 + x86_64 (para los emuladores del 52);
  - `BUILD SUCCESSFUL` en 16 min 44 s.
- **Candidata-20:**
  - bundle incremental sobre la 19, 65 758 bytes;
  - SHA-256 `797dd35f…`, `git bundle verify` OK;
  - cabeza `fac223a5`, árbol `10ff6a4c` (coinciden);
  - compilada igual, con `BUILD SUCCESSFUL` en 24 min 43 s;
  - `expo-modules-autolinking resolve -p android` incluye `secure-screen`.
- **Instalación:** con `install -r` sobre la QA (`com.marcosfeliz.comefeliz.qa`). Para la bienvenida, `pm clear` solo de la QA.
- **Teléfono:** ZTE Z2473, Android 15. **No se reinició.** Come Feliz normal no se tocó.
- **Capturas:** `assets/ui/qa/encargo-53/`. Todas se tomaron con `adb exec-out`. Las de Recientes están **recortadas a la tarjeta de la app**, sin la barra de estado ni otras apps.

## Resumen

| Paso | Resultado |
|---|---|
| 1. `FLAG_SECURE` en fotos, chequeo y exportar | **PASA** |
| 2. Exportar mis datos: 4 CSV y «Guardar todas» | **PASA** (con una limitación; ver abajo) |
| 3. Bienvenida: «Ahora no» y «Activar recordatorios» | **PASA**: el aviso del almuerzo llegó a su hora |
| 4. Registrar comida: Crudo/Cocido y porción inicial | Arroz, habichuelas y yuca **PASA**. Pollo: **sin etiqueta, a propósito** (ver abajo). Porciones ≤ 400 g: **PASA** |
| 5. Cambiar la meta no cambia el resumen de la semana pasada | **FALLA** si la meta se cambia el mismo día en que se creó el perfil. En el caso normal (cambio otro día) **PASA** |

## 1. Fotos privadas (`FLAG_SECURE`)

Comprobado con `dumpsys window windows` (banderas `fl=` de la ventana `MainActivity` de la QA), con una captura por `screencap` y con la tarjeta de Recientes.

| Pantalla | `fl=` lleva `SECURE` | Captura | Tarjeta en Recientes |
|---|---|---|---|
| Fotos de progreso (con 1 y con 2 fotos) | sí | **negra** (`1-fotos-captura.png`) | **en blanco** (`1-recientes-fotos.png`) |
| Chequeo semanal | sí | negra (`1-checkin-captura.png`) | en blanco (`1-checkin-recientes.png`) |
| Exportar mis datos | sí | negra (`1-exportar-captura.png`) | en blanco (`1-exportar-recientes.png`) |
| Progreso | no | normal (`1-progreso-captura.png`) | con contenido (`1-recientes-progreso.png`) |
| Hoy | no | normal (`1-hoy-captura.png`) | con contenido (`1-hoy-recientes.png`) |
| Ajustes | no | normal (`1-ajustes-captura.png`) | con contenido (`1-ajustes-recientes.png`) |

- **Paso a paso entre pantallas:**
  1. Fotos de progreso → «Guardar todas (2)», que abre Exportar: `SECURE`;
  2. Atrás, de vuelta en Fotos: `SECURE`;
  3. Atrás, en Progreso: sin `SECURE`.

  No se apaga entre las dos y se quita al salir de la última. Detalle en `secure.txt`.
- Las fotos son una imagen sintética («FOTO QA 53»), no fotos de personas.
- **Detalle:** el botón «Guardar todas» de Fotos de progreso **solo sale con 2 fotos o más** (`progress-photos.tsx:137`). Con una sola foto no hay forma de ir a Exportar desde ahí. Puede ser a propósito.

## 2. Exportar mis datos

| Exportación | Resultado |
|---|---|
| Diario de comidas (CSV) | Abre el menú de compartir de Android con `comefeliz-diario-2026-12-08.csv` |
| Peso (CSV) | Igual, con `comefeliz-peso-2026-12-08.csv` |
| Medidas (CSV) | Sin datos sale «Todavía no hay datos de este tipo en este teléfono.». Tras anotar cintura y cadera, sale `comefeliz-medidas-2026-12-08.csv` |
| Series de entrenamiento (CSV) | Sin datos, el mismo aviso. Tras anotar una serie de sentadilla al aire, sale `comefeliz-series-2026-12-08.csv` |
| «Guardar todas (2)» | Abre el selector de carpetas de Android. Download no se puede usar (lo bloquea Android), así que se creó `Download/QA53` y se dio permiso. Sale «Se guardaron 2 fotos en la carpeta que elegiste.» y en la carpeta hay `comefeliz-progreso-2026-12-08-1.jpg` y `-2.jpg` |

- **Limitación:** el menú de compartir del ZTE solo ofrece destinos externos: Drive, Gmail, Quick Share, Bluetooth y Gemini. No hay ninguna app de archivos local. Para no mandar datos fuera, **no se compartió ningún CSV**, así que no se pudieron abrir en el teléfono.
  - El contenido lo cubren las pruebas `dataExport`, `exportPhotos` y `semaforoExport`, corridas en la PC sobre la candidata-20: 7/7.
  - Para abrirlos en el teléfono hace falta una app de archivos o una hoja de cálculo instalada.
- **Texto:** con una foto, Exportar dice «Se guardarán estas 1 fotos». Falta el singular.

## 3. Bienvenida nueva y recordatorios

- **Cómo se llega:** la candidata-20 abre en **modo invitado** («¿Qué quieres hacer?»). La bienvenida sale al tocar «Registrar comida» sin perfil.
- **Preparación:** antes de cada prueba se hizo `pm clear` de la QA y `pm revoke … POST_NOTIFICATIONS`.
- **Datos de prueba:** hombre, 1992, 5 pies 10 pulg., 175 lb, actividad Media, mantener el peso.

| Prueba | Resultado |
|---|---|
| Paso 5 de 5, «¿Te recordamos anotar?» | Sale con horas de Desayuno 08:00, Almuerzo 12:30 y Cena 19:00, y los botones «Activar recordatorios», «Ahora no» y «Atrás» (`3-3-recordatorios.png`) |
| «Ahora no» | **No pide permiso.** La ventana enfocada sigue siendo la QA, `POST_NOTIFICATIONS: granted=false` y la app va a Registrar comida (`3-4-tras-ahora-no.png`) |
| «Activar recordatorios» | Pide permiso **una vez**, solo tras el toque: «¿Quieres permitir que Come Feliz QA te envíe notificaciones?» (`3-5-permiso.png`). Con «Permitir» queda `granted=true`, vuelve a Registrar comida y programa alarmas a las 07:55, 12:25 y 18:55, 5 min antes de cada comida |
| Llega el aviso | **Sí.** Con la app en segundo plano (botón Inicio, sin quitarla de Recientes), a las 12:25:39 llegó «Hora de registrar tu almuerzo 🍛», canal `reminders`, a su hora (`dumpsys notification`) |

**Hallazgo (encargo 51):** al rellenar «Sobre ti» con el teclado ya cerrado, el botón Atrás de Android **cierra la bienvenida entera y se pierde lo escrito**, sin preguntar. Pasó una vez por error en la prueba.

## 4. Registrar comida: Crudo/Cocido y porción inicial

Búsquedas completas, desplazando la lista: `4-arroz.txt` (32 resultados), `4-habichuelas.txt` (30), `4-yuca.txt` (31) y `4-pollo.txt` (36).

- **Arroz:**
  - «Arroz blanco (con aceite)», «Arroz blanco hervido (sin aceite)», «Arroz integral cocido» y «Moro de guandules» llevan **Cocido**;
  - en USDA, «Arroz parbolizado, cocido» lleva **Cocido** y «Arroz parbolizado, crudo» lleva **Crudo** (1 taza, 185 g, 692 kcal). Así se distingue bien.
- **Habichuelas:**
  - guisadas (negras y blancas, 130 g) y moros: **Cocido**;
  - USDA: negras, blancas, rojas y pintas **crudas** llevan **Crudo**; las cocidas y las enlatadas llevan **Cocido**.
- **Yuca:** hervida y frita llevan **Cocido**; «Yuca, cruda» (USDA) lleva **Crudo**.
- **Pollo:** **ninguna** de las 36 tarjetas lleva etiqueta, tampoco «Pechuga de pollo sin piel, cruda» ni «Pollo molido, crudo/cocido».
  - Es **a propósito**: `src/lib/cookState.ts` solo etiqueta arroz, granos y raíces («Only for those staples… nothing is guessed»).
  - El encargo esperaba etiqueta también en pollo. **A decidir:** si se quiere, basta añadir `chicken`/`poultry` y las carnes al patrón `STAPLE`.
- **Porción inicial:**
  - la mayor de las cuatro búsquedas es «Asopao de pollo, 1 plato hondo (400 g)», justo en el tope;
  - ninguna pasa de 400 g;
  - las de Open Food Facts usan la porción del envase o 100 g.
- **Platos mixtos** (arroz con pollo, locrio, chofán, asopao): no llevan etiqueta. Es correcto según la regla, porque no son un básico solo.

## 5. La meta de calorías y el resumen de la semana pasada

**Preparación:**
- Perfil creado hoy (8 dic) en la bienvenida, meta 2.700 kcal.
- Con `add?date=` se anotaron 3 platos de arroz con pollo (1.440 kcal) el 1, 2 y 3 de diciembre.

| | Antes | Después de poner la meta en 1.500 (Metas diarias › Guardar) |
|---|---|---|
| Días en tu meta de calorías | 0/3 | **3/3** |
| Calorías promedio / meta | 1.440 / **2.700** | 1.440 / **1.500** |

Sigue igual tras `force-stop` y volver a abrir (`5-antes.png`, `5-despues.png`, `5-despues-reabrir.png`). **FALLA**: la semana cerrada se recalculó con la meta nueva.

**Causa** (`src/lib/goalHistory.ts`, `recordGoalChange`):
1. La bienvenida guarda la primera meta con fecha de hoy: `[{from: 2026-12-08, 2700}]`. No guarda una entrada «desde el principio», porque no había meta anterior.
2. Al cambiarla el mismo día, `history.filter(c => c.from < today)` quita esa entrada. Como `history.length` no es 0, tampoco se añade la meta anterior como `SINCE_START`. Queda solo `[{from: 2026-12-08, 1500}]`.
3. `goalsOn()` da a cualquier día anterior la entrada más antigua, así que la semana pasada lee 1.500.

**Arreglo sugerido:** en `recordGoalChange`, si al quitar las entradas de hoy no queda ninguna y había `previous`, guardar `previous` como `SINCE_START` (o como el día anterior). Así, cambiar la meta el día del alta no reescribe los días anteriores.

**Caso normal, PASA:**
1. Se volvió a poner la meta en 2.700 hoy.
2. Con la hora automática apagada y `cmd alarm set-time` se adelantó el teléfono al **9 de diciembre** y se puso la meta en 1.500.
3. El resumen de la semana pasada (30/11–6/12) se queda en **0/3** y **1.440 / 2.700** (`5-normal-dia-siguiente.png`).
4. Después se volvió a la hora automática.

Así que el historial funciona en cuanto la primera meta es de un día anterior. El fallo solo afecta a quien cambia la meta el mismo día del alta y además tiene días anteriores anotados (por ejemplo, si apuntó la semana anterior el primer día).

**Ojo, queda de la prueba:** el historial de la QA tiene una entrada con fecha 9 dic (meta 1.500). Mañana la meta de la QA pasará a 1.500.

## Archivos

`assets/ui/qa/encargo-53/`:
- capturas `1-*`, `3-*`, `4-*-1.png` y `5-*`;
- listas `4-*.txt` y `secure.txt`;
- scripts `o.sh`, `onb.sh`, `busca.sh`, `dia.sh`, `sec.sh` y `sc.sh`.
