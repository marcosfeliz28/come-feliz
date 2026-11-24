# Levantamiento: lo que falta para terminar Come Feliz (24 de noviembre de 2026)

Hecho leyendo `docs/PENDIENTES.md` (5 de octubre), `HOJA_DE_RUTA.md`, `RESOLUCION_AUDITORIA.md`,
`AUDITORIA.md`, `TIENDAS.md`, `CENTRAL_COACH.md`, `FASE_B.md`, `src/config.ts` y el historial de git
hasta `ac9e57a` (10 de noviembre). **Es un inventario, no una certificación**: lo que dice «hecho»
viene de esos documentos; lo que dice «comprobado hoy» lo corrí yo.

## 0. Comprobado hoy (rama `claude/expo-calorie-counter-app-8ltevm`, `ac9e57a`)

| Comando | Resultado |
|---|---|
| App: `npx tsc --noEmit` | Sin errores |
| App: `npx eslint src --max-warnings=0` | Sin errores ni avisos |
| App: `npx jest` | 70 archivos, 625 pruebas, todas pasan |
| Servidor: `npx tsc --noEmit` | Sin errores |
| Servidor: `npx vitest run` | 44 archivos, 734 pruebas, todas pasan |

Límite: son pruebas con D1, Claude, RevenueCat, SQLite nativo y anuncios **simulados**. No hay
compilación nativa, teléfono, sandbox de tiendas ni D1 real en este entorno.

## 1. Estado en una frase

El **código está casi completo** para el primer lanzamiento (la app de calorías). Lo que falta es,
sobre todo, **cuentas, productos en las tiendas, pruebas en teléfonos reales, revisión profesional y
decisiones tuyas**. Nada de eso se puede hacer desde la nube.

Dos lanzamientos distintos (como en `PENDIENTES.md`):
1. **App de calorías**: es lo que se publica primero.
2. **Retos y planes + chat con el coach**: apagados (`plansStore`, `chat`, `coachMessages` en `false`);
   solo frenan su propia venta.

## 2. Frena la publicación de la app de calorías

### 2.1 Lo que solo puedes hacer tú

| # | Qué | Detalle |
|---|---|---|
| O1 | Cuentas | Google Play: faltan identidad, teléfono Android real y número; luego prueba cerrada de 12 personas y 14 días. Faltan **Apple Developer, Anthropic, RevenueCat y AdMob** |
| O2 | Llave de Anthropic | `ANTHROPIC_API_KEY` en Cloudflare (el servidor ya está en línea) |
| O3 | Productos en las tiendas | Los 5 actuales y el precio de `comefeliz_coach_1m` |
| O5 | Revisión profesional | Nutricionista: proteína al 50 %, 87 platos caseros, semáforo, Plato, revisión semanal, menús |
| O6 | Claves de Apple | Para revocar el token al borrar la cuenta (D9) |
| T6 | Declaraciones de las tiendas marcadas **A VERIFICAR** | Ubicación de AdMob, seguimiento, manifiesto de privacidad, clasificación 18+, enlace de borrado en Play, permisos de Android, capturas de un teléfono real |

### 2.2 Necesita teléfono, tiendas o servicio real (tú con ayuda mía)

| # | Qué |
|---|---|
| T1 | Compilación nueva con EAS (Android y iPhone). `expo-video` es nativo y entró después de la última de prueba. Falta ver en el IPA que no queda el texto de red local |
| T2 | Pruebas en teléfonos: respaldo/restaurar, diagnóstico técnico, cuenta en dos teléfonos, iPad en modo iPhone, TalkBack y VoiceOver, «Guardar imagen» en iPhone, recordatorios, medianoche, voz con acento dominicano, ATT/UMP |
| T3 | Sandbox de compras: comprar, devolver, restaurar, códigos de oferta, webhook; que RevenueCat envíe `is_sandbox` |
| T4 | Captura de red de anuncios (con y sin consentimiento) comparada con la política |
| T5 | IA con el modelo real: ~50 fotos pesadas, las 7 fotos trampa y la comparación Opus 5.5 / Haiku 4.5 / Gemini. **Decide N13** (`server/bench/`, `docs/BENCHMARK_IA.md`). Falta el precio final del paquete de fotos |
| T7 | D1 real: `batch` atómico, cron, límites bajo concurrencia |

### 2.3 Lo que puedo hacer yo en el código (sin desplegar ni publicar)

| # | Qué | Nota |
|---|---|---|
| C4 | Alimentos latinos: fuente por receta | **Parcial**: 100 de 187 citan registro oficial; los 87 platos caseros esperan al nutricionista (O5). No cambiar valores sin evidencia |
| — | Revisar notas para Apple (D5, D6, D7) | Confirmar en `TIENDAS.md`/`PUBLICAR.md` que siguen cerradas: ruta de canje, «no hay cuentas» contra inicio de sesión opcional, texto del permiso para guardar en Fotos (iOS) |
| — | Deriva de redondeo al reabrir y guardar una entrada (D06) | Propuesto |
| — | Editar nombre en resultado de IA y «añadir a mano» si no reconoce nada (M07) | Propuesto |
| — | Pruebas automáticas de accesibilidad más profundas | Primera y segunda parte hechas; falta nativo |
| — | Mover la búsqueda de identidad antes de repetir una foto (documentado en `API.md`) | Propuesto |

## 3. Base nutricional v2 (lo de esta sesión)

- La rama remota ya trae `ac9e57a`: `assets/data/generic-foods.db` pasó a 11 MB, `GENERIC_DB_VERSION = 5`
  y `scripts/build-generic-foods.js` lee de `nutricion.sqlite`. Eso lo hizo la sesión de tu PC; **yo no
  he visto la base ni `LEEME.md`**.
- **Pendiente de verificar**, porque la sesión de la PC no me ha respondido: que se use la vista
  `alimentos_app` y `buscar`, el filtro `es_preferido=1` y el orden `es_popular DESC, rank`; que las
  porciones de «conversión de peso» no se muestren como medidas caseras; que los vacíos sean «no
  disponible» y nunca 0; que no se haya modificado la base ni los CSV; el reporte de errores de datos;
  y que la migración desde la base v4 instalada conserve favoritos y entradas.
- La base está en tu PC, no en el repositorio. Para que yo pueda validarla en solo lectura necesito
  que la subas o me abras la carpeta (`request_computer_folder`).

## 4. Frena solo la venta de retos y planes (fase B / C)

| # | Qué | Quién |
|---|---|---|
| C7/FASE_B | Probar la fase B con servidor en línea y compras de prueba; encender `plansStore` solo cuando existan los productos, `PLANS_ENABLED` y la clave pública | Tú + yo |
| O3 | Productos de retos (30 USD) y planes (150–420, 95–255 USD) en las tiendas | Tú |
| O7 | Permiso por escrito de la mujer en la que se basa el personaje de los videos | Tú |
| O8 | Revisar los 24 videos de glúteos y los 80 nuevos, la rutina de glúteos, RepDB, preguntas de salud definitivas | Marcos |
| O9 | Abogado: licencia ODbL de Open Food Facts, antes de encender la base de productos de marca | Tú |
| O10 | Guardar el informe del abogado de devoluciones | Tú |
| O11 | 60 fotos de comida que faltan (tandas 5 a 8) | Tú (mientras, salen dibujos) |
| C3, C5–C8 | Chat en la app (C3 de la Central) y las tandas C5 a C8, sin hacer. Hoy: C1, C2, C4 (1.ª parte), C6, C7 y C9 hechas, todas apagadas | Yo (+ PC) |
| T8 | Firebase y clave APNs si se encienden mensajes del coach | Tú |

## 5. Hoja de ruta de producto sin empezar

- **Fase 8:** menú según calorías y lista de compras (mejora 8, hay «Logros sin báscula» con otro
  número), recetas dominicanas «fit» (9), comida rápida y restaurantes (30).
- **Fase 9:** respaldo en la nube iCloud/Google Drive (sin suscripción), informe PDF para el médico (37),
  perfiles de familia (40), plan personalizado desde la Central (12).
- **Fase 10 (necesita compilación nativa nueva):** widget (15), Apple Salud y Health Connect (16),
  ejercicio que suma calorías (17), retos en grupo (20), describir la comida a la IA (34), asistente
  con IA (35), sueño/energía/estrés (36), importar recetas de un enlace (39).
- **Otras de la hoja:** metas de día de entreno y de descanso (18), micronutrientes más allá de fibra,
  azúcares y sodio (31), resumen de gasto en modo Sencillo (2).
- **Pendiente clínico:** GLP-1 y glucosa (32, 33), con un profesional.
- **50 mejoras de la competencia** (`MEJORAS_COMPETENCIA.md`): hechas 2, 3, 4, 6, 8, 10, 11 y 14
  según los commits de noviembre; el resto, sin empezar. Las 10 ★ están al final de ese documento.
- Sin el N5–N7: **el informe de la segunda auditoría nunca llegó** (O12).

## 6. Decisiones tuyas abiertas

1. Precio final del paquete de fotos (después de medir el costo real de la IA).
2. Promedio de 7 días en la tendencia de peso (PES02).
3. Si compras el plan de pago de RepDB.
4. Modelo de IA tras el benchmark (Opus 5.5, Haiku 4.5, Gemini): cambiar de proveedor exige
   integración, consentimiento y privacidad nuevos.
5. Qué fase sigue después del primer lanzamiento (8, 9 o 10).
6. Si Come Feliz sale primero en Android (la cuenta de Apple Developer aún no existe).

## 7. Camino mínimo para publicar la app de calorías

1. Cuentas: Apple Developer, Anthropic, RevenueCat, AdMob; terminar las verificaciones de Google Play. *(Tú)*
2. Poner `ANTHROPIC_API_KEY`; crear los 5 productos y sus precios en las tiendas. *(Tú)*
3. Benchmark de IA con ~50 fotos y decisión de modelo y precio. *(Tú pesas y tomas las fotos; yo corro la herramienta)*
4. Compilación EAS nueva de Android y iPhone. *(Tú inicias; yo preparo configuración)*
5. Pruebas en teléfonos y sandbox de compras con los protocolos de `RESOLUCION_AUDITORIA.md` §9. *(Tú + yo)*
6. Captura de red de anuncios y cierre de declaraciones de privacidad. *(Tú + yo)*
7. Revisión del nutricionista (O5). *(Tú)*
8. Prueba cerrada de Google Play de 12 personas y 14 días, en paralelo con 4 a 7. *(Tú)*
9. Enviar a revisión con las notas honestas (sin prometer exactitud clínica). *(Tú)*

Orden sugerido para empezar ya: **1 y 2 (cuentas) y 3 (fotos para el benchmark)**, porque son lo que
tarda más y nada del código las espera.
