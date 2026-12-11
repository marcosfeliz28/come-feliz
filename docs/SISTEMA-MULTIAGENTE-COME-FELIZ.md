# Sistema multiagente de Come Feliz (diseño, 11 dic 2026)

**Tarea:** todo lo que tenga que ver con Come Feliz (app, servidor, Central, fotos, videos, textos, pruebas, tiendas).
**Meta:** que un pedido de Marcos llegue a una candidata probada sin que él copie ni pegue, parando solo en las decisiones que son suyas.

## 1. Reglas que no se rompen (el «guardián» las aplica)
Marcos decide siempre: gastar créditos o dinero, publicar en tiendas, desplegar el servidor, borrar o migrar datos, cuentas y claves, textos legales o de salud. Nunca se afirma una prueba que no se corrió. Nunca se pide una clave en el chat. Marcos es «Coach de fitness», nunca médico; nada «garantizado».
Semáforo de riesgo: **verde** (gratis y reversible: código en copia aparte, borradores, imágenes gratis) se hace solo; **amarillo** (gasto menor ya aprobado como tope, o subir a la rama) se hace dentro del tope; **rojo** (lo de arriba) se detiene y pide el sí.

## 2. Los agentes
| # | Agente | Quién es hoy | Recibe | Decide | Entrega al siguiente |
|---|---|---|---|---|---|
| 1 | **Director** | Claude (yo) | Pedidos de Marcos, el registro (233 puntos), informes | Orden, a quién se asigna, nivel de riesgo, qué significa «listo» | Un **encargo** con: objetivo, entradas, definición de listo, tope de gasto y fecha |
| 2 | **Contenido** | ChatGPT («Dot») | Encargo + referencias | Cómo producir; cotiza antes de gastar; máximo 2 retomas por pieza | Archivos con nombre fijo (`<id>-start/-end`), cotización, bitácora |
| 3 | **Constructores** | Agentes baratos (sonnet) en copias aparte | Encargo de código + hallazgos | Cómo arreglar sin tocar lo prohibido | Commit con pruebas nuevas + informe corto |
| 4 | **Integrador** | Claude | Salidas de 2 y 3 | Qué entra, cómo resolver conflictos | **Candidata N** (bundle + LEEME + huella) |
| 5 | **Verificador** | Comprobaciones automáticas + un revisor distinto del autor | Candidata | Pasa o vuelve (tipos, pruebas, tienda, configuración) | Veredicto con salida literal de los comandos |
| 6 | **Probador** | Claude PC (ZTE, OUKITEL, emulador) | Candidata + encargo numerado | Qué falla, qué sigue igual, qué es nuevo | Informe con capturas, mediciones y evidencia |
| 7 | **Auditor** | ChatGPT/Gemini/DeepSeek + auditor de auditorías (Claude) | Candidata + informes | Problema / OK / no verificable, separando «leído» de «ejecutado» | Matriz con evidencia; lo no verificable no se cuenta como fallo |
| 8 | **Guardián** | Claude con lista fija | Todo lo que pide gasto, publicar, desplegar o tocar datos | Verde, amarillo o rojo; si el tope alcanza | Aprobado dentro del tope, o **pregunta a Marcos** con precio y plan |
| 9 | **Servidor** | Claude | Orden de Marcos | Con punto de restauración, ensayo en copia, prueba rápida, regreso atrás | Registro de despliegue |
| 10 | **Archivista** | Claude | Todo lo anterior | Qué se anota y qué lección sale | Registro, estado, sala, lecciones |

## 3. Flujo (cada flecha lleva un paquete con evidencia)
Pedido de Marcos → **Director** (encargo + riesgo) → **Contenido** y/o **Constructores** en paralelo → **Integrador** (candidata) → **Verificador** → **Probador** → **Auditor** → **Guardián** → (solo si es rojo) **Marcos** → **Servidor** / publicación → **Archivista**.
Cada agente solo avanza si recibe: el encargo, la salida del anterior y su evidencia. Si falta algo, lo devuelve; no lo supone.

## 4. Manejo de errores
- **Clasificar:** transitorio (red, servicio caído, contenedor reiniciado), defecto (código o contenido mal), bloqueo (falta un permiso, una clave o una decisión) o riesgo (puede dañar datos, dinero o reputación).
- **Transitorio:** un reintento con un cambio concreto. Si falla de nuevo es real. Ejemplo vivido: Higgsfield rechazó la máscara tres veces sin cobrar; se cambió el método y se mezcló el resultado en local.
- **Defecto:** vuelve al agente que lo causó, con la evidencia y un caso de prueba que debe quedar. Un agente distinto revisa el arreglo.
- **Bloqueo:** se anota y se avisa a Marcos una vez, con qué falta y qué se hace mientras. Nunca se esquiva un permiso denegado ni se concede por él.
- **Riesgo:** se detiene todo lo que dependa y se pregunta.
- **Disyuntores:** máximo 2 retomas por pieza, tope de créditos por lote, tiempo máximo por tarea; al llegar al límite se escala en vez de insistir.
- **Marcado de «hecho»:** solo con evidencia (salida del comando, captura o informe). «Leído en el código» no es «probado en el teléfono».
- **Continuidad:** el estado vive en archivos (registro, `docs/ESTADO-CLAUDE.md`, sala, encargos), no en la memoria de una conversación. Si el contenedor o la conversación se reinicia, se retoma desde ahí.

## 5. Cómo mejora solo con el tiempo
1. **Lecciones:** cada hallazgo se escribe como regla en `docs/LECCIONES.md` (qué pasó, causa, regla nueva, cómo se comprueba). Cada agente la lee al empezar. Ejemplos reales que ya serían reglas: fotos con manos y apoyos visibles, un solo hombre de referencia, fondo claro; no integrar fotos sin id verificado; cotizar con las referencias exactas; no confundir 87 con 83 sin cruzar ids; el aviso «estimados» en toda estimación de IA.
2. **Cada defecto deja una prueba:** nada vuelve a fallar por lo mismo sin que una prueba lo detecte.
3. **Métricas** en cada candidata: defectos que llegaron al teléfono, retomas por foto aceptada, créditos por pieza aceptada, tiempo del pedido a la candidata probada.
4. **Revisión semanal automática:** el Director compara métricas, propone cambios a plantillas y listas, y los aplica solo si son verdes; los amarillos y rojos piden visto bueno.
5. **Qué agente falla más** se detecta por las métricas y se le baja la autonomía o se le agrega un revisor.

## 6. Qué ya existe y qué falta para que Marcos no copie y pegue
Ya existe: el registro, los encargos numerados, la sala con ChatGPT, los agentes en copias aparte, las pruebas y los despliegues con punto de restauración.
Falta: ChatGPT y Claude PC leen hoy sus indicaciones porque Marcos se las pega. Para quitarle eso hay que (a) que cada uno revise la rama cada cierto tiempo, y (b) un aviso programado (por ejemplo cada hora) que despierte al Director a revisar la rama y las entregas. Eso lo montamos con tareas programadas y requiere que Marcos autorice a ChatGPT y a la PC a empezar solos desde esos avisos.
**Límite honesto:** nada de lo «rojo» puede ser automático. «Sin que yo intervenga» vale para lo verde y lo amarillo dentro de los topes; para publicar, gastar fuera del tope o tocar datos, el sistema se detiene y pregunta.
