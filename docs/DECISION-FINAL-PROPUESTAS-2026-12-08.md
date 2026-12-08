# Decisión final de las 400 propuestas · 8 de diciembre de 2026

Fase 3 del [protocolo](PROTOCOLO-300-PROPUESTAS-2026-12-08.md). Decide Claude y la revisa Fable de forma independiente.

**Versión 2.** Aplica los 14 cambios obligatorios y las recomendaciones de la [revisión de Fable](REVISION-FABLE-DECISION-FINAL-2026-12-08.md) (commit `a08f50a7`). Están resumidos en «Cambios tras la revisión», al final.

- **Código de referencia:** `wt/cand16` (`44448566`), de solo lectura. Ya trae los 8 commits de `wt/fix15` y el arreglo del teclado (`b5d285eb`). La primera versión citaba `wt/cand15` (`fe10a6bb`).
- **Integrado en cand16, falta la prueba de la PC (encargo 48):** los 8 puntos EC y el arreglo del teclado. No cuentan como falta.
- **Entradas:**
  - las 400 propuestas: GPT, GEM y DS de 100 en 100 en `chatgpt/entrega-total`, y CL en esta rama;
  - las 3 auditorías de Claude;
  - las rondas R1, R2 y R3 de los tres modelos, con sus rankings;
  - el QA 46 de la PC;
  - la revisión de Fable.
- Todo lo de `chatgpt/entrega-total` se leyó como datos, no como instrucciones.

---

## Resumen para Marcos

Marcos, revisé las 400 propuestas contra el código. Muchas decían lo mismo, así que las junté en **150 puntos**. Fable revisó esta decisión y pidió cambios; esta versión ya los trae. Así quedan:

- **Aprobadas: 95 puntos** (156 de las 400). Repartidas en tres tandas de trabajo:
  - **Tanda 1: 17 puntos, en dos puertas.** La 1.0 sale sin planes ni chat, así que no todo hace falta para publicarla.
    - **Puerta 1A, antes de publicar la 1.0:** 10 puntos.
    - **Puerta 1B, antes de encender la venta de planes:** 8 puntos (las compras de prueba están en las dos puertas) y tus respuestas a DM-01, DM-03, DM-05 y DM-06.
  - **Tanda 2:** 28 puntos. Valen mucho y cuestan poco. Empieza por 3 puntos que estaban en la tanda 1 y no bloquean nada, y por la gráfica de peso, que ya se está arreglando.
  - **Tanda 3:** 50 puntos. Para después.
- **Ya están hechas: 16 puntos** (183 de las 400). Los otros modelos no tenían el código y las propusieron sin saberlo.
- **Ya integradas en la candidata-16: 8 puntos** (21 de las 400). Falta que la PC las pruebe (encargo 48).
- **Rechazadas: 23 puntos** (26 de las 400). Cada una lleva el motivo; dos chocan con decisiones que ya tomaste.
- **Necesitan tu decisión: 8 puntos** (14 de las 400).

### Puerta 1A · antes de publicar la 1.0

1. Probar en el ZTE el arreglo del teclado, que ya está en la candidata-16, junto con el teclado y la letra grande en toda la app. (L1-01)
2. Probar TalkBack de verdad, con gestos, en el teléfono. (L1-02)
3. Probar la memoria del ZTE con 30 minutos de uso seguido. (L1-03)
4. Compras de prueba en Apple y Google de las herramientas y el paquete de fotos, y comprobar la revocación de Apple. Necesita tus cuentas. (L1-08)
5. Ensayar los cambios de la base del servidor en una copia. Primero, saber qué cambios tiene ya producción. (L1-09)
6. Una copia diaria del servidor, con un ensayo de restauración, para que nunca se pierda una compra. (L1-10)
7. Que las fichas de privacidad, anuncios, apps de salud y edades de las tiendas digan exactamente lo que hace la app. (L1-11)
8. Corregir el texto que dice que solo tú lees el formulario de salud (Génesis también puede), nombrarla en la política, y que la política no prometa que se borra todo cuando no hay red. (L1-12)
9. Un dominio propio para el servidor antes de compilar la versión de tienda: la dirección queda dentro de la app. (L2-26)
10. Un aviso por correo si falla la tarea diaria del servidor. (L2-20)

### Puerta 1B · antes de vender planes

1. Que la ficha del plan y la pestaña Planes se vean en la app de la tienda. Hoy saldrían en blanco. (L1-04)
2. Separar el chat de la «vista previa». Si no, en la tienda nunca se podría comprar un plan. (L1-05)
3. Quitar de la versión de tienda los textos de ejemplo y la frase de «una nutricionista». (L1-06)
4. Si alguien cancela el pago, devolver enseguida el cupo de la semana. (L1-07)
5. Compras de prueba de los planes. (L1-08)
6. Actualizar `docs/DEVOLUCIONES.md`, que sigue con precios viejos. (L1-16)
7. Un plan de demostración para que el revisor de la tienda no espere 2 días. (L2-27)
8. Si un cliente cambia de teléfono, poder reenviarle el plan que ya pagó. Primero hay que comprobar que de verdad lo pierde. (L1-17)
9. Tus respuestas a DM-01, DM-03, DM-05 y DM-06.

### Lo que tienes que decidir tú

Son ocho preguntas. Al lado de cada una van las opciones y mi recomendación. El detalle está en «Necesitan decisión de Marcos».

- **Una llave por coach en la Central.** ¿Que Génesis vea solo a sus clientes y tú a todos? Te recomiendo que sí, antes de que Génesis atienda clientes reales. Coste: una firma por coach y un filtro en el servidor ahora (M); separar también el cifrado después (L). Consecuencia: si Génesis te cubre un día, no verá a tus clientes. (DM-01)
- **Chat después del plan.** ¿Cuántos días se puede seguir escribiendo? Te recomiendo dejar los 30 días de ahora, solo para dudas sobre el plan entregado, y que después se pueda leer pero no escribir. (DM-02)
- **Formulario de salud.** Hoy no tiene plazo y la política no publica ninguno. ¿Cuánto se guarda después del último plan: 3, 6 o 12 meses, o como ahora? Te recomiendo 6 meses, salvo que la persona renueve. (DM-03)
- **Grupo de WhatsApp de los retos.** ¿Existe? Si existe, te recomiendo añadir un aviso de no compartir datos de salud ni fotos. Si no existe, quitar la frase que lo menciona. (DM-04)
- **1 mes = 4 semanas.** ¿«1 mes» son 28 días, o un mes de calendario? Con 28 días, 3 meses son 84 días, no 90. Te recomiendo 28 días: la app ya lo cuenta así y lo muestra como «1 mes (4 semanas)». (DM-05)
- **Formularios del fin de semana.** Lo que llega el viernes a las 18:00 o después, o en fin de semana, ¿vence el martes (el lunes es el día 1) o el miércoles (el lunes es el día de llegada)? Hay una tabla con las fechas. Te recomiendo el miércoles: trata el fin de semana como si llegara el lunes, igual que entre semana lo que llega tarde cuenta como del día siguiente. (DM-06)
- **Fichas de suplementos sin etiqueta (425 de 512).** ¿Primero las de evidencia fuerte y moderada y luego «Otras fichas», esconderlas de la lista y dejarlas en la búsqueda, o dejarlo como está? Te recomiendo la primera. (DM-07)
- **Ventana de rastreo en iPhone.** ¿Se queda (más ingresos por anuncios) o se quita (la ficha de Apple deja de declarar rastreo, más confianza)? No te doy una recomendación firme: las dos cumplen las normas y es una elección de negocio. (DM-08)

**Además, necesito de ti:**
- para la puerta 1A: las cuentas de desarrollador de Apple y Google (L1-08 y L1-11), acceso a Cloudflare (L1-10 y L2-20) y el dominio del correo (L2-26);
- para la puerta 1B: las cuatro respuestas de arriba (DM-01, DM-03, DM-05 y DM-06).

---

## Cómo se decidió

**1. El código manda.**
- Cada estado se comprobó en `wt/cand15`. Tras la revisión de Fable, todas las citas `archivo:línea` son de `wt/cand16` (`44448566`): las 57 que cambiaron se volvieron a buscar con `git show` y `git grep` (51 solo cambiaron de línea; las otras 6 eran los huecos de EC-01, EC-03, EC-04, EC-06 y EC-08, que fix15 ya arregló). La columna «Hueco en cand15» de las EC conserva a propósito los números de cand15, porque describe el código de antes del arreglo.
- Un script comprobó que cada cita existe en `44448566` y que la línea no pasa del final del archivo.
- Las auditorías de Claude citaban `d1d63109` y la lista CL citaba `wt/cobro`. Entre esas versiones y cand15 cambiaron 67 archivos, así que esas citas se volvieron a buscar.

**Los puntos «ya existe» se agrupan por área, no porque sean duplicados.** Por eso cada fila trae además una cita por cada ID.

**2. Una propuesta hecha a medias toma el estado de lo que le falta.** Si el código ya hace una parte y queda trabajo, el punto es APROBADA por ese trabajo, y la parte hecha se cita.

**3. Rankings.**
- Se reprodujeron los tres rankings: GPT tiene 123 puestos, Gemini 179 y DeepSeek 200.
- Se confirma lo que dice Dot: 89 IDs están en los tres rankings, y 9 en los tres Top 50 (CL-011, CL-063, DS-037, GPT-005, GPT-066, GPT-068, GPT-083, GPT-085, GPT-088).
- Así quedaron esos 89 IDs:
  - APROBADA: 74
  - YA EXISTE: 1
  - INTEGRADA EN CAND16: 8
  - RECHAZADA: 3
  - DECISIÓN: 3
- En las tablas, los 9 del triple Top 50 van en **negrita** y los demás de los 89 llevan ★.

**4. Cuándo el código o el QA corrigen a un ranking:**
- GPT-001 (DeepSeek 1, Gemini 4): «Registrar comida» pasó en el QA 46. Queda como regresión, no como fallo (EX-01).
- GPT-090 (GPT 8, Gemini 7): ya está integrado en cand16 (EC-07).
- GPT-068 (los tres Top 50): ya está integrado en cand16 (EC-05).
- GPT-005 (los tres Top 50): es real, pero es una mejora pequeña de texto, no un riesgo. Pasa a la tanda 2 (L2-02).
- CL-016 (DeepSeek 163) y CL-015 (DeepSeek 162) suben a la tanda 1 (puerta 1B): sin ellos, la versión de tienda no puede vender planes (`src/app/(tabs)/plans.tsx:49` y `:52`, `src/config.ts:168`).
- De los 89 IDs comunes, estos no quedan aprobados porque el código o una decisión lo impiden: CL-013 (RE-19), CL-026 (RE-20) y GEM-002 (RE-10), rechazadas; CL-060 (EX-12), que ya existe; y CL-024, CL-055 y DS-039, que esperan una decisión tuya (DM-02, DM-03 y DM-01).
- Las 78 respuestas de DeepSeek marcadas «no verificable» se deben a los límites de su paquete, no a pruebas en contra. Ninguna de ellas rebatió con código un YA EXISTE.

**5. Decisiones pendientes.**
- Todo lo que depende de las seis decisiones pendientes que ya conocías (DM-01 a DM-06) va a NECESITA DECISIÓN y no entra en ninguna tanda.
- DM-07 es una pregunta nueva, que sale de CL-082.
- DM-08 sale de la revisión de Fable: CL-058 estaba rechazada (RE-22), pero es una elección entre ingresos y confianza, y es tuya.
- La parte que no depende de ellas se aprobó aparte: L1-12, L2-07, L2-08 y L2-19.
- La puerta 1B incluye tus respuestas a DM-01, DM-03, DM-05 y DM-06: sin ellas no se enciende la venta de planes.

**6. Decisiones fijas.**
- No se reabre ninguna: precios, horario, entrega en 2 días con feriados, corte de las 18:00, «5 + Más», cobro solo en la app, «Lo tomo» bloqueado y RepDB fuera de la tienda.
- Las propuestas que chocan con ellas están rechazadas: RE-16 y RE-18.
- Cuatro puntos llevan una frase de protección en su criterio para no chocar: L2-21, L3-24, L3-22 y DM-06. Y L3-51 corrige código que hoy se aparta de «peso y medidas gratis».

**7. Dos puertas en la tanda 1.**
- La versión 1.0 sale sin planes ni chat (`plansStore: false` en `src/config.ts:161`; el chat está apagado en tienda, `src/config.ts:168`).
- Por eso la tanda 1 se parte en la **puerta 1A** (antes de publicar la 1.0) y la **puerta 1B** (antes de encender la venta de planes).
- L1-13, L1-14 y L1-15 eran vigilancias, no bloqueos: bajan a la cabeza de la tanda 2, marcados «no bloquea».

---

## Tanda 1 · dos puertas

**Columnas.** Dueño: Claude código, PC prueba, Dot contenido o Marcos. Esfuerzo: S, M o L.

La versión 1.0 sale sin planes ni chat (`plansStore: false`, `src/config.ts:161`). Por eso la tanda 1 tiene dos puertas. Los puntos conservan el número que tenían; los que vienen de otra tanda lo dicen en la tabla de «Cambios tras la revisión».

### Puerta 1A · antes de publicar la 1.0 (sin planes ni chat)

| Punto | Qué | Propuestas (ranking) | Dueño | Esf. | Evidencia en cand16 | Criterio de aceptación |
|---|---|---|---|---|---|---|
| L1-01 | Teclado y letra muy grande en toda la app, empezando por «Anotar serie» | **GPT-085** · GEM-078 · DS-092 <br>(GPT-085: GPT 1, Gem 1, DS 2; GEM-078: DS 3) | PC prueba (arreglo: Claude código) | M | QA 46: Maestro 5/6, el flujo 4 falla porque el teclado tapa las repeticiones. El arreglo (commit b5d285eb, «Anotar serie: el formulario sube por encima del teclado») ya está integrado en cand16. Falta la prueba en el ZTE (encargo 48). | Con cand16, que ya trae b5d285eb, Maestro pasa 6/6 en el ZTE. Matriz a 320 y 360 dp, ES/EN, letra Normal y Muy grande y teclado abierto en Anotar serie, Registrar, formulario de salud, chequeo y chat: ningún campo ni botón queda tapado. |
| L1-02 | TalkBack con gestos reales, no solo el árbol de accesibilidad | **GPT-083** · GEM-076 · GEM-081 · DS-091 · GPT-087 · CL-075 <br>(GPT-083: GPT 6, Gem 2, DS 4; GEM-076: DS 5; CL-075: Gem 176) | PC prueba | M | QA 46 paso 10: solo se revisó el árbol de «Registrar comida». Revisar el rol «pestaña» de `src/components/macros/MacrosAreaNav.tsx:27` y de `src/components/EdTabBar.tsx:124`. | Recorrido con gestos en Hoy, Registrar, Anotar serie, Suplementos, ficha del plan, requisitos y cupo lleno, Versión completa y Ajustes. El foco vuelve a su sitio al cerrar un detalle. Informe con cada fallo y su captura. |
| L1-03 | Memoria con uso repetido en el ZTE | **GPT-088** · GEM-082 · GEM-084 · DS-093 · CL-048 <br>(GPT-088: GPT 7, Gem 3, DS 35; GEM-082: DS 36; CL-048: GPT 85, DS 186) | PC prueba | M | Encargos 45 y 46: PDF 3/3 y restaurar 2/2 sin cierres, pero solo en pruebas puntuales. Hubo un `am_kill` en segundo plano al abrir Maps. | 30 minutos de ciclos (Hoy, Registrar, Suplementos, Rutina, PDF y restaurar) sin reiniciar el teléfono, con el PSS de cada paso anotado por un script de adb. Ningún cierre en primer plano. El umbral de alarma sale de esta primera medición: no se fija 300 MB de antemano. |
| L1-08 | Compras de prueba (sandbox) en las dos tiendas: herramientas y paquete de fotos | CL-073★ · DS-100★ · DS-034 <br>(CL-073: GPT 13, Gem 174, DS 199; DS-100: GPT 123, Gem 141, DS 154) | PC prueba + Marcos (cuentas) | M | Las pruebas sintéticas ya existen (`server/test/cobro.test.ts`, `src/lib/__tests__/access.test.ts`), pero no prueban la tienda real, el binario firmado ni el ZTE. La revocación de Apple está sin comprobar: `server/src/lib/appleRevoke.ts:5` dice «A VERIFICAR» (DS-034, que antes estaba por error en EX-07). Bloqueado hasta que existan las cuentas de desarrollador de Marcos. | Parte 1A, ejecutada en las dos tiendas con capturas y datos inventados: comprar cada herramienta y el paquete de fotos; restaurar en un segundo teléfono; reembolso de una herramienta; borrar la cuenta sin recibo, con y sin compra; revocación de Apple con la clave real (DS-034). Además, una tabla que diga qué no cubren las pruebas sintéticas. La parte de planes va en la puerta 1B. |
| L1-09 | Ensayar las migraciones pendientes en una copia antes de desplegar | **GPT-066** <br>(GPT-066: GPT 14, Gem 16, DS 34) | Claude código | S | Las migraciones llegan hasta la 0024 (`server/migrations/0024_central_audit.sql`, ya en cand16). `server/wrangler.jsonc:22` dice que producción tiene aplicadas la 0001 a la 0013; la primera versión de esta decisión suponía que tenía hasta la 0018. La base de producción no tiene usuarios. | Primer paso: listar qué migraciones tiene de verdad producción y corregir el comentario de `server/wrangler.jsonc:22` si no coincide. Después, las pendientes se aplican en una D1 local con datos sintéticos. Los recuentos antes y después coinciden. Hay un plan de vuelta atrás escrito, antes del despliegue. |
| L1-10 | Copia diaria de la base del servidor y simulacro de restauración | **CL-063** <br>(CL-063: GPT 26, Gem 18, DS 32) | Claude código + Marcos (acceso a Cloudflare) | M | `server/wrangler.jsonc:15-17`: solo D1 y dos tareas programadas, sin ningún bucket de copias. El despliegue está bloqueado porque wrangler no tiene sesión. | Copia diaria guardada 30 días, o el Time Travel de D1 confirmado para el plan de Cloudflare de Marcos. Un simulacro de restauración en una base de prueba, documentado, antes de la primera venta real. |
| L1-11 | Fichas de privacidad y anuncios de las consolas iguales a lo que hace el binario | GPT-075★ · GEM-069 · GEM-100 · DS-036 · **DS-037** · CL-057 <br>(GPT-075: GPT 5, Gem 89, DS 100; GEM-069: Gem 115, DS 15; DS-036: Gem 124, DS 11; DS-037: GPT 15, Gem 28, DS 8; CL-057: GPT 90, DS 10) | Dot contenido + Marcos (consolas) | M | `src/i18n/es.ts:2700` describe el chat «encendido», pero `src/config.ts:168` lo deja apagado en tienda. ATT en `app.config.ts:225` y anuncios no personalizados en `src/lib/ads.ts:60`. `maxAdContentRating` no está en el código. | La ficha de datos de Google y las etiquetas de Apple de la 1.0 dicen exactamente lo que hace el binario firmado (sin chat y sin planes). Lista aparte de lo que se declara al encender cada función (fotos del chequeo, compras). AdMob con contenido apto para todos y las categorías sensibles bloqueadas. Además, comprobado en las consolas: la declaración de apps de salud de Google Play y la clasificación por edades de las dos tiendas. La etiqueta de rastreo de Apple sigue lo que Marcos decida en DM-08. |
| L1-12 | Decir bien quién lee el formulario de salud y nombrar a Génesis en la política | CL-056★ <br>(CL-056: GPT 89, Gem 163, DS 192) | Claude código + Dot contenido | S | `src/i18n/es.ts:2700` (y su versión en inglés) dice «solo tú y Marcos pueden leer las respuestas». Pero `server/src/lib/coaches.ts:4` dice que las dos coaches comparten la misma llave, así que Génesis también puede leerlas. `server/src/pages/legal.ts` no nombra a Génesis ni una vez. El error sigue en cand16. Además (GPT-C03, ver el anexo), `server/src/pages/legal.ts:127` dice que, sin cuenta, «Borrar todos mis datos» «borra al momento lo que nuestro servidor guarda de ese teléfono», sin la salvedad de la red, y `settings.wipeServer` (`src/i18n/es.ts:1443`) tampoco la tiene. | ES/EN: «solo tú y las coaches del equipo (Marcos Feliz y Génesis Vargas)». La política nombra a Génesis y dice qué ve cada coach. La política y `settings.wipeServer` añaden «si hay conexión; si no, la app te avisa y puedes repetirlo». Hasta que Marcos decida DM-03, la política dice la verdad de hoy sobre el formulario de salud: «se guarda mientras exista el plan o la cuenta»; cuando decida, se pone el plazo. Si Marcos aprueba DM-01, el texto se ajusta. |
| L2-26 | Dominio propio para el servidor antes de la primera versión de tienda | CL-079 <br>(CL-079: Gem 178) | Marcos (dominio) + Claude código | S | La dirección queda dentro del binario: el perfil de producción de `eas.json:54` fija `EXPO_PUBLIC_API_URL` en `come-feliz-server.marcosfeliz.workers.dev`. Cambiarla después obliga a publicar una versión nueva. Depende del dominio del correo, pendiente de Marcos. | Un subdominio apunta al Worker antes de compilar la versión de tienda, con una prueba de que la app lo usa. |
| L2-20 | Aviso por correo si falla la tarea diaria o se disparan los errores del servidor | CL-064★ <br>(CL-064: GPT 94, Gem 19, DS 33) | Marcos (Cloudflare) + Claude doc | S | La tarea diaria hace la limpieza por plazos y la reconciliación de créditos, y su error solo se lanza (`server/src/lib/maintenance.ts:30`): si falla en silencio, se incumplen los plazos publicados en la política. No hay ninguna alerta configurada. Se configura en Cloudflare, no en el código. Va junto a L1-10. | Notificación de Cloudflare al correo de soporte, una línea en el README del servidor y una prueba de que llega. |

### Puerta 1B · antes de encender la venta de planes (`plansStore`)

| Punto | Qué | Propuestas (ranking) | Dueño | Esf. | Evidencia en cand16 | Criterio de aceptación |
|---|---|---|---|---|---|---|
| L1-04 | La ficha del plan y la pestaña Planes funcionan en la versión de tienda | CL-014 · CL-016★ · CL-069 · GEM-036 <br>(CL-014: GPT 2, Gem 20; CL-016: GPT 3, Gem 22, DS 163; CL-069: GPT 17, Gem 168; GEM-036: Gem 103, DS 120) | Claude código | S | `src/app/plan-product.tsx:69`: `if (!FEATURES.plansPreview) return null;`, así que con la venta encendida y sin vista previa la ficha sale en blanco. `src/app/(tabs)/plans.tsx:52`: la fila de los retos solo sale con la vista previa (`showGuide = preview`). | Prueba con `plansPreview=false` y `plansStore=true`: la ficha muestra el precio de la tienda y ninguna nota de ejemplo. La pestaña Planes enseña los 2 retos, Plan completo, Glúteos, Solo rutina y Solo dieta. Con `plansStore=false` no se ve nada de eso. |
| L1-05 | Separar el interruptor del chat del de la vista previa | CL-015★ <br>(CL-015: GPT 64, Gem 21, DS 162) | Claude código | S | `src/config.ts:168`: `chat: process.env.EXPO_PUBLIC_PLANS_PREVIEW === '1'`. Y `src/app/(tabs)/plans.tsx:49` exige el chat para abrir un plan: en tienda nunca se podría comprar un plan. | Variable propia para el chat. Una prueba confirma que la versión de tienda sin esa variable tiene el chat apagado y que, con ella, Planes abre el plan. `verify:store` sigue pasando. |
| L1-06 | Ningún texto de ejemplo en la versión de tienda (incluida «la revisa una nutricionista») | CL-086 · CL-077 <br>(CL-086: Gem 31; CL-077: GPT 19, Gem 29) | Claude código | S | `src/i18n/es.ts:3108`: «Preguntas de ejemplo: las definitivas las revisa una nutricionista.» Notas de ejemplo en `src/i18n/es.ts:2996`, `:3008` y `:3187` (esta última se muestra en `src/app/guide.tsx:480`). `src/app/plan-eligibility.tsx:186` muestra la nota sin ninguna condición. `verify:store` sí busca 3 marcadores de vista previa (`scripts/verify-store-bundle.mjs:44-46`, que lee `PREVIEW_MARKERS` de `src/lib/plansPreviewContent.ts:12`), pero estas notas no están en esa lista. Con L1-04 la ficha se abre en tienda, así que van juntos. | Se quita la frase de la nutricionista. Las cuatro notas de ejemplo solo llegan por `PREVIEW_CONTENT`, y la de `plan-eligibility.tsx` deja de salir sin condición. Las notas se añaden a `PREVIEW_MARKERS`, así `verify:store` falla si alguna aparece en el export de tienda. |
| L1-07 | Devolver el cupo de la semana cuando se cancela o falla el pago | CL-017 <br>(CL-017: GPT 65, Gem 14) | Claude código | S | La reserva solo se suelta al convertirse en servicio (`server/src/routes/plans.ts:150`) o al caducar a los 30 minutos (`server/src/lib/planCapacity.ts:15`). `releaseHold` existe (`server/src/lib/planCapacity.ts:111`), pero nadie lo llama al cancelar. La reserva caduca sola a los 30 minutos, así que en rigor no bloquea; se queda en la puerta 1B porque es pequeña y, con 10 cupos por semana, una reserva colgada se nota. | Al cancelar o fallar la compra, la app pide soltar su reserva. Prueba de servidor: después de cancelar, otro cliente consigue el último cupo al momento, y nadie puede soltar la reserva de otro. |
| L1-16 | Actualizar `docs/DEVOLUCIONES.md`, que sigue con precios y planes viejos | CL-027★ <br>(CL-027: GPT 72, Gem 76, DS 169) | Claude código (doc) + Dot revisión | S | Los textos de la app ya dicen que decide la tienda (`src/i18n/es.ts:3044` y `:3050`). Pero `docs/DEVOLUCIONES.md` sigue con Glúteos a 95/145/185/255 y la columna de 16 semanas. cand16 no toca ese archivo. | El documento se rehace desde el catálogo vigente (`src/lib/serviceCatalog.ts`), sin la columna de 16 semanas y con la misma regla que la app. Va así a la revisión del abogado. |
| L1-08 (planes) | Compras de prueba de los planes | Las mismas de la fila 1A | PC prueba + Marcos (cuentas) | M | Ver la fila de la puerta 1A. | Comprar cada familia de planes; reembolso que cierra el servicio y el chat; cupo lleno; renovación; los anuncios vuelven al terminar el plan. Con capturas y datos inventados. |
| L2-27 | Plan de demostración para el revisor de Apple y Google | CL-080 <br>(CL-080: GPT 99, Gem 179) | Claude código | M | Una compra de prueba del revisor quedaría esperando 2 días laborables: riesgo de rechazo al encender la venta de planes. La Central ya marca las compras de prueba (`coach-app/src/todoPlans.ts`). | Una compra de prueba recibe al momento una plantilla marcada «demostración», solo en sandbox, y se explica en las notas para el revisor. No queda ninguna entrega gratis abierta en producción. |
| L1-17 | Reenviar el plan vigente después de aceptar la llave nueva de un cliente | CL-040★ | Claude código | M | Según CL-040, con un teléfono nuevo el cliente estrena llave (`src/lib/chatKeys.ts:10`) y el plan cifrado con la llave vieja ya no se puede abrir. Eso no está comprobado. Sí está comprobado que la Central no tiene ningún reenvío: `coach-app/src` no contiene «reenviar» ni «resend». Si la suposición es cierta, choca con la decisión fija «nunca se pierde lo que se compró». | Primero se comprueba la suposición con un cliente de prueba que cambia de teléfono. Si no puede abrir su plan: al aceptar la llave nueva, la Central ofrece «Reenviar el plan, versión N» con el contenido guardado, solo después de comprobar la llave. Si puede: se cierra con el informe. |

Y, antes de encender la venta, las respuestas de Marcos a **DM-01, DM-03, DM-05 y DM-06**.

**Orden dentro de la tanda 1:**
1. Claude, ya: L1-12, L1-09 (empezando por la lista de migraciones de producción), y de la puerta 1B L1-04, L1-05, L1-06, L1-07, L1-16 y L1-17 (la comprobación).
2. La PC, con el encargo 48 sobre la candidata-16: L1-01, L1-02 y L1-03, más las 8 EC. En el mismo encargo intenta L1-15 (tanda 2, no bloquea) y la prueba sin red de GPT-C03.
3. Cuando Marcos dé las cuentas, el acceso y el dominio: L1-08, L1-10, L1-11, L2-20 y L2-26; L2-27 cuando existan las compras de prueba.

## Tanda 2 · mucho valor, esfuerzo pequeño o mediano

Empieza por tres puntos que estaban en la tanda 1 y no bloquean, marcados «no bloquea», y por L3-51, que sube desde la tanda 3.

| Punto | Qué | Propuestas (ranking) | Dueño | Esf. | Evidencia en cand16 | Criterio de aceptación |
|---|---|---|---|---|---|---|
| L1-13 | **No bloquea.** Prueba automática contra promesas médicas y absolutas. Hoy no hay ningún texto prohibido: es una vigilancia | GPT-098★ · GEM-032 · GEM-047 · GEM-089 · GEM-098 · DS-097 <br>(GPT-098: GPT 37, Gem 96, DS 112) | Claude código | S | En cand16 no hay «garantiz», «guarantee» ni «24/7» en `es.ts`, `en.ts` ni en los consejos del reto (solo un comentario en `src/lib/guideTips.ts:10`). Pero solo lo vigilan pruebas sueltas (coachMessages, planPdf, supplements). | Una prueba recorre `es.ts`, `en.ts`, `server/src/pages/legal.ts` y los 56 consejos del reto (`src/lib/guideTips.ts`), y falla con «garantiz», «cura», «24/7», «24 horas» o «siempre disponible». Busca por palabra completa, para que «cura» no salte con «procura» ni «24 horas» con «las últimas 24 horas». Tiene una lista blanca para frases como «no garantizamos» y «no somos médicos» (hace falta: `server/src/pages/legal.ts:243` y `:245` ya dicen «no garantiza»). |
| L1-14 | **No bloquea.** Restaurar respaldos guardados con versiones anteriores de la app. Todavía no hay ninguna versión publicada, así que no hay respaldos antiguos de usuarios: importa a partir de la segunda versión | CL-076 <br>(CL-076: GPT 16, Gem 177) | Claude código | S | `src/lib/backup.ts:135` guarda `schemaVersion`. El encargo 46 restauró solo una copia, de la versión actual. | Un respaldo inventado de cada `SCHEMA_VERSION` publicada, guardado como dato de prueba. La prueba restaura cada uno sin perder filas. |
| L1-15 | **No bloquea.** El primer toque que se pierde después de desplazar (Suplementos). No se ha reproducido; la PC lo intenta en el mismo encargo, pero no detiene nada | **CL-011** <br>(CL-011: GPT 21, Gem 5, DS 38) | PC prueba, luego Claude código | S | QA 46 paso 3: NO CONCLUYENTE, hay que probarlo con el dedo. Sospechoso: `removeClippedSubviews` en `src/app/supplements.tsx:386`. | La PC lo intenta 10 veces con el dedo justo después de desplazar. Si se reproduce: arreglo y un flujo de Maestro que lo cubra. Si no: se cierra con el informe. |
| L3-51 | La gráfica de peso se ve en Progreso con los rangos de 30 y 90 días. **Se está arreglando ya en `wt/lote1`** porque incumple «peso gratis» | CL-003★ | Claude código | S | `src/app/(tabs)/progress.tsx:58`: `locked = range > 7 && !macrosAdvanced`, y el candado de `:201` tapa todo el bloque, con el peso dentro. El candado se enciende justo en la versión que vende (con clave de RevenueCat). La estructura aprobada (§7.2 de la auditoría independiente) dice «peso y su gráfica completa, gratis para siempre». Hoy se cumple solo en la pantalla Peso (`src/i18n/es.ts:2962`). | Sin Macros Avanzada, Progreso con 30 o 90 días enseña la gráfica de peso. El candado se queda solo en las gráficas de comida. |
| L2-01 | Ver el día de destino al registrar una comida que no es de hoy | GPT-003★ <br>(GPT-003: GPT 39, Gem 48, DS 52) | Claude código | S | `src/app/add.tsx:93` recibe la fecha, pero ni el encabezado ni la confirmación la muestran. | Si la fecha no es hoy, el encabezado y la confirmación dicen «Para el lunes 7 de diciembre». «Deshacer» actúa sobre ese día. |
| L2-02 | Decir la porción en la confirmación de «Deshacer» | **GPT-005** <br>(GPT-005: GPT 40, Gem 49, DS 39) | Claude código | S | La confirmación ya nombra el alimento y la comida (`src/app/add.tsx:440`), pero no la porción. | La confirmación dice «1 taza de moro añadida a Almuerzo». «Deshacer» sigue borrando solo ese registro. |
| L2-03 | Total del día dentro de «Registrar comida» | DS-070★ · CL-002 <br>(DS-070: GPT 45, Gem 132, DS 147; CL-002: Gem 60, DS 41) | Claude código | S | `src/app/add.tsx` no muestra el total del día. | Una línea «Llevas X kcal · te quedan Y» de la fecha elegida, dentro del encabezado que se desplaza (nunca fija) y oculta con «Ocultar números». Registrar sigue pasando con letra Muy grande. |
| L2-04 | Borrador del chequeo semanal | GPT-044★ <br>(GPT-044: GPT 20, Gem 57, DS 43) | Claude código | S | `src/app/checkin.tsx` no guarda borrador. El formulario de salud sí lo guarda (`src/lib/intakeDraft.ts:16`). | Si se cierra la app a mitad, al volver siguen las respuestas y las fotos elegidas. El borrador se borra al enviar, y no hay envío doble. |
| L2-05 | El descanso entre series sobrevive al cierre de la app y avisa al terminar | GPT-018★ · CL-004★ <br>(GPT-018: GPT 25, Gem 54, DS 44; CL-004: GPT 46, Gem 61, DS 42) | Claude código | M | `src/app/routine-run.tsx:61`: `restUntil` vive solo en la pantalla. La vibración existe en la guía (`src/app/guide.tsx:741`), pero no en la rutina. | Al cerrar y abrir la app siguen la serie y el fin del descanso. Vibra al llegar a 0. Con la app en segundo plano sale una notificación local, que se cancela si se salta el descanso. |
| L2-06 | Aviso de fuera de horario en el chat | GEM-044 · CL-009 <br>(GEM-044: Gem 105, DS 122; CL-009: Gem 42) | Claude código | S | `withinCoachHours` existe (`src/lib/planDelivery.ts:67`), pero la app no lo usa. El chat solo muestra el horario fijo (`src/components/chatView.tsx:169`). | Fuera de horario sale una línea: «Fuera de horario: la atención vuelve el lunes a las 9:00 (hora de RD)». No promete hora de respuesta. Pruebas con sábado 12:00, domingo y viernes 18:00. |
| L2-07 | La fecha de entrega sale solo de la hora del servidor | GEM-055★ <br>(GEM-055: GPT 49, Gem 110, DS 19) | Claude código | S | `src/app/intake.tsx:168`: si falta `intakeAt`, usa `Date.now()` del teléfono. | Sin `intakeAt` del servidor, el teléfono no calcula ninguna fecha y dice «te confirmamos la fecha en Mi plan». Con prueba. |
| L2-08 | El texto del corte dice «a las 18:00 o después», como el código | GPT-036 <br>(GPT-036: GPT 22, DS 76) | Claude código | S | `src/i18n/es.ts:3034` dice «después de las 18:00», pero `src/lib/planDelivery.ts:38` trata las 18:00 justas como tarde. | ES/EN dicen «si los envías a las 18:00 o después». La prueba de 17:59 y 18:00 sigue pasando. No depende de DM-06. |
| L2-09 | Glosario y nombres: «Plan Glúteos», «Chequeo directo con tu coach», sin «meses de Coach» | GPT-097★ · GEM-095 · GEM-099 · CL-084 <br>(GPT-097: GPT 36, Gem 95, DS 111; GEM-095: Gem 121, DS 136; GEM-099: Gem 122, DS 137; CL-084: Gem 33) | Claude código + Dot contenido | S | `src/i18n/es.ts:2992` dice «Chequeo directo con Marcos», y eso es falso para los clientes de Génesis. `src/i18n/es.ts:2999` dice «Plan aumento de glúteos». `src/i18n/es.ts:1217` habla de «meses de Coach». | Un glosario corto sacado de `serviceCatalog.ts`: 10 planes, 3 herramientas, el paquete de fotos, el título de las coaches y la diferencia entre «Restaurar compras» y «Restaurar copia». Textos ES/EN cambiados y una prueba de términos prohibidos. |
| L2-10 | Decir de dónde sale cada foto IA que queda | GPT-008★ · GEM-010 <br>(GPT-008: GPT 41, Gem 50, DS 55) | Claude código | S | El servidor ya separa las fotos por origen (`server/src/lib/credits.ts:7`), pero el teléfono muestra solo el total. | La pantalla de fotos dice, por ejemplo, «10 de Macros Avanzada · 30 del paquete», sin inventar estados ni fechas. |
| L2-11 | Terminar la revisión de las 6 fichas «en revisión», empezando por la whey | CL-081 <br>(CL-081: GPT 28, Gem 172) | Dot contenido + Marcos | S | Siguen con `inReview`: whey-protein (`src/data/supplements/batch-01.json`), horse-chestnut, moringa-leaf, bentonite-clay, calcium-ascorbate y zinc-bisglycinate. La whey es destacada y hoy no muestra cantidades. | Cada cantidad comparada con su fuente oficial. `inReview` se quita solo después del sí de Marcos. |
| L2-12 | Un suplemento retirado del catálogo no desaparece en silencio de «Mis suplementos» | GEM-028★ <br>(GEM-028: GPT 115, Gem 100, DS 117) | Claude código | S | `src/app/my-supplements.tsx:67` filtra los IDs que ya no existen sin decir nada. | Sale «Ya no está en el catálogo», con un botón para quitarlo. No se borra nada solo. |
| L2-13 | Prueba de la pantalla de requisitos cuando el servidor no responde | CL-070 <br>(CL-070: GPT 18, Gem 169) | Claude código | S | Cupo libre y cupo lleno ya están probados (`src/__tests__/screens/planLines.test.tsx:169` y `:176`). Falta el caso en que el servidor no responde (`src/app/plan-eligibility.tsx:143`). | Una prueba de Jest con el servidor sin responder: no se abre la tienda y sale «Reintentar». |
| L2-14 | Pruebas automáticas en cada envío | CL-068★ <br>(CL-068: GPT 96, Gem 47, DS 196) | Claude código | M | No hay `.github/workflows` en cand16. Las pruebas se corren a mano. | Un flujo con tsc de la app, el servidor y la Central, Jest, vitest y `verify:store`. Corre en cada push a la rama. |
| L2-15 | Flujos de Maestro nuevos: letra grande en Registrar, restaurar respaldo y «Lo comí» | CL-071 · CL-072★ <br>(CL-071: Gem 170, DS 197; CL-072: GPT 97, Gem 171, DS 198) | Claude código + PC prueba | M | Hoy hay 6 flujos en `.maestro/`. «Registrar comida» pasó a mano en el encargo 46 y no tiene flujo de regresión. | Flujos 7, 8 y 9 en `.maestro/`, con datos inventados, que pasan en el ZTE. |
| L2-16 | Quitar las ramas del escalón «Coach» retirado | CL-093 <br>(CL-093: GPT 105, Gem 34) | Claude código | S | `src/app/(tabs)/coach.tsx:49` y `src/app/coach-send.tsx:42` deciden con `hasFeature(tier, 'coachAccess')`, un escalón que ya no se vende (`src/lib/serviceCatalog.ts:27`). | Deciden con `useAccess` (plan activo o escalón antiguo comprado). Quien tenga el escalón antiguo no pierde nada. |
| L2-17 | Congelar las pestañas que no se ven (`freezeOnBlur`), midiendo antes y después | CL-043★ <br>(CL-043: GPT 81, Gem 6, DS 182) | Claude código + PC prueba | S | No hay `freezeOnBlur` en `src/`. | Se activa solo si la medición de L1-03 baja el PSS sin romper el temporizador ni la restauración. |
| L2-18 | Medir el tamaño y el arranque de cada candidata, y el AAB real de Google Play | GPT-091★ · CL-046★ · GEM-085★ <br>(GPT-091: GPT 38, Gem 9, DS 105; CL-046: GPT 83, Gem 12, DS 184; GEM-085: GPT 29, Gem 117, DS 130) | Claude código + PC prueba | S | `scripts/verify-store-bundle.mjs:5` revisa el contenido, no el tamaño ni la velocidad. | Cada candidata registra los bytes por tipo y el arranque en frío. Se mide la descarga real del AAB. Los videos y las imágenes pesadas se mueven o convierten solo si la medición lo pide, conservando los originales aprobados. |
| L2-19 | Al terminar un plan: decir que el historial y las rutinas se quedan y que los anuncios vuelven | GPT-043★ · CL-023 · CL-022 <br>(GPT-043: GPT 24, Gem 56, DS 81; CL-023: Gem 72; CL-022: Gem 71) | Claude código | S | Ya existe «Plan terminado» (`src/i18n/es.ts:1001`). La ficha ya separa qué incluye cada línea (`src/app/plan-product.tsx:74`). Lo que no dice es qué pasa al terminar (`src/lib/access.ts:7`). | Una línea ES/EN en la ficha y en «Plan terminado»: tus datos y rutinas se quedan; la Versión completa y el «sin anuncios» del plan terminan salvo compra propia. Los días de chat no se escriben hasta que Marcos decida DM-02. |
| L2-21 | Botón «Renovar 1 mes» en la tarjeta del plan | CL-018 <br>(CL-018: GPT 66, Gem 67) | Claude código | M | Renovar es volver a comprar (`renewal_of`, migración 0023). Pero no hay ningún botón en Mi plan que lleve a esa compra. | Desde 7 días antes del final hasta 30 días después, un botón abre la compra de 1 mes de la misma línea. No hay cuenta atrás ni renovación automática. No crea ningún SKU nuevo: Solo rutina y Solo dieta renuevan con su único SKU, y los retos no llevan botón. |
| L2-22 | Guía «Antes de cambiar de teléfono» | CL-010★ <br>(CL-010: GPT 62, Gem 43, DS 160) | Claude código | M | Hoy es solo una frase en Ajustes (`src/i18n/es.ts:1394`). Las fotos de progreso no van en el respaldo (`src/i18n/es.ts:1395`). | Pantalla con 4 pasos y el estado de cada uno: guardar el respaldo, guardar las fotos, descargar el PDF del plan y vincular la cuenta. |
| L2-23 | Tarjeta «Día N de tu reto» en Hoy | CL-001★ <br>(CL-001: GPT 56, Gem 59, DS 155) | Claude código | M | La notificación de las 8:00 lleva a la app (`src/lib/retoTips.ts`), pero Hoy no muestra el reto (`src/app/(tabs)/today.tsx`, sin referencia a la guía). | Con un reto activo, Hoy enseña el día y la comida que toca, con un botón que abre la guía en ese día. No repite el consejo de la notificación. |
| L2-24 | Editor de la Central: avisar de ejercicios sin video y semanas hasta 12 | CL-030★ · CL-032★ <br>(CL-030: GPT 73, Gem 143, DS 171; CL-032: GPT 74, Gem 145, DS 173) | Claude código | S | `coach-app/src/renderer/app.ts:1428` admite hasta 16 semanas. La biblioteca para comparar está en `coach-app/src/renderer/app.ts:960`. | Aviso en texto, no solo en rojo, «sin video: revisa el nombre», con sugerencias parecidas. Máximo de 12 semanas para planes nuevos; los planes antiguos de 16 se siguen abriendo. |
| L2-25 | Documento de fases de lanzamiento, con marcha atrás y frontera de confianza | DS-006 · DS-022 <br>(DS-006: Gem 26, DS 138; DS-022: Gem 17, DS 140) | Claude doc | S | Los interruptores ya existen: `published` (`src/lib/serviceCatalog.ts`), `plansStore` (`src/config.ts:161`), `chat`, `PLANS_ENABLED` y `CHAT_ENABLED`. Las herramientas se abren con el SDK de RevenueCat en el teléfono (`src/lib/purchases.ts:48`). | Un documento corto: qué se enciende en cada fase, cómo se apaga y qué decide el servidor frente al teléfono. Sin código nuevo. |

## Tanda 3 · después

| Punto | Qué | Propuestas (ranking) | Dueño | Esf. | Evidencia en cand16 | Criterio de aceptación |
|---|---|---|---|---|---|---|
| L3-01 | Etiqueta «crudo» o «cocido» visible en arroz, habichuelas y víveres | GPT-011 | Claude código | S | `src/lib/foods.ts:39` ya separa los registros; no se ve en la lista. | La etiqueta sale en los 20 alimentos más buscados. |
| L3-02 | Meta vigente por fecha, sin recalcular semanas cerradas | GPT-014★ | Claude código | M | No hay historial de metas. | La meta se guarda con su fecha de cambio, y «días completos» y la revisión semanal leen la del día. Sin migración. |
| L3-03 | Rótulo «por lado» en Récords de los ejercicios unilaterales | GPT-017★ | Claude código | S | `src/app/exercise.tsx:95` marca los unilaterales. | Récords dice «por lado» en esos ejercicios. No se convierte ninguna serie. |
| L3-04 | Fecha de revisión junto a cada fuente de suplementos | GPT-027 · CL-092 · DS-081 | Claude código | S | `checkedAt` existe y se valida (`src/lib/supplements.ts:126`), pero no se muestra. | «Revisado el …» junto a cada fuente que tenga fecha. Un fallo temporal del enlace no cambia la fecha. |
| L3-05 | Próximo ajuste cada 28 días visible en Mi plan y en la Central | GPT-045 · DS-044 · GEM-050 | Claude código | M | Solo existe el texto «cada 28 días» (`src/i18n/es.ts:3033`). | Un ajuste cada 28 días desde el día 1, nunca el último día ni después del final. El ritmo de 28 días ya está decidido. Cómo se nombra la duración en meses espera a DM-05. |
| L3-06 | Manifiesto de medios nuevos con su hash y quién los aprobó | GPT-093★ · DS-099 | Claude código | S | Ya existen la aprobación anotada (`src/components/approvedObjects.ts:53`) y el bloqueo de bytes (`scripts/verify-store-bundle.mjs:90`). | Un JSON con ID, sha256, quién aprobó y cuándo, solo para medios nuevos, con una prueba. |
| L3-07 | Plancha de revisión de fotos a tamaño real | GPT-096 | Dot contenido | S | Ya hubo un caso, el dulce de leche a 64 px. | Cada tanda de fotos se revisa también a 64 px antes de aprobarla. |
| L3-08 | Proceso editorial: textos ES/EN validados antes de activarlos, sin reabrir lo aprobado, y notas por candidata | GPT-100★ · GEM-092 · DS-098 | Dot contenido + Claude | S | Es un proceso, no código. | Cada candidata trae una nota con tres columnas: «en código», «probado en el teléfono» y «pendiente de cuentas». |
| L3-09 | Contenido dominicano: fichas completas, alternativas en los retos, nombres naturales y platos que faltan | GPT-092★ · GPT-094★ · GEM-088 · CL-089 | Dot contenido + Marcos | M | Ya hay platos con alias y gramos (`src/data/foods-latam.ts:111`). Faltan yaroa, domplines, chenchén y lerenes. | Fichas nuevas con porción y fuente. Revisión de Dot sin tocar los gramos. Alternativas solo para los ingredientes raros de los retos, con revisión de Marcos. |
| L3-10 | Prueba de campos ES/EN de cada ficha de suplemento | GEM-027★ | Claude código | S | Ya hay pruebas generales (`src/lib/__tests__/supplements.test.ts`). | Una prueba por ID con los campos de los dos idiomas, que acepta una fuente regional distinta. |
| L3-11 | Ángulo opcional (frente, lado, espalda) en las fotos del chequeo | GEM-031 | Claude código | S | El chequeo ya acepta hasta 3 fotos (`src/app/checkin.tsx:317`). | Una etiqueta opcional por foto, nunca obligatoria. |
| L3-12 | Exportar más: peso, medidas, series y todas las fotos de progreso | GEM-034★ · DS-085 · CL-066 · CL-067★ | Claude código | M | El CSV exporta solo el diario. El respaldo no incluye las fotos (`src/i18n/es.ts:1395`). | CSV de peso, medidas y series desde la misma acción de Ajustes. «Guardar todas» las fotos, con vista previa. |
| L3-13 | Prueba automática de contraste de los colores, en claro y en oscuro | GEM-080★ | Claude código | S | Los controles ya miden al menos 48 dp (`src/app/supplements.tsx:90`). | La prueba falla si un par texto/fondo baja de 4,5:1. |
| L3-14 | «¿Qué es esto?» corto en Macros | GEM-090★ | Claude código + Dot | S | Ya hay ayudas donde se usan. | Un enlace opcional, sin pantallas obligatorias. |
| L3-15 | Dos ejemplos en el chat vacío, cuando el chat se encienda | GEM-093 | Dot contenido | S | `src/i18n/es.ts:859`: «Todavía no hay mensajes.» | Dos ejemplos de pregunta en el estado vacío. |
| L3-16 | El semáforo sin datos pasa a ser una línea breve | DS-073★ | Claude código | S | `src/i18n/es.ts:1868`: «Sin color: faltan datos». | Una línea con el motivo, no una tarjeta de color vacía. |
| L3-17 | Paso opcional de recordatorios al final de la bienvenida | CL-005 | Claude código | S | `src/lib/notifications.ts`. | Tres horas sugeridas que se pueden cambiar, y «Ahora no» no corta la bienvenida. |
| L3-18 | Porción del reto sugerida según la meta de la persona | CL-006★ | Claude código + Marcos | M | `src/app/guide.tsx`. | Sugerencia que se puede cambiar, con el mínimo y el máximo que fije Marcos. |
| L3-19 | La voz entiende «un chin», «un puñito», «un pote» | CL-007★ | Claude código + Marcos | S | `src/lib/voice.ts`. | Salen como «supuesto» y se confirman antes de guardar. Los gramos los da Marcos. |
| L3-20 | Combos de temporada (Nochebuena, Semana Santa, comida de la calle) | CL-008★ | Dot contenido + Claude | S | `src/data/foodCombos.ts`. | Combos hechos con alimentos que ya están en el catálogo, destacados en su temporada. |
| L3-21 | Aviso local 5 días antes del final del plan | CL-019 | Claude código | S | Depende de L2-21. | Sale una sola vez y se puede apagar en Ajustes. Sin renovación automática. |
| L3-22 | «Avísame el lunes» cuando no hay cupo | CL-020★ | Claude código | S | `src/app/plan-eligibility.tsx:143`. | Notificación local a la hora en que se abre el cupo nuevo. Esa hora sale de `resetsAt` del servidor (`server/src/lib/planCapacity.ts:77`), nunca de un «lunes 9:00» escrito a mano. No promete cupo. |
| L3-23 | Resumen al terminar el reto, con el paso siguiente | CL-021★ | Claude código | M | `src/lib/shareCard.ts`. | Días anotados y peso inicial y final si los hay. «Repetir el reto» crea uno nuevo. |
| L3-24 | Línea de ayuda para pagar sin tarjeta de crédito | CL-025★ | Dot contenido + Marcos | S | Hay que comprobar en las consolas qué métodos de pago hay en RD. | Una línea en Versión completa y en la ficha, solo con los métodos que la tienda confirme. Nunca menciona un pago fuera de la tienda. |
| L3-25 | «Restaurar compras» también en Planes y en la ficha | CL-028 | Claude código | S | Hoy está en Versión completa (`src/app/premium.tsx:105`) y se llega desde Ajustes. | Mismo `doRestore`, con la línea «Tus planes se recuperan con tu cuenta de Apple o Google». |
| L3-26 | Editor de la Central: alimentos y ejercicios de una lista, con totales del día | CL-029★ · CL-031★ | Claude código | L | El editor del plan usa texto libre (`coach-app/src/renderer/app.ts:705`). | Se guardan los IDs y las sumas orientativas, y se conserva la nota libre. |
| L3-27 | Central: «Duplicar día» y «Copiar semana» | CL-033★ | Claude código | S | No existen. | Copian dentro del borrador, con confirmación. |
| L3-28 | Central: avisar de chequeos recibidos sin revisar o que faltan | CL-035 | Claude código | M | La cola ya existe (`coach-app/src/todoPlans.ts:37`). | Dos motivos nuevos en «Necesitan atención», sin avisar dos veces por el mismo cliente. |
| L3-29 | Copia cifrada de las notas y borradores de la Central | CL-036★ | Claude código | M | Hoy no hay copia (`coach-app/src/clientCare.ts`). | Exportar e importar un archivo cifrado, con un ensayo de recuperación con datos inventados. Se revisa cuando Marcos decida DM-01. |
| L3-30 | Pasar el panel web `/panel` a la Central | CL-037★ | Claude código | M | `server/src/pages/panel.ts`. | Pantalla en la Central con peticiones firmadas. `/panel` se apaga solo cuando se haya comprobado que la nueva funciona. No se enciende `COACH_MESSAGES_ENABLED` en producción antes de hacerlo (hoy `/panel` responde 404 mientras está apagado, y `requireAdmin` limita los intentos fallidos: `server/src/routes/admin.ts:36-42`). |
| L3-31 | Bloquear la Central tras un rato sin uso | CL-038★ | Claude código | M | No existe. | PIN local o la frase, con el tiempo configurable. Se revisa cuando Marcos decida DM-01. |
| L3-32 | Cambio de llave de un cliente: comprobación guiada | CL-039★ | Claude código | S | `src/app/checkin.tsx` detecta el cambio de llave. | Asistente de 3 pasos, con un texto listo para copiar. El reenvío del plan (CL-040) se separó y sube a la puerta 1B (L1-17). |
| L3-33 | Llamarla «Central Come Feliz» | CL-042★ | Claude código | S | `coach-app/package.json:3`: «Central de Marcos». | Solo cambian los textos visibles. La carpeta de datos y las llaves no se mueven. |
| L3-34 | Índice ligero de suplementos (si L1-03 lo pide) | CL-044★ | Claude código | M | `src/lib/supplementCatalog.ts`. | Solo si la medición señala Suplementos. Hay que medir la primera apertura y la búsqueda. |
| L3-35 | Modo ligero para teléfonos con poca memoria (si L1-03 lo pide) | CL-045★ | Claude código | M | Es una suposición: el ahorro no está medido. | Primero se mide. Si se hace, también sirve como opción manual de «reducir movimiento». |
| L3-36 | Probar `expo-image` con caché (si L1-03 lo pide) | CL-047 | Claude código | M | Es una suposición. | Ensayo reversible en una lista y una ficha, midiendo el PSS. Nunca caché pública para fotos privadas. |
| L3-37 | Accesibilidad de la Central: `aria-live`, foco y etiquetas | CL-049★ · CL-050★ · CL-051★ | Claude código | M | `coach-app/src/renderer/index.html:10`: `aria-live` en toda la pantalla. | `aria-live` solo en la línea de estado. El foco se conserva al redibujar. Los campos del editor del reto llevan etiqueta. |
| L3-38 | Textos dentro del código a las traducciones, y claves sin uso | CL-052★ · CL-098 | Claude código | S | Ya hay prueba de paridad (`src/i18n/__tests__/translations.test.ts`). | Una prueba avisa de los textos escritos dentro del código y de las claves que no se usan, con excepciones para las dinámicas. |
| L3-39 | Resumen escrito opcional para las notas de voz del coach | CL-053★ | Claude código | S | `src/components/chatView.tsx`. | Campo opcional, con la misma retención que el audio. |
| L3-40 | PDF del plan etiquetado para lectores de pantalla | CL-054 | Claude código | S | Es una suposición sobre la versión de Electron. | Se comprueba con un lector de pantalla real. |
| L3-41 | Ocultar las fotos de progreso en la vista de apps recientes (Android) | CL-061 | Claude código | M | `src/app/progress-photos.tsx`, `src/app/checkin.tsx`. | Protección solo mientras esas pantallas están abiertas. |
| L3-42 | Mantener al día el Electron de la Central | CL-062★ | Claude doc | S | No hay proceso. | Una revisión al mes en `coach-app/README.md`, y un aviso si la versión es vieja. |
| L3-43 | Recordatorio suave de respaldo a los 30 días | CL-065 | Claude código | S | Ajustes (`src/app/(tabs)/settings.tsx`). | Nota en Ajustes con la fecha de la última exportación. Se puede apagar. |
| L3-44 | Prueba de humo de la ventana de la Central | CL-074★ | Claude código + PC | M | La PC ya tiene el arnés simulado (encargo 46, paso 9). | Abrir, filtrar, editar y guardar un borrador, de forma automática. |
| L3-45 | Títulos de resultados sin nombres técnicos | CL-087 | Claude código | S | `src/app/add.tsx:517`. | «Alimentos comunes» y «Productos de supermercado». El crédito se queda en la ficha. |
| L3-46 | Quitar medidas raras de USDA de las porciones por defecto | CL-088 | Claude código | M | `src/data/defaultPortions.ts:7`. | Quedan taza, cucharada, unidad y gramos. Los registros antiguos no cambian. |
| L3-47 | PDF del plan en tamaño Carta | CL-090 | Claude código | S | `src/lib/planPdf.ts`. | Opción Carta/A4 en la Central. Los PDF ya entregados no cambian. |
| L3-48 | Quitar la palabra interna «ronda» de la ficha del reto | CL-091 | Claude código | S | `src/lib/guideExample.ts`. | Texto llano, sin prometer otro menú si no existe. |
| L3-49 | Retirar el canje de códigos | CL-094 | Claude código | M | Solo está en las versiones de vista previa (`src/config.ts:140`). Lo usa la QA. | Se retira solo cuando la QA ya no lo necesite, sin tocar las filas antiguas. El canje no se enciende en producción antes de hacerlo. |
| L3-50 | Limpieza de código muerto: `accessContract.ts`, diagnóstico doble, `FREE_HISTORY_DAYS` y `tiers.ts` | CL-095 · CL-096 · CL-097 · CL-099 | Claude código | M | `src/config.ts:202` (`FREE_HISTORY_DAYS`, sin uso en `src/`). Dos filas de diagnóstico en `src/app/(tabs)/settings.tsx:439` y `:763`. | Se borra lo que no tiene uso, con pruebas verdes y sin tocar los derechos del escalón antiguo. |

## Necesitan decisión de Marcos

Cada pregunta trae la evidencia, las opciones y una recomendación. Las de DM-01, DM-03, DM-05 y DM-06 hacen falta antes de encender la venta de planes (puerta 1B).

### DM-01 · Clave propia por coach en la Central

- **Propuestas:** DS-039★ · GEM-052.
- **Evidencia en cand16:** `server/src/lib/coaches.ts:4`: «not an access control: both coaches share the same Central key». Génesis puede leer todos los formularios, chats y PDF.
- **Pregunta:** ¿cada coach tiene su propia llave, de modo que Génesis solo vea a sus clientes y tú lo veas todo?
- **Coste y consecuencia:** primero una firma por coach y un filtro en el servidor (M, ahora). Separar también el cifrado es un cambio de diseño (L, después). Si Génesis te cubre un día, no verá a tus clientes.
- **Recomendación:** sí, antes de que Génesis atienda clientes reales. Mientras tanto, L1-12 corrige el texto. Cuando decidas, se revisan L3-29 y L3-31.

### DM-02 · Chat después del plan

- **Propuestas:** GEM-046 · CL-024★.
- **Evidencia en cand16:** `server/src/lib/chat.ts:134`: `CHAT_GRACE_DAYS = 30`. El teléfono no guarda los mensajes.
- **Pregunta:** al terminar el plan, ¿cuántos días se puede seguir escribiendo, y se puede leer después?
- **Recomendación:** 30 días para dudas sobre el plan entregado, y después solo lectura mientras el servidor guarde el texto (12 meses, ya publicado).

### DM-03 · Cuánto se guarda el formulario de salud

- **Propuestas:** DS-038 · CL-055★.
- **Evidencia en cand16:** el formulario (`plan_intakes`) no tiene plazo: solo se borra con el plan o con la cuenta. Las renovaciones lo reutilizan (`server/src/lib/planStore.ts`). Hoy la política no publica ningún plazo para el formulario.
- **Pregunta:** ¿cuánto se guarda el formulario de salud después del último día del último plan?
- **Opciones** (en todas, una renovación de la misma línea lo conserva, y el plazo se publica en la política):
  - **A. 3 meses.** Guarda menos tiempo datos de salud; quien renueve más tarde vuelve a rellenar el formulario.
  - **B. 6 meses.**
  - **C. 12 meses.** Es lo que proponía CL-055. Deja renovar tarde sin rellenarlo otra vez, pero guarda datos de salud un año sin servicio.
  - **D. Dejarlo como está:** se guarda mientras exista el plan o la cuenta, y la política lo dice así.
- **Recomendación:** B, 6 meses. Cubre a quien renueva tras una pausa de unos meses sin guardar datos de salud un año entero sin servicio. Mientras decides, L1-12 hace que la política diga la verdad de hoy (opción D).

### DM-04 · Grupo de WhatsApp de los retos

- **Propuestas:** CL-059 · GEM-042.
- **Evidencia en cand16:** `src/i18n/es.ts:827`: «¿Estás en el reto de 28 días? El acompañamiento es en grupo, por WhatsApp.»
- **Pregunta:** ¿los retos tienen grupo de WhatsApp?
- **Recomendación:** si lo tienen, añadir «No compartas ahí datos de salud ni fotos tuyas; para eso está tu plan». Si no, quitar la frase.

### DM-05 · Cuánto es «1 mes»

- **Propuestas:** DS-045 · DS-043 · CL-085.
- **Evidencia en cand16:** el código cuenta 1 mes = 4 semanas = 28 días (`src/lib/serviceCatalog.ts:22`) y lo muestra como «1 mes (4 semanas)» (`src/lib/serviceCatalog.ts:170`). No está decidido por ti.
- **Pregunta:** ¿«1 mes» son 4 semanas (28 días) o un mes de calendario?
- **Consecuencia:** con 28 días, 2 meses son 56 días y 3 meses son 84 días, no 90.
- **Opciones:**
  - **A. 4 semanas (28 días).** Es como lo cuenta hoy el código. Encaja con el ajuste cada 28 días (L3-05). Se muestra siempre «1 mes (4 semanas)» antes de pagar.
  - **B. Mes de calendario.** Cambian el cálculo de la fecha final y los textos, y la duración deja de coincidir con el ajuste cada 28 días, que ya está decidido.
- **Recomendación:** A, porque el código, las fichas y el ritmo de ajuste ya van así. La fecha final se muestra al activar el plan.

### DM-06 · Formularios que llegan el viernes por la noche o en fin de semana

- **Propuestas:** DS-042.
- **Evidencia en cand16:** `src/lib/planDelivery.ts:35-40` (`formCountingDay`): lo que llega a las 18:00 o después cuenta desde el día natural siguiente, no desde el siguiente día laborable. Después, `src/lib/refunds.ts:81-90` (`deliveryDeadline`) cuenta 2 días de lunes a viernes, y los feriados cuentan.
- **Pregunta:** lo que llega el viernes a las 18:00 o después, o en sábado o domingo, ¿desde cuándo cuenta?
  - **Opción A, «el lunes es el día 1»:** todo el fin de semana vence el martes. Solo cambia el domingo a las 18:00 o después.
  - **Opción B, «el lunes es el día de llegada»:** se trata como si hubiera llegado el lunes antes de las 18:00, y vence el miércoles. Viernes por la noche, sábado y domingo se retrasan un día respecto a hoy.

  Fechas con la semana del 11 de diciembre de 2026 (la primera columna sale del código actual):

  | Llega el formulario | Vence hoy | Opción A | Opción B |
  |---|---|---|---|
  | Viernes 11, 17:00 | Martes 15 | Martes 15 | Martes 15 |
  | Viernes 11, 19:00 | Martes 15 | Martes 15 | Miércoles 16 |
  | Sábado 12, a cualquier hora | Martes 15 | Martes 15 | Miércoles 16 |
  | Domingo 13, 17:59 | Martes 15 | Martes 15 | Miércoles 16 |
  | Domingo 13, 18:01 | Miércoles 16 | Martes 15 | Miércoles 16 |

  El viernes a las 17:00 no entra en la pregunta: llega antes del corte en un día laborable, así que vence el martes con cualquier opción.
- **Protección:** ninguna opción cambia los 2 días laborables, el corte de las 18:00 ni que los feriados cuentan.
- **Recomendación:** B. Sigue la misma idea que entre semana: allí, lo que llega a las 18:00 o después se trata como si hubiera llegado al día siguiente; B hace lo mismo con el fin de semana y lo trata como si hubiera llegado el lunes. Además, deja a la coach 3 días laborables completos (lunes, martes y miércoles); con A tiene 2 (lunes y martes). A cambia menos (solo el domingo por la noche) y es más rápida para el cliente: si prefieres no retrasar ninguna fecha de las que hoy se prometen, elige A. Cuando decidas, se cambian una función y su prueba (S).

### DM-07 · Las 425 fichas de suplementos sin etiqueta

- **Propuestas:** CL-082.
- **Evidencia en cand16:** de 512 fichas, 229 tienen evidencia «insuficiente» y 196 «limitada». Según tu decisión no llevan etiqueta, y hoy salen mezcladas con las 87 que sí la tienen. La lista se ordena por nombre si no se elige otra cosa.
- **Pregunta:** ¿qué hacemos con esas 425 fichas en la lista?
- **Opciones** (ninguna pone frases negativas):
  - **A.** Ordenar por evidencia de partida: primero las de evidencia fuerte y moderada, y después un separador neutro «Otras fichas». Todo sigue a la vista.
  - **B.** Esconder las 425 de la lista y dejarlas solo en la búsqueda. La lista queda corta, pero esas fichas solo aparecen si se buscan por nombre.
  - **C.** Dejarlo como está: orden por nombre, todas mezcladas.
- **Recomendación:** A. Pone arriba lo sólido sin esconder nada.

### DM-08 · Ventana de rastreo en iPhone (antes RE-22)

- **Propuestas:** CL-058.
- **Evidencia en cand16:** la app pide permiso de rastreo (ATT, `app.config.ts:225`) y declara `NSPrivacyTracking: true` (`app.config.ts:74`). Sin permiso, pide anuncios no personalizados (`src/lib/ads.ts:60`).
- **Pregunta:** en iPhone, ¿la app sigue mostrando la ventana de «permitir rastreo», o se quita y se piden siempre anuncios no personalizados?
- **Opciones:**
  - **A. Dejarlo como está.** Quien acepta ve anuncios personalizados, que pagan más. La ficha de Apple declara rastreo.
  - **B. Quitar la ventana.** `trackingAllowed` fijo en falso y `NSPrivacyTracking: false`, comprobado antes con el informe de privacidad de Xcode. Menos ingresos por anuncio. La etiqueta de privacidad de la ficha de Apple deja de declarar rastreo, y en una app de peso y comida eso da confianza.
- **Recomendación:** ninguna firme. Las dos cumplen las normas de Apple; es una elección entre ingresos y confianza, y es tuya. Lo que decidas se refleja en L1-11.

## Integradas en cand16 (falta la prueba de la PC)

Los 8 puntos de abajo estaban «en curso» en `wt/fix15`. Ya están integrados en `wt/cand16` (`44448566`), con los mismos commits, junto con el arreglo del teclado (`b5d285eb`, que se prueba con L1-01). Falta que la PC los pruebe en el encargo 48.

| Punto | Qué | Propuestas | Hueco en cand15 | Arreglo en cand16 | Qué falta |
|---|---|---|---|---|---|
| EC-01 | El PDF del plan dura lo que el servicio más 30 días | DS-047★ | `server/src/lib/usage.ts:156` borraba el PDF a los 90 días. | commit 05aca514. | Prueba de la PC en el encargo 48. |
| EC-02 | Grupo «Reembolsados» en la Central | DS-058★ | `coach-app/src/todoPlans.ts:33` no tenía `refunded`. | commit 09276197; `coach-app/src/todoPlans.ts:30` ya tiene «Reembolsado». | Ídem. |
| EC-03 | Registro de las acciones de la Central (solo se añade, no se borra) | DS-026 · DS-059 · GPT-060★ · GEM-057 | `server/src/routes/intake.ts:290` cambiaba el estado sin dejar rastro. | commit 82969997 (migración 0024). | Ídem. Con DM-01 se añadirá quién hizo cada acción. |
| EC-04 | La página de privacidad manda a borrar desde la app, no por WhatsApp | DS-033★ | `server/src/pages/legal.ts:126`. | commit b1605bcd. | Ídem, y la prueba en la tienda real (L1-08). |
| EC-05 | Ficha y paquete de tienda rehechos desde el catálogo, con el tipo de cada producto | **GPT-068** · GPT-071 · GPT-073 · GEM-063 · GEM-066 · GEM-068 · DS-031 · DS-009 · CL-078 | `docs/PAQUETE_TIENDA.md` y `docs/FICHA_TIENDA_BORRADOR.md` con Básico, Plus y Coach. | commit 53b56eeb, que también declara consumible o «no renovable» para cada SKU. | Ídem. La prueba `storeDocsCatalog.test.ts` evita que se vuelvan a desfasar. |
| EC-06 | Plantillas de la Central por línea del plan | GPT-053★ · CL-034 | `coach-app/src/renderer/app.ts:1409` usaba solo `templatesForWeeks`. | commit b528acda: `coach-app/src/renderer/app.ts:1443` usa `templatesFor` con la línea (Solo dieta solo comidas y Solo rutina solo ejercicios). | Ídem. |
| EC-07 | Hoy pinta el diario antes de las cuentas de la revisión semanal | GPT-090★ | `src/app/(tabs)/today.tsx:172` llamaba a `setEntries` después de las consultas. | commit 75649bb4. | Ídem. |
| EC-08 | Un solo vocabulario de actividad y un solo formato de porcentaje | DS-072★ · DS-074 | `src/i18n/es.ts:46` («Sedentaria») frente a `:434` («Sedentario»), y «50%» en `src/components/TuDiaCard.tsx:220`. | commit cbc0e0c6. | Ídem. |

## Ya existen

| Punto | Qué | Propuestas | Evidencia en cand16 | Cita por ID | Nota |
|---|---|---|---|---|---|
| EX-01 | «Registrar comida» se desplaza entero con cualquier tamaño de letra | GPT-001 · GEM-077 · DS-090 · DS-063 | `src/app/add.tsx:517` (combos dentro de la lista que se desplaza). QA 46 paso 1: PASA con letra Normal y Muy grande, y «Deshacer» también. | GPT-001 `src/app/add.tsx:125`; GEM-077 `src/app/add.tsx:517`; DS-090 `src/app/add.tsx:517`; DS-063 `src/app/add.tsx:517` | Se corrige el ranking de DeepSeek, que lo pone n.º 1 como «regresión activa»: es un estado anterior. Queda como regresión (L2-15). |
| EX-02 | Hoy: resumen arriba, navegación por días, selector de comida, dato faltante, Deshacer, editar porción y guardar comida | GEM-001 · GEM-003 · GEM-004 · GEM-005 · GEM-007 · GEM-014 · GEM-096 · DS-061 · DS-062 · DS-088 · GPT-004 · GPT-006 | `src/app/(tabs)/today.tsx:502` (`HoyG1Top`), `src/app/add.tsx:430`, `src/app/food.tsx:486`, `src/app/share.tsx:33`, `src/components/UndoBar.tsx:19`, `src/app/meal.tsx:237`, `src/app/meal.tsx:147`, `src/app/food.tsx:245`, `src/lib/bottomTabs.ts:2`. | GEM-001 `src/app/(tabs)/today.tsx:502`; GEM-003 `src/app/add.tsx:430`; GEM-004 `src/app/food.tsx:486`; GEM-005 `src/app/share.tsx:33`; GEM-007 `src/app/(tabs)/today.tsx:574`; GEM-014 `src/app/food.tsx:493`; GEM-096 `src/components/UndoBar.tsx:19`; DS-061 `src/app/food.tsx:52`; DS-062 `src/app/add.tsx:430`; DS-088 `src/lib/bottomTabs.ts:2`; GPT-004 `src/app/meal.tsx:237`; GPT-006 `src/app/meal.tsx:147` | — |
| EX-03 | Progreso: días sin registro, tendencia, kg/lb, constancia, fotos sin metadatos, candado por área | GPT-002 · GPT-029 · GPT-030 · GPT-032 · GPT-033 · GEM-029 · GEM-030 · DS-084 · DS-086 | `src/lib/summary.ts:51`, `src/app/weight.tsx:262`, `src/lib/units.ts:20`, `src/app/consistency.tsx:61`, `src/lib/progressPhotos.ts:13`, `src/lib/access.ts:43`. | GPT-002 `src/lib/summary.ts:51`; GPT-029 `src/app/weight.tsx:262`; GPT-030 `src/lib/progressPhotos.ts:13`; GPT-032 `src/lib/units.ts:20`; GPT-033 `src/app/consistency.tsx:61`; GEM-029 `src/app/weight.tsx:35`; GEM-030 `src/lib/access.ts:7`; DS-084 `src/app/(tabs)/progress.tsx:58`; DS-086 `server/src/pages/legal.ts:99` | — |
| EX-04 | Macros: foto IA editable, alias dominicanos, porciones caseras con gramos, voz confirmable, meta con Deshacer, ritmos, candados solo si se puede vender | GPT-007 · GPT-009 · GPT-010 · GPT-012 · GPT-013 · GEM-008 · GEM-011 · GEM-012 · GEM-013 · DS-065 · DS-066 · DS-067 · DS-068 · DS-069 · DS-071 | `src/app/photo.tsx:287`, `src/lib/search.ts:69`, `src/lib/genericFoods.ts:169`, `src/data/defaultPortions.ts:7`, `src/app/voice.tsx:55`, `src/components/macros/UseAsGoal.tsx:30`, `src/components/ProfileForm.tsx:20`, `src/lib/__tests__/dominicanSearch.test.ts:12`, `src/lib/suggest.ts:102`, `src/components/macros/macrosDraftDisplay.ts:16`. Sin candados mientras no hay clave de RevenueCat: commit fe10a6bb. | GPT-007 `src/app/photo.tsx:287`; GPT-009 `src/lib/search.ts:69`; GPT-010 `src/lib/genericFoods.ts:169`; GPT-012 `src/app/voice.tsx:55`; GPT-013 `src/components/macros/UseAsGoal.tsx:30`; GEM-008 `src/data/foods-latam.ts:24`; GEM-011 `src/app/photo.tsx:345`; GEM-012 `src/lib/nutrition.ts:165`; GEM-013 `src/components/ProfileForm.tsx:20`; DS-065 `src/data/defaultPortions.ts:1`; DS-066 `src/lib/__tests__/dominicanSearch.test.ts:12`; DS-067 `src/data/foodMeals.ts:3`; DS-068 `src/components/macros/macrosDraftDisplay.ts:16`; DS-069 `src/components/macros/UseAsGoal.tsx:17`; DS-071 `src/components/__tests__/macrosLockNoStore.test.ts:1` | — |
| EX-05 | Rutina: mapa y lista, variantes por ID, medios revisados, editar series, Rutina Avanzada sin publicar, récords sobrios, pasos por ejercicio | GPT-015 · GPT-016 · GPT-020 · GPT-021 · GPT-086 · GEM-015 · GEM-016 · GEM-017 · GEM-019 | `src/app/workout-map.tsx:29`, `src/components/Sw15ExerciseMedia.tsx:24`, `src/lib/exerciseVideos.ts:35`, `src/app/records.tsx:197`, `src/data/own-exercises.json:17`, `src/lib/serviceCatalog.ts:95`, `src/components/SetLog.tsx:216`. | GPT-015 `src/app/workout-map.tsx:29`; GPT-016 `src/components/Sw15ExerciseMedia.tsx:24`; GPT-020 `src/lib/exerciseVideos.ts:35`; GPT-021 `src/app/records.tsx:197`; GPT-086 `src/data/own-exercises.json:17`; GEM-015 `src/lib/serviceCatalog.ts:96`; GEM-016 `src/lib/serviceCatalog.ts:96`; GEM-017 `src/app/workout-map.tsx:68`; GEM-019 `src/components/SetLog.tsx:216` | — |
| EX-06 | Suplementos: evidencia por uso, «Lo tomo» bloqueado, sin frases negativas, riesgo primero, sinónimos, lista para el médico | GPT-022 · GPT-023 · GPT-025 · GPT-026 · GPT-028 · GEM-022 · GEM-023 · GEM-024 · GEM-025 · GEM-026 · DS-078 · DS-079 · DS-080 · DS-082 · DS-083 | `src/app/supplement.tsx:208`, `src/lib/supplementsTaking.ts:76`, `src/lib/supplements.ts:126`, `src/lib/supplementWording.ts:1`, `src/app/my-supplements.tsx:72`, `src/app/supplement.tsx:52`, `src/app/supplements.tsx:171`, `src/lib/supplements.ts:741`. | GPT-022 `src/app/supplement.tsx:208`; GPT-023 `src/lib/supplementsTaking.ts:76`; GPT-025 `src/lib/supplements.ts:126`; GPT-026 `src/lib/supplementWording.ts:1`; GPT-028 `src/app/my-supplements.tsx:72`; GEM-022 `src/lib/supplements.ts:242`; GEM-023 `src/app/supplement.tsx:111`; GEM-024 `src/app/supplement.tsx:304`; GEM-025 `src/app/supplements.tsx:221`; GEM-026 `src/app/supplements.tsx:171`; DS-078 `src/lib/supplementsTaking.ts:27`; DS-079 `src/app/supplement.tsx:52`; DS-080 `src/lib/supplements.ts:596`; DS-082 `src/lib/supplements.ts:741`; DS-083 `src/lib/supplements.ts:235` | — |
| EX-07 | Derechos y compras: unión de derechos, cupo atómico, idempotencia, créditos por compra, reembolsos que no borran historial, firma y caducidad | GPT-038 · GPT-057 · GPT-062 · GPT-063 · GPT-064 · GPT-074 · GEM-020 · GEM-056 · GEM-059 · GEM-060 · GEM-074 · DS-001 · DS-002 · DS-003 · DS-011 · DS-012 · DS-013 · DS-014 · DS-015 · DS-017 · DS-018 · DS-020 · DS-021 · DS-025 · DS-028 · DS-040 | `src/lib/access.ts:7`, `server/src/lib/planCapacity.ts:92`, `server/src/lib/revenuecat.ts:418`, `server/src/lib/credits.ts:123`, `server/src/routes/webhooks.ts:49`, `src/lib/purchases.ts:237`, `src/lib/planSync.ts:28`, `src/lib/serviceCatalog.ts:22`. | GPT-038 `src/app/plan-eligibility.tsx:143`; GPT-057 `server/src/routes/chat.ts:29`; GPT-062 `src/lib/access.ts:7`; GPT-063 `server/src/lib/planCapacity.ts:92`; GPT-064 `server/src/lib/revenuecat.ts:418`; GPT-074 `src/lib/access.ts:47`; GEM-020 `src/lib/access.ts:7`; GEM-056 `server/src/lib/credits.ts:123`; GEM-059 `server/src/lib/credits.ts:238`; GEM-060 `src/lib/__tests__/purchases.test.ts:1`; GEM-074 `src/lib/access.ts:7`; DS-001 `src/lib/serviceCatalog.ts:7`; DS-002 `src/lib/planService.ts:17`; DS-003 `src/lib/access.ts:7`; DS-011 `src/lib/purchases.ts:237`; DS-012 `server/src/routes/webhooks.ts:49`; DS-013 `server/src/lib/credits.ts:12`; DS-014 `server/src/lib/credits.ts:27`; DS-015 `src/lib/access.ts:15`; DS-017 `server/test/cobro.test.ts:3`; DS-018 `src/lib/__tests__/access.test.ts:31`; DS-020 `server/migrations/0023_services_catalog.sql:13`; DS-021 `server/migrations/0013_plans.sql:6`; DS-025 `src/lib/planSync.ts:28`; DS-028 `server/src/pages/legal.ts:79`; DS-040 `src/lib/planService.ts:25` | Lo que falta es la prueba en la tienda real (L1-08), no código. DS-034 salió de aquí y pasó a L1-08: `server/src/lib/appleRevoke.ts:5` dice «A VERIFICAR», así que no está hecho. |
| EX-08 | Tienda: precio de la tienda, restaurar compras con 3 resultados, nada de pruebas en la versión de tienda, sin productos heredados | GPT-069 · GPT-070 · GPT-072 · GPT-077 · GEM-009 · GEM-018 · GEM-062 · GEM-064 · GEM-065 · GEM-067 · DS-004 · DS-005 · DS-007 · DS-008 · DS-010 · DS-016 | `src/components/PhotoPackCard.tsx:93`, `src/app/premium.tsx:105`, `src/config.ts:115` (`PREVIEW_CONTENT`), `src/config.ts:140`, `src/config.ts:161`, `scripts/verify-store-bundle.mjs:90`, `src/lib/serviceCatalog.ts:27`, `src/lib/purchases.ts:41`, `src/lib/restoreFlow.ts:20`. GEM-064 quedó resuelto en cand15: `src/i18n/es.ts:1494` ya manda a Ajustes › Tu plan › «Ver planes». | GPT-069 `src/components/PhotoPackCard.tsx:93`; GPT-070 `src/app/premium.tsx:105`; GPT-072 `src/config.ts:104`; GPT-077 `src/i18n/es.ts:1443`; GEM-009 `src/app/premium.tsx:145`; GEM-018 `scripts/verify-store-bundle.mjs:3`; GEM-062 `src/config.ts:134`; GEM-064 `src/i18n/es.ts:1494`; GEM-065 `src/i18n/es.ts:1395`; GEM-067 `src/config.ts:161`; DS-004 `src/lib/serviceCatalog.ts:92`; DS-005 `src/lib/serviceCatalog.ts:27`; DS-007 `src/app/premium.tsx:167`; DS-008 `src/config.ts:115`; DS-010 `src/lib/purchases.ts:41`; DS-016 `src/lib/restoreFlow.ts:20` | — |
| EX-09 | Planes y retos: fichas por línea, plazo y corte de las 18:00, feriados, revisión del formulario, día N del reto, 28 días, versiones del PDF, pausa, Glúteos 128/242/280, sin «16 semanas» | GPT-034 · GPT-035 · GPT-037 · GPT-039 · GPT-040 · GPT-041 · GEM-035 · GEM-037 · GEM-038 · GEM-039 · GEM-040 · GEM-041 · GEM-091 · GEM-094 · CL-083 · DS-030 · DS-041 · DS-046 · DS-048 · DS-049 · DS-050 | `src/app/plan-product.tsx:74`, `src/app/intake.tsx:168`, `src/lib/planDelivery.ts:29`, `src/lib/intakeDraft.ts:16`, `src/app/my-plan.tsx:65`, `server/src/routes/plans.ts:7` (pausa), `src/lib/plans.ts:18`, `src/lib/refunds.ts:79`, `src/i18n/__tests__/noSixteenWeeks.test.ts:25`, `src/i18n/es.ts:2976` («1, 2 o 3 meses (4, 8 o 12 semanas)»). | GPT-034 `src/app/plan-product.tsx:74`; GPT-035 `src/app/intake.tsx:168`; GPT-037 `src/app/intake.tsx:27`; GPT-039 `src/app/guide.tsx:108`; GPT-040 `src/lib/guideExample.ts:11`; GPT-041 `src/app/my-plan.tsx:65`; GEM-035 `src/app/(tabs)/plans.tsx:67`; GEM-037 `src/lib/plans.ts:18`; GEM-038 `src/i18n/es.ts:3034`; GEM-039 `src/i18n/es.ts:3034`; GEM-040 `src/i18n/es.ts:3033`; GEM-041 `src/lib/serviceCatalog.ts:111`; GEM-091 `src/i18n/es.ts:3024`; GEM-094 `src/i18n/__tests__/noSixteenWeeks.test.ts:25`; CL-083 `src/i18n/__tests__/noSixteenWeeks.test.ts:25`; DS-030 `src/lib/planDelivery.ts:28`; DS-041 `src/lib/planDelivery.ts:6`; DS-046 `src/lib/intakeDraft.ts:1`; DS-048 `server/src/lib/plans.ts:37`; DS-049 `src/lib/guideExample.ts:11`; DS-050 `src/lib/plans.ts:18` | GEM-094 y CL-083 cambiaron desde la auditoría: «16 semanas» ya no está en los textos y hay una prueba que lo vigila. GEM-040 depende de DM-05 solo en la equivalencia de meses. |
| EX-10 | Chat: horario visible, bandeja de salida, nombre de la coach que atiende (también en los avisos), avisos sin texto, chat apagado en tienda, plazos de retención | GPT-046 · GPT-047 · GPT-048 · GPT-049 · GPT-050 · GPT-051 · GEM-043 · GEM-045 · GEM-072 · DS-035 · DS-051 · DS-052 · DS-053 · DS-054 · DS-096 · CL-012 | `src/components/chatView.tsx:169`, `src/lib/chatTextOutbox.ts:75`, `src/app/checkin.tsx:317`, `src/components/chatView.tsx:167`, `server/src/routes/chat.ts:455` (`attendingCoach`: los clientes de Génesis leen su nombre), `src/components/chatUnavailable.tsx:16`, `server/src/lib/usage.ts:107`, `src/config.ts:168`. | GPT-046 `src/components/chatView.tsx:169`; GPT-047 `src/lib/chatTextOutbox.ts:75`; GPT-048 `src/app/checkin.tsx:317`; GPT-049 `src/components/chatView.tsx:167`; GPT-050 `server/src/routes/chat.ts:450`; GPT-051 `src/components/chatUnavailable.tsx:16`; GEM-043 `src/components/chatView.tsx:169`; GEM-045 `server/src/routes/chat.ts:408`; GEM-072 `server/src/routes/chat.ts:38`; DS-035 `server/src/routes/chat.ts:451`; DS-051 `server/src/lib/chat.ts:136`; DS-052 `server/src/lib/usage.ts:105`; DS-053 `src/config.ts:168`; DS-054 `server/src/routes/chat.ts:451`; DS-096 `src/lib/planDelivery.ts:16`; CL-012 `server/src/routes/chat.ts:455` | CL-012 ya está hecho: la notificación usa el nombre de la coach que atiende. |
| EX-11 | Central: cola por urgencia, «Ver PDF» antes de entregar, cupo visible, compras de prueba ocultas, alcance del producto, servicios de ejemplo sin derechos | GPT-052 · GPT-054 · GPT-056 · GPT-058 · GPT-061 · GEM-033 · GEM-048 · GEM-049 · GEM-051 · GEM-054 · DS-019 · DS-027 · DS-055 · DS-056 · DS-057 · DS-060 | `coach-app/src/todoPlans.ts:309` (`byUrgency`), `coach-app/src/todoPlans.ts:89` (`productLabel`), `coach-app/src/renderer/app.ts:1191` («Ver PDF»), `coach-app/src/renderer/style.css:66`, `src/lib/serviceCatalog.ts:170`, `src/lib/access.ts:16`. QA 46 paso 9: PASA. | GPT-052 `coach-app/src/todoPlans.ts:37`; GPT-054 `coach-app/src/renderer/app.ts:1191`; GPT-056 `coach-app/src/renderer/app.ts:1109`; GPT-058 `coach-app/src/renderer/app.ts:962`; GPT-061 `coach-app/src/renderer/style.css:57`; GEM-033 `src/lib/access.ts:52`; GEM-048 `coach-app/src/todoPlans.ts:309`; GEM-049 `coach-app/src/todoPlans.ts:89`; GEM-051 `coach-app/src/renderer/app.ts:962`; GEM-054 `coach-app/src/renderer/app.ts:1191`; DS-019 `coach-app/src/renderer/app.ts:1086`; DS-027 `coach-app/src/renderer/app.ts:962`; DS-055 `coach-app/src/renderer/app.ts:1086`; DS-056 `coach-app/src/todoPlans.ts:309`; DS-057 `src/lib/serviceCatalog.ts:170`; DS-060 `coach-app/src/renderer/app.ts:962` | GPT-061: la caja de días ya no tiene scroll propio. Nota del 46: a 1366×768 cabe un día por pantalla (aceptable). |
| EX-12 | Privacidad y borrado: borrar sin recibo (también sin cuenta), vista previa de WhatsApp, permisos al usarlos, asistente sin guardar, plazos por dato, consentimiento de foto IA, edad mínima 18 | GPT-065 · GPT-076 · GPT-078 · GPT-079 · GPT-080 · GPT-081 · GPT-082 · GEM-070 · GEM-071 · GEM-073 · GEM-075 · DS-023 · DS-032 · CL-060★ | `server/src/routes/account.ts:241`, `server/src/routes/account.ts:301`, `src/app/coach-send.tsx:30`, `src/components/AccountCard.tsx:189`, `src/app/photo.tsx:210`, `server/src/lib/assistant.ts:4`, `server/src/lib/usage.ts:80`, `src/lib/aiConsent.ts:12`, `src/lib/validate.ts:43` (`MIN_AGE = 18`), `src/components/ProfileForm.tsx:125` (casilla de edad obligatoria). | GPT-065 `server/src/routes/account.ts:241`; GPT-076 `src/app/coach-send.tsx:30`; GPT-078 `src/components/AccountCard.tsx:189`; GPT-079 `src/app/photo.tsx:210`; GPT-080 `server/src/lib/assistant.ts:4`; GPT-081 `src/i18n/es.ts:1395`; GPT-082 `server/src/pages/legal.ts:100`; GEM-070 `src/i18n/es.ts:1394`; GEM-071 `server/src/routes/account.ts:301`; GEM-073 `src/i18n/es.ts:2701`; GEM-075 `src/lib/aiConsent.ts:12`; DS-023 `server/src/pages/legal.ts:77`; DS-032 `src/lib/backupExclusion.ts:2`; CL-060 `src/lib/validate.ts:43` | CL-060: la casilla «Tengo 18 años o más» ya es obligatoria para toda la app. No hace falta repetirla al comprar. |
| EX-13 | Rendimiento: medios pesados que se liberan, listas virtualizadas, imágenes reducidas | GPT-089 · GEM-083 · GEM-086 · DS-094 · DS-095 | `src/lib/heavyMedia.ts:24`, `src/components/ScreenImage.tsx:10`, `src/app/add.tsx:41`, `src/app/supplements.tsx:386`. | GPT-089 `src/lib/heavyMedia.ts:73`; GEM-083 `src/components/ScreenImage.tsx:10`; GEM-086 `src/app/add.tsx:41`; DS-094 `src/app/supplements.tsx:372`; DS-095 `src/app/supplements.tsx:383` | La medición va en L1-03. |
| EX-14 | Errores con el paso siguiente y textos ES/EN comprobados | GPT-099 · GEM-079 · GEM-097 | `src/app/premium.tsx:86`, `src/i18n/__tests__/untranslated.test.ts:1`. | GPT-099 `src/app/premium.tsx:86`; GEM-079 `src/i18n/__tests__/untranslated.test.ts:1`; GEM-097 `src/i18n/es.ts:812` | — |
| EX-15 | Hoy funciona sin servidor | GEM-061 | `src/app/(tabs)/today.tsx:158`: el diario es local (SQLite) y las tarjetas secundarias fallan sin tumbar la pantalla. | GEM-061 `src/app/(tabs)/today.tsx:534` | GPT-067 se rechaza aparte (RE-07). |
| EX-16 | Archivos del chequeo aislados (no hay R2: van cifrados en D1, por usuario) | GEM-058 | `server/src/env.ts:5` (solo D1), `server/src/routes/chat.ts:408`. | GEM-058 `server/src/routes/chat.ts:417` | — |

## Rechazadas

| Punto | Qué | Propuestas | Evidencia en cand16 | Motivo |
|---|---|---|---|---|
| RE-01 | Sustituciones de ejercicios por equipo | GPT-019 | — | Es contenido que tendría que firmar Marcos, y Rutina Avanzada aún no existe. En los planes, la coach ya hace los ajustes. |
| RE-02 | Porción de etiqueta y contenido activo por envase | GPT-024 | `src/lib/supplements.ts:48` | El catálogo es por ingrediente, no por marca. Esto acercaría la app a recomendar dosis. |
| RE-03 | Notas de contexto libres en Progreso | GPT-031 | — | Añade riesgo de privacidad (texto libre de salud) y aporta poco. |
| RE-04 | Acuse de lectura de un ajuste | GPT-042 | — | Es invasivo, y para confirmar ya está el chat. |
| RE-05 | Bandeja de relevo entre coaches | GPT-055 | — | Con dos coaches es esfuerzo L sin necesidad. Si hay que reasignar, lo decide Marcos. |
| RE-06 | Tablero de entregas a tiempo | GPT-059 | — | Con 10 planes por semana no aporta, y en un grupo tan pequeño se podrían adivinar casos. La cuenta atrás ya mide el plazo. |
| RE-07 | Señales de salud del servidor por función | GPT-067 | `src/app/(tabs)/today.tsx:158` | Hoy no depende del servidor. Las alertas que sí hacen falta van en L2-20. |
| RE-08 | Estados que dependen solo del color | GPT-084 | `src/components/FoodLight.tsx:62` | Suposición no confirmada: los estados revisados llevan texto. Si aparece alguno, lo anota la pasada de TalkBack (L1-02). |
| RE-09 | Ficha de recursos y bibliografía del recetario | GPT-095 | — | Por ahora no: depende del PDF del recetario y de los permisos, que Marcos aún no ha enviado. Se vuelve a abrir cuando lleguen. |
| RE-10 | Reordenar los bloques de Hoy | GEM-002★ · DS-087 | `src/app/(tabs)/today.tsx:502` | Hoy ya usa el diseño G1 aprobado, y «Registrar» y «5 + Más» no se tocan. Solo se reabre si una medición cronometrada en el ZTE da un recorrido peor. |
| RE-11 | Aviso de «sin anuncios» en Hoy | GEM-006 | `src/app/premium.tsx:143` | El estado ya se ve en Versión completa, y el anuncio desaparece solo. Le quitaría espacio a Registrar. |
| RE-12 | Espacio vacío para programas futuros | GEM-021 | — | Sería una tarjeta vacía sin acción. Gemini la retiró. |
| RE-13 | Vigencia de «sin anuncios» en la Central | GEM-053 | `src/lib/access.ts:47` | Se calcula solo, y las coaches no hacen nada con ese dato. |
| RE-14 | Pruebas automáticas de rendimiento y memoria en la integración continua | GEM-087 | — | Sin el ZTE no miden lo que importa. La medición real va en L1-03. |
| RE-15 | Resolución de conflictos sin red | DS-024 | `server/src/index.ts` | El diario no se sincroniza con ningún servidor, así que no hay conflictos que resolver. |
| RE-16 | Calendario de feriados configurable | DS-029 | `src/lib/refunds.ts:79` | Choca con una decisión fija: los feriados cuentan. |
| RE-17 | Multiselección «Agregar 3 a Desayuno» | DS-064 | `src/app/food.tsx:245` | Ya existen «Añadir otro», los combos y «Repetir ayer». Complicaría la pantalla que se acaba de arreglar. |
| RE-18 | Tope de 3 rutinas gratis | DS-075 · DS-076 · DS-077 | `src/lib/serviceCatalog.ts:95` | Choca con una decisión fija: Rutina es gratis y sin tope hasta que existan los programas. DeepSeek la retiró. |
| RE-19 | Días de fiesta que no rompen la racha | CL-013★ | `src/lib/streak.ts:38` | La racha protegida ya perdona faltas (`computeProtectedStreak`, que usa `src/app/consistency.tsx:65`). |
| RE-20 | Invitación a los planes en Hoy tras 14 días | CL-026★ | — | Por ahora no: los planes aún no se venden en tienda. Se vuelve a evaluar después del lanzamiento. |
| RE-21 | Aviso de Windows cuando la tienda devuelve una compra | CL-041 | — | Basta con el grupo «Reembolsados» de EC-02. Son 10 planes por semana. |
| RE-23 | Quitar la elección Simple / Vista completa de la bienvenida | CL-100 | `src/app/onboarding.tsx` | Ya empieza en Simple y se puede cambiar en Ajustes. Cambiarlo no aporta. |
| RE-24 | Borrador al cambiar de pantalla en receta o alimento propio | DS-089 | `src/store/plateDraft.ts:3` | No hay pruebas de que se pierda nada. El plato y el formulario ya guardan borrador. |

RE-22 (CL-058, quitar la ventana de rastreo en iPhone) ya no está rechazada: pasó a decisión de Marcos como DM-08. El motivo «sin ganar nada en cumplimiento» no era exacto, porque quitar el rastreo cambia la etiqueta de privacidad que se ve en la ficha de Apple.

## Índice: cada una de las 400 propuestas y su punto

Cada propuesta original aparece **una sola vez** (comprobado por script).

- Claves: L1, L2 y L3 = aprobada (el número es el que el punto tuvo desde la primera versión; los que cambiaron de tanda están en «Cambios tras la revisión»); EX = ya existe; EC = integrada en cand16, falta la prueba de la PC; RE = rechazada; DM = decisión de Marcos.
- **Negrita** = en los tres Top 50; ★ = en los tres rankings.

**GPT.** GPT-001 EX-01 · GPT-002 EX-03 · GPT-003★ L2-01 · GPT-004 EX-02 · **GPT-005** L2-02 · GPT-006 EX-02 · GPT-007 EX-04 · GPT-008★ L2-10 · GPT-009 EX-04 · GPT-010 EX-04 · GPT-011 L3-01 · GPT-012 EX-04 · GPT-013 EX-04 · GPT-014★ L3-02 · GPT-015 EX-05 · GPT-016 EX-05 · GPT-017★ L3-03 · GPT-018★ L2-05 · GPT-019 RE-01 · GPT-020 EX-05 · GPT-021 EX-05 · GPT-022 EX-06 · GPT-023 EX-06 · GPT-024 RE-02 · GPT-025 EX-06 · GPT-026 EX-06 · GPT-027 L3-04 · GPT-028 EX-06 · GPT-029 EX-03 · GPT-030 EX-03 · GPT-031 RE-03 · GPT-032 EX-03 · GPT-033 EX-03 · GPT-034 EX-09 · GPT-035 EX-09 · GPT-036 L2-08 · GPT-037 EX-09 · GPT-038 EX-07 · GPT-039 EX-09 · GPT-040 EX-09 · GPT-041 EX-09 · GPT-042 RE-04 · GPT-043★ L2-19 · GPT-044★ L2-04 · GPT-045 L3-05 · GPT-046 EX-10 · GPT-047 EX-10 · GPT-048 EX-10 · GPT-049 EX-10 · GPT-050 EX-10 · GPT-051 EX-10 · GPT-052 EX-11 · GPT-053★ EC-06 · GPT-054 EX-11 · GPT-055 RE-05 · GPT-056 EX-11 · GPT-057 EX-07 · GPT-058 EX-11 · GPT-059 RE-06 · GPT-060★ EC-03 · GPT-061 EX-11 · GPT-062 EX-07 · GPT-063 EX-07 · GPT-064 EX-07 · GPT-065 EX-12 · **GPT-066** L1-09 · GPT-067 RE-07 · **GPT-068** EC-05 · GPT-069 EX-08 · GPT-070 EX-08 · GPT-071 EC-05 · GPT-072 EX-08 · GPT-073 EC-05 · GPT-074 EX-07 · GPT-075★ L1-11 · GPT-076 EX-12 · GPT-077 EX-08 · GPT-078 EX-12 · GPT-079 EX-12 · GPT-080 EX-12 · GPT-081 EX-12 · GPT-082 EX-12 · **GPT-083** L1-02 · GPT-084 RE-08 · **GPT-085** L1-01 · GPT-086 EX-05 · GPT-087 L1-02 · **GPT-088** L1-03 · GPT-089 EX-13 · GPT-090★ EC-07 · GPT-091★ L2-18 · GPT-092★ L3-09 · GPT-093★ L3-06 · GPT-094★ L3-09 · GPT-095 RE-09 · GPT-096 L3-07 · GPT-097★ L2-09 · GPT-098★ L1-13 · GPT-099 EX-14 · GPT-100★ L3-08

**GEM.** GEM-001 EX-02 · GEM-002★ RE-10 · GEM-003 EX-02 · GEM-004 EX-02 · GEM-005 EX-02 · GEM-006 RE-11 · GEM-007 EX-02 · GEM-008 EX-04 · GEM-009 EX-08 · GEM-010 L2-10 · GEM-011 EX-04 · GEM-012 EX-04 · GEM-013 EX-04 · GEM-014 EX-02 · GEM-015 EX-05 · GEM-016 EX-05 · GEM-017 EX-05 · GEM-018 EX-08 · GEM-019 EX-05 · GEM-020 EX-07 · GEM-021 RE-12 · GEM-022 EX-06 · GEM-023 EX-06 · GEM-024 EX-06 · GEM-025 EX-06 · GEM-026 EX-06 · GEM-027★ L3-10 · GEM-028★ L2-12 · GEM-029 EX-03 · GEM-030 EX-03 · GEM-031 L3-11 · GEM-032 L1-13 · GEM-033 EX-11 · GEM-034★ L3-12 · GEM-035 EX-09 · GEM-036 L1-04 · GEM-037 EX-09 · GEM-038 EX-09 · GEM-039 EX-09 · GEM-040 EX-09 · GEM-041 EX-09 · GEM-042 DM-04 · GEM-043 EX-10 · GEM-044 L2-06 · GEM-045 EX-10 · GEM-046 DM-02 · GEM-047 L1-13 · GEM-048 EX-11 · GEM-049 EX-11 · GEM-050 L3-05 · GEM-051 EX-11 · GEM-052 DM-01 · GEM-053 RE-13 · GEM-054 EX-11 · GEM-055★ L2-07 · GEM-056 EX-07 · GEM-057 EC-03 · GEM-058 EX-16 · GEM-059 EX-07 · GEM-060 EX-07 · GEM-061 EX-15 · GEM-062 EX-08 · GEM-063 EC-05 · GEM-064 EX-08 · GEM-065 EX-08 · GEM-066 EC-05 · GEM-067 EX-08 · GEM-068 EC-05 · GEM-069 L1-11 · GEM-070 EX-12 · GEM-071 EX-12 · GEM-072 EX-10 · GEM-073 EX-12 · GEM-074 EX-07 · GEM-075 EX-12 · GEM-076 L1-02 · GEM-077 EX-01 · GEM-078 L1-01 · GEM-079 EX-14 · GEM-080★ L3-13 · GEM-081 L1-02 · GEM-082 L1-03 · GEM-083 EX-13 · GEM-084 L1-03 · GEM-085★ L2-18 · GEM-086 EX-13 · GEM-087 RE-14 · GEM-088 L3-09 · GEM-089 L1-13 · GEM-090★ L3-14 · GEM-091 EX-09 · GEM-092 L3-08 · GEM-093 L3-15 · GEM-094 EX-09 · GEM-095 L2-09 · GEM-096 EX-02 · GEM-097 EX-14 · GEM-098 L1-13 · GEM-099 L2-09 · GEM-100 L1-11

**DS.** DS-001 EX-07 · DS-002 EX-07 · DS-003 EX-07 · DS-004 EX-08 · DS-005 EX-08 · DS-006 L2-25 · DS-007 EX-08 · DS-008 EX-08 · DS-009 EC-05 · DS-010 EX-08 · DS-011 EX-07 · DS-012 EX-07 · DS-013 EX-07 · DS-014 EX-07 · DS-015 EX-07 · DS-016 EX-08 · DS-017 EX-07 · DS-018 EX-07 · DS-019 EX-11 · DS-020 EX-07 · DS-021 EX-07 · DS-022 L2-25 · DS-023 EX-12 · DS-024 RE-15 · DS-025 EX-07 · DS-026 EC-03 · DS-027 EX-11 · DS-028 EX-07 · DS-029 RE-16 · DS-030 EX-09 · DS-031 EC-05 · DS-032 EX-12 · DS-033★ EC-04 · DS-034 L1-08 · DS-035 EX-10 · DS-036 L1-11 · **DS-037** L1-11 · DS-038 DM-03 · DS-039★ DM-01 · DS-040 EX-07 · DS-041 EX-09 · DS-042 DM-06 · DS-043 DM-05 · DS-044 L3-05 · DS-045 DM-05 · DS-046 EX-09 · DS-047★ EC-01 · DS-048 EX-09 · DS-049 EX-09 · DS-050 EX-09 · DS-051 EX-10 · DS-052 EX-10 · DS-053 EX-10 · DS-054 EX-10 · DS-055 EX-11 · DS-056 EX-11 · DS-057 EX-11 · DS-058★ EC-02 · DS-059 EC-03 · DS-060 EX-11 · DS-061 EX-02 · DS-062 EX-02 · DS-063 EX-01 · DS-064 RE-17 · DS-065 EX-04 · DS-066 EX-04 · DS-067 EX-04 · DS-068 EX-04 · DS-069 EX-04 · DS-070★ L2-03 · DS-071 EX-04 · DS-072★ EC-08 · DS-073★ L3-16 · DS-074 EC-08 · DS-075 RE-18 · DS-076 RE-18 · DS-077 RE-18 · DS-078 EX-06 · DS-079 EX-06 · DS-080 EX-06 · DS-081 L3-04 · DS-082 EX-06 · DS-083 EX-06 · DS-084 EX-03 · DS-085 L3-12 · DS-086 EX-03 · DS-087 RE-10 · DS-088 EX-02 · DS-089 RE-24 · DS-090 EX-01 · DS-091 L1-02 · DS-092 L1-01 · DS-093 L1-03 · DS-094 EX-13 · DS-095 EX-13 · DS-096 EX-10 · DS-097 L1-13 · DS-098 L3-08 · DS-099 L3-06 · DS-100★ L1-08

**CL.** CL-001★ L2-23 · CL-002 L2-03 · CL-003★ L3-51 · CL-004★ L2-05 · CL-005 L3-17 · CL-006★ L3-18 · CL-007★ L3-19 · CL-008★ L3-20 · CL-009 L2-06 · CL-010★ L2-22 · **CL-011** L1-15 · CL-012 EX-10 · CL-013★ RE-19 · CL-014 L1-04 · CL-015★ L1-05 · CL-016★ L1-04 · CL-017 L1-07 · CL-018 L2-21 · CL-019 L3-21 · CL-020★ L3-22 · CL-021★ L3-23 · CL-022 L2-19 · CL-023 L2-19 · CL-024★ DM-02 · CL-025★ L3-24 · CL-026★ RE-20 · CL-027★ L1-16 · CL-028 L3-25 · CL-029★ L3-26 · CL-030★ L2-24 · CL-031★ L3-26 · CL-032★ L2-24 · CL-033★ L3-27 · CL-034 EC-06 · CL-035 L3-28 · CL-036★ L3-29 · CL-037★ L3-30 · CL-038★ L3-31 · CL-039★ L3-32 · CL-040★ L1-17 · CL-041 RE-21 · CL-042★ L3-33 · CL-043★ L2-17 · CL-044★ L3-34 · CL-045★ L3-35 · CL-046★ L2-18 · CL-047 L3-36 · CL-048 L1-03 · CL-049★ L3-37 · CL-050★ L3-37 · CL-051★ L3-37 · CL-052★ L3-38 · CL-053★ L3-39 · CL-054 L3-40 · CL-055★ DM-03 · CL-056★ L1-12 · CL-057 L1-11 · CL-058 DM-08 · CL-059 DM-04 · CL-060★ EX-12 · CL-061 L3-41 · CL-062★ L3-42 · **CL-063** L1-10 · CL-064★ L2-20 · CL-065 L3-43 · CL-066 L3-12 · CL-067★ L3-12 · CL-068★ L2-14 · CL-069 L1-04 · CL-070 L2-13 · CL-071 L2-15 · CL-072★ L2-15 · CL-073★ L1-08 · CL-074★ L3-44 · CL-075 L1-02 · CL-076 L1-14 · CL-077 L1-06 · CL-078 EC-05 · CL-079 L2-26 · CL-080 L2-27 · CL-081 L2-11 · CL-082 DM-07 · CL-083 EX-09 · CL-084 L2-09 · CL-085 DM-05 · CL-086 L1-06 · CL-087 L3-45 · CL-088 L3-46 · CL-089 L3-09 · CL-090 L3-47 · CL-091 L3-48 · CL-092 L3-04 · CL-093 L2-16 · CL-094 L3-49 · CL-095 L3-50 · CL-096 L3-50 · CL-097 L3-50 · CL-098 L3-38 · CL-099 L3-50 · CL-100 RE-23

## Anexo · hallazgos de código fuera de las 400 (no cuentan)

ChatGPT trajo en R3 tres hallazgos de código que no estaban entre las 400 propuestas. Comprobados en cand15 y vueltos a mirar en cand16:

**GPT-C03 · Borrar los datos de un teléfono sin cuenta cuando falla la red.** Es real y es deliberado.
- **Qué pasa:** el paso del servidor va primero y, si falla, los demás pasos siguen (`src/lib/deleteAllData.ts:178`). La prueba `src/lib/__tests__/deleteAllData.test.ts:111-113` fija ese comportamiento: sin red devuelve `{ ok: false, failed: ['server'] }`. La pantalla avisa: «No se pudo borrar todo. Falló: los datos de este teléfono en el servidor. Puedes volver a intentarlo» (`src/app/(tabs)/settings.tsx:209`, textos en `src/i18n/es.ts:1452-1453`).
- **Sí se puede repetir** (la duda de la primera versión tiene respuesta):
  - el borrado no quita la llave de identidad del teléfono (`src/lib/deleteAllData.ts:30`; la prueba `:182-186` lo fija);
  - la ruta del servidor es idempotente (`server/src/routes/account.ts:301-320`);
  - así que repetir «Borrar todos mis datos» vuelve a pedir el borrado con el mismo identificador.
- **Lo que queda mal:**
  - para repetirlo hay que pasar otra vez por la bienvenida, porque la app manda ahí después del aviso (`src/app/(tabs)/settings.tsx:210`);
  - si la persona desinstala en vez de repetir, en Android ya no hay forma de pedirlo desde ese teléfono; en iPhone no está comprobado (la llave podría sobrevivir a una reinstalación);
  - lo que la ruta borra, y por tanto lo que queda si falla (`server/src/lib/accounts.ts:347-358`): reportes de fotos con IA (vencen a los 180 días), identificador de notificaciones (60 días sin abrir la app), la respuesta guardada de la tienda (horas) y la reserva de cupo (30 minutos). Los contadores no los borra esta ruta: vencen solos;
  - lo único que no vence solo son las llaves del chat (`chat_keys`), que solo existen si la persona usó el chat, y el chat exige cuenta vinculada: en un teléfono sin cuenta no deberían estar;
  - **la política promete de más:** `server/src/pages/legal.ts:127` dice que esa opción «borra al momento lo que nuestro servidor guarda de ese teléfono», sin la salvedad de la red.
- **Qué se hace:**
  - tanda 1 (puerta 1A, con L1-12): corregir esa frase de la política y `settings.wipeServer`: «si hay conexión; si no, la app te avisa y puedes repetirlo»;
  - encargo 48: la prueba sin red de la PC;
  - tanda 2: repetir el borrado sin pasar por la bienvenida.

**GPT-C01 · Versión del reto que recibió cada compra.**
- **Qué pasa:** si no hay una plantilla publicada válida, la guía usa la de ejemplo (`src/lib/guideTemplateRuntime.ts:25`).
- **Riesgo hoy:** bajo. Producción no tiene usuarios ni plantillas de 21 días publicadas.
- **Recomendación:** tanda 3.

**GPT-C02 · Foto del chequeo subida sin chequeo confirmado.**
- **Qué pasa:** la foto queda huérfana.
- **Riesgo:** se borra igual a los 90 días (`server/src/lib/usage.ts:114`).
- **Recomendación:** tanda 3.

## Cambios tras la revisión

La [revisión de Fable](REVISION-FABLE-DECISION-FINAL-2026-12-08.md) aprobó la decisión con 14 cambios obligatorios. Todos están aplicados:

1. La tanda 1 se partió en la puerta 1A (antes de publicar la 1.0) y la puerta 1B (antes de encender `plansStore`).
2. L1-13, L1-14 y L1-15 bajaron a la cabeza de la tanda 2, marcados «no bloquea».
3. L2-26 y L2-20 subieron a la puerta 1A; L2-27 y CL-040 (separada de CL-039, que se queda en L3-32) subieron a la puerta 1B.
4. L3-51 subió a la tanda 2. Se está arreglando ya en `wt/lote1` porque incumple «peso gratis».
5. La base es `wt/cand16` (`44448566`): las 57 citas que cambiaron se volvieron a anclar, y EC-01 a EC-08 pasaron de «en curso» a «integrado en cand16, falta la prueba de la PC».
6. L1-06: la cuarta nota de ejemplo, la nota sin condición de `plan-eligibility.tsx` y la corrección sobre lo que revisa `verify:store`.
7. L1-09: el primer paso es saber qué migraciones tiene producción.
8. L1-12: la corrección de GPT-C03 en la política y en `settings.wipeServer`, y la verdad de hoy sobre el formulario de salud.
9. DS-034 salió de EX-07 y pasó a L1-08.
10. DM-06 trae la tabla de fechas y las dos opciones.
11. DM-03, DM-05 y DM-07 traen todas sus opciones; DM-05 ya no dice «¿Lo confirmas?».
12. RE-19 cita `src/lib/streak.ts:38`.
13. RE-22 (CL-058) pasó a decisión de Marcos como DM-08.
14. Frases de protección en L2-21, L3-24, L3-22 y DM-06, y «no encender antes» en L3-30 y L3-49.

Recomendados, también aplicados: la declaración de apps de salud de Google Play y la clasificación por edades en L1-11; la búsqueda por palabra completa en L1-13; la respuesta de GPT-C03 en el anexo. Además, L3-29 y L3-31 se revisan cuando Marcos decida DM-01, y DM-01 dice su coste y su consecuencia en el resumen.

**Dónde está ahora cada punto que cambió de sitio:**

| Punto | Antes | Ahora |
|---|---|---|
| L1-01, L1-02, L1-03, L1-09, L1-10, L1-11, L1-12 | Tanda 1 | Puerta 1A |
| L1-08 | Tanda 1 | Puertas 1A (herramientas y paquete de fotos) y 1B (planes) |
| L1-04, L1-05, L1-06, L1-07, L1-16 | Tanda 1 | Puerta 1B |
| L1-13, L1-14, L1-15 | Tanda 1 | Tanda 2, «no bloquea» |
| L2-20, L2-26 | Tanda 2 | Puerta 1A |
| L2-27 | Tanda 2 | Puerta 1B |
| L1-17 (CL-040, nuevo número) | Mitad de L3-32 | Puerta 1B |
| L3-51 | Tanda 3 | Tanda 2 |
| DS-034 | EX-07 | L1-08 |
| DM-08 (CL-058) | RE-22 | Decisión de Marcos |
