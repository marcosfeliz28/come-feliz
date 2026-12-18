# Encargo 7 para Nemotron · 100 trabajos (18-dic-2026)

Orden de Marcos Feliz: «asígnale TODO, por lo menos 100 trabajos diferentes de todo tipo, hasta de ataque, de mejora, de chequeo… y exígele que lo verifique 5 veces todo y que debe cumplir eso».

## Base y rama
- Base: `origin/claude/correcciones-c51`, commit `db86414c` o posterior. Rama de entrega: `nemotron/trabajo-c51` (merge de la base primero).
- Antes de empezar, pegar la salida de: `git status` (limpio), `git log -1`, `npm ci` (sin errores), `npx tsc --noEmit` (0 errores), `CI=true npx jest` (0 fallos) y `cd server && npm ci && npx vitest run`. **Si tsc o jest no salen limpios, PARAR y avisar: no entregar nada sobre una copia rota** (eso invalidó el encargo 6).

## Reglas (romper una = la tarea vuelve)
1. **Nunca** editar ni borrar pruebas existentes. Solo añadir archivos nuevos.
2. **Nunca** tocar producción: ni `api.comefeliz.app`, ni el Worker, ni D1/R2 reales, ni la web publicada, ni cuentas reales. Los «ataques» son **solo** contra el código en tu máquina (vitest, `wrangler dev` local, funciones aisladas). Prohibido tráfico de carga, denegación de servicio o escaneos contra cualquier host de internet.
3. No cambiar `package.json`, `package-lock.json`, `src/lib/typography.tsx`, la barra inferior, `eas.json`, `app.config.ts` ni `server/wrangler.jsonc`.
4. Cambios de código de la app o del servidor: **solo** como propuesta en `docs/nemotron/e7/propuestas/` (parche `.diff` + explicación), salvo pruebas nuevas, scripts nuevos en `docs/nemotron/scripts/` y documentos.
5. Sin datos personales, claves ni secretos en ningún archivo.
6. Cada afirmación lleva comando + salida literal + `archivo:línea`. Lo que no se pudo comprobar dice **NO VERIFICADO**.

## Verificación ×5 (obligatoria en las 100)
Cada tarea se entrega con una tabla de **5 verificaciones distintas**, no la misma repetida:
1. **V1 Ejecutar:** correr el comando o la prueba y pegar la salida.
2. **V2 Repetir limpio:** correrlo otra vez desde cero (caché borrada o `--no-cache`) y comparar.
3. **V3 Contraprueba:** demostrar que la verificación detecta el fallo (romper a propósito, ver que falla, revertir y mostrar `git diff` vacío).
4. **V4 Leer el código:** citar las líneas exactas que confirman el resultado.
5. **V5 Revisión cruzada:** comprobar los números contra otra fuente (otro script, `git grep`, conteo manual de 3 muestras al azar) y buscar contradicciones en tu propio informe.

Si alguna de las 5 no se puede hacer, la tarea queda **PARCIAL**, nunca HECHA.

## Entrega
- Un archivo por bloque: `docs/nemotron/e7/BLOQUE-A.md` … `BLOQUE-J.md`, con una sección por tarea: estado (HECHA / PARCIAL / NO VERIFICADO), las 5 verificaciones y el resultado.
- Un índice `docs/nemotron/e7/INDICE.md` con las 100 tareas y su estado. Los totales del índice deben coincidir con los bloques.
- Entregar por bloques; no esperar a terminar las 100.
- Claude revisa 3 tareas al azar por bloque. Si una falla la verificación, **todo el bloque** vuelve.

---

## A. Ataque y seguridad (solo local) · 15
- A01. Firma de peticiones de la Central (`coach-app/src/core.ts` y servidor): repetir una petición firmada (replay) contra `wrangler dev` local; debe rechazarse.
- A02. Firmas alteradas (1 byte, cuerpo cambiado, hora vieja y futura) contra las rutas del coach: todas rechazadas.
- A03. Inyección SQL: listar cada consulta D1 del servidor y confirmar que todas usan parámetros (`?`).
- A04. Validación de entrada: para cada ruta del servidor, cuerpos vacíos, tipos equivocados, textos de 1 MB y JSON mal formado (local): 4xx sin caerse.
- A05. Límites de frecuencia: cada límite se aplica y no se salta cambiando mayúsculas, espacios o cabeceras.
- A06. Autorización: una cuenta no lee ni cambia planes, chats ni datos de otra (pruebas nuevas con dos cuentas de prueba locales).
- A07. Enlaces profundos de la app: parámetros malformados, muy largos o con `%` roto no rompen la app (pruebas Jest nuevas).
- A08. Restaurar un respaldo manipulado (campos de más, tipos cambiados, fechas imposibles, 50 MB) no corrompe la base local.
- A09. Pantalla segura: qué pantallas tienen protección de capturas y cuáles deberían tenerla.
- A10. Secretos: escanear el historial y todas las ramas; informar solo ruta y tipo, nunca el valor.
- A11. Dependencias: `npm audit --omit=dev` en app, servidor y Central; camino con `npm ls` y si llega al paquete publicado.
- A12. Cabeceras HTTP de las páginas del servidor (privacy, terms, delete-account) en local: proponer las que falten.
- A13. Borrado de cuenta: borra los datos del usuario en todas las tablas que lo nombran (código y pruebas locales).
- A14. Tokens y sesiones: caducidad, revocación de dispositivo y reutilización de un token usado.
- A15. Archivos del chat (`cf-box`): descifrar con otra llave, piezas reordenadas o truncadas debe fallar cerrado.

## B. Pruebas nuevas (sin tocar las existentes) · 15
- B01–B05. Pruebas para 5 archivos de `src/lib` sin pruebas (listar cuáles con un script).
- B06. `src/db/dailyHistory.ts`: años bisiestos y cambio de hora en otra zona horaria, y la regla «nunca más de un año antes del último dato».
- B07. Bloqueo de macros (`src/lib/personalizedMacros.ts`): plan activo, cancelado, terminado ayer, terminado hoy.
- B08. Descarga de la dieta (`src/lib/saveDietImage.ts`) con captura simulada: nombre de archivo y fallo de permisos.
- B09. `src/lib/preview21.ts`: los 21 días tienen comidas, rutina y protocolo; ninguno vacío.
- B10. `src/data/zoneRoles.ts`: ningún ejercicio sin zona, ningún rol distinto de directo/indirecto, ningún ID repetido.
- B11. Servidor, `server/src/lib/backup.ts`: tablas vacías y una tabla que falta.
- B12. Central (`coach-app`): cola de peticiones firmadas con 20 peticiones simultáneas.
- B13. Propiedades con semilla fija: conversiones kg/lb y cm/pulgadas.
- B14. Propiedades: el orden de las comidas no cambia el total de macros.
- B15. Prueba que falla si un texto en español no tiene traducción en inglés (y al revés).

## C. Chequeos de calidad de la app · 10
- C01. Elementos pulsables sin `accessibilityLabel`, verificados uno por uno (el B2 anterior tuvo 27 falsos positivos; no repetir).
- C02. Contraste de los tokens del tema en claro y oscuro para cada par texto/fondo usado.
- C03. Números o unidades sin formato local (coma o punto decimal).
- C04. Cada ID del catálogo de ejercicios tiene inicio, fin y miniatura en disco (script).
- C05. Imágenes de `assets/` que ningún código usa (solo listar, no borrar).
- C06. Rutas sin pantalla o pantallas sin ruta.
- C07. Claves de i18n sin usar y claves usadas que no existen.
- C08. `console.log` olvidados en la app.
- C09. Componentes de más de 600 líneas, con propuesta de división (solo propuesta).
- C10. Tamaño del paquete JS con `npx expo export`: los 20 módulos más pesados.

## D. Contenido y textos · 10
- D01. Frases prohibidas (garantizado, curar, tratamiento, médico, nutricionista, diagnóstico, resultados asegurados) en app, Central, servidor y web; uso real o negación.
- D02. Marcos aparece siempre como «Coach de fitness y de transformación»: buscar otras descripciones.
- D03. Textos en inglés que quedaron en español y al revés.
- D04. Faltas de ortografía en `src/i18n/es.ts` (lista con propuesta, sin cambiar).
- D05. Textos demasiado largos para pantallas de 320 px.
- D06. Nombres de ejercicios iguales en catálogo, mapa, rutinas y fotos.
- D07. Nombres de suplementos iguales en biblioteca, protocolo y plan de 21 días.
- D08. Fuentes de suplementos: cuáles tienen fecha de revisión (solo listar; no abrir sitios de terceros en masa).
- D09. Privacidad y términos frente a lo que hace el código (retención de un año, respaldos de 14 días, borrado de cuenta).
- D10. Cada pantalla de dieta, macros y plan tiene el aviso de orientación de coach, no médica.

## E. Datos y respaldo · 10
- E01. Migraciones frente a `BACKUP_TABLES` y `backup-tables.test.ts`: al día.
- E02. Restaurar un respaldo de la app en una base vacía y comparar fila por fila (local).
- E03. Migraciones SQLite locales de la versión 1 a la última: esquema final correcto.
- E04. Datos huérfanos: marcas de plan sin comida; series sin dueño.
- E05. EXPLAIN QUERY PLAN de las consultas del diario: índices que faltan.
- E06. Retención: simular 2 años de datos y comprobar qué queda tras el recorte.
- E07. Exportar mis datos: contiene todo lo de la persona y nada de otra.
- E08. Todos los pesos en kg y alturas en cm dentro de la base.
- E09. Registros cerca de medianoche quedan en el día correcto.
- E10. Proponer qué tablas nuevas entran al respaldo (coach_messages, chat_files, chat_file_parts y las demás) con motivo.

## F. Rendimiento · 8
- F01. Pasos y orden del arranque (`src/lib/startup.ts`, `src/app/_layout.tsx`).
- F02. Listas largas (diario de 1 año, 1000 series): virtualización correcta.
- F03. Peso en KB de cada imagen de ejercicio; proponer cuáles comprimir.
- F04. Re-renderizados probables en Hoy y Entrenar (dependencias de hooks).
- F05. Consultas SQL repetidas en un mismo render.
- F06. Temporizadores o suscripciones sin limpieza (`setInterval`, `addListener`).
- F07. Las 20 pruebas Jest más lentas y por qué (sin cambiarlas).
- F08. Servidor: causa de las 2 pruebas que pasan de 5 s (account y plans), leyendo el código.

## G. Accesibilidad · 8
- G01. Orden de foco con teclado en las 10 pantallas principales.
- G02. Toques de 44 dp verificando el elemento pulsable, no sus hijos.
- G03. Anuncios de TalkBack al guardar, borrar y en errores.
- G04. Imágenes decorativas ocultas al lector; informativas con descripción.
- G05. Textos a escala 2,0 sin `WordFitText` que pueden partir palabras.
- G06. Pantallas con colores fijos que no cambian con el tema.
- G07. Animaciones que no respetan movimiento reducido.
- G08. Cada campo de formulario con etiqueta y error asociado.

## H. Tiendas y lanzamiento · 8
- H01. Requisitos de Google Play para cuenta de empresa (D-U-N-S, seguridad de datos, clasificación), con fuente oficial y fecha.
- H02. Lo mismo para Apple (organización).
- H03. Formulario de seguridad de datos de Google según el código.
- H04. Etiqueta de privacidad de Apple según el código.
- H05. Permisos de Android declarados frente a los usados.
- H06. Anuncios: solo un banner discreto, y dónde aparece.
- H07. Textos de la ficha de tienda en español e inglés sin frases prohibidas.
- H08. Capturas de pantalla necesarias por tamaño.

## I. Mejoras propuestas (solo propuesta con parche) · 8
- I01. Mensajes de error más claros en las 10 pantallas con más formularios.
- I02. Estados vacíos con una acción útil en cada lista.
- I03. Atajos en Hoy: repetir la comida de ayer y la última rutina.
- I04. Resumen semanal compartible como imagen (técnica de la dieta descargable).
- I05. Recordatorio de agua según la meta.
- I06. Búsqueda de alimentos tolerante a tildes y errores comunes.
- I07. Orden en el mapa: directos primero, luego indirectos.
- I08. Ideas de MyFitnessPal que faltan (frente a la Fase 0), con valor y costo.

## J. Documentación y equipo · 8
- J01. Guía para colaborador nuevo, verificada desde una copia limpia.
- J02. Mapa de pantallas con rutas y archivos.
- J03. Mapa de tablas (app y servidor) y qué pantalla las usa.
- J04. Glosario del proyecto (candidata, plansPreview, RepDB, sw15…).
- J05. Banderas (FEATURES) y qué enciende cada una.
- J06. Scripts de `package.json` y para qué sirven (ejecutando solo los seguros).
- J07. Historial de decisiones de Marcos con fecha y fuente.
- J08. Índice de los informes de Dot y Nemotron con su estado.

**Total: 15 + 15 + 10 + 10 + 10 + 8 + 8 + 8 + 8 + 8 = 100.**
