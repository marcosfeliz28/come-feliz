# QA encargo 78: candidata 39, perfil `qa-compras` (13 dic 2026)

Teléfonos: ZTE Z2473 (Android 15) y OUKITEL C57 S (Android 14 Go). Paquete `com.marcosfeliz.comefeliz.qa`, instalado con `install -r` (datos conservados, nada desinstalado).
Código: candidata 39 `ea184d28` (sacada de los bundles de las candidatas 38 y 39; SHA del bundle 39 = `0fbc1fd7…1fa2`, coincide con su LEEME).

## Qué pasó (resumen)
1. **Build 1** (`e551f3fe…d82e`, PowerShell 5.1): la demostración NO salió. Windows PowerShell 5.1 borra las variables de entorno vacías.
2. **Build 2** (`1ee0b4aa…7809`, PowerShell 7): tampoco salió. En Windows el empaquetador (Metro) sigue sin recibir las variables vacías: `EXPO_PUBLIC_API_URL` llega sin definir, y `src/config.ts` la compara con `=== ''`, así que `QA_DEMO_PLAN` y `qaMacrosAdvanced` se compilan en `false`. Reproducido en la PC con `expo export`: sin parche, 0 apariciones de «Cliente Ejemplo»; con parche, 1.
3. **Build 3** (`01212e3a685d89135e4e321d3ffc52091fbcc809c7bcbcba2a1bf8f0b8d0df10`): igual a la 39 + parche de 2 líneas (`c39-fix-api-url-vacio.patch`, `(process.env.EXPO_PUBLIC_API_URL ?? '') === ''`). **La demostración sale en los dos teléfonos** (capturas en `v3/`). El parche es solo local; el código de Claude no se tocó. Propuesta: aplicarlo en la rama (afecta también `qaMacrosAdvanced`, que en builds hechas en Windows habría quedado apagado).

## Resultados
| Prueba | ZTE | OUKITEL | Evidencia | Nota |
|---|---|---|---|---|
| «Mi plan» con aviso «DEMO · Cliente Ejemplo (DEMO)», etiqueta «Demostración», tarjeta solo lectura (build 3, por enlace `comefeliz-qa://my-plan`) | PASA | PASA | v3/miplan_*.png | Texto: «DEMO · Cliente Ejemplo (DEMO) · Ficha de prueba hecha en este teléfono. Sin servidor, sin compra, sin cobro. No es un plan real.» |
| «Mi plan» por la interfaz | FALLA | FALLA | zte-v2/p3b_planes_abajo.png, oukitel-v2/planes2.png | No hay camino: en Planes la fila dice «Esta sección aún no está activa / No disponible»; `plans.tsx:122`, `coach.tsx:126` y `training.tsx:129` exigen `FEATURES.chat`. Solo se llega por enlace. (Visto en build 2; el código es el mismo en la 3.) |
| Texto «compra de prueba (sandbox)» | PUEDE CONFUNDIR | PUEDE CONFUNDIR | v3/miplan_*.png | Va dentro de la tarjeta («Esta compra es de prueba (sandbox de la tienda)…»), y el aviso de arriba dice «sin compra, sin cobro». Se contradicen; además Planes dice «Compra no disponible». Sugerencia: quitar «Esta compra es de prueba (sandbox…)» y dejar «Plantilla de demostración». |
| Recordatorios «Mensajes diarios del reto 08:00» | PASA (solo ver) | PASA (solo ver) | zte-v2/r4_recordatorios.png, oukitel-v2/rec1.png | Interruptor activado. No se confirmó alarma real a las 08:00 (en el ZTE no hay reto activo y `dumpsys alarm` solo muestra 07:55 y 12:55). |
| «Repetir el reto» | NO PROBADO | NO PROBADO | oukitel-v2/reto1.png | Solo sale al terminar el reto (`guide.tsx:369`). OUKITEL: reto de ejemplo en «Día 4 de 28», sin «Repetir». ZTE: no hay reto de ejemplo. Exige cambiar el reloj o marcar días (crea datos): no se hizo. |
| Filas 9, 13, 17, 27, 28, 29, 45 (`QA_ZTE_62.csv`) | NO PROBADO | NO PROBADO | | La demo es de solo lectura, sin botones; piden servidor, plan en curso, reloj adelantado o reto terminado. Ninguna alcanzable. |
| Arranque en frío | — | 9,8–10,1 s | oukitel-v2/ | Lento, sin crash. |
| Logcat `*:E` | sin FATAL | sin FATAL | (no se sube) | Solo ruido del sistema. |

## NO se puede probar con esta build
Compras reales y precio de tienda, ayuda para pagar, chat con la coach, PDF del plan, reenvío del plan, iniciar/pausar/renovar plan, aviso real de fin de plan. No se probó la Central (encargo 78, punto 4).

## Conteos antes y después (solo mirar; `install -r` no toca datos)
- ZTE: 0 series, 0 días con actividad, 0 de 7 días completos, igual después.
- OUKITEL: 4 series en 1 día (jueves 10 dic), constancia 1 de 7 anotados, 0 de 7 completos, peso 72 kg (1 punto), igual después.
- Incidentes: en el ZTE al volver atrás se pasó por «Tus datos» sin pulsar nada; en el OUKITEL un toque abrió «Mapa corporal» y el detalle de Sentadilla (solo lectura). Nada borrado, nada comprado. Letra Normal, idioma Español, TalkBack apagado. Las capturas con peso o datos del perfil se borraron.

SHA-256 de cada captura y del parche: `assets/ui/qa/qa-encargo-78/SHA256SUMS.txt`.
APK build 3 (no se sube, 244 MB): `01212e3a685d89135e4e321d3ffc52091fbcc809c7bcbcba2a1bf8f0b8d0df10`; build 2: `1ee0b4aa…7809`; build 1: `e551f3fe…d82e`.
