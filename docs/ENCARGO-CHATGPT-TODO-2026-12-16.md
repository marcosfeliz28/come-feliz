# Encargo a ChatGPT (Dot) · Todo lo pendiente que puedes hacer ahora · 16-dic-2026

Por orden de Marcos: todo lo que falte y que ChatGPT pueda hacer, lo hace ChatGPT. Claude coordina y revisa leyendo (sin Fable). Las pruebas en teléfonos y en la Central las haces tú (no Claude PC).

## Reglas
- No publiques, no despliegues, no toques Cloudflare, DNS ni el servidor (el despliegue del servidor lo hace la sesión de obra por orden de Marcos), no gastes créditos (el 18-dic llegan 3.000: ese día solo cotizas y Marcos autoriza), no cambies la app salvo parches escritos en tu informe.
- PASA / FALLA / NO PROBADO con evidencia y SHA-256. Nada «aprobado» sin evidencia. Carpeta `qa-c54/` para evidencias.
- Entrega todo en `docs/revisiones-dot/2026-12-16-TODO.md` (rama `chatgpt/visual`), con una línea de cierre por tarea. Avisa a Marcos con commit y SHA-256.
- Lee las rutas en la rama `claude/expo-calorie-counter-app-8ltevm`; el código de la app está en `claude/correcciones-c51` (cabeza `0008ee89`, candidata 52; bundles en `assets/ui/qa/candidata-52/`).

## A. Segunda vuelta del cotejo (dictamen `docs/DICTAMEN-COTEJO-DOT-2026-12-15.md`, 2fabcf17)
Entrega lo que quedó devuelto: 195 y 233 rehechos sobre C51/C52 (ids reales de las 54 filas sin foto; curls con id y miniatura); 139 corregido (el reto es de 28 días, no 21); sección C con pasos numerados y líneas de C52 (117 con sábado de 9 a 12); lista de despliegue completa con comandos, puerta previa y vuelta atrás (el despliegue lo ejecuta la obra; tu lista le sirve de guion); blob de QA65 `fc7fb8fb`; texto fusionado de 9/25/216/218/10 (8 buenos de 17 videos, 6 retenidos, 4 sin render; plan del 18-dic).

## B. Texto de los servicios en la web (comefeliz.app)
Marcos dijo: «los planes incluyen protocolo de suplementación, rutina personalizada y dieta personalizada». Aplica, en español e inglés, sustituyendo «Escríbenos y te contamos qué incluye»:
- Plan con coach: protocolo de suplementación, rutina personalizada y plan de alimentación personalizado.
- Plan glúteos: lo mismo, enfocado en glúteos.
- Solo rutina: rutina personalizada.
- Guía de alimentación: plan de alimentación personalizado (orientación general, no clínica).
Reglas: sin nombrar suplementos, dosis ni beneficios; Marcos sigue siendo «Coach de fitness y de transformación, no es médico ni nutricionista»; sin precios; sin «garantizado». Entrégalo como `index.html` nuevo con SHA-256 (sobre la web publicada WC8.1; pídele a Marcos el archivo actual si no lo tienes) y la lista de diferencias. No publicar: Claude lo pasa a la sesión de obra.

## C. Web: pendientes de tu lado
- Prueba la web publicada (`https://www.comefeliz.app` y `https://comefeliz.app`) en los dos teléfonos, en el navegador: carga, idioma ES/EN, botones de correo y de WhatsApp (abre el borrador sin enviar), botones 3D con foco y toque, `/privacy`, `/support`, `/terms`, `/delete-account`. Sin enviar mensajes.
- Resuelve o deja una propuesta para las dos dudas abiertas: ruta `/en` y canal del Reto de 21 días (WhatsApp o correo).

## D. App: pruebas y parches que puedes hacer
1. Mensaje de la Central: el resumen dice «Enviados 1» y no muestra al cliente excluido. Escribe el parche para mostrar «1 excluido en revisión» (coach-app/src/main.ts ~846, coach-app/src/broadcastSend.ts ~116/192/239). Parche en tu informe; Claude lo integra.
2. Galería: las 18 rutas que faltan de las 71 de QA52, claro y oscuro, en los dos teléfonos.
3. Letra: combinaciones cruzadas (sistema 1,0 / 1,3 / 2,0 × app Normal / Grande / Muy grande) en Hoy, Entrenar, Suplementos y Mapa, claro y oscuro: texto cortado o ilegible.
4. Mapa corporal: lista de ejercicios por zona (correspondencia anatómica) para las 21 zonas, con captura de cada una, y confirma la tira de Abductores (muslo vs cadera) contra `docs/medios/humanoide-21-zonas/overlay-espalda.jpg`.
5. «Algo salió mal» al abrir Progreso: 20 aperturas en frío; si vuelve, guarda tipo de excepción y componente.
6. TalkBack: hasta donde puedas con adb (foco, nombres, orden de lectura) en Mapa, visor de fotos y Suplementos; lo que requiera voz y gestos reales, márcalo NO PROBADO.
7. Punto 110 (toque justo después de desplazar Suplementos): decisión de Claude, por pedido de Marcos: NO se cambia (en Android un toque durante la inercia frena la lista). No propongas cambios; solo confirma que con pausa de 950 ms sigue pasando.

## E. 18-dic · créditos (solo cotizar)
Prepara el plan del día 18: lista de lo que falta (4 videos sin render #15 a #18, 6 retenidos #2, #7, #10, #12, #14, #19, fotos pendientes y las de distintos hombres/mujeres), costo estimado por pieza y total, orden de prioridad y regla de freno. No generes nada: Marcos autoriza ese día.

## F. Fuentes de suplementos (preparación, sin decidir)
Para las 40 fichas con fuente: tabla con la URL, la frase de la ficha y la de la fuente, y una columna «qué haría una persona para decidir». Las 14 discrepancias de `docs/entregas-dot/P138-RESUMEN-DISCREPANCIAS.md` primero. No pongas fechas de revisión ni cambies fichas.

## Lo que NO es tuyo
Despliegue del servidor (obra), aprobación de las cuentas de Apple y Google, pago de Apple, número de WhatsApp (ya confirmado por Marcos), los 5 videos provisionales y el curl cuestionado (esperan decisión de Marcos; tú solo le muestras las miniaturas de los curls).
