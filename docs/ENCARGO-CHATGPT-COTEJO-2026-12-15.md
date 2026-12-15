# Encargo a ChatGPT (Dot) · Cotejo y resolución de pruebas pendientes · 15-dic-2026

Lee este archivo en la rama `claude/expo-calorie-counter-app-8ltevm` (repositorio marcosfeliz28/come-feliz). Las rutas de abajo son de esa rama.

## Reglas
- No publiques, no despliegues, no toques Cloudflare, no gastes créditos, no ocupes los teléfonos, no apliques cambios a la app.
- No puedes probar en teléfonos ni desplegar el servidor: «resolver» = diagnosticar, escribir el parche y dejar los pasos de la prueba. Lo que necesite teléfono o servidor, márcalo como bloqueado.
- Parches como `.patch` o bloque de diff dentro de tu informe. Claude los integra y los revisa con Fable.
- Nada «aprobado» sin evidencia (archivo y línea, o carpeta del informe de QA). Si no encuentras la prueba, di «no encontrada». «No sé» es válido; inventar un resultado no.
- Entrega: `docs/revisiones-dot/2026-12-15-COTEJO-Y-RESUELTO.md` en tu rama `chatgpt/visual`, más ZIP con SHA-256 si Marcos lo pide.
- Para cada punto: 1) qué dice el registro; 2) qué prueba existe de verdad (QA, candidata, teléfono, captura); 3) qué falta (prueba en teléfono / en la PC / bloqueado por servidor o cuentas); 4) pasos exactos para Claude PC, numerados, con criterio PASA/FALLA y qué adjuntar.

## SECCIÓN A · Entregados sin prueba punto por punto
La app corre con ellos en las candidatas 46 y 51 (c51 = `c532683c`, bundle en `assets/ui/qa/candidata-51/`), pero no hay prueba específica.
- **214, 232, 234, 236, 241** (candidatas 21 a 29): ¿hay prueba específica del humanoide de 21 zonas (resaltes, claro y oscuro, etiquetas, botones accesibles) y del visor de fotos con TalkBack? Mi lectura: no. Confírmalo o corrígelo. La letra «Muy grande» en el OUKITEL quedó con duda (punto 10 del dictamen 86 en `docs/ENCARGO_PC.md`): aclara si equivale a 1,3 o a 2,0 y redacta la prueba exacta.
- **136, 157, 177, 179** (candidata 19; meta vigente por fecha, resumen al terminar el reto, recordatorio de respaldo a los 30 días, títulos sin nombres técnicos): confirma que siguen en el código de la c51 y redacta una prueba de 3 a 5 pasos por punto para el próximo encargo a la PC.
- **198, 203** (clics muertos; diseño de ~53 pantallas): lista las pantallas a capturar en claro y oscuro con la ruta para llegar a cada una, y los clics que el encargo 51 dice haber arreglado, con el resultado esperado.

## SECCIÓN B · Dudas: resolverlas
- **110, toque que se pierde en Suplementos.** El QA75 midió 9-10 s en frío y el QA85 midió menos de 1 s en 4 aperturas. Diagnostica por qué mirando `assets/ui/qa/` y los commits de las candidatas 43 a 46; di cuál prueba es la fiable. Si el código aún puede congelar el hilo (`localeCompare`, JS síncrono al abrir), señala archivo y línea y propón el parche. Redacta la prueba de congelación que el 85b no entregó: 4 aperturas en frío, tocar una fila entre 1,5 y 2 s después, capturar que la ficha abre, con el tiempo medido.
- **246, perfil de compras de prueba.** Faltan las filas 9, 13, 17, 27, 28, 29 y 45. Para cada una di qué necesita (reto terminado, servidor o cuenta de tienda); para las que se pueden probar ya, escribe los pasos; para las otras, una nota de bloqueo con el nombre exacto de lo que falta.
- **255, 8 videos nuevos.** Confirma con `assets/ui/qa/qa-encargo-86/` que 53 de 58 tienen botón en la rutina; marca los «no concluyentes» (Plancha, Curl martillo, Elevación de rodillas, Tríceps) y redacta la prueba de cada uno. Los otros 5 (`cf-sw15-step-ups`, `extension-de-cadera-en-maquina`, `press-cerrado-con-barra`, `toques-de-talon`, `cf-sw15-banded-lateral-walk`) NO son un fallo: son videos «con reserva» y en la rutina muestran fotos a propósito (`src/data/higgsfieldSelection.ts` `MEDIA_PROVISIONAL`; `src/components/OwnExerciseMedia.tsx` línea 38). No propongas cambiarlos: espera la decisión de Marcos.

## SECCIÓN C · No se pueden probar sin servidor, chat o cuentas
Para cada punto, una ficha: qué necesita; cómo se prueba el día que exista (pasos numerados); dónde está en el código; si hoy se puede comprobar algo con pruebas automáticas.
- **106, 117, 131, 149, 155, 156, 158** (demo del revisor, aviso fuera de horario, renovar 1 mes, ejemplos del chat, aviso a 5 días, «Avísame el lunes», pagar sin tarjeta).
- **107, 166, 212** (reenviar el plan al cambiar de teléfono) y **139** (próximo ajuste cada 28 días).
- **20, 254, 258** (textos legales, correcciones del abogado, aviso si el servidor falla): confirma en el código que está todo listo y prepara la **lista de verificación del día del despliegue** (la decide Marcos): migraciones pendientes incluida la 0025, qué cambia en la web pública (`/privacy`, `/terms`, `/support`, `/delete-account`), cómo se comprueba después y cómo se vuelve atrás. No despliegues.

## SECCIÓN D · «En curso»: respuesta obligatoria por punto
Tabla con columnas: punto, estado real hoy, qué hiciste, qué falta, quién lo debe hacer, fecha estimada. Sin «en proceso» sin dato. Si depende de Marcos, escribe la pregunta exacta.
- **9, 25, 216, 218, 10** (fotos y videos): son el mismo trabajo repetido. Escribe el texto de UN solo punto fusionado: hecho (8 buenos de 17 videos, 6 retenidos, 4 sin render), lo que falta, costo estimado y plan para el 18-dic. Cotiza sin gastar.
- **195:** lista los ejercicios que hoy muestran solo el ícono de pesa, con su id.
- **233:** lista los curls de bíceps de la app (id y miniatura) para que Marcos diga cuál está mal; estado de las patadas de glúteo y la sentadilla en Smith.
- **42:** describe la lista duplicada tras «Explorar suplementos» (3 veces «Atrás» hasta Coach) y propón el parche de la pila de navegación; entrega la maqueta que falta o di cuándo.
- **100:** confirma que la candidata 47 trae el aviso y que solo falta desplegar, y qué migración exige.
- **138:** cuenta cuántas de las ~40 fichas con fuente tienen `checkedAt` (incluye archivos de datos y JSON) y lista las que faltan. Tabla de las 14 discrepancias (`docs/entregas-dot/P138-RESUMEN-DISCREPANCIAS.md`, rama `chatgpt/visual`) con la columna «qué haría una persona para decidir». No escribas afirmaciones de salud ni cambies fichas.
- **221, 252, 238, 304** (textos viejos del registro): propón el texto nuevo de 1 a 3 líneas. 221 y 252: la PC va hasta el QA86; el 85b salió incompleto y falta el 86b. 238: Nemotron en pausa. 304: la web es comefeliz.app, rama `claude/web-comefeliz`, publicación terminándose.

Al final, una línea por tarea: «entregado», «bloqueado por…» o «necesito de Marcos: …».
