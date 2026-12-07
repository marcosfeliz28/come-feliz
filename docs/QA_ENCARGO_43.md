# QA Encargo 43: limpieza del ZTE (7 de diciembre de 2026)

**Resultado:**
- Se desinstalaron **19 apps** del usuario (15 primero y 4 más cuando Marcos lo confirmó) y se borraron **323 archivos de prueba**.
- Quedaron **86 GB libres** (antes 80 GB).
- **WhatsApp, WhatsApp Business, TikTok y Firefox** se desinstalaron después, cuando Marcos lo confirmó por chat («Si desinstálalo todo»).
- No se tocaron:
  - las apps de Google ni las cuentas de Google;
  - Come Feliz normal ni Come Feliz QA;
  - TalkBack;
  - ninguna app del sistema.

## 1. Análisis (antes)
- `pm list packages -3`: 26 apps del usuario. `pm list packages -s`: 290 apps del sistema, de las que 94 son de Google. Todas las del sistema se quedan (`apps-sistema-se-quedan.txt`).
- **Tamaños:**
  - Salen de `dumpsys diskstats`, que Android calcula de vez en cuando, así que son aproximados.
  - Un 0 significa que Android todavía no lo había medido.
- **Último uso:** sale de `dumpsys usagestats`. Un «—» significa que no hay registro.
- **Origen:**
  - «Precargada» quiere decir que venía en el teléfono (`/system/preloadapp`), pero Android la cuenta como app del usuario y se puede quitar sin `--user 0`.
  - «Play» quiere decir que se instaló desde Google Play.

| App | Paquete | App / datos (MB) | Último uso | Origen | Qué se hizo |
|---|---|---|---|---|---|
| WPS Office | cn.wps.moffice_eng | 136 / 0 | 6-dic | precargada | **desinstalada** |
| Block Blast | com.block.juggle | 95 / 0 | — | precargada | **desinstalada** |
| Booking | com.booking | 121 / 0 | — | precargada | **desinstalada** |
| Facebook | com.facebook.katana | 0 / 0 | — | precargada | **desinstalada** |
| Asphalt Nitro 2 | com.gameloft.android.GloftAN2HP | 6 / 0 | — | precargada | **desinstalada** |
| Puzzle Pets | com.gameloft.android.GloftDBMF | 5 / 0 | — | precargada | **desinstalada** |
| Modern Combat | com.gameloft.android.GloftROLP | 5 / 0 | — | precargada | **desinstalada** |
| Juego Nebula: Arrows | com.nebula.arrows | — | — | Play | **desinstalada** |
| Juego Nebula: Mahjong | com.nebula.mahjongtile | — | — | Play | **desinstalada** |
| Juego Nebula: Rotate Rings | com.nebula.rotaterings | — | — | Play | **desinstalada** |
| Juego Nebula: Tiles | com.nebula.tiles | — | — | Play | **desinstalada** |
| Opera | com.opera.browser | 233 / 0 | — | Play | **desinstalada** |
| Sudoku de bloques | com.wood.block.sudoku.puzzle.bm | — | — | Play | **desinstalada** |
| Yahoo Mail | com.yahoo.mobile.client.android.mail | 220 / 0 | — | Play | **desinstalada** (sin datos: nunca se abrió) |
| Come Feliz desarrollo | com.marcosfeliz.comefeliz.dev | 88 MB en total | 5-dic | PC | **desinstalada** (solo datos de prueba, ver abajo) |
| **WhatsApp** | com.whatsapp | 238 / **78** | 29-sep | Play | **desinstalada** (confirmado por Marcos) |
| **WhatsApp Business** | com.whatsapp.w4b | 227 / **83** | 29-sep | Play | **desinstalada** (confirmado por Marcos) |
| **TikTok** | com.zhiliaoapp.musically | 266 / 12 | 5-sep | precargada | **desinstalada** (confirmado por Marcos) |
| **Firefox** | org.mozilla.firefox | 294 / 75 | 28-ago | Play | **desinstalada** (confirmado por Marcos) |
| Brújula ZTE | com.zte.cn.compass | — | — | precargada | se queda (es del fabricante) |
| Ayudante de pruebas | com.android.cli.interact.instrumentation | 0 | — | PC (2-dic) | se queda: la usan las herramientas de prueba de la PC y no guarda nada |
| Google Contact Keys | com.google.android.contactkeys | 20 | — | Play | se queda (Google) |
| Google SafetyCore | com.google.android.safetycore | 22 | — | Play | se queda (Google) |
| Google Verifier | com.google.android.verifier | 18 / 5 | — | Play | se queda (Google) |
| Come Feliz | com.marcosfeliz.comefeliz | 276 / 21 | 1-dic | instalador | **se queda** (datos reales de Marcos) |
| Come Feliz QA | com.marcosfeliz.comefeliz.qa | — | 7-dic | PC | se queda (pruebas) |

TalkBack (`com.google.android.marvin.talkback`) es app del sistema en este teléfono y se queda.

**Por qué esas 4 apps esperaron a que Marcos confirmara:**
- WhatsApp y WhatsApp Business tienen 78 y 83 MB de datos: son los chats. Si se desinstalan sin copia en Google Drive, se pierden para siempre.
- TikTok y Firefox tienen sesión iniciada o datos guardados (marcadores, contraseñas guardadas, historial).
- La regla general de seguridad es preguntar antes de borrar algo que no se puede recuperar.

**Come Feliz de desarrollo: solo datos de prueba.** Copié su base de datos a la PC y la revisé. Tenía:
- el perfil «QA_ZTE_DS575», 1 comida (arenque guisado), 1 peso de 75 kg y 1 registro de agua, todos del 2 y 3 de diciembre;
- rutinas «Rutina_QA_…» y «Pierna», y una bibliografía «QA_BIB_…».

Todo eso salió de las pruebas, así que se desinstaló.

## 2. Desinstalar
Se usó `pm uninstall <paquete>`, sin `--user 0`. Las 15 respondieron `Success`. Después, con la confirmación de Marcos, también las 4 de WhatsApp, WhatsApp Business, TikTok y Firefox (`Success`). Quedan 7 apps del usuario (`apps-usuario-antes.txt` y `apps-usuario-despues.txt`).

## 3. Limpiar
- **Archivos de las pruebas (323)**, listados antes de borrar en `archivos-borrados.txt`:
  - en `Download/`: 3 copias del APK de octubre (187 MB cada una) y 56 capturas y volcados `comefeliz-qa-*`. `Download/` quedó vacío;
  - en la raíz del almacenamiento: 248 volcados `.xml` y capturas `.png` de los encargos;
  - la carpeta `cff/` (fotogramas del arranque del encargo 41, ya copiados a la PC);
  - los volcados `.xml` de `/data/local/tmp`.
- **No había nada personal**: DCIM/Camera, Pictures/Screenshots, Documents, Movies y Recordings estaban vacíos.
- **Grabaciones de pantalla**: no había ninguna.
- **Caché y apps en segundo plano**: `pm trim-caches 999G` y `am kill-all`.

## 4. Antes y después
| | Antes | Después |
|---|---|---|
| Almacenamiento usado / libre | 22 GB / 80 GB (22 %) | 17 GB / **86 GB** (17 %) |
| Memoria disponible (`MemAvailable`) | 1128 MB | 1244 MB |
| «Free RAM» de `dumpsys meminfo` | 1006 MB | 783 MB |

- La RAM casi no cambia. Las apps que se quitaron no estaban abiertas, y las del sistema vuelven a arrancar solas después de `am kill-all`.
- El «Free RAM» de después se midió con la compilación de la PC aún conectada.
- No reinicié el teléfono. Conviene medir otra vez después de reiniciarlo.

## 5. Come Feliz normal: opciones de copia (sin tocar nada)
En Ajustes → «Tus datos» hay tres opciones: **«Guardar respaldo»**, **«Restaurar respaldo»** y **«Exportar diario (CSV)»** (`5-come-feliz-normal-tus-datos.png`). Es la versión 1.0.0.

- No pulsé ninguna.
- Para preparar la copia cuando Marcos decida, sirve «Guardar respaldo», el mismo flujo que se probó en la QA en el encargo 41.
- Ojo: en el encargo 41 Android cerró la QA por falta de memoria al abrir el selector de archivos. Conviene cerrar las demás apps antes.
