# QA Encargo 45: candidata-11 en el ZTE (7 de diciembre de 2026)

**Resultado: 8 pasos PASAN, 1 FALLA y 1 no se puede probar.**

| Pasan | Fallan | No se puede probar |
|---|---|---|
| 1 Memoria (mejora, con nota) | 6 Tipografía: «Registrar comida» no se desplaza | 8 Planes: servidor sin desplegar |
| 2 PDF con Drive (3 de 3) | | |
| 3 Restaurar copia (2 de 2) | | |
| 4 Imágenes que vuelven | | |
| 5 Macros (con nota) | | |
| 7 Suplementos | | |
| 9 Central: colores en la lista | | |
| 10 TalkBack | | |

- **Lo más importante:** por primera vez, ni el PDF ni el selector de archivos cerraron la QA, aunque la app ocupaba 297–303 MB (PSS). En el encargo 44, Android la cerró en los dos casos.
- **Fallo nuevo (P1):** en «Registrar comida», la parte que se desplaza mide solo 59 px de alto con letra Normal, y 0 px con letra «Muy grande». Los combos, «Recientes» y «Crear receta» quedan fuera de la pantalla.

## Qué se probó
- **Candidata-11:**
  - bundle `candidata-11-e39b8dda.bundle`, 425 485 bytes, SHA-256 `9d8573b4…dc91`. Coincide con el LEEME;
  - es incremental sobre la candidata-10 y `git bundle verify` dio OK;
  - cabeza `e39b8dda`, árbol `aa9809d0411399f5374c1054de20416c2824ba42`.
- **Instalación y compilación:**
  - `npm ci` real en una copia nueva (`cand11`), sin enlaces;
  - `verify:qa-config` en verde;
  - `expo prebuild --clean` y compilación solo de la QA, con el perfil `qa` y sin parches; `git status` quedó vacío;
  - **Kotlin compiló sin errores.** Gradle tardó 8,4 min.
- **El plugin nativo está en el código generado** (`MainApplication.kt`, líneas 56–71):
  - `onTrimMemory` y `onLowMemory` llaman a `Fresco.getImagePipeline().clearMemoryCaches()`.
- **APK: 205 147 153 bytes (195,6 MB)**, SHA-256 `D0E1FD5B…921933`.
  - Son +0,63 MB sobre la candidata-10.
  - `aapt`: `com.marcosfeliz.comefeliz.qa`, «Come Feliz QA», con 93 archivos .mp4.
- **Instalación:** solo la QA. La app normal sigue con su fecha (3-oct).
- **Reinicio del teléfono:** a mitad del encargo reinicié el ZTE porque el visor de PDF de Drive fallaba (ver paso 2).
  - Después del reinicio, Drive se actualizó solo a 2.26.477.1.
  - Al terminar había 1,7 GB disponibles (`MemAvailable`); en el encargo 43 había 1,2 GB.
  - Los pasos 1, 3 y 4 se hicieron después del reinicio. Parte de la mejora puede venir de tener más memoria libre.
- Capturas en `assets/ui/qa/encargo-45/`.

## Maestro (los 6 flujos, ahora desde `.maestro/`)
| Flujo | Resultado | Tiempo |
|---|---|---|
| 1 inicio → Hoy | PASA | 89 s |
| 2 registrar → buscar arroz | PASA | 84 s |
| 3 ficha de ejercicio | PASA | 72 s |
| 4 anotar serie | PASA | 91 s |
| 5 ajustes | PASA | 77 s |
| 6 PDF | **FALLA** la 1.ª vez; **PASA** al repetirlo | 57 s |

- El flujo 1 ya pasa con el `scrollUntilVisible` nuevo.
- **Flujo 6:**
  - la 1.ª vez falló porque el visor de Drive no podía abrir **ningún** PDF en el teléfono (ver paso 2);
  - después del reinicio y de que Drive se actualizara, lo repetí y pasó.
- Registros en `maestro/` (`6-pdf.log` es el fallo y `6-pdf-reintento.log` el que pasó).

## Los 10 pasos
| # | Paso | Resultado |
|---|---|---|
| 1 | Memoria | **PASA** (con nota): baja algo frente al 44 y suelta memoria en segundo plano |
| 2 | PDF con Drive (3 veces) | **PASA**: 3 de 3, sin cierres ni `am_kill` |
| 3 | Restaurar copia sin `am kill-all` (2 veces) | **PASA**: 2 de 2 |
| 4 | Imágenes que vuelven | **PASA** |
| 5 | Macros | **PASA** (con nota: combos cortados, ver paso 6) |
| 6 | Tipografía | **FALLA**: «Registrar comida» no se desplaza |
| 7 | Suplementos | **PASA** |
| 8 | Planes en el teléfono | **NO PROBABLE (servidor sin desplegar)** |
| 9 | Central: colores en la lista | **PASA** (el editor sigue aplastado) |
| 10 | TalkBack en Macros y Suplementos | **PASA** |

### 1. Memoria: PASA (con nota)
`dumpsys meminfo com.marcosfeliz.comefeliz.qa`, tras un arranque en frío y el mismo recorrido del encargo 44:

| Momento | Encargo 44 (PSS / RSS) | Encargo 45 (PSS / RSS) |
|---|---|---|
| Inicio, 15 s tras arrancar | 185 / 285 MB | **186 / 300 MB** |
| Tras Mapa → Glúteos → ficha (Puente de glúteos) | 267 / 374 MB | **253 / 370 MB** |
| Después, en Hoy | 307 / 415 MB | **290 / 409 MB** |
| En segundo plano (Inicio de Android), a los 10 s y a los 30 s | no se midió | **258 / 378 MB** |

- **Al ir a segundo plano**, la app suelta 32 MB y sigue así a los 30 s.
- La parte de gráficos se queda en 23,8 MB.
- Con `am send-trim-memory … COMPLETE` (lo que manda Android cuando falta memoria), baja a **225 / 344 MB** y los gráficos a 0,4 MB.
- **Al volver a la app**, sube otra vez a unos 300 MB (PSS).
- **Nota:**
  - Al navegar, la memoria sigue creciendo (de 186 a 290 MB), aunque menos que en el 44.
  - Lo que cambia es que ahora Android ya no cierra la QA (pasos 2 y 3).
- Capturas: `1-inicio.png`, `1-mapa-esp.png`, `1-gluteos.png`, `1-ficha.png`, `1-hoy.png`.

### 2. PDF con Drive: PASA
- **Antes del reinicio (Drive 2.26.457.0):**
  - el visor de Drive se abría y se cerraba solo, con «Failed to load PDF … SandboxedPdfLoader … DeadObjectException» (`2-visor-1.png`);
  - **pasaba igual al abrir un PDF desde la app Archivos**, sin Come Feliz, así que no era fallo de la app;
  - no hubo ningún `am_kill`.
- **Después del reinicio (Drive 2.26.477.1):**
  - Diagnóstico técnico → «Abrir PDF de prueba (QA)» abre «Fixture sintetico Come Feliz» (`2b-visor-2.png`);
  - **3 de 3 veces**, Atrás vuelve al Diagnóstico con el **mismo proceso** (`2b-vuelta-2.png`);
  - `logcat -b events`: **0 líneas `am_kill`** de la QA.

### 3. Restaurar copia sin `am kill-all`: PASA (2 de 2)
- **Sin liberar memoria:** la app venía de todo el recorrido y ocupaba **303 MB (PSS) y 423 MB (RSS)**. En el 44 la cerró Android con 476 MB de RSS.
- **Intento 1:**
  - Ajustes → «Restaurar respaldo del dispositivo» → selector de Android con el archivo (`3-selector-1.png`);
  - salió el aviso con 2 alimentos, 1 peso y 11 series (`3-aviso-1.png`);
  - «Datos restaurados.» (`3-restaurado-1.png`).
- **Intento 2:** seguido, en la misma sesión y con 297 MB (PSS): igual, «Datos restaurados.» (`3-selector-2.png`, `3-restaurado-2.png`).
- El mismo proceso en todo momento y 0 líneas `am_kill`.
- El archivo de prueba solo tiene datos ficticios y lo borré del teléfono al terminar.

### 4. Imágenes que vuelven: PASA
- **Pantalla:** ficha de **Sentadilla**, desplazada hasta las fotos de Inicio y Final (`4-antes.png`).
- **Lo que abrí encima, desde la PC y uno por uno:**
  - un PDF de prueba en el visor de Drive (`4-pdf-encima.png`);
  - el selector de archivos de Android (`4-selector-encima.png`);
  - el menú de compartir (`4-compartir-encima.png`).
- En cada caso esperé 6 s (la app suelta las imágenes a los 600 ms) y volví con Atrás.
- **Las 3 veces:**
  - las dos fotos y el video **volvieron a verse** (`4-pdf-vuelta.png`, `4-selector-vuelta.png`, `4-compartir-vuelta.png`);
  - la posición del scroll **no cambió**: «Inicio» quedó en el mismo píxel (y = 190 y 192);
  - la app siguió con el mismo proceso.
- **Nota:** los botones de PDF, selector y compartir de la app están en pantallas sin fotos (Diagnóstico y Ajustes). Por eso abrí esas mismas pantallas de Android encima de una ficha con fotos.

### 5. Macros: PASA (con nota)
- **Simple:**
  - «Ritmo aproximado por semana» muestra **«1.1 lb»**, con 1 decimal (`5-macros-3.png`);
  - el campo **Peso** ahora muestra **«160»** lb, sin decimales: ya no sale el «159.98946» del 44 (`5-macros-1.png`).
- **Resultado:** 1 420 kcal, con proteína 178 g (50 %), carbohidratos 82 g (23 %) y grasa 42 g (27 %), los avisos y «Ajustar datos» (`5-res-1.png`).
- **Avanzado:** Objetivos (`5-av-1.png`) y Distribución (`5-dist-1.png`), sin textos cortados.
- **Horarios** (Recordatorios): Desayuno 10:45, Almuerzo 12:30, Cena 19:00, agua cada 2 h y descanso 22:00–07:00, todo completo (`5-recordatorios.png`).
- **Combos:**
  - «Combos de un toque» existe («La bandera dominicana», «Mangú con los tres golpes»);
  - pero en el teléfono **solo se ve el título y el borde de arriba de las tarjetas**, y no se puede bajar hasta ellos (`5-combos.png`). Ver el paso 6.

### 6. Tipografía: FALLA
- Ajustes → «Tamaño de la letra» tiene 4 niveles: Pequeña, Normal, Grande y Muy grande (`6-ajustes-letra.png`). Los 4 se aplican y la app vuelve a Inicio, como dice el texto.
- **Capturas con «Muy grande»:** Hoy (`6-hoy-muygrande.png`), Macros (`6-macros-muygrande.png`) y ficha (`6-ficha-muygrande.png`).
  - Se leen bien y no hay textos cortados.
  - Los botones se reparten en varias filas («Simple · Gratis» y «Avanzado · De pago» quedan uno encima del otro).
- **FALLA: «Registrar comida» (`/add`) no se desplaza.**
  - Con letra Normal, la única zona que se desplaza mide **59 px** de alto (y = 1541 a 1600), al borde de la barra de gestos (`5-combos.png`). Al deslizar ahí se activa el gesto de Inicio de Android.
  - Con «Muy grande» mide **0 px**: «Crear receta», «Recientes», «Favoritos», «Míos» y los combos **no se pueden alcanzar** (`6-add-muygrande.png`).
  - **Causa** (`src/app/add.tsx:407`): la cabecera fija tiene el título, las comidas, el buscador, los 9 botones (Escanear, Foto IA, Voz, Arma tu plato, Foto para después, Comidas guardadas, Copiar de otro día, Crear alimento y Crear receta) y las pestañas, y queda **fuera** de `ListScreen`. En un teléfono de 720 × 1600 ocupa casi toda la pantalla.
  - **Arreglo propuesto:** pasar los botones (o toda la cabecera menos el buscador) al `ListHeaderComponent`, donde ya están los combos.
- Al terminar dejé la letra en **Normal**.

### 7. Suplementos: PASA
- **Buscar «magnesio»:** 17 fichas en el índice de ingredientes.
- **Filtrar por evidencia:**
  - «Evidencia limitada» baja la lista a **14**, y todas dicen «Evidencia limitada» (`7-filtro-limitada.png`);
  - el chip queda marcado (`selected=true`).
- **3 fichas abiertas:** Malato, Citrato y Glicinato de magnesio (`7-ficha1-lotomo.png`, `7-ficha2.png`, `7-ficha3.png`).
  - Las tres dicen «Marcos es Coach de fitness y de transformación, no médico ni nutricionista.»
- **«Lo tomo»:** lo marqué en Malato de magnesio y aparece en **Mis suplementos**, con sus precauciones y el botón «Quitar» (`7-mis-suplementos.png`).
- **Detalle (P3):** el primer toque tras cargar o desplazar sigue perdiéndose a veces. El primer toque al chip de evidencia no hizo nada.

### 8. Planes en el teléfono: NO PROBABLE (servidor sin desplegar)
- **«Mi plan»** (`comefeliz-qa:///my-plan`) sale **en blanco**, solo con la barra de arriba (`8-mi-plan.png`).
  - **Motivo:** `src/app/my-plan.tsx:227` no muestra nada si el chat está apagado (`if (!FEATURES.chat) return null`), y el perfil `qa` tiene `COME_FELIZ_CHAT=0`.
  - Así que no se pudieron ver «Tu coach», la versión ni «Descargar PDF».
- **Chequeo semanal** (`/checkin`):
  - sí abre, con «¿Cómo te fue esta semana?», «Semana del Lunes, 7 de diciembre», la escala del 1 al 5 y «Anotaste 2 días de los últimos 7» (`8-checkin.png`);
  - no lo envié.
- **Sugerencia:** si «Mi plan» debe verse aunque el chat esté apagado, que muestre un aviso en vez de una pantalla en blanco.

### 9. Central: PASA (con nota)
- **Compilada desde esta rama** (`cand11/coach-app`): `npm ci` real, `npx tsc --noEmit` con 0 errores y `npm run build` sin fallos.
- **El servidor fue SIMULADO** dentro de la PC, con el mismo arnés de los encargos 23 y 42 (`central-harness/src/harness45b.ts`):
  - toda la red estaba bloqueada y el autotest lo confirmó;
  - **no se envió nada a clientes reales ni al servidor real.**
- **Lista «Por preparar»** (`central/45-9-lista-colores.jpg`): ahora cada cuenta atrás tiene su color:
  - «atrasado 70 h» en **rojo** (`rgb(179, 38, 30)`);
  - «faltan 2 h» en **ámbar** (`rgb(138, 90, 0)`);
  - «faltan 50 h» en **verde** (`rgb(46, 106, 79)`).
  - En el 42 las tres salían en el gris `rgb(82, 100, 92)`.
- **Nota (P2): la caja de los días del editor sigue aplastada.**
  - Ahora mide **40 px** de alto (en el 42 medía 74), así que se ve todavía menos (`central/45-9-editor.jpg`).
  - Sigue siendo un `.log` dentro de otro `.log`.

### 10. TalkBack en Macros y Suplementos: PASA
Leído en el árbol de accesibilidad, como en los encargos 39 y 42. No probé los gestos reales de TalkBack, porque con TalkBack encendido los toques que manda la PC no se activan.

| Pantalla | Botones | Sin nombre | Empiezan por coma |
|---|---|---|---|
| Macros Simple, Resultado, Objetivos y Distribución | 8–15 por pantalla | 0 | 0 |
| Suplementos, lista filtrada, ficha y Mis suplementos | 3–14 por pantalla | 0 | 0 |

- **Los botones de elegir anuncian cuál está marcado** (`selected=true`): Simple/Avanzado, Mujer/Hombre, kg/lb y los chips de evidencia.
- **Los campos dicen qué son:** «Año de nacimiento», «Peso, lb», «Ritmo aproximado por semana, lb».
- **Las fichas tienen etiquetas claras:** «Abrir ficha de Citrato de magnesio» y «Marcar «Lo tomo» para Malato de magnesio».

## Cómo quedó el teléfono
- Sin archivos de prueba en `Download/` (borré la copia y el PDF de prueba).
- Pantalla encendida al cargar: apagada.
- Modo oscuro: no.
- Letra: Normal.
- TalkBack: apagado.
- La app normal sigue sin tocar (3-oct).
- En la QA quedó marcado «Lo tomo» en Malato de magnesio (dato de prueba).

## Lo más importante para corregir
1. **P1: «Registrar comida» no se desplaza** (`add.tsx:407`). La cabecera fija deja 59 px de lista, y 0 px con letra grande. Los combos, «Recientes» y «Crear receta» quedan fuera de alcance.
2. **P2:**
   - la caja de días del editor de la Central está aún más aplastada (40 px);
   - la memoria sigue creciendo al navegar (186 → 290 MB), aunque ya no provoca cierres;
   - el primer toque se pierde tras cargar o desplazar.
3. **P3:** «Mi plan» sale en blanco cuando el chat está apagado. Mejor mostrar un aviso.
4. **Ya arreglado frente al 44:**
   - el PDF y el selector ya no cierran la QA;
   - el peso se ve como «160 lb»;
   - la lista de la Central tiene colores;
   - el flujo 1 de Maestro pasa.

## Nota para Marcos
- En el Drive de norexos2804 siguen los **dos** archivos de prueba `comefeliz-respaldo-2026-12-07.json`, de los encargos 41 y 42.
- Solo tienen datos ficticios.
- El conector no puede borrarlos; bórralos tú cuando quieras.
