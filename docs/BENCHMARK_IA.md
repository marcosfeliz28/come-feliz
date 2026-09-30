# Benchmark de la IA de fotos: cómo elegir el modelo con tus propias fotos

Esta guía es para el dueño de Come Feliz. Explica cómo comparar, con fotos reales de comida
dominicana, tres opciones para analizar las fotos:

- **Claude Opus 5.5** (el modelo actual), con esfuerzo `low` y `medium`;
- **Claude Haiku 4.5** (más barato);
- **un modelo Gemini de Google** (otro proveedor).

También compara el tope de salida (`max_tokens` 1000 y 2000) y el tiempo máximo de espera
(15 s y 30 s). La regla es **calidad primero**: se elige la opción que mejor calcula las calorías y,
entre las que son igual de buenas, la más barata y rápida.

La herramienta está en `server/bench/`. Por defecto hace una **simulación gratis** (sin internet, sin
claves y sin gastar). Solo llama a las IA de verdad si escribes `--run` y confirmas.

> Esta guía no garantiza exactitud nutricional ni ganancias. Mide lo que pasa con **tus** fotos y
> **tus** pesos. Con 30–50 fotos los resultados orientan, pero diferencias pequeñas pueden ser azar.

## Resumen en 6 pasos

1. Toma y pesa 30–50 platos (sección 1).
2. Reduce las fotos a 1024 px y ponlas en `server/bench/dataset/` con un `labels.json` (sección 1).
3. Prueba gratis: `npm run bench` (sección 4).
4. Consigue las claves de Anthropic y Google (sección 2).
5. Corre la prueba real: primero 3 fotos, después todas (sección 5).
6. Lee `reporte.md` y aplica la ganadora (secciones 7 y 8).

## 0. Lo que necesitas

- [Node.js](https://nodejs.org) **22.15 o más reciente** (mira tu versión con `node --version`).
- La Terminal (Mac) o PowerShell (Windows), dentro de la carpeta `server` del proyecto:

```bash
cd server
npm install
```

- Una balanza de cocina que mida en gramos.

## 1. Preparar las fotos y los pesos reales

### Qué platos fotografiar

Usa entre **30 y 50 platos reales**, variados, como los que fotografían tus usuarios. Ideas:

| Tipo | Ejemplos |
|---|---|
| Almuerzo típico | La bandera (arroz blanco, habichuelas guisadas, pollo guisado, ensalada), moro de guandules con carne guisada, locrio de pollo |
| Desayuno | Mangú con los tres golpes (salami, queso frito, huevo), yuca hervida con cebolla, pan con huevo, avena |
| Frituras | Tostones, plátano maduro frito, chicharrón de pollo, pescado frito, quipes, empanadas |
| Platos hondos | Sancocho, sopa, habichuelas con dulce |
| Otros | Espaguetis a la dominicana, pastelón de plátano maduro, ensalada rusa, arepa de maíz |
| Bebidas | Morir soñando, jugo de chinola, café con leche |

Incluye también casos difíciles, porque ahí se notan las diferencias:

- **5 o más platos con muchos alimentos** (una bandeja o un buffet con 8 a 15 cosas). Así se prueba si
  `max_tokens` 1000 alcanza cuando la respuesta es larga.
- Platos con aceite o salsa escondidos, fotos con poca luz, porciones grandes y platos hondos.

**Privacidad:** usa solo fotos **tuyas**, de comida, **sin personas**, caras, manos con anillos, documentos ni pantallas con datos. Las fotos se envían a Anthropic y a Google para analizarlas (igual que en la app). No salen de tu computadora por ningún otro camino.

### Cómo pesar

1. Pon el plato vacío en la balanza y ponla en cero (tara).
2. Sirve **un alimento a la vez**; anota los gramos de cada uno y vuelve a poner en cero.
3. Toma la foto **antes de comer**, como la tomaría un usuario (desde arriba o inclinada).

### Cómo calcular las calorías y macros reales

Para cada alimento necesitas: gramos, kcal, proteína, carbohidratos y grasa (en gramos).

- **Alimentos simples** (arroz, huevo, aguacate): busca los valores por 100 g en una tabla confiable,
  como [USDA FoodData Central](https://fdc.nal.usda.gov) o la etiqueta del producto. Luego:
  `kcal = gramos servidos × kcal por 100 g ÷ 100` (igual para proteína, carbohidratos y grasa).
- **Platos de olla** (moro, sancocho, habichuelas guisadas): suma los valores de todos los
  ingredientes **crudos**, incluido el aceite; pesa la olla ya cocida (sin la olla); divide.
  Ejemplo: el moro suma 2400 kcal y la comida cocida pesa 2000 g, o sea 120 kcal por 100 g; si
  serviste 220 g, son 264 kcal.
- **Frituras:** pesa el aceite antes y después de freír; lo que falta se lo llevó la comida. Reparte
  esa grasa (9 kcal por gramo) entre lo que freíste.

Los valores reales que calcules son la "verdad" contra la que se mide la IA: mientras más cuidado
pongas, más útil será el resultado.

### Reducir las fotos a lo que envía la app

La app manda **JPEG de 1024 px como máximo por lado**. Las fotos del teléfono son mucho más grandes, así
que hay que reducirlas. La herramienta revisa cada foto: si mide más de 1024 px o no es JPEG, **la omite
y te dice por qué**; si pesa más de 300 KB, avisa pero la usa.

- **Con ImageMagick** (gratis para Mac y Windows, [imagemagick.org](https://imagemagick.org)), una foto:

  ```bash
  magick IMG_1234.HEIC -auto-orient -resize "1024x1024>" -quality 80 -strip plato-01.jpg
  ```

  Todas las fotos de una carpeta, guardadas en la carpeta `listas` (créala antes):

  ```bash
  magick mogrify -path listas -format jpg -auto-orient -resize "1024x1024>" -quality 80 -strip *.HEIC
  ```

- **En Mac sin instalar nada:** abre la foto en Vista Previa → Herramientas → Ajustar tamaño (1024 en el
  lado mayor) → Archivo → Exportar como JPEG, calidad media-alta.
- **En Windows sin instalar nada:** Paint → Cambiar tamaño → Píxeles (1024 en el lado mayor) → Guardar
  como JPEG. (O PowerToys Image Resizer con tamaño personalizado de 1024 × 1024.)
- **En iPhone:** Ajustes → Cámara → Formatos → "Más compatible" para que las fotos salgan en JPEG.

Antes de enviar cada foto, la herramienta **le quita los metadatos** (ubicación GPS, fecha, modelo del
teléfono). Si una foto depende de la orientación guardada en esos metadatos, te avisará para que la
gires de verdad (`-auto-orient` en ImageMagick lo hace solo).

### El archivo labels.json

Pon las fotos en `server/bench/dataset/` y crea allí `labels.json`. Esa carpeta **no se sube a git**
(solo se sube el ejemplo). Copia `labels.example.json` como `labels.json`, borra los ejemplos (tienen
`"example": true` y nombres "EXAMPLE") y escribe los tuyos:

```json
[
  {
    "file": "plato-01.jpg",
    "dish": "La bandera",
    "items": [
      { "name": "Arroz blanco", "grams": 200, "kcal": 280, "protein": 5, "carbs": 56, "fat": 3 },
      { "name": "Habichuelas guisadas", "grams": 180, "kcal": 190, "protein": 10, "carbs": 30, "fat": 3.5 },
      { "name": "Pollo guisado", "grams": 150, "kcal": 300, "protein": 30, "carbs": 4, "fat": 18 }
    ],
    "notes": "Opcional: cualquier comentario"
  }
]
```

- `file`: el nombre exacto de la foto dentro de `dataset`.
- `dish`: el nombre del plato (para ti).
- `items`: cada alimento, con `grams`, `kcal`, `protein`, `carbs` y `fat` (proteína, carbohidratos y grasa en gramos).
- Usa nombres comunes. Mayúsculas, acentos, plurales y palabras de cocción ("frito", "guisado") no
  importan. Si la IA suele usar otro nombre para lo mismo (por ejemplo "arroz con guandules" para
  "moro de guandules"), añádelo en `server/bench/aliases.json`.

Si algo está mal escrito, la herramienta te dice qué entrada y qué campo corregir.

## 2. Conseguir las claves de API

Las claves son como contraseñas: no las compartas, no las pongas en la app ni en `labels.json`.

- **Anthropic (Claude):** entra en [console.anthropic.com](https://console.anthropic.com) → API Keys →
  Create Key. Revisa que la cuenta tenga saldo (Billing). Puedes usar la misma cuenta del servidor,
  pero es mejor crear una clave aparte llamada "benchmark" y borrarla al terminar.
- **Google (Gemini):** entra en [aistudio.google.com](https://aistudio.google.com) → Get API key →
  crea una clave. Para fotos usa un proyecto **con facturación activa**: según los términos de Google,
  en el nivel gratis lo que envías puede usarse para mejorar sus productos (**A VERIFICAR** en los
  términos vigentes antes de enviar fotos).

Guárdalas en el archivo `server/bench/.env` (git lo ignora), una por línea:

```
ANTHROPIC_API_KEY=sk-ant-...
GEMINI_API_KEY=...
GEMINI_MODELS=gemini-3.8-flash
```

O escríbelas en la terminal antes de correr (solo duran mientras esté abierta):

- Mac: `export ANTHROPIC_API_KEY="sk-ant-..."`
- Windows PowerShell: `$env:ANTHROPIC_API_KEY="sk-ant-..."`

La herramienta nunca muestra ni guarda las claves.

## 3. Elegir el modelo de Gemini y sus precios (A VERIFICAR)

No se pudo abrir la documentación oficial de Google (ai.google.dev) al preparar esta herramienta. Por
eso **el nombre del modelo de Gemini lo pones tú** en `GEMINI_MODELS` (o con `--models`).

- Una búsqueda web sugiere `gemini-3.8-flash` (disponible desde el 2 de septiembre de 2026),
  `gemini-3.5-flash-lite` y `gemini-3.1-pro`. **No está verificado.** Confírmalo en
  [ai.google.dev/gemini-api/docs/models](https://ai.google.dev/gemini-api/docs/models).
- Al empezar una corrida real, la herramienta consulta la lista de modelos de tu clave. Si el nombre no
  existe o el modelo no acepta imágenes, **se detiene sin gastar** y te muestra los modelos disponibles.
- **Precios:** copia `server/bench/gemini-prices.example.json` como `server/bench/gemini-prices.json`,
  y llena el precio de entrada y de salida (US$ por millón de tokens) desde
  [ai.google.dev/gemini-api/docs/pricing](https://ai.google.dev/gemini-api/docs/pricing), con la fecha
  en `checkedAt`. Sin precios, el costo de Gemini sale como "sin precio" y no puede competir en costo.
- Si Gemini responde siempre con error `http_400` (columna `detalle` de `llamadas.csv`), puede que el
  formato de la petición haya cambiado: prueba `--gemini-schema-field responseSchema` y avisa al
  desarrollador con el texto de la columna `nota`.

## 4. Simulación gratis (hazla siempre primero)

```bash
cd server
npm run bench
```

- No usa internet, claves ni dinero. Las respuestas, tiempos y costos son **inventados**.
- Si todavía no tienes `labels.json`, usa los ejemplos para enseñarte el formato del reporte.
- Si ya tienes `labels.json`, **revisa tus fotos y etiquetas** (tamaño, formato, errores de escritura)
  sin gastar nada. Corrige lo que te indique antes de la corrida real.

El reporte queda en `server/bench/results/<fecha>_simulacion/`. No saques conclusiones de él.

## 5. Corrida real

1. **Prueba barata** con 3 fotos (peor caso unos US$1.10 con Claude):

   ```bash
   npm run bench -- --run --limit 3
   ```

2. **Corrida completa:**

   ```bash
   npm run bench -- --run
   ```

Antes de gastar, la herramienta:

1. comprueba que las claves existen y que cada modelo existe y acepta imágenes (esto es gratis);
2. muestra cuántas llamadas hará y el **costo en el peor caso**;
3. te recuerda lo de la privacidad y te pide escribir `si` para continuar.

Mientras corre, verás una línea por llamada (resultado, tiempo, configuración y foto). Si presionas
**Ctrl+C**, termina las llamadas en curso y escribe un reporte parcial (otra vez Ctrl+C para salir ya).

Opciones útiles (se escriben después de `npm run bench --`):

| Opción | Para qué | Por defecto |
|---|---|---|
| `--models a,b` | Qué modelos probar | `claude-opus-5-5,claude-haiku-4-5` + `GEMINI_MODELS` |
| `--efforts low,medium` | Esfuerzo de Opus (Haiku no lo acepta) | `low,medium` |
| `--max-tokens 1000,2000` | Tope de salida, razonamiento incluido | `1000,2000` |
| `--timeouts 15,30` | Espera máxima en segundos (5–120) | `15,30` |
| `--repeats 2` | Repetir cada foto (resultados más firmes, costo doble) | `1` |
| `--limit 10` | Solo las primeras N fotos | todas |
| `--concurrency 2` | Llamadas a la vez (súbelo con cuidado) | `2` |
| `--yes` | No preguntar antes de gastar | pregunta |
| `--help` | Todas las opciones | |

Si el proveedor responde "demasiadas peticiones" (error 429), la herramienta espera y repite sola
(esos intentos no se cobran). Cualquier otro error **no** se repite, igual que en la app.

## 6. Costo aproximado

Precios de Claude usados (US$ por millón de tokens, entrada / salida; tabla de modelos de Anthropic,
consultada el 25 de septiembre de 2026; confírmalos en
[platform.claude.com/docs/en/about-claude/pricing](https://platform.claude.com/docs/en/about-claude/pricing)):

| Modelo | Entrada | Salida |
|---|---|---|
| Claude Opus 5.5 | US$4 | US$20 |
| Claude Haiku 4.5 | US$1 | US$5 |
| Gemini | lo que pongas en `gemini-prices.json` | |

Cada foto usa unos 2000 tokens de entrada (foto + instrucciones). La salida incluye el razonamiento
del modelo. **Peor caso** (cada respuesta usa todo `max_tokens`), con las opciones por defecto:

| Plan | Llamadas de Claude | Peor caso Claude |
|---|---|---|
| Prueba de 3 fotos (`--limit 3`) | 36 | unos US$1.10 |
| 40 fotos, todas las combinaciones | 480 | unos US$14.50 |
| 40 fotos, solo `--max-tokens 2000 --timeouts 30` | 120 | unos US$4.50 |

Lo normal es gastar bastante menos que el peor caso (una respuesta típica de Opus puede costar unos
US$0.03 y una de Haiku menos de US$0.01, pero esto es lo que el benchmark mide). Gemini se suma aparte.

**Para ahorrar:** el tiempo máximo no cambia la respuesta, solo corta las lentas. Puedes correr primero
solo con `--timeouts 30`: si en el reporte la **latencia p95** de una opción es menor de 15 s, con 15 s
casi no tendría timeouts. Luego confirma solo las finalistas con `--timeouts 15`.

## 7. Cómo leer el reporte

Cada corrida crea `server/bench/results/<fecha y hora>/` con tres archivos (git los ignora):

- `reporte.md`: el resumen, para leer. Ábrelo con cualquier editor de texto o con VS Code.
- `resumen.csv`: una fila por configuración (se abre en Excel o Google Sheets).
- `llamadas.csv`: una fila por foto y configuración. Ordénala por `error_kcal_pct` para ver en qué
  fotos se equivocó más cada modelo. Si Excel lo muestra todo en una columna, usa Datos → Desde
  texto/CSV y elige "coma" como separador.

Una **configuración** es una combinación, por ejemplo `claude-haiku-4-5 · sin effort · 1000 tok · 15 s`.

Qué significa cada número:

| En el reporte | Qué quiere decir |
|---|---|
| **Error kcal mediana** | En la mitad de las fotos, el total de calorías se equivocó en este porcentaje o menos. Es la medida principal. |
| **Error kcal p90** | 9 de cada 10 fotos se equivocaron en este porcentaje o menos (muestra los peores casos). |
| **F1, precisión, recall** | Si reconoció los alimentos. Precisión: de lo que dijo, cuánto había de verdad. Recall: de lo que había, cuánto encontró. F1 combina ambas (1 = perfecto). |
| **JSON válido** | Porcentaje de fotos en que la respuesta sirvió. |
| **Cortadas (max_tokens)** | La respuesta no cupo en el tope. En la app eso es un error (se devuelve el crédito, pero la llamada se cobra). |
| **Timeouts** | La IA tardó más que el tiempo máximo. Puede cobrarse aunque no llegue la respuesta. |
| **Latencia p50 / p95** | Tiempo típico / tiempo de las más lentas (95 de cada 100 tardan menos). |
| **Tokens p50/p95/p99** | Tamaño típico y máximo de lo que entra y sale. |
| **Costo/foto p50/p95/p99** | Costo típico y de los peores casos por llamada, incluidos los fallos que se cobran. |
| **100 fotos entregadas** | Lo que cuesta dar 100 análisis buenos, contando que el usuario repite las fotos que fallan. |
| **Margen paquete** | Paquete de 100 fotos a US$3.99: la tienda cobra 15 %, quedan unos **US$3.39**; menos el costo de IA. No incluye impuestos, servidor, voz ni créditos que nunca se usan. |

Las llamadas que fallan cuentan como 0 calorías (100 % de error) y como alimentos no encontrados,
porque el usuario no recibe nada. Así una opción que falla mucho no puede ganar por tener buenas
respuestas cuando sí responde.

**La regla de decisión** (está también en el reporte):

1. Se descartan las opciones con menos de 90 % de respuestas válidas (`--min-ok`).
2. La mejor es la de **menor error de kcal (mediana)**; si empatan, la de mayor F1.
3. Las que estén a **2 puntos o menos** de ese error y a **0.03 o menos** de su F1 cuentan como igual de
   buenas (`--kcal-margin`, `--f1-margin`).
4. Entre esas, gana la **más barata por foto entregada**; si empatan, la **más rápida** (p95).

Si las finalistas quedan muy cerca, repítelas con `--repeats 2` o con más fotos antes de decidir. El
benchmark no mide cuántas veces los usuarios corrigen los resultados en la app; eso se ve después, en
producción.

## 8. Aplicar la ganadora en producción

### Si gana una opción de Claude

Cambia las variables del servidor en `server/wrangler.jsonc` (sección `vars`):

| Variable | Qué poner | Ejemplo |
|---|---|---|
| `CLAUDE_MODEL` | El modelo ganador | `"claude-haiku-4-5"` |
| `CLAUDE_EFFORT` | El esfuerzo (solo Opus; Haiku lo ignora) | `"low"` |
| `CLAUDE_MAX_TOKENS` | El tope ganador (1000–16000) | `"1000"` |
| `CLAUDE_TIMEOUT_MS` | El tiempo máximo **en milisegundos** (5000–120000) | `"15000"` |

Luego publica el servidor:

```bash
cd server
npx wrangler deploy
```

Cámbialas siempre en `wrangler.jsonc`: si las cambias en el panel de Cloudflare, el próximo `deploy`
las reemplaza con las del archivo.

Después:

- Hoy la app espera hasta 40 s la respuesta del servidor (`src/lib/api.ts`). Si bajas
  `CLAUDE_TIMEOUT_MS` a 15 s, pide al desarrollador que ajuste esa espera al tiempo total del servidor
  (IA más compras y base de datos), no solo a los 15 s de la IA.
- Vigila una o dos semanas los errores `ai_error:max_tokens` y `timeout` y el costo por foto en los
  registros. Si suben, vuelve a los valores anteriores.
- Si cambias a un modelo nuevo que no sea Opus 5.5 ni Haiku 4.5, pide que se añada su precio a
  `server/src/ai/pricing.ts` para que el costo estimado de cada llamada siga saliendo en los registros.

### Si gana Gemini

No basta con cambiar una variable. Pasar producción a Gemini es **otra tarea aparte**:

- una integración nueva del proveedor en el servidor (código, clave secreta, manejo de errores y
  timeouts, registro de costos);
- un **texto nuevo de consentimiento de IA** en la app (cambia el proveedor que recibe las fotos), y
  volver a pedir el consentimiento;
- actualizar la política de privacidad y las fichas de privacidad de las tiendas;
- revisar los términos de uso de datos de Google.

Mientras tanto, usa la mejor opción de Claude del reporte.

## 9. Qué está verificado y qué falta verificar

**Verificado** en la documentación de Anthropic (skill de la API de Claude, caché del 25 de septiembre
de 2026) y en el código:

- Nombres `claude-opus-5-5` y `claude-haiku-4-5`, y sus precios (US$4/US$20 y US$1/US$5).
- Opus 5.5 siempre razona (no se puede apagar); el esfuerzo (`low`, `medium`...) es el control, y por
  defecto es `medium`. Acepta salida con esquema JSON y el respaldo automático ante rechazos
  (`fallbacks`).
- Haiku 4.5 **no** acepta `effort` (el servidor no se lo envía) y acepta salida con esquema JSON.
- La herramienta usa **exactamente** el código de producción para Claude: las mismas instrucciones,
  el mismo esquema, la misma limpieza de la respuesta y el mismo manejo de errores
  (`server/src/ai/`).
- Además, al empezar, pregunta a la API de modelos de Anthropic si cada modelo existe, acepta imágenes
  y el esfuerzo pedido. No se da por hecho que Haiku ve imágenes solo por su nombre.

**A VERIFICAR** (antes de confiar en los resultados de Gemini):

- Todo el formato de la API de Gemini, que está en un solo archivo
  (`server/bench/providers/gemini.ts`): la dirección `generativelanguage.googleapis.com/v1beta`, la
  clave en la cabecera `x-goog-api-key`, los campos `systemInstruction`, `contents`, `inlineData`,
  `generationConfig` (`maxOutputTokens`, `responseMimeType`, `responseJsonSchema` o `responseSchema`,
  `thinkingConfig` con `thinkingLevel` o `thinkingBudget`), y los de la respuesta (`candidates`,
  `finishReason`, `usageMetadata` con `promptTokenCount`, `candidatesTokenCount` y
  `thoughtsTokenCount`, `promptFeedback`).
- La lista de modelos (`supportedGenerationMethods`, `outputTokenLimit`, páginas) y que `countTokens`
  con una imagen sea gratis y sirva para saber si el modelo acepta imágenes.
- Que el razonamiento de Gemini se cobre como salida y cuente dentro de `maxOutputTokens`.
- Los nombres de los modelos de Gemini y sus precios (los pones tú, con fecha).
- Si el nivel gratis de Gemini usa los datos enviados.
- Si los timeouts y los rechazos se cobran: la herramienta supone lo peor (los cuenta como cobrados).
- El cálculo de tokens de la foto para el peor caso (ancho × alto ÷ 750) es una aproximación.

## 10. Privacidad y seguridad

- Las fotos se quedan en tu computadora; solo se envían a Anthropic y a Google para analizarlas.
- Antes de enviarlas se les quitan los metadatos (ubicación, fecha, teléfono).
- `server/bench/dataset/`, `server/bench/results/` y `server/bench/.env` no se suben a git.
- La herramienta nunca muestra ni guarda fotos, instrucciones internas ni claves en la pantalla, en
  los reportes ni en los CSV.
- Usa solo fotos tuyas de comida, sin personas.
