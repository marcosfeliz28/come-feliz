# QA encargo 54: candidata-20 contra las 13 capturas de Marcos

- **Fecha:** 8 de diciembre de 2026.
- **Teléfono:** ZTE Z2473 (Android 15, 720×1600).
- **App:** QA `com.marcosfeliz.comefeliz.qa`.
- **Candidata-20:** HEAD `fac223a5`, APK de 228,7 MiB.
- **Capturas:**
  - Las de Marcos están en `assets/ui/qa/encargo-54/antes/`.
  - Las nuestras están en `assets/ui/qa/encargo-54/despues/`.
  - Hice cuatro variantes de cada pantalla: claro y oscuro, cada uno con letra Normal y Muy grande.
  - Las hojas `hoja-*.jpg` muestran las cuatro variantes lado a lado.
- **Privacidad:** no hay capturas de Gmail, del navegador, de WhatsApp ni de la barra de notificaciones. No se envió ningún correo ni mensaje.

## Resumen

| # | Punto | Resultado |
|---|---|---|
| 1 | Títulos en negrita y verde, distintos de las opciones | **A medias.** Son verdes y se distinguen de los chips por el color y la forma. **No salen en negrita en Android** (causa abajo). |
| 2 | Inicio, Hoy y Ajustes iguales en claro y oscuro | **Bien.** Tienen la misma estructura en los dos temas y con las dos letras. |
| 3 | Entrenar: cuadrícula pareja, sin lista repetida, sin «Rutinas de Marcos» | **Bien.** |
| 4 | Lista de ejercicios con imagen, no la pesa | **Bien.** Las 92 filas tienen imagen. Los estilos siguen mezclados. |
| 5 | «Altura (pies)» y «Altura (pulgadas)». ¿El teclado tapa el campo? | Los nombres están **bien**. **El teclado tapa el campo** en Macros y en Perfil. La barra de abajo no lo tapa. |
| 6 | Diagnóstico claro; «Enviar reporte a Marcos» abre el correo sin datos personales | **Bien.** |
| 7 | Enlaces legales abren el navegador | **Bien.** |
| 8 | Coach › Mensajes abre WhatsApp | **Bien**, con una nota: el ZTE no tiene WhatsApp, así que `wa.me` abre en el navegador. |
| 9 | `comefeliz-qa://no-existe` muestra «No disponible» con Atrás | **Bien con `-a android.intent.action.VIEW`.** Sin `-a`, Android solo trae la app al frente; es normal. |

## Antes y después

| Captura de Marcos | Lo que se veía | Ahora (candidata-20) |
|---|---|---|
| `antes/02.jpg` | Sentadilla, Sentadilla con barra y Superman con el ícono de pesa. | Tienen foto: `despues/lista-sentadilla.jpg` y `despues/lista-superman.jpg`. Revisé las 92 filas en `despues/lista-92-ejercicios.jpg` y en el árbol de vistas: las 92 tienen imagen. |
| `antes/04.jpg`, `05.jpg` | Entrenar oscuro con la cuadrícula desbalanceada, «paso a paso» repetido y «Rutinas de Marcos» sin salida. | Las dos versiones son iguales: Mis rutinas, Explorar (Mapa corporal y Lista de ejercicios), Registrar entrenamiento y Mis récords. Ver `despues/entrenar-oscuro.jpg` y `entrenar-claro.jpg`. |
| `antes/12.jpg` | Entrenar claro distinto del oscuro. | Es igual al oscuro. Agenda, Progreso y Herramientas salen solo en modo avanzado, en los dos temas; eso explicaba la diferencia. |
| `antes/07.jpg` | Inicio claro con diseño viejo. | Diseño editorial en los dos temas: `despues/inicio-claro.jpg` e `inicio-oscuro.jpg`. |
| `antes/08.jpg`, `09.jpg` | Diagnóstico confuso: «database is locked» con ✓ y «module=missing». | Cada prueba tiene un nombre claro y una frase que la explica. Los detalles técnicos quedaron tras «Ver detalles técnicos». Ver `despues/diagnostico-resultado.jpg`. |
| `antes/11.jpg` | Perfil con «Altura» repetida. | Perfil: «Estatura», con «pies» y «pulg.» dentro de los campos. Macros: «Altura (pies)» y «Altura (pulgadas)». Ver `despues/perfil-estatura.jpg` y `macros-altura.jpg`. |
| `antes/10.jpg` | Mapa corporal con las zonas en una lista plana y sin ayuda. | Cada zona dice cuántos ejercicios tiene («Pectoral · 5 ejercicios»), y la figura tiene etiquetas. Ver `despues/mapa-claro.jpg` y `mapa-oscuro.jpg`. |
| `antes/06.jpg` | Legal. | Política de privacidad y Términos de uso abren el navegador, y Atrás vuelve a la app. Ver `despues/ajustes-legal.jpg`. |
| `antes/01.jpg`, `13.jpg`, `03.jpg` | Suplementos y registrar entrenamiento; ya estaban bien. | No estaban en este encargo. |

## Hallazgos nuevos (de más a menos grave)

### 1. El teclado tapa el campo que se está escribiendo (Macros y Perfil)
- **Qué pasa:** con el campo en la mitad de abajo de la pantalla, el teclado lo tapa y la pantalla no se desplaza.
  - En Macros escribí «1» en «Altura (pulgadas)» y el campo pasó de 10 a 101 sin verse.
  - Ver `despues/macros-teclado-tapa-campo.jpg` y `perfil-teclado-tapa-campo.jpg`.
  - Después de la prueba dejé el valor en 10.
- **La barra de abajo:** se esconde bajo el teclado. Esa barra no es el problema.
- **Causa probable:**
  - La app se dibuja de borde a borde (Android 15, targetSdk 35). En ese modo `windowSoftInputMode="adjustResize"` ya no achica la ventana.
  - Solo `food.tsx` y `onboarding.tsx` usan `KeyboardAvoidingView`. Macros y Perfil no lo usan.
- **Arreglo sugerido:** usar el mismo envoltorio de `food.tsx` en el `Screen` de los formularios, o `automaticallyAdjustKeyboardInsets` en su ScrollView.

### 2. Los títulos no salen en negrita en Android
- **Qué pide el código:** `SectionTitle` y `SubHeading` (`src/components/ui.tsx`) piden `fontWeight: '700'`.
- **Qué se ve:** en el teléfono, «Unidades», «Sexo» y «Explorar» tienen el mismo grosor que «Mujer» y que el texto normal. Ver `despues/titulos-zoom.jpg`.
- **Causa probable:**
  - `res/font/xml_ibm_plex_sans.xml` apunta los pesos 400, 500, 600 y 700 al mismo archivo variable (`ibm_plex_sans_variable.ttf`), sin `fontVariationSettings`.
  - Por eso Android dibuja todos con el peso por defecto del archivo.
  - Pasa lo mismo con `xml_source_serif4.xml`.
  - Seguramente afecta a todos los textos «semibold» y «bold» de la app, no solo a los títulos.
- **Arreglo sugerido:** incluir los TTF estáticos Bold y SemiBold de IBM Plex Sans y Source Serif 4, que tienen la misma licencia OFL, y declararlos con su peso en el plugin de expo-font.
- El color verde de los títulos (`c.heading`) sí se ve, en claro y en oscuro.

### 3. Con letra Muy grande, «Coach» queda fuera de la barra
- **Qué pasa:** con Muy grande, la barra de abajo se desplaza hacia los lados.
  - «Coach» queda escondido a la derecha.
  - «Más» solo muestra Progreso y Ajustes. Ver `despues/mas-sin-coach-muygrande.jpg`.
- **Cómo se llega a Coach:** deslizando la barra (`despues/barra-desplazada-coach.jpg`).
- **El problema:** nada indica que la barra se desliza.
- **Sugerencia:** con Muy grande, mostrar Coach en «Más», o dejar un borde que deje ver que hay más destinos.

### 4. Fotos de ejercicios en estilos mezclados
Ya ninguna es la pesa, pero se mezclan tres estilos, como señaló Marcos en la captura 02:
- figuras 3D violetas (Sentadilla, Superman, Sentadilla goblet, Puente de glúteos);
- figuras sobre fondo blanco (Paso lateral en semisentadilla, Levantarse del piso sin salto, Peso muerto rumano con mancuernas);
- fotos de gimnasio.

### 5. El campo de búsqueda se corta con Muy grande
En la Biblioteca, el texto guía «Nombre del ejercicio o músculo» se corta a media línea. Ver la hoja `despues/hoja-workout-library-1.jpg`, tercera y cuarta columnas.

## Detalle por punto

- **1. Títulos:**
  - Los títulos de sección y de grupo son verdes (`c.heading`) y los chips son rellenos terracota, o melocotón en oscuro. Se distinguen en las cuatro variantes.
  - Falta la negrita (hallazgo 2).
- **2. Estructura en los dos temas:**
  - Las hojas `hoja-inicio-*`, `hoja-today-*` y `hoja-settings-*` muestran las mismas secciones en el mismo orden en claro y oscuro.
  - Con Muy grande cambia solo lo que cabe en pantalla.
- **3. Entrenar:**
  - Tiene una tarjeta ancha (Mis rutinas), dos medias (Mapa corporal y Lista de ejercicios) y dos anchas (Registrar entrenamiento y Mis récords).
  - No hay lista «paso a paso» ni «Rutinas de Marcos» en la QA.
- **5. Teclado:** hallazgo 1.
- **6. Diagnóstico:**
  - «Ejecutar pruebas» muestra cada prueba con ✓ y una frase.
  - Debajo está «Enviar reporte a Marcos», con la nota «Se abre tu correo… No incluye tus datos».
  - Al tocarlo se abre Gmail (`ComposeActivityGmailExternal`). Lo cerré sin enviar y no saqué captura.
  - El cuerpo sale de `diagnosticsReportText`: la versión, el teléfono, el esquema y una línea por prueba («OK» o «FALLA» con su nombre). No lleva detalles ni datos de la persona.
- **7. Legal:** las dos opciones abren el navegador del ZTE (`com.zte.nubrowser`), y Atrás vuelve a Ajustes.
- **8. Coach › Mensajes:**
  - Abre `https://wa.me/<número de Marcos>`. El ZTE no tiene WhatsApp, así que se abrió en el navegador.
  - En un teléfono con WhatsApp, `wa.me` abre la app.
  - No se envió nada.
- **9. Enlace roto:**
  - `adb shell am start -a android.intent.action.VIEW -d "comefeliz-qa://no-existe"` muestra «No disponible» con «Atrás» e «Ir a Inicio». Atrás volvió a la pantalla anterior (Coach). Ver `despues/no-disponible.jpg`.
  - Sin `-a`, Android no entrega el enlace y solo trae la app al frente. Para probarlo hay que usar `-a VIEW`.

## Complemento: galería del agente E (emulador, candidata-20)

La galería completa de 68 pantallas está en `docs/QA_54_GALERIA.md` y en `assets/ui/qa/encargo-54/galeria/`. Además de lo anterior, encontró esto:

- **Registrar comida sigue distinto en claro y en oscuro.** El ZTE no lo revisó, porque no estaba entre las tres pantallas del punto 2.
- **Los títulos de sección de la pantalla Alimento siguen en gris**, no en verde.
- **En Registrar entrenamiento, el chip «Buscar» hace lo mismo que la caja de búsqueda.**
- **Perfil y Macros redondean distinto:** Perfil dice «Estatura 5 pies 9 pulg.» y Macros dice «Altura 5 ft 8.9 in». No coinciden ni la palabra ni el redondeo.
- **El texto de fuentes al pie de Ajustes sigue siendo largo.**
- **En el emulador, el campo «Peso» de la bienvenida duplicó el último dígito** (79 pasó a 799). Hay que comprobarlo en el ZTE: lo hará el encargo 51.

## Paso 10: arranque en frío ×5 (auditoría 440, 081)

- **Actividad:** `com.marcosfeliz.comefeliz.qa/.MainActivity`, sacada con `cmd package resolve-activity --brief`.
- **Método:** antes de cada arranque, `am force-stop`; luego `am start -W -n …`.

| Arranque | LaunchState | TotalTime (ms) | WaitTime (ms) |
|---|---|---|---|
| 1 | COLD | 3 575 | 3 614 |
| 2 | COLD | 3 133 | 3 160 |
| 3 | COLD | 2 964 | 2 999 |
| 4 | COLD | 2 996 | 3 022 |
| 5 | COLD | 2 960 | 2 994 |
| **Media** | | **3 126** | **3 158** |

- Los 5 arranques terminaron en Inicio («¿Qué quieres hacer?»), sin «Algo salió mal». Ver `despues/arranque-frio-5.jpg`.
- El primero es más lento, como es normal (cachés del sistema en frío).

## Paso 11: recordatorios con cambio de zona horaria (auditoría 440, 113)

**Cómo lo probé**
- Los avisos se programan como alarmas a una hora absoluta (`expo-notifications`, tipo fecha). La app los vuelve a planear cada vez que pasa al frente (`src/lib/startup.ts`).
- Revisé las alarmas de la QA con `dumpsys alarm`.
- Para no esperar, cambié la zona con `cmd alarm set-timezone` y adelanté el reloj a mano.
- Al terminar volví a la zona y la hora automáticas: `auto_time 1` y `auto_time_zone 1`, en America/Santo_Domingo.

| Paso | Qué pasó | ¿Correcto? |
|---|---|---|
| Línea base en Santo Domingo (UTC−4) | 20 alarmas. El aviso de la mañana, a las 07:55. | Sí |
| Cambio a Nueva York (UTC−5) con la app en segundo plano | Las alarmas no se movieron. El aviso de las 07:55 quedó a las **06:55 hora de Nueva York**. | **No** |
| Reloj adelantado a las 06:54 (NY) del 9-dic | A las 06:55 locales llegó «Día 2 de tu reto», **una hora antes** de lo que debía. | **No** |
| Abrir la app (vuelve al frente) en NY | Vuelve a planear, pero **con la zona vieja**: las horas siguen corridas una hora. | **No** |
| Cerrar la app a la fuerza y abrirla en NY | Ahora sí quedan a la hora local (07:5x en NY). No hay duplicados. | Sí |
| Volver a Santo Domingo y pasar la app al frente | Otra vez corridas una hora (08:57). | **No** |
| Cerrar y abrir de nuevo | Bien: 07:57, 12:57 y 19:12 en Santo Domingo. No hay duplicados. | Sí |

**Conclusión: los avisos no se duplican, pero llegan una hora corridos después de un cambio de zona hasta que la app se reinicia.**
- Causa probable: el JavaScript de la app (Hermes) guarda la zona horaria del momento en que arrancó el proceso. Por eso volver a planear al pasar al frente usa la zona vieja.
- Quien viaje o cambie de horario y no cierre la app recibirá los avisos a la hora equivocada.
- **Arreglo sugerido:** al recibir `ACTION_TIMEZONE_CHANGED`, o cuando `deviceTimeZone()` no coincida con la zona guardada en `remindersPlanned`, calcular las horas con la zona nueva sin usar el `Date` local de Hermes. Otra opción es usar disparadores diarios o de calendario (`DAILY` o `CALENDAR`), que Android recalcula solo.

**Otras notas**
- **Avisos dobles a las 07:55:** ya estaban antes de la prueba, en varios días. Son dos avisos distintos a la misma hora; uno es el del reto («Día N de tu reto»). No son duplicados por el cambio de zona.
- **Desfase de minutos:** después de adelantar el reloj, las alarmas quedaron a las 07:57:27 en vez de las 07:55. Antes de tocar el reloj estaban a las 07:55:39. Puede deberse al cambio manual de hora; habría que revisarlo con la hora automática.
- **El teléfono quedó como al empezar:**
  - el recordatorio de Cena, apagado y a las 19:00 («14 recordatorios preparados»);
  - la zona, America/Santo_Domingo;
  - la hora y la zona, automáticas.
