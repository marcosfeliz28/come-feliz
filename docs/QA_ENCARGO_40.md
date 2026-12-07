# QA Encargo 40: Maestro instalado y 6 recorridos grabados (7 de diciembre de 2026)

**Resultado: los 6 recorridos PASAN con Maestro** sobre la «Come Feliz QA» ya instalada (candidata-6). Cada uno quedó grabado en video. No se compiló ni se instaló la app.

## Instalación de Maestro
- Maestro CLI **2.13.0** (última versión, 27-nov-2026), descargado de la página oficial de GitHub (`mobile-dev-inc/maestro`, `maestro.zip`). SHA-256 `ccc53667…a5ff`, igual al `checksums_sha256.txt` publicado.
- Descomprimido en `C:\Users\marco\Herramientas-open-source\maestro-dl\maestro\` (no se tocó el PATH del sistema). Usa el Java 17 que ya estaba.
- Analítica desactivada (`MAESTRO_CLI_NO_ANALYTICS=1`). No se usó Maestro Cloud ni se subió nada: todo corre y se graba en local.
- Para manejar el teléfono, Maestro pone y quita su propio controlador. Al terminar no quedó ningún paquete de Maestro instalado en el ZTE.

## Cómo se grabó
Por cada recorrido: grabación de pantalla del ZTE (`screenrecord`, 720×1600, 4 Mb/s) mientras corre `maestro test`. Cada flujo empieza con la app cerrada (`launchApp: stopApp`).
- Flujos: `assets/ui/qa/encargo-40/flujos/*.yaml`
- Videos: `assets/ui/qa/encargo-40/videos/*.mp4`
- Resultados JUnit y registro: `assets/ui/qa/encargo-40/resultados/`

Cómo repetirlos (con el ZTE conectado):

```powershell
$env:MAESTRO_CLI_NO_ANALYTICS="1"; & "C:\Users\marco\Herramientas-open-source\maestro-dl\maestro\bin\maestro.bat" test C:\Users\marco\cf-noche\qa20\assets\ui\qa\encargo-40\flujos
```

## Los 6 recorridos
| # | Recorrido | Qué comprueba | Tiempo | Resultado | Video |
|---|---|---|---|---|---|
| 1 | Inicio → «Tu día» → Hoy | «¿Qué quieres hacer?», Hoy, «Añadir 250 ml de agua», desplazar | 29 s | **PASA** | `1-inicio-hoy.mp4` (11,2 MB) |
| 2 | Registrar comida → buscar «arroz» → ficha | resultado «Arroz blanco hervido…», «Porción», «Agregar a…» (sin agregar) | 33 s | **PASA** | `2-registrar-buscar.mp4` (12,7 MB) |
| 3 | Ficha de ejercicio (Sentadilla al aire) | título, foto de inicio con descripción, bajar hasta «Respiración» | 26 s | **PASA** | `3-ficha-ejercicio.mp4` (16,6 MB) |
| 4 | Ficha → Registrar → Anotar serie | escribir 10 repeticiones y ver «Anotar serie» (**sin guardar**) | 40 s | **PASA** | `4-anotar-serie.mp4` (16,1 MB) |
| 5 | Inicio → Ajustes | «Tu experiencia, a tu medida.», «Modo oscuro», desplazar | 26 s | **PASA** | `5-ajustes.mp4` (10,2 MB) |
| 6 | Diagnóstico → «Abrir PDF de prueba (QA)» | sale el selector con «Lector de PDF de Drive»; Atrás vuelve al botón | 20 s | **PASA** | `6-pdf.mp4` (10,6 MB) |

El recorrido 6 llega solo hasta el selector y vuelve. No abre el visor, para no repetir el cierre por memoria del encargo 39 (A1).

## Lo que encontré al escribir los flujos
- **D1 (P2) Un enlace abierto mientras la app arranca se pierde.** En la primera prueba, abrir `comefeliz-qa:///workout-exercise?id=…` justo después de arrancar dejó la app en Inicio, sin abrir la ficha. Esperando a que aparezca «¿Qué quieres hacer?» sí funciona. Un usuario que toque un enlace (notificación, WhatsApp) con la app arrancando puede caer en Inicio. Esto lo vi con Maestro, no en uso real.
- Los primeros fallos de los flujos 2, 3, 4 y 6 eran errores míos al escribirlos, no de la app: nombre con «->», que Windows no acepta; buscar el texto exacto del buscador; esperar «Cantidad», que en esa pantalla no está a la vista; y comillas mal puestas. Los videos subidos son los de la ejecución que pasó.

## Estado en que quedó el ZTE
App normal (3-oct) y de desarrollo sin tocar. QA con los datos de antes: no se agregó comida ni se guardó ninguna serie. TalkBack apagado. Sin paquetes de Maestro. Nada se compartió ni se envió.
