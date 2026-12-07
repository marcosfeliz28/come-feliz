# QA Encargo 41: candidata-8 en el ZTE (7 de diciembre de 2026)

**Resultado: 6 pasos PASAN y 4 FALLAN.**

| Falla | Motivo |
|---|---|
| Arranque | Destello claro en modo oscuro |
| Videos | No hay ninguno en la QA |
| Cambio de teléfono | Android cierra la app al elegir el archivo |
| Repaso | El PDF con Drive cierra la app |

Las fotos nuevas, el primer uso, los recordatorios y Coach van bien.

## Qué se probó
- **Candidata-8**:
  - Bundle `candidata-8-4d0fe9c7.bundle`, 59 117 075 bytes, SHA-256 `7d8ec1c7…a26af566a`. Coincide con el LEEME y `git bundle verify` dio OK.
  - Cabeza `4d0fe9c7464f8c58e2d9b2deeb13306d83c650a9`, árbol `e09b5ebe335fb7b1ca6d11c5d158912fd64bd909`.
- **Compilación**:
  - `npm ci` real en una copia limpia y `verify:qa-config` en verde.
  - Con `APP_VARIANT=qa` y todas las variables del perfil `qa` de `eas.json`, incluida `QA_LOCAL_NOTIFICATIONS=1`.
  - Sin parches; `git status` vacío.
- **APK**: `aapt` da `com.marcosfeliz.comefeliz.qa`, «Come Feliz QA». Gradle tardó 8,2 min.
- **Instalación**:
  - Solo la QA, encima de la anterior.
  - La app normal (3-oct) y la de desarrollo (1-dic) no cambiaron de fecha.
- Capturas en `assets/ui/qa/encargo-41/`.

### Tamaño
| | Encargo 38 (candidata-6) | Encargo 41 (candidata-8) | Diferencia |
|---|---|---|---|
| APK | 131,8 MB | **155,8 MB** (163 403 028 bytes) | +24,0 MB |
| Espacio instalado (app) | 213,10 MB | 238,38 MB | +25,3 MB |
| Total con datos y caché | 241,96 MB | 268,07 MB | +26,1 MB |

SHA-256 del APK: `05ee6499…29528838`. El APK **no lleva ningún .mp4** (ver paso 4).

## Maestro (los 6 flujos del encargo 40)
| Flujo | Resultado | Tiempo |
|---|---|---|
| 1 inicio → Hoy | PASA | 56 s |
| 2 registrar → buscar arroz | PASA | 67 s |
| 3 ficha de ejercicio | PASA | 49 s |
| 4 anotar serie | PASA | 77 s |
| 5 ajustes | PASA | 60 s |
| 6 PDF | **FALLA** | 88 s |

- El flujo 6 falla porque Android cerró la QA por falta de memoria (`LOW_MEMORY`). Al volver del selector de PDF, la app ya no estaba.
- Resultados JUnit y registros en `maestro/`.

## Los 10 pasos
| # | Paso | Resultado |
|---|---|---|
| 1 | Arranque | **FALLA** (destello claro); medidas iguales que antes |
| 2 | Pantalla compacta | **PASA** |
| 3 | Fotos nuevas | **PASA** (con notas) |
| 4 | Videos | **FALLA** |
| 5 | Primer uso | **PASA** |
| 6 | Recordatorios | **PASA** (con nota) |
| 7 | Coach | **PASA** |
| 8 | Cambio de teléfono | **FALLA** en el ZTE (la restauración en sí funciona) |
| 9 | TalkBack | **FALLA**: siguen 3 problemas del 39 |
| 10 | Repaso | **FALLA** (PDF); Macros ES/EN pasa con 2 detalles |

### 1. Arranque: FALLA
**Destello claro.** Con el modo oscuro del teléfono activo hice 3 arranques en frío. Tomé capturas seguidas durante cada arranque y medí el brillo de cada una (0 = negro, 255 = blanco):

| Arranque | Brillo de las capturas seguidas |
|---|---|
| 1 | 167 36 36 36 36 **202** 33 33… |
| 2 | 167 36 36 36 36 **230** 33 33… |
| 3 | 167 36 36 36 36 **235** 33 33… |

- La pantalla de carga sale oscura, sin pantalla blanca.
- Pero en los 3 arranques, durante el fundido final, se ve un instante la **app en tema claro** detrás del logo. Luego pasa a oscuro.
- Captura: `1-arranque-fotogramas.png` (antes, durante y después del destello) y `1-arranque-oscuro-1..3.png`.
- Causa probable: la primera pantalla se dibuja con el tema claro antes de leer el modo del teléfono.

**Medidas de arranque.** Repetí las del encargo 38, 10 veces cada una (`arranques.csv`). Nota: esta vez con el modo oscuro activo.

| | Encargo 38 | Encargo 41 |
|---|---|---|
| Frío | mediana 3154 ms (3135–3646) | mediana **3201 ms** (2947–3224), los 10 COLD |
| Caliente | mediana 78 ms (69–100) | mediana **77,5 ms** (69–101), los 10 HOT |

### 2. Pantalla compacta: PASA
- Con letra Normal capturé Hoy, Entrenar, Mapa, ficha y Chequeo (`hoja-2-normal.png` y `2-*.png`).
- Todo cabe sin cortes. Hay menos espacio entre bloques que en el encargo 36, y las tarjetas de Entrenar se ven en dos columnas.
- Con Grande y Muy grande, los 5 botones de la barra y «Más» se leen completos (`hoja-2-barra.png`, `2-barra-*`). La letra se devolvió a Normal.
- Nota: con letra Normal, en Ajustes la etiqueta «Más» resaltada se corta como «M…» (`1-ajustes-oscuro.png`). En Inicio y Coach se lee bien.

### 3. Fotos nuevas: PASA (con notas)
- **10 fichas** (`hoja-3-fotos.png`, `3-01…3-10`): todas tienen foto de inicio y final reales y nítidas, sin muñecos.
  - press plano con barra, curl con mancuernas, elevación lateral, jalón al pecho, prensa de piernas;
  - remo con barra, extensión de tríceps, empuje de cadera, abdominal en máquina, zancada atrás.
- **Desde el mapa**: Bíceps → curl con barra y curl en polea baja.
- **Desde la biblioteca**: dos abducciones de cadera. Todas con fotos (`hoja-3-mapa-biblio.png`).
- **Durante la rutina**: al tocar «Ver técnica» se ven las dos fotos del ejercicio (`3-rutina-ver-tecnica.png`). En la pantalla de la serie no hay fotos hasta tocar ese botón.
- **Nota 1**: 12 de los 60 ejercicios propios **siguen con el muñeco dibujado**. Ejemplo: sentadilla con barra (`2-ficha.png`).
  - Lista completa: caminata con mancuernas, elevación de rodillas en estación, flexión en el piso, levantarse del piso sin salto, paso lateral en semisentadilla, peso muerto con barra, peso muerto rumano con mancuernas, plancha en antebrazos, puente de glúteos, remo en máquina con apoyo, sentadilla al aire y sentadilla con barra.
  - Algunas quizá tengan foto por otro nombre (por ejemplo, puente de glúteos por `glute_bridge`); solo comprobé la sentadilla con barra.
- **Nota 2**: «Elevación lateral con mancuernas» usa una foto de otro estilo: mujer de morado sobre fondo oscuro, apaisada. No se parece al resto del set.

### 4. Videos: FALLA
- Saltos de tijera, press plano con barra y caminata con mancuernas **no muestran video**: solo las fotos (`4-*.png`).
- La patada de glúteo en cuatro **no muestra «Video en revisión»**; solo las fotos.
- **Causa**: en `metro.store-stubs.js` la compilación cuenta como «de tienda» si `NODE_ENV=production` y `EXPO_PUBLIC_INCLUDE_REPDB` no vale `1`.
  - En ese caso `src/data/ownVideoMedia.ts` se cambia por una lista vacía.
  - El perfil `qa` tiene `EXPO_PUBLIC_INCLUDE_REPDB=0`, así que la QA (y la app de tienda) no llevan **ningún** video. El APK tiene 0 archivos .mp4.
  - Sin video enlazado tampoco sale el aviso de revisión.
- **Para decidir**: ¿los 9 videos de Higgsfield deben ir en la tienda? `higgsfieldSelection.ts:279` dice que se quedan fuera de las versiones de tienda. Si deben ir, hay que separarlos de la regla de RepDB.

### 5. Primer uso: PASA
- Borré los datos **solo de la QA** desde Ajustes de Android → Almacenamiento → Liberar espacio → Borrar (`5-almacenamiento.png`).
- La app abre en Inicio en modo invitado. Al tocar «Registrar comida» sale la bienvenida (`5-onboarding-0.png`).
- **«Volver»** existe y regresa a Inicio (`5-tras-volver.png`).
- **Paso 1**:
  - Año «19» da: «Escribe tu año de nacimiento con 4 cifras, por ejemplo 1990.» (`5-anio-invalido.png`).
  - Estatura de 9 pies da: «Escribe tu estatura en pies y pulgadas, entre 3 pies 4 pulg. y 8 pies 2 pulg. …» (`5-estatura-invalida.png`).
  - Los mensajes son claros y están junto a cada campo.

### 6. Recordatorios: PASA (con nota)
- Quité el permiso de notificaciones para probar la petición.
  - Recordatorios muestra «Notificaciones desactivadas» y el botón «Activar notificaciones».
  - Ese botón abre el aviso de Android y acepté (`6-sin-permiso.png`, `6-permiso-dialogo.png`).
- **No se puede poner una hora a 2 minutos**: la hora solo cambia de 15 en 15 minutos. Puse Desayuno a las 10:45 y lo activé (`6-desayuno-1045-activo.png`).
- **Llegó** «¿Qué desayunaste? 🍳 · Toca para abrir Come Feliz» a las 10:44:25 (`6-notificacion-llego-recorte.png`).
- Al **desactivarlo**, la QA quedó con 0 alarmas programadas en Android, así que no llegará otro (`6-desactivado.png`).

### 7. Coach: PASA
- Se ve el retrato completo de Marcos y Génesis (`7-coach.png`).
- **Enviar chequeo** abre el formulario. «Enviar a Marcos Feliz» pide confirmar.
  - Esta QA no tiene servidor, así que dice con claridad que **no se envió nada** y que las respuestas se quedan en el teléfono (`7-chequeo-enviado.png`).
  - La flecha vuelve a Coach (`7-vuelve-coach.png`).

### 8. Cambio de teléfono: FALLA en el ZTE (la restauración funciona)
- **Antes**: registré 1 taza de mangú, 357 kcal (`8-mangu-registrado.png`).
- **Guardar y pasar a la PC**:
  - Ajustes → «Guardar respaldo del dispositivo» → «Guardar copia» (`8-aviso-guardar.png`).
  - El menú de compartir solo ofrece Quick Share, Gmail, Drive, Bluetooth y WhatsApp (`8-compartir.png`).
  - Con el visto bueno de Marcos lo subí a su Drive y lo bajé a la PC: 4728 bytes, SHA-256 `70f1a5c3…f1a0aa8`.
- **Borrar y restaurar**:
  - Borré los datos de la QA y pasé la bienvenida.
  - En Ajustes → «Restaurar respaldo del dispositivo» elegí el archivo en el selector de Android.
- **Falla**:
  - En **2 de 2 intentos**, Android cerró la QA por falta de memoria (`LOW_MEMORY`) mientras estaba abierto el selector. Se volvía a Ajustes de Android o a Inicio, sin restaurar nada.
  - Solo funcionó en el tercer intento, después de cerrar las apps en segundo plano (`am kill-all`). Un usuario normal no hace eso.
- **Con memoria libre todo vuelve** (`8-restaurar-aviso.png`, `8-hoy-restaurado.png`, `8-rutinas-restauradas.png`, `8-records-restaurados.png`):
  - la comida de hoy (357 kcal);
  - 2 rutinas como «Rutinas de antes»;
  - 11 series como «Series de antes».
- **«Deshacer la restauración»** funciona: Hoy vuelve a quedar vacío (`8-hoy-deshecho.png`).
  - Detalle (P3): su aviso se titula «Restaurar respaldo del dispositivo» y al terminar dice «Datos restaurados.», lo que confunde (`8-deshacer-aviso.png`).
- **Estado final**: volví a restaurar el respaldo para dejar la QA con sus datos de antes, y borré el archivo de Descargas del teléfono. El tema volvió a claro y la letra a Normal.

### 9. TalkBack (problemas del encargo 39): FALLA
Lo activé solo para la prueba y quedó apagado otra vez (`null` / 0).

| Problema del encargo 39 | Ahora |
|---|---|
| D1: coma delante del nombre | **Sigue**. Ejemplos: «, Registrar», «, Añadir a una rutina», «, Agregar a Meriendas», «, Calcular con la fórmula de Come Feliz». |
| D2: la barra de abajo no se lee como pestañas | **Mejora a medias**. Ya marca cuál está elegida (`selected=true` en Coach), pero cada botón sigue siendo «View», sin tipo «pestaña». |
| D3: el texto de un interruptor y el interruptor son dos paradas | **Sigue**. En Ajustes, «Modo oscuro…» se lee en el texto y otra vez en el interruptor. |
| A1: el PDF cierra la app por falta de memoria | **Sigue** (ver paso 10). |

Los gestos reales de TalkBack siguen sin probar: los toques que manda la PC no pasan por TalkBack.

### 10. Repaso: FALLA (PDF)
- **Buscar alimento**:
  - Los resultados de Come Feliz y USDA salen bien (`10a-arroz.png`).
  - Con «arroz», Open Food Facts dijo dos veces «No se pudo conectar. Revisa tu internet.» y «Reintentar» no lo arregló (`10b-arroz-off.png`).
  - Con otra palabra sí respondió («No hay productos con ese nombre»). El teléfono tenía internet.
  - Desde la PC, la misma búsqueda dio 200 en 6,7 s, pero otra dio error 503. Parece un fallo del servidor de Open Food Facts o su límite de 10 búsquedas por minuto, no de la app. No es concluyente.
- **PDF con Drive**: se abre «Fixture sintetico Come Feliz» (`10d-visor-drive.png`).
  - Mientras el visor está abierto, Android cierra la QA (`LOW_MEMORY`), y «Atrás» lleva a la pantalla de inicio del teléfono (`10e-atras.png`).
  - Antes de abrirlo, la app ocupaba 287 MB (PSS). Es el mismo fallo A1 del encargo 39.
- **Macros ES/EN**: todo cambia a inglés (`10g-macros-en.png`, `10h-macros-en-abajo.png`). Dos detalles:
  - el «Ritmo aproximado por semana» muestra **«1.10231 lb»** con 5 decimales, en los dos idiomas (`10i-macros-es-abajo.png`);
  - la etiqueta de voz del botón de arriba sigue diciendo «Inicio» en inglés.
  - También queda a la vista un texto interno: «Simple funciona sin cuenta. Avanzado conserva su acceso separado y nunca obliga a entrar en un reto.»

## Lo más importante para corregir
1. **P1 Memoria.** Android cierra la QA cada vez que se abre otra app encima: visor de PDF, selector de archivos y Maestro.
   - Rompe el PDF y la restauración del respaldo, que es el cambio de teléfono.
   - La app ocupa 240–290 MB (PSS) en un teléfono de 4 GB.
2. **P1 Videos.** La versión QA y la de tienda no llevan ningún video, por la regla de `metro.store-stubs.js`. Hay que decidir si los 9 videos aprobados van en la tienda.
3. **P2 Destello claro** al arrancar en modo oscuro.
4. **P2 TalkBack.** La barra sin tipo «pestaña» y las comas delante de los nombres.
5. **P3 Detalles.**
   - «1.10231 lb» con 5 decimales.
   - El aviso de «Deshacer la restauración» y el texto interno de Macros.
   - La hora del recordatorio solo de 15 en 15 minutos.
   - 12 ejercicios propios aún con muñeco y la foto de elevación lateral de otro estilo.

## Nota para Marcos
El respaldo de prueba quedó en el Drive de norexos2804 como `comefeliz-respaldo-2026-12-07.json`. El conector de Drive no tenía permiso para borrarlo; bórralo tú cuando quieras. Solo tiene datos de prueba de la QA.
