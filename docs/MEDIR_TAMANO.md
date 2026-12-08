# Medir el tamaño y el arranque de cada candidata (L2-18)

Fila L2-18 de `docs/DECISION-FINAL-PROPUESTAS-2026-12-08.md` (GPT-091, CL-046, GEM-085). `npm run verify:store` revisa
**qué** lleva el paquete de tienda, no **cuánto pesa** ni **cuánto tarda en abrir**. Para eso está
`scripts/measure-size.mjs`. Lo corre la PC; aquí no hay SDK de Android ni teléfono, así que **este documento no trae
ninguna cifra medida**.

El script solo usa Node (sin dependencias, funciona en Windows). Lee el APK o el AAB como zip, suma los bytes por tipo y
añade una línea JSON por medición a `docs/reportes/tamanos.jsonl`, para comparar una candidata con la anterior. Solo llama a
`java` (bundletool) o a `adb` si se le pide.

## Qué se mide

| Medida | Cómo | Para qué |
|---|---|---|
| Bytes por tipo dentro del APK/AAB | `--file` | JS (bundle de Hermes), `dex`, librerías nativas por ABI, video, imágenes, fuentes, audio, bases SQLite, JSON, tabla de recursos y el resto, comprimido (lo que pesa el paquete) y sin comprimir (lo que ocupa instalado). También los 15 archivos más pesados. |
| Descarga real de Google Play | `--file app.aab --bundletool bundletool-all.jar` | Lo que Google Play manda al teléfono: Play parte el AAB por ABI, densidad e idioma, así que el AAB entero **no** es lo que se descarga. Sin `--device-spec` da el mínimo y el máximo; con la especificación del ZTE, la cifra de ese teléfono. |
| Exportación de Expo | `--dir carpeta` | Para comparar solo el JS y los recursos sin compilar (`npx expo export --platform android --output-dir carpeta`). |
| Arranque en frío | `--cold-start <paquete>` | `adb shell am force-stop` y luego `am start -W`, 5 veces (`--runs`), y la mediana de `TotalTime` en ms. |

## Pasos en la PC

Requisitos: Node 22, `adb` en el PATH con el ZTE conectado, y para la descarga de Play, Java 17 y el jar de
[bundletool](https://github.com/google/bundletool/releases) (un solo archivo; no se instala nada en el repositorio).

1. **Una vez:** la especificación del teléfono, con el ZTE conectado:

   ```powershell
   java -jar C:\herramientas\bundletool-all.jar get-device-spec --output=docs\reportes\zte-z2473.json
   ```

2. **Por cada candidata,** con su APK de QA y el AAB de tienda (el que da `eas build --profile production`, o
   `--local`):

   ```powershell
   node scripts\measure-size.mjs --label candidata-18 --file C:\builds\candidata-18-qa.apk --file C:\builds\candidata-18.aab `
     --bundletool C:\herramientas\bundletool-all.jar --device-spec docs\reportes\zte-z2473.json
   ```

3. **Arranque en frío** con la QA instalada (`com.marcosfeliz.comefeliz.qa`), el teléfono desbloqueado y nada más abierto.
   Antes, abre la app una vez y completa la bienvenida, para medir el arranque de siempre y no el primero:

   ```powershell
   node scripts\measure-size.mjs --label candidata-18 --cold-start com.marcosfeliz.comefeliz.qa --runs 5
   ```

   Si `adb` dice que no encuentra la actividad, pasa `--activity com.marcosfeliz.comefeliz.qa/.MainActivity` (o el nombre
   que muestre `adb shell cmd package resolve-activity --brief com.marcosfeliz.comefeliz.qa`).

4. Copia la salida de la consola en el informe del encargo y sube `docs/reportes/tamanos.jsonl` con la línea nueva.
   Anota también el AAB de la candidata anterior si no estaba medido, para tener con qué comparar.

## Cómo leerlo

- **Descarga de Play** (con la especificación del ZTE) es la cifra que importa a quien instala. El tamaño del AAB entero no
  se publica.
- **`video` e `image`** son lo que más suele crecer. Según la fila L2-18, los videos y las imágenes pesadas **se mueven o se
  convierten solo si la medición lo pide**, y siempre conservando los originales aprobados (los archivos fuente no se
  borran; se cambia solo la copia que entra en la app).
- **`native:*`**: el AAB lleva todas las ABI y Play manda solo una. En un APK universal cuentan todas.
- **`js`**: el bundle de Hermes (`index.android.bundle`). Si sube de golpe entre candidatas, algún módulo grande entró en
  el arranque (ver la lista de los más pesados y `docs/MEMORIA_ANDROID.md`).
- **Arranque en frío**: se compara la mediana entre candidatas, en el mismo teléfono y con la misma app (QA). Una diferencia
  de menos de unos 100 ms entre dos mediciones puede ser ruido.

## Opciones

```
--label <nombre>        obligatorio: la candidata
--file <apk|aab>        uno o varios
--dir <carpeta>         una exportación de Expo
--bundletool <jar>      con un .aab: descarga real de Google Play
--device-spec <json>    especificación del teléfono (bundletool get-device-spec)
--cold-start <paquete>  arranque en frío con adb
--activity <actividad>  actividad a abrir: el componente entero (paquete/.Actividad) o solo .Actividad
                        (por defecto <paquete>/.MainActivity)
--runs <n>              intentos del arranque (1 a 20, por defecto 5)
--top <n>               archivos más pesados listados (por defecto 15)
--out <archivo>         dónde añadir la línea JSON (por defecto docs/reportes/tamanos.jsonl)
--json                  imprime solo la línea JSON
```
