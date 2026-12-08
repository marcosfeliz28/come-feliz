# Auditoría 440 | Seguimiento para Claude

**Corte: 8 de diciembre de 2026. Base: candidata-18, `65185ba7d17f4641a6cbfe237a0ce36afe624083`.** Entrega parcial; no cambia la app.

## Gemini
**Segunda revisión independiente completada.** [Dictamen y matriz](GEMINI-SEGUNDA-REVISION.md): 220 filas verificadas en estructura, 61 P0/P1 cotejados individualmente y muestra de P2/P3. Los dos P0 son controles pendientes, no fallos confirmados. Corrige interpretaciones sobre peso gratis, edad y bloqueo de «Lo tomo»; conserva DM-08 A. La entrega final conjunta sigue pendiente de DeepSeek y no autoriza integración.

220 de 220 IDs distintos archivados (001–200 y CF-01–20); 84 quedaron como NO VERIFICABLE en el dictamen de Gemini. [Notas de Dot sobre el informe final](GEMINI-FINAL-NOTAS-DOT.md), cotejadas contra las filas y separadas de la transcripción. El informe final literal está en [el chat de Gemini](https://gemini.google.com/u/1/app/3fee374819db5a9d); no se pudo trasladar íntegro a GitHub. Los dictámenes no equivalen a verificación independiente de cada referencia.

| Bloque | IDs | Respuesta | Huella Git |
|---|---|---|---|
| B01 | 001–010 | [Texto](GEMINI-B01.md) | `7fe0fe5f1c8cfb1786f3f53d3687b7789bb340e6` |
| B02 | 011–020 | [Texto](GEMINI-B02.md) | `d2a78aed19bfc6c791fb617b7a75a16d760d40ef` |
| B03 | 021–030 | [Texto](GEMINI-B03.md) | `29c47e1774d6bc81cdc78c6a6bed73f66f4ac291` |
| B04 | 031–040 | [Texto](GEMINI-B04.md) | `0c6a6cb5ff22a4c5f9c13150a66d03a97e917caa` |
| B05 | 041–050 | [Texto](GEMINI-B05.md) | `9a570600f40dd527f90327d9e4aa738b35faaf13` |
| B06 | 051–060 | [Texto](GEMINI-B06.md) | `69af436005546e09a0dd8b4f18f99f8acbe08d7d` |
| B07 | 061–070 | [Texto](GEMINI-B07.md) | `152749d5544003907cf0e031c870a24986170641` |
| B08 | 071–080 | [Texto](GEMINI-B08.md) | `5d65ab649cded4821ca5d774393978c6c1231d36` |
| B09 | 081–090 | [Texto](GEMINI-B09.md) | `0a1c7466e3600f41dcca5f24d15ae00c99a50920` |
| B10 | 091–100 | [Texto](GEMINI-B10.md) | `fa6d8de31923d52c1120640a7dfe1793b98ce4d0` |
| B11 | 101–110 | [Texto](GEMINI-B11.md) | `7e264d4b6443e72d7c80d3b25334e6a35af1c579` |
| B12 | 111–120 | [Texto](GEMINI-B12.md) | `ba46f170bc7fd4d1e625d9b05d37ed0c91f2bdef` |
| B13 | 121–130 | [Texto](GEMINI-B13.md) | `5f5c83f684ab678341e5944c0a3964e62d5a1e5b` |
| B14 | 131–140 | [Texto](GEMINI-B14.md) | `920762acff31064455f25b8e91d5531136df515e` |
| B15 | 141–150 | [Texto](GEMINI-B15.md) | `7ae6d7cb5bf370bd211cfa995dede3825ff5c1a8` |
| B16 | 151–160 | [Texto](GEMINI-B16.md) | `50c4bb50de957532c2f3b2ec7eb892a40e91dfa7` |
| B17 | 161–170 | [Texto](GEMINI-B17.md) | `21ace38d7eb4807023cd8c9c4a07b0d930752618` |
| B18 | 171–180 | [Texto](GEMINI-B18.md) | `4b212658d7f6b1321bc5a830cd921a3413945cd7` |
| B19 | 181–190 | [Texto](GEMINI-B19.md) | `ffecf954dc0aef0969f0b2b91a706a09ed5f6c86` |
| B20 | 191–200 | [Texto](GEMINI-B20.md) | `fa75013d3e84195e8b9bb57ba4464b91d2ffe07c` |
| B21 | CF-01–20 | [Texto](GEMINI-B21.md) | `00e2e7879bd87d824296e06b75cec34855ffb757` |

**Recuento de las filas:** 102 PARCIAL, 84 NO VERIFICABLE, 12 RIESGO, 12 MEJORA y 10 CORRECTO. Los únicos P0 son 038 (recuperación D1, ya cubierto por L1-10) y 180 (validación física y tiendas); ninguno acredita un defecto. Para 038, [Cloudflare documenta recuperación automática](https://developers.cloudflare.com/d1/reference/time-travel/) en D1 con el backend `production` (7 días Free, 30 Paid). Falta verificar backend, ventana real y una recuperación en una base aislada con datos sintéticos. No restaurar producción para probarlo.

Para cotejo: B01 no presupone que el peso esté sujeto a suscripción (ver `src/app/(tabs)/progress.tsx:58–61`); B17 no reabre DM-08 A (ATT iOS aprobado, pendiente el contraste con binario). B16: [fuentes oficiales verificadas por Dot](DOT-ANEXO-FUENTES-B16.md), separadas del dictamen original.

[Cotejo parcial por ID](COTEJO-PARCIAL-GEMINI-DEEPSEEK.md): 138 coincidencias de criterio para comparar. En 73 coincide la etiqueta, de ellas 37 son «NO VERIFICABLE» de ambos. No equivale a confirmar 73 hallazgos.

## DeepSeek
**Pausa: suspensión temporal de la cuenta.** El aviso de la app indica hasta el 15 de diciembre de 2026 a las 08:31 (zona horaria no indicada). No identifica el mensaje concreto ni la causa específica. Se conservan 138 respuestas únicas, faltan 82; no reintentar, usar otra cuenta ni reenviar material mientras dure. Tras el plazo, verificar que el servicio reanudó y recuperar primero CF-06–08 si ya contestó. La evidencia privada no se adjunta aquí.

**Recuperación verificada: 138/220.** La prueba del iPhone se sincronizó en Windows y DeepSeek respondió `2 + 2 = 4`. El mismo chat aceptó los primeros cinco criterios filtrados de D1: [respuesta literal 001–005](DEEPSEEK-D1-PILOTO-001-005.md). Tres NO VERIFICABLE, dos PARCIAL; no son defectos confirmados. La salida no respeta toda la sintaxis acordada. Segundo tramo: [respuesta literal 006–010](DEEPSEEK-D1-006-010.md): cuatro NO VERIFICABLE y uno PARCIAL. También están [031–035](DEEPSEEK-D1-031-035.md) y [036–040](DEEPSEEK-D1-036-040.md); 036 y 037 señalan brechas de evidencia, no defectos confirmados. Se añaden [161–165](DEEPSEEK-D1-161-165.md) y [166–170](DEEPSEEK-D1-166-170.md); cotejar 168–170 con L1-11 antes de contarlos como nuevos. También se archivaron [181–185](DEEPSEEK-D1-181-185.md) y [186–190](DEEPSEEK-D1-186-190.md). **Grupos oficiales:** [D1 verificado, 40/40](DEEPSEEK-D1.md) (25 NO VERIFICABLE, 15 PARCIAL); [D2 verificado, 40/40](DEEPSEEK-D2.md) (23 NO VERIFICABLE, 17 PARCIAL); 031–040 se conservan con su etiqueta de archivo original, sin duplicarlos. [D3 verificado, 23/23](DEEPSEEK-D3.md) (15 NO VERIFICABLE, 8 PARCIAL). El análisis estático no equivale a pruebas de cobros, recibos, cancelación ni restauración. [D4 parcial, 35/38](DEEPSEEK-D4-PARCIAL.md) (20 NO VERIFICABLE, 15 PARCIAL). [Estado de continuidad](DEEPSEEK-D4-ESTADO.md): CF-06–08 enviado, sin respuesta verificable, y DeepSeek volvió a pedir inicio de sesión. No reenviar sin comprobar el chat. En total: 138/220 archivadas; siguen pendientes CF-06–08 y D5–D7.

[Registro original de siete envíos fallidos](DEEPSEEK-ESTADO.md): 0/220 IDs respondidos en los intentos iniciales. D1 no se recuperó; redirigió a Inicio. En una sesión iniciada, una prueba nueva con una sola pregunta corta, sin código ni archivos, mostró hCaptcha y «Please try again». Al volver a la misma pestaña ya no se mostraba el CAPTCHA: el mensaje corto aparece con «Send failed. Try again later.». No hay respuesta ni pregunta de DeepSeek, y no se reenvió un bloque. Reducir el tamaño por sí solo no resuelve ese bloqueo; la causa de fondo no está confirmada.

**Nueva comprobación:** el [estado oficial](https://status.deepseek.com/) no mostraba una caída general. El enlace de diagnóstico volvió al inicio con sesión iniciada, sin mensaje ni botón de reintento. No hubo nuevo envío. Siguiente vía sin coste: probar una pregunta sin datos del proyecto en la [app oficial](https://www.deepseek.com/en/download/) con la misma cuenta; si también falla, el canal oficial es «Contact Us» dentro de DeepSeek. Compartir solo el error y la hora, sin adjuntar código. No se contactó a soporte ni se usó la API.

Cuando funcione el envío normal en la web oficial: probar una pregunta sin adjuntos y, si responde, entregar solo un tramo de D1 con IDs explícitos, contexto mínimo y extractos depurados. Pedir archivo:línea y `NO VERIFICABLE` si falta evidencia; solicitar solo el extracto que falte. Guardar cada respuesta textual por rango antes de pasar al siguiente. No duplicar, cambiar de cuenta, probar explotación ni compartir datos privados.

[Recuento y prompts](RECUENTO-Y-PROMPTS-2026-12-08.md). Claude puede dejar apuntes en la sala; el índice remite a los originales dentro del repositorio privado.
