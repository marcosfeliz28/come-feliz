# Esquema de Come Feliz: de hoy al final (24 de noviembre de 2026)

Un solo software con **tres pilares**: **Macros** (contar calorías), **Ejercicio** y **Dietas con planes**. Sobre una
misma base: perfil y metas, servidor, Central de Marcos y tiendas. Fuentes: los tres inventarios de hoy (uno por
pilar), `LEVANTAMIENTO_2026-11-24.md`, `LEVANTAMIENTO_NUBE_2026-11-24.md`, `PENDIENTES.md` y `CENTRAL_COACH.md`.
**Nada está listo para publicar** y la auditoría sigue abierta. Nada se ha probado en teléfonos ni en Windows real.

## 1. Cómo se unen los tres pilares

```
                 Perfil y metas (kcal, proteína, peso, objetivo)
                 │                     │                       │
            MACROS ◀──── comidas del plan se anotan ──── DIETAS CON PLANES
         (diario, foto IA,                              (reto 21 días, plan
          semáforo, plato)                               personalizado, chat,
                 │                                       revisión semanal)
                 │                                             │
                 └──── día de entreno / descanso ──── EJERCICIO ◀── rutinas del plan
                                                    (rutinas, series,
                                                     peso y repeticiones)
                                       │
                    Revisión semanal: peso + días anotados + entrenos
                                       │
                    Central de Marcos (solo lo que el cliente comparte)
```

**Reglas de unión** (diseño):
1. **Un solo plan por cliente = días con comidas y rutina**, como formato **nuevo `v:2`** de los planes
   personalizados. Hoy hay dos modelos distintos: el reto (`TemplateDay`, alimentos del catálogo con gramos, firmado
   con `come-feliz/guide-template/v1`) y el plan personalizado (`planContent.ts`, `v:1`, `diet` **o** `routine`,
   texto libre). Ninguna app instalada lee un día con las dos cosas. Por eso: la app aprende a leer `v:2` y sigue
   leyendo `v:1`; la Central sigue escribiendo `v:1` hasta que todas las apps estén actualizadas; **el reto firmado
   no se toca**.
2. **Lo que se hace en un plan cae en su pilar.** «Lo comí» anota en el diario (ya existe, `logMeal`). Una serie
   hecha queda en el registro de ejercicio (falta: hoy solo se marca «hecho»).
3. **Las metas son una sola.** El plan no inventa otras calorías: parte de las metas del perfil. Que un día de
   entreno suba la meta es **decisión del dueño** (E1).
4. **El cliente decide qué ve Marcos**: peso, diario, entrenos o fotos, por separado, y puede quitarlo cuando
   quiera. Todo va cifrado. Nada de esto sale del teléfono sin su permiso.
5. **Gratis frente a pago**: contar calorías y el ejercicio básico son gratis. El reto, el plan personalizado y el
   chat son de pago.

## 2. Fases, de inicio a fin

Cada tarea dice **quién**: **D** = dueño (o Marcos), **O** = Opus (diseño, cifrado, seguridad), **S** = Sonnet
(evaluar cada tanda), **H** = Haiku (trabajo mecánico: textos, traducciones, pruebas simples, inventarios),
**N** = Claude en la nube (tareas largas en paralelo), **PC** = sesión en la computadora del dueño (Windows y la base
nutricional). ChatGPT no está conectado: puede dar una segunda opinión si el dueño le pasa este documento.

### Fase 0: ordenar la casa (1 a 2 días, sin depender del dueño salvo 0.3)

| # | Tarea | Quién |
|---|---|---|
| 0.1 | Rama `claude/unir-base-nutricional`: **no** meter la carpeta `base-nutricional/` (CSV y `nutricion.sqlite`, unos 110 MB) en el repo de la app ni en EAS. Va en un repo aparte de datos (o Git LFS) y se excluye con `.gitignore` y `.easignore`. En la app solo viaja `generic-foods.db` (11 MB, **ya integrada**) | O diseña, H ejecuta, S revisa |
| 0.2 | Verificar la base v2.1 en la app: vista `alimentos_app`, filtro `es_preferido`, vacíos como «sin dato» y no 0, la migración desde la v4 conserva favoritos y diario, y que se oculte el azúcar mayor que los carbohidratos | H corre, S evalúa |
| 0.3 | Apuntar el repositorio al nombre nuevo `marcosfeliz28/come-feliz` y unir los dos levantamientos y `PENDIENTES.md` en este esquema | H; D confirma |
| 0.4 | Desplegar el arreglo del servidor que ya está en la rama (`ac9e57a`: carreras de ids en planes y chat). Ya pasó las 734 pruebas; falta revisarlo y desplegarlo | S revisa, O despliega |
| 0.5 | Atribuciones de datos en la página `/data` y en la app: USDA, CoFID (Reino Unido), AFCD (Australia) y TACO (Brasil), revisando los términos de FSANZ y NEPA (`LEEME.md` de la base) | H redacta, O revisa, D confirma |

### Fase 1: primer lanzamiento, **MACROS en Android** (lo más largo es la prueba de Google)

| # | Tarea | Quién |
|---|---|---|
| 1.1 | **Cuentas**: verificar Google Play; RevenueCat; AdMob; Anthropic | D |
| 1.2 | **Llave de Expo** (en «API credentials» del entorno, para `api.expo.dev`) → primera compilación de prueba. Decidir aquí si los audios del chat (3.3) entran ya, para declarar el micrófono una sola vez | D, luego O |
| 1.3 | **Antes de abrir la prueba**: ficha de Play con clasificación por edad (18+ está A VERIFICAR), «Seguridad de los datos», enlace `/delete-account` aceptado por Play, ubicación de AdMob y consentimiento de anuncios (UMP) | O prepara, D llena la ficha |
| 1.4 | **12 probadores, 14 días seguidos** (el reloj empieza cuando están todos) | D |
| 1.5 | Llave de Anthropic → medir unas 50 fotos y las 7 fotos trampa → decidir modelo y precio del paquete de fotos | D pesa y fotografía; H corre la medición; O decide con D |
| 1.5b | Productos de la tienda: los 5 actuales, con el precio de fotos decidido en 1.5 | D |
| 1.6 | Pruebas en teléfono durante los 14 días (respaldo y restaurar, recordatorios, TalkBack, foto con IA, botón de reportar, compras de prueba, anuncios y consentimiento) | D en el teléfono, O guía, S revisa resultados |
| 1.7 | Captura de red de los anuncios (con y sin consentimiento) y política de privacidad contra lo que de verdad sale del teléfono | O, D firma |
| 1.8 | Revisión del nutricionista: proteína, 87 platos caseros, semáforo y Plato | D |
| 1.9 | Mejoras sin módulo nativo, mientras tanto: % de grasa con medidas, frecuencia de pesaje, promedio de 7 días del peso, «Tu mes», lectura fácil, pantalla «qué sale de tu teléfono» | H hace, S evalúa |
| 1.10 | Revisión de seguridad de la app de calorías | O, S |
| 1.11 | **Publicar en Android** | D da el permiso |

### Fase 2: **EJERCICIO** dentro de la app (gratis, unido a macros)

| # | Tarea | Quién |
|---|---|---|
| 2.0 | **Antes de empaquetar videos**: permiso escrito de la persona del personaje femenino y aprobación de los videos por Marcos (2.6) | D |
| 2.1 | Diseño: ejercicio gratis con los ejercicios y videos **propios** de Marcos. Hay que reabrir el filtro que hoy saca los videos de la tienda (de 1.396 a 279 archivos); los de RepDB siguen fuera. Necesita compilación nueva (`expo-video` es nativo): se publica junto con otra actualización, no sola | O |
| 2.2 | Registro por serie: peso y repeticiones, «la vez pasada», récords personales | O diseña los datos, H pantallas, S evalúa |
| 2.3 | Texto de técnica en cada ejercicio | Marcos escribe, H coloca |
| 2.4 | Día de entreno y de descanso en Hoy; meta de calorías igual o distinta según E1 | D decide, O diseña |
| 2.5 | Calorías quemadas: **solo si D lo decide (E2)**. Recomendación: no sumarlas a la meta (son imprecisas) | D |
| 2.6 | Revisar los 24 videos de glúteos y los 80 nuevos; permiso escrito de la persona del personaje femenino | D |
| 2.7 | Pruebas en teléfono y publicación de la actualización | D, S |

### Fase 3: **DIETAS CON PLANES** (de pago)

| # | Tarea | Quién |
|---|---|---|
| 3.0 | **Terminar C3, el chat dentro de la app**: el chat de texto ya existe (`src/app/chat.tsx`); faltan los audios (3.3) y los avisos «Marcos te respondió» con Firebase (Android) y la clave APNs (iPhone) | O, D crea Firebase y APNs |
| 3.1 | **Encender el chat**: Marcos crea la llave en la Central y pasa las dos claves públicas | D, luego O |
| 3.2 | Probar la Central en Windows real (instalar, llave, copia, chat, audio, avisos) | PC + D |
| 3.3 | Audios en la app (`expo-audio`, permiso de micrófono). Reescribir `TIENDAS.md` y `PRIVACIDAD.md`, que hoy dicen «la app no pide micrófono» | O, S |
| 3.4 | Formulario de salud cifrado (las preguntas las pone Marcos) | D escribe, O cifra, H pantallas |
| 3.5 | **Plan unido `v:2`** (regla 1), compatible con `v:1`; editor en la Central; «Mi plan» en la app. Depende de 3.4 | O diseña, H construye, S evalúa |
| 3.6 | Varios menús por día para elegir; avisos a un grupo; horario de atención visible | H, S |
| 3.7 | El cliente elige qué ve Marcos (regla 4), cifrado | O |
| 3.8 | Reportes de la foto con IA en la Central | H, S |
| 3.9 | Compras de retos y planes: productos (30, 150–420 y 95–255 USD), RevenueCat, compras de prueba, webhook; encender `PLANS_ENABLED` y `plansStore` | D crea productos; O enciende y prueba |
| 3.10 | Rutina del plan de glúteos y revisión de textos | Marcos |
| 3.11 | Abogado: devoluciones (guardar informe) | D |
| 3.12 | **Revisión de seguridad completa** del chat, la Central, los planes y las compras (C8) | O, S; N en paralelo como segunda mirada |
| 3.13 | Pruebas en teléfonos y Windows; publicar la actualización | D, S |

### Fase 4: iPhone

| # | Tarea | Quién |
|---|---|---|
| 4.1 | Cuenta de Apple Developer | D |
| 4.2 | Claves de Apple para revocar el inicio de sesión al borrar la cuenta (`TIENDAS.md`, `PUBLICAR.md` paso 4.4) | D crea, O configura |
| 4.3 | ATT (permiso de seguimiento), manifiesto de privacidad y etiquetas de privacidad de App Store | O, D firma |
| 4.4 | Compilación de iPhone; pruebas en iPhone y en iPad en modo iPhone; restaurar desde iCloud; VoiceOver | D, O guía |
| 4.5 | Capturas desde un teléfono real y notas para Apple; repasar los 12 motivos de rechazo | S revisa, D envía |

### Fase 5: crecer (después de publicar)

- **Con módulo nativo** (nueva compilación): bloqueo con huella o código, pedir la reseña, tapar caras, widget,
  Apple Salud y Health Connect.
- **Necesitan IA o un servicio de pago** (decidir antes): leer etiquetas, corregir la foto hablando, audio a texto,
  video de respuesta y de técnica.
- **Contenido de Marcos**: mini-lecciones, retos de temporada, packs de recetas.
- **Comercial**: 3 fotos con IA de regalo, «Invita a un amigo», base de productos de marca (después del abogado de
  Open Food Facts).

## 3. Decisiones del dueño (frenan su fase)

| # | Decisión | Fase | Recomendación |
|---|---|---|---|
| D1 | Modelo de IA y precio del paquete de fotos | 1 | Después de medir |
| D2 | ¿Primero solo Android? | 1 | Sí |
| E1 | ¿El día de entreno sube la meta de calorías? | 2 | No al principio |
| E2 | ¿Se cuentan las calorías quemadas? | 2 | Mostrarlas aparte, sin sumarlas |
| D3 | Preguntas del formulario de salud | 3 | Pocas y sin datos médicos |
| D5 | Audio a texto y video | 5 | Después del lanzamiento |
| D6 | Firma de código de Windows | 3 | No hace falta para uso propio |
| E3 | ¿Compras el plan de pago de RepDB? | 2 | No: usar ejercicios propios |

## 4. Lo que solo puede hacer el dueño (nunca por el chat)

Cuentas (Google, Apple, RevenueCat, AdMob, Anthropic); llaves de Expo y Anthropic; las dos claves públicas de la
Central; productos y precios en las tiendas; 12 probadores; nutricionista; abogado; permiso escrito del personaje;
revisar videos y escribir textos, rutinas y preguntas.

## 5. Camino crítico

**1.2 Expo → 1.3 ficha de Play → 1.4 probadores (14 días)** es lo más largo y no espera al código. En paralelo: **1.4 IA**, **1.8
nutricionista** y **0.x**. La Fase 2 puede construirse mientras corren los 14 días. La Fase 3 empieza de verdad con
**3.0 y 3.1**: los avisos del chat y las claves de la Central.

## 6. Revisión de este esquema

Lo evaluó un agente revisor (Sonnet) contra el código y los documentos. Corregido: el chat de la app no estaba;
el plan unido rompía la compatibilidad (ahora es `v:2`); la ficha de Play iba después de la prueba; faltaban las
claves de Apple, ATT, Firebase y APNs, el micrófono en los textos de privacidad, las atribuciones de datos, la
captura de red de anuncios y el filtro de videos; los códigos D8 a D10 chocaban con otros documentos (ahora E1 a
E3).
