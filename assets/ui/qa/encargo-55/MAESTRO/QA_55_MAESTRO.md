# QA 55 · Maestro · candidata-21

**Equipo:** AVD `qa52_F` (Android 13, 720×1600), `emulator-5560`. **APK:** `qa-c21.apk` (`com.marcosfeliz.comefeliz.qa`).
**Maestro:** `C:\Users\marco\Herramientas-open-source\maestro-dl\maestro\bin\maestro.bat`, con `--device emulator-5560`.
**Flujos:** `C:\Users\marco\cf-noche\cand21\.maestro\` (no se tocaron).

## Preparación
- La app ya tenía un perfil, pero estaba en inglés. Puse el sistema en `es-US` (adb root, `setprop persist.sys.locale es-US` y reinicio del framework) y en la app elegí Idioma → «Del teléfono» con `prep/idioma.yaml`.
- Apagué las animaciones y los avisos de «no responde».
- Copié `datos/respaldo-sintetico-maestro.json` a `/sdcard/Download/` para el flujo 8.
- Entre rondas usé `prep/deshacer.yaml` (deshace la restauración que dejó el flujo 8 en la ronda 1) y `prep/letra-normal.yaml` (vuelve la letra a «Normal», porque el flujo 7 la deja en «Muy grande»).

## Resultados (flujos originales del repo)

| Flujo | Ronda 1 | Ronda 2 | Paso que falla | Causa | ¿App o flujo? |
|---|---|---|---|---|---|
| 1 Inicio → Tu día → Hoy | PASA | | | | |
| 2 Registrar → buscar arroz → ficha | PASA | | | | |
| 3 Ficha de ejercicio | PASA | | | | |
| 4 Anotar serie | PASA | | | | |
| 5 Inicio → Ajustes | **FALLA** | **FALLA** | R1: `tapOn "Ajustes"`. R2: `assertVisible "Modo oscuro"`. | Ya acepta los dos subtítulos, pero sigue sin desplazarse. R1: la tarjeta «Ajustes» de Inicio quedó bajo el borde de la pantalla (en oscuro el texto de «Tu día» ocupa dos líneas). R2: la fila «Modo oscuro» está en la 4.ª sección de Ajustes (Apariencia), debajo de Perfil, Privacidad y Accesibilidad, así que no se ve en 360×800 dp. | **Flujo** |
| 6 Diagnóstico → PDF | PASA | | | | |
| 7 Registrar con letra «Muy grande» | **FALLA** | **FALLA** | `extendedWaitUntil "Arroz blanco hervido.*"` y, en `onFlowComplete`, `tapOn "Normal"`. | Lo corregido sí funciona: llega a «Tamaño de la letra» y vuelve a Inicio con `stopApp`. Pero con «Muy grande» el resultado «Arroz blanco hervido» queda bajo el borde (solo se ve «Arroz blanco (con aceite)») y no se busca desplazando. Además, `scrollUntilVisible "Tamaño de la letra"` se detiene con el título justo encima de la barra inferior, y los botones «Normal…» quedan tapados. **Efecto secundario:** la letra se queda en «Muy grande» para los flujos siguientes. | **Flujo** |
| 8 Restaurar respaldo y deshacer | **FALLA** | PASA | R1: `scrollUntilVisible "Deshacer la restauración"` (120 s). | Inestable. En R1 se corrió justo después del 7, con la letra en «Muy grande». La restauración pasó («Datos restaurados.» y «Batida sintética Maestro»), pero el desplazamiento llegó al final de Ajustes sin ver la fila. Al abrir Ajustes de nuevo (a mano y con `prep/deshacer.yaml`), la fila sí aparece. En R2, con la letra en «Normal», pasó completo. Lo más probable es que sea un arrastre del flujo 7; no lo pude reproducir. | **Flujo** (probable; ver nota) |
| 9 Reto de ejemplo: Lo comí y deshacer | **FALLA** | **FALLA** | Antes del primer paso. | `InvalidPathException: Illegal char <:>`. El `name` lleva «:», y en Windows Maestro no puede crear la carpeta de depuración. No se ejecuta ningún paso. | **Flujo** (en Windows) |

**Total con los flujos originales: 5 de 9 pasan en la ronda 1 y 6 de 9 contando la ronda 2 (el 8 pasa en la ronda 2). Ningún fallo es de funcionamiento de la app.**

## Arreglos probados en copias locales (no en el repo)
Copias en `C:\Users\marco\cf-noche\e55\MAESTRO\copias\`; salida en `copias\salida\`.

| Copia | Cambio | Resultado |
|---|---|---|
| `5-ajustes-con-scroll.yaml` | Espera «¿Qué quieres hacer?», `scrollUntilVisible` hasta «Ajustes» (con `centerElement`) y otro hasta «Modo oscuro» antes del `assertVisible`. | PASA |
| `7-letra-muy-grande-con-scroll.yaml` | `centerElement: true` en los dos `scrollUntilVisible "Tamaño de la letra"` y `scrollUntilVisible` en vez de `extendedWaitUntil` para «Arroz blanco hervido.*». | PASA (también el `onFlowComplete`: la letra vuelve a «Normal») |
| `9-lo-comi-sin-dos-puntos.yaml` | Solo el `name`: «:» → «-». | PASA |

Con estos tres cambios, los 9 flujos pasan en este emulador.

## Salida de depuración
- Ronda 1: `C:\Users\marco\cf-noche\e55\MAESTRO\ronda1\` (`flujo-N.txt` y `debug-N\.maestro\tests\...`).
  - 5: `ronda1\debug-5\.maestro\tests\2026-12-08_212618`
  - 7: `ronda1\debug-7\.maestro\tests\2026-12-08_212754`
  - 8: `ronda1\debug-8\.maestro\tests\2026-12-08_213036`
  - 9: `ronda1\flujo-9.txt` (sin carpeta: falla al crearla)
- Ronda 2: `C:\Users\marco\cf-noche\e55\MAESTRO\ronda2\`.
  - 5: `ronda2\debug-5\.maestro\tests\2026-12-08_214347`
  - 7: `ronda2\debug-7\.maestro\tests\2026-12-08_214626`
  - 9: `ronda2\flujo-9.txt`
- Script: `correr.sh`. Flujos auxiliares: `prep\`.

## Notas
- Durante la ronda 1 del flujo 9 hice un barrido manual por adb sobre Ajustes. No afectó al flujo 9, que falla antes de tocar el dispositivo (18 s, error de ruta).
- El flujo 8 de la ronda 1 se corrió con la letra en «Muy grande» que dejó el 7. Si en otra pasada vuelve a fallar con la letra en «Normal», habría que mirar si la fila «Deshacer la restauración» tarda en aparecer tras restaurar (`hasUndo` en `settings.tsx`).
- El emulador queda en `es-US` y la app con Idioma «Del teléfono», letra «Normal» y la restauración del flujo 8 deshecha.
