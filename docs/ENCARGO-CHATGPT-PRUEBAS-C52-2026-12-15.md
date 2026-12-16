# Encargo a ChatGPT (Dot) · Pruebas de las correcciones sobre la C51 · 15-dic-2026

Marcos pidió que esto lo haga ChatGPT. Claude coordina y revisa lo que entregues. Lee este archivo en la rama `claude/expo-calorie-counter-app-8ltevm` del repositorio marcosfeliz28/come-feliz.

## Qué hay que probar
Rama con las correcciones: `claude/correcciones-c51`, cabeza `fdc2fd349a1bbdb663499d61c63652d57ba9508a` (base C51 `c532683c`). Informe con cada cambio: `docs/INFORME-CORRECCIONES-C51-2026-12-15.md`. Los cuatro cambios son: navegación de Suplementos (`c22d4b47`), mapa corporal (`f33a6ca5`), Central coach_replay (`f3d1c18c`), «Diferencia» y aviso de repeticiones (`8fd7a2c5`, `7e347885`). En pruebas automáticas todo pasa (tsc, 442 suites de la app, servidor 1160, Central tsc). **Nada está probado en teléfono ni en la Central real.** Esa es tu tarea.

## Reglas
- Marcos autoriza las pruebas en los teléfonos ZTE Z2473 y OUKITEL C57 S y en la Central local, solo con instalaciones de QA (`com.marcosfeliz.comefeliz.qa`), datos ficticios y servidor local. Sin compras, sin cuentas reales, sin enviar correos, sin tocar producción, Cloudflare, DNS ni créditos. No publiques ni despliegues. No cambies código: si algo falla, descríbelo con evidencia y propón el parche en tu informe.
- Si no puedes compilar o instalar la candidata de esa rama (`npx expo` / el flujo de `docs/ENCARGO_PC.md`), dilo de inmediato y no inventes resultados: en ese caso solo entrega la parte «Qué sí puedes hacer sin teléfono» de abajo y dile a Marcos que Claude PC compile.
- Distingue siempre PASA / FALLA / NO PROBADO con evidencia (nombre de archivo, SHA-256, hora, teléfono, versión, build SHA). Nada «aprobado» sin evidencia.
- No subas capturas con datos personales. Archivos de evidencia en una carpeta `qa-c52/` con `SHA256SUMS.txt` calculado sobre los archivos tal como quedan en Git (LF).

## Pruebas (cada una en ZTE y OUKITEL, 3 corridas, PASA solo si pasan todas)
1. **Navegación de Suplementos.** A: Coach → Suplementos → Creatina monohidrato → «Explorar suplementos» → Atrás → Atrás. PASA: tras Explorar se ve la lista sin duplicarla; el primer Atrás deja la lista, el segundo Coach; la ficha no reaparece. A2: lista → ficha → «Relacionados» → otra ficha → Explorar → Atrás debe llegar a la lista y luego a Coach. B: abrir `comefeliz-qa://supplement?id=creatine` en frío y con la app abierta en Inicio; Explorar; Atrás: se abre la lista y Atrás sale a Inicio, sin volver a la ficha ni pantalla en blanco.
2. **Mapa corporal.** Las 21 zonas (10 Frente, 11 Espalda) por dos vías: la etiqueta y el centro del marcador en la figura, cada una desde una selección distinta (p. ej. Trapecio o Glúteos). Claro y oscuro, escala 1,0. Exigido 21/21 por ambas vías. Atención en Espalda: Deltoide lateral, Deltoide posterior y Abductores deben seleccionar lo que ilumina su resalte, y Glúteos debe seguir respondiendo en su zona baja. Anota también cualquier zona cuyo marcador toque otra.
3. **«Diferencia».** OUKITEL, Progreso → Comparar semanas (necesita Macros avanzada en QA). Cuatro ajustes: sistema 1,0 + letra Normal; 1,3 + Normal; 2,0 + Normal; 1,0 + «Muy grande». Registra `adb shell settings get system font_scale` y mide la altura de la fila. PASA: la fila crece al subir la letra, una línea, sin cortar ni partir; con letra grande la etiqueta va arriba y los tres valores alineados bajo sus cabeceras; con 1,0 + Normal el aspecto no cambia.
4. **Repeticiones.** Un ejercicio con series: escribir 99999 y pulsar «Anotar serie»: debe salir «Las repeticiones van hasta 1000…» y el 99999 seguir en el campo; 1000 guarda; 1001 avisa; peso 1001 kg y 2205 lb avisan. Con un toque en el campo sin teclear el texto no debe cambiar (si ocurre con `adb input tap`, apúntalo como posible efecto del arnés).
5. **Central (PC).** Con la rama `claude/correcciones-c51` en `coach-app`, servidor local en `127.0.0.1`, lista de clientes ficticios abierta (temporizadores activos): publicar 10 avisos seguidos con «Publicar mensaje». PASA: el registro del servidor muestra 0 respuestas 401 y la interfaz nunca dice «Esta petición ya se usó.»; el mensaje individual y el de difusión llegan una sola vez. Anota si aparece la burbuja «No se pudo leer este mensaje» (no debería en mensajes nuevos).

## Pendientes del encargo 87 de Claude PC (si puedes)
Están en `docs/ENCARGO_PC.md` (dictamen 86b, «Siguientes pasos»): congelación en la ventana de 1,5–2 s tras la lista con guion y fotogramas; punto 110 (desplazar y tocar, 10 veces); tiempos separados arranque / lista; cambio de llave real en una D1 local limpia; conteos C46→C51. Ejecuta los que puedas y marca el resto NO PROBADO.

## Qué sí puedes hacer sin teléfono
- Con la rama en `claude/correcciones-c51`, comprueba por lectura que cada corrección hace lo que dice el informe y busca errores (casos límite, regresiones). Cita archivo y línea.
- Revisa que ninguna prueba nueva sea trivial (que falle sin el arreglo). Si puedes, ejecútalas contra `c532683c` y contra `fdc2fd34` y compara.

## Entrega
`docs/revisiones-dot/2026-12-15-PRUEBAS-C52.md` en tu rama `chatgpt/visual` (más la carpeta `qa-c52/` si hay evidencia), con una tabla: prueba, teléfono, corrida, PASA/FALLA/NO PROBADO, evidencia. Al final, una línea por prueba. Avisa a Marcos con el commit y el SHA-256 de tu informe.

## RONDA 2 (15-dic, por orden de Marcos: de ahora en adelante las pruebas las hace ChatGPT, no Claude PC)
Rama `claude/correcciones-c51`, cabeza 0008ee89ca0ae952dabafb8a7dd50378a455bbdb. Compila una candidata nueva (C53) e instálala en ZTE y OUKITEL con las mismas reglas de arriba. Repite:
1. Suplementos A, A2 y B (3 corridas por teléfono): con el arreglo nuevo A2 debe llegar a Coach con un solo Atrás tras Explorar y sin que reaparezca la ficha. Comprueba también que la lista no esté duplicada (que el siguiente Atrás llegue a Coach).
2. «Diferencia» con letra «Muy grande» de la app y sistema 1,0, además de los otros tres ajustes: la fila debe crecer y apilarse.
3. Pendientes del encargo 87: cambio de llave real en una D1 local limpia y conteos C46→C51.
4. Incidencia: si «Algo salió mal» vuelve a salir al abrir Progreso, guarda el tipo de excepción y el componente (log local).
Entrega: `docs/revisiones-dot/2026-12-15-PRUEBAS-C53.md` con PASA/FALLA/NO PROBADO y evidencia con SHA-256. Claude revisa leyendo, sin Fable.

## RONDA 3 (16-dic): candidata 53, cabeza 13d5494b
Compila e instala la candidata 53 (rama `claude/correcciones-c51`; bundles en `assets/ui/qa/candidata-53/`) con las mismas reglas. Prueba solo lo nuevo:
1. **Visor de fotos con TalkBack y teclado** (OUKITEL y ZTE, dos fotos ficticias): al abrir, el foco va a «Cerrar»; Tab y Mayús+Tab ciclan solo entre Cerrar, Anterior y Siguiente (nunca Atrás, Inicio ni «Tomar foto»); al cambiar de foto se anuncia «Foto N de 2» y la fecha; en la primera Anterior está deshabilitado y en la última Siguiente; al cerrar, el foco vuelve a la miniatura; una captura de pantalla sigue bloqueada. PASA si todo se cumple.
2. **Cinco videos en la rutina** (Entrenar → rutina → Técnica): video en `cf-sw15-banded-lateral-walk`, `press-cerrado-con-barra` y `toques-de-talon`; fotos en `cf-sw15-step-ups` y `extension-de-cadera-en-maquina`. En los tres de video, un ciclo, pausa de 2 s y reanudar sin negro ni congelación; con movimiento reducido encendido solo debe verse la imagen fija del clip.
3. **Curl en polea** (`cf-sw15-cable-curl`): lista, ficha y rutina, tema claro y oscuro: la misma deportista, barra recta con las dos manos y el cable entero sin cortar. FALLA si reaparece el asa individual.
Entrega `docs/revisiones-dot/2026-12-16-PRUEBAS-C54.md` con PASA/FALLA/NO PROBADO y SHA-256.

## RONDA 4 (16-dic): candidata 54, cabeza 6425b9f6 · SOLO el visor de fotos
Compila e instala la candidata 54 (`assets/ui/qa/candidata-54/`, rama `claude/correcciones-c51`). **Trae código nativo Kotlin no compilado**: si Gradle falla, dime el error exacto (archivo y línea de `modules/secure-screen`) y no lo arregles. Repite SOLO el visor de fotos en OUKITEL y ZTE, con teclado: (1) abrir una miniatura: volcar el foco de teclado, debe ser «Cerrar»; (2) Tab×2: Cerrar → Siguiente/Anterior → Cerrar, nunca Atrás ni Inicio; (3) Mayús+Tab×2: recorrido inverso dentro del visor; (4) primera y última foto: el bucle salta el botón deshabilitado; (5) Cerrar (Intro): el foco vuelve a la miniatura; (6) la captura de pantalla sigue bloqueada. Anota el paso en que falla y qué elemento tiene el foco. El anuncio hablado de TalkBack sigue NO PROBADO si no puedes oírlo. No repitas lo que ya pasó (videos, curl).
Entrega `docs/revisiones-dot/2026-12-16-PRUEBAS-C55.md` con PASA/FALLA/NO PROBADO y SHA-256.

## RONDA 5 (16-dic): candidata 55, cabeza c59b17eb · el mismo visor
La 54 no compiló (`SecureScreenModule.kt:33`, firma de `AsyncFunction`). Corregido en la 55 (`assets/ui/qa/candidata-55/`). Compila e instala la 55 y repite SOLO los 6 pasos de la RONDA 4 (visor de fotos con teclado, OUKITEL y ZTE). Si Gradle falla otra vez, pega el error exacto (archivo, línea y mensaje) y no lo arregles. Entrega `docs/revisiones-dot/2026-12-16-PRUEBAS-C56.md`.
