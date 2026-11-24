# Levantamiento: lo que falta para terminar Come Feliz (24 de noviembre de 2026)

Hecho con `PENDIENTES.md`, `CENTRAL_COACH.md`, `AUDITORIA.md` y el estado del código. **La app no está lista para
publicar** y la auditoría no se da por cerrada. Distinguimos: **hecho en código** (probado solo con pruebas
automáticas y en la web), **pendiente que hago yo**, **pendiente que decide o hace el dueño** y **pendiente de
verificar en teléfonos reales** (nada se ha probado en Android, iPhone ni con lector de pantalla).

## 1. Estado en una línea por parte

| Parte | Estado |
|---|---|
| App de calorías | Completa en código; 609 pruebas. Sin probar en teléfonos |
| Servidor (Cloudflare) | En línea y sano; fase de retos, planes y chat **apagadas** a propósito |
| Central de Marcos (PC) | C1 a C9 hechas; probada con datos de ejemplo, **no en Windows real** |
| Chat, «Mi plan», revisión semanal | Hechos de punta a punta en pruebas; **apagados** hasta tener las llaves de la Central |
| Tiendas | Nada publicado. Sin cuenta de Apple; Google sin verificar |

## 2. Lo que hago yo, sin depender de nadie

| # | Qué | Nota |
|---|---|---|
| Y1 | Integrar la base de alimentos v2.1 (rama de la PC) y revisar la mezcla de fuentes | Espera que la rama se suba |
| Y2 | Mejoras de calorías sin módulo nativo: % de grasa con las medidas, cada cuánto pesarse, «Tu mes» en imagen, modo lectura fácil, pantalla «qué sale de tu teléfono», promedio de 7 días del peso | |
| Y3 | Coaching: avisos a un grupo, horario de atención visible, varios menús por día para elegir, anotar peso y repeticiones por serie (y récords), el cliente elige qué ve Marcos | Los dos últimos son los más grandes |
| Y4 | C3b: audios en la app (añade `expo-audio` y permiso de micrófono: se declara en las tiendas) | Va con la primera compilación |
| Y5 | Con módulo nativo (nueva compilación): bloqueo con huella o código, pedir la reseña, tapar la cara en fotos | |
| Y6 | C8: revisión de seguridad completa del chat, la Central y los planes, y repasar `SEGURIDAD_2026-10.md` | Se hace al final, con todo encendido en una prueba |
| Y7 | Reportes de la IA en la Central (lista de lo que reportaron los clientes) | Del diseño original, sin hacer |
| Y8 | Pasar audios a texto y video de respuesta/técnica | Necesitan un servicio de pago y subir archivos grandes: **decidir antes** |

## 3. Lo que necesito que decidas

| # | Decisión | Recomendación |
|---|---|---|
| D1 | Foto con IA: ¿cuántas gratis y a qué precio el paquete? (hoy sin medir el costo real) | Medir con ~50 fotos primero (T5) |
| D2 | Leer etiquetas y corregir la foto hablando gastan IA: ¿se incluyen en el plan de pago? | Solo de pago, con límite diario |
| D3 | Mini-lecciones y retos de temporada: **los textos los escribe Marcos** | Empezar con 5 lecciones cortas |
| D4 | Preguntas del formulario de salud (C5) | Pocas y sin datos médicos; las pone Marcos |
| D5 | Audio a texto y video: ¿se hacen, y con qué servicio? | Después del primer lanzamiento |
| D6 | Firma de código del programa de Windows (cuesta dinero): hoy Windows avisa «aplicación desconocida» | Para uso propio, no hace falta |
| D7 | Paquetes de recetas de pago y «Invita a un amigo» | Después del lanzamiento |

## 4. Lo que solo puedes hacer tú (nunca por el chat)

| # | Qué | Frena |
|---|---|---|
| O1 | En tu PC: abrir la Central, crear la llave, hacer la copia con la frase, y pasarme las **dos claves públicas** (no son secretas) | Encender el chat |
| O2 | Llave de Expo, como «API credential» del entorno, sitio `api.expo.dev` | Toda compilación |
| O3 | Llave de Anthropic, en el panel de Cloudflare | Foto con IA |
| O4 | Google Play: verificar identidad, teléfono Android con la app Play Console y número; luego **12 personas probando 14 días seguidos** | Publicar en Android. Es lo que más tarda |
| O5 | Cuenta de Apple Developer y claves de Apple (O6 de `PENDIENTES.md`) | Publicar en iPhone |
| O6 | RevenueCat, AdMob y productos en las tiendas | Compras y anuncios |
| O7 | Nutricionista: revisar fórmula de proteína, 87 platos, semáforo, plato y menús de los retos | Publicar |
| O8 | Marcos: revisar videos (24 de glúteos y 80 nuevos), rutina de glúteos, textos de RepDB | Retos |
| O9 | Permiso por escrito de la mujer del personaje femenino de los videos | Retos |
| O10 | Abogado: devoluciones (guardar el informe), licencia de Open Food Facts | Retos / base de marcas |
| O11 | Subir a una rama la base nutricional v2.1 de la sesión de la PC | Y1 |

## 5. Lo que necesita teléfonos y servicios reales

| # | Qué |
|---|---|
| T1 | Compilación de prueba con EAS (Android primero; iPhone con cuenta de Apple) |
| T2 | Pruebas en Android, iPhone e iPad: chat, «Mi plan», botón de reportar, respaldos y restaurar, recordatorios, aviso de regreso, modo sin números con datos, TalkBack y VoiceOver |
| T3 | Central en Windows real: instalar, crear llave, chat, audio con micrófono, notificaciones |
| T4 | Compras de prueba: comprar, devolver, restaurar, webhook |
| T5 | Foto con IA con el modelo real: costo de ~50 fotos y las 7 fotos trampa |
| T6 | Declaraciones de las tiendas marcadas A VERIFICAR (`TIENDAS.md`, `PRIVACIDAD.md`), capturas desde un teléfono real |
| T7 | Captura de red de los anuncios contra la política de privacidad |
| T8 | Con D1 real: `batch` atómico y el cron |

## 6. Ruta más corta a la primera publicación (solo Android, sin retos)

1. **O2** llave de Expo → **T1** primera compilación. 2. **O4** verificar Google y reunir los 12 probadores (el
reloj de 14 días arranca cuando están todos). 3. **O3** llave de Anthropic → **T5**. 4. **T2** y **T6** durante esos
14 días. 5. **O7** revisión del nutricionista. 6. **Y6** revisión de seguridad final. 7. Publicar con tu permiso.
Chat, planes y retos se encienden después, sin frenar esto (O1, O9, O10).
