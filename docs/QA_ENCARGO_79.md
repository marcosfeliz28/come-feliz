# Encargo 79 (13 dic 2026): entrega de Claude PC

Todo es borrador. Nada se publicó, nada se desplegó, 0 créditos gastados. SHA-256 de cada archivo: `assets/ui/qa/qa-encargo-79/SHA256SUMS-79.txt`.
Los datos de contacto del negocio (correo, WhatsApp) se sustituyeron por marcadores que remiten a `src/config.ts`.

| Punto | Estado | Dónde |
|---|---|---|
| p020 Textos legales | Borrador, pendiente de abogado (política, términos, aviso de salud). Sin versión EN | `docs/legal/` + `RESUMEN-LEGAL-79.md` (13 preguntas al abogado) |
| p064 Privacidad del plan | Hecho: tabla de 24 filas texto/código/coincide/corrección + texto corregido | `docs/legal/PRIVACIDAD-DEL-PLAN-p064.md` |
| p097 Tiendas | Borrador con «NO VERIFICADO» donde el código no alcanza | `docs/tiendas/` |
| p226 Ícono y portada | Hecho con el logo vigente (C, CF con tenedor); 512, 1024 sin alfa y 1024×500; 0 créditos | `assets/ui/qa/qa-encargo-79/arte/` |
| p042 Navegación | 27 filas, 7 FALLAS (5 distintas), 7 NO PROBADO | `assets/ui/qa/qa-encargo-79/navegacion/navegacion.csv` + 81 capturas |
| p122 Fichas «en revisión» | 3 verificadas (whey-protein dosis, moringa, bentonita) y 3 NO VERIFICADO (calcio, zinc, castaño de Indias; Health Canada no responde). `checkedAt` en blanco en las 6 | `assets/ui/qa/qa-encargo-79/whey/` |
| p219 / p240 Imágenes | Hechas: #5, #6, #48, #39, #139. Retenidas: #49, #81, #51, #2, #9, #138, #82, #165, #180 (hay que rehacer el par; costo sin cotizar). Nada generado | `.../arte/imagenes.csv` |
| p210, p248 | Cerrados | — |

## Discrepancias más graves (texto contra código de la candidata 39)
1. Copias diarias de la base a R2 (14 días) no mencionadas; «borrar cuenta» dice «al momento».
2. Transferencia internacional no dicha (D1 en Norteamérica; Anthropic, RevenueCat, Google, Expo, Cloudflare).
3. «Borrar todos mis datos» promete borrar contadores; el código no los borra ni quita la clave del dispositivo.
4. Términos dicen que decide la tienda; `refunds.ts` y `planService.ts` siguen con la regla de 14 días.
5. Omisiones: borradores, PDF y fotos descifrados en caché, HTML y PDF temporal en la Central, imágenes de Open Food Facts directas, logs de Cloudflare.

## Navegación de Suplementos (p042): fallas
- `SUP-FICHA-EXPLORAR-BOTON`: lista > whey > Relacionados > Caseína > «Explorar suplementos» vuelve a la ficha de whey, no a la lista (`supplement.tsx:213`, `goBack`).
- `SUP-MIS-VER-SUPLEMENTOS`: «Mis suplementos» > «Ver suplementos» duplica la lista en la pila (hace falta un segundo Atrás).
- `SUP-DL-FICHA-ATRAS-SISTEMA` y `SUP-NOENCONTRADA-ATRAS`: con enlace en frío la flecha va a la lista y el Atrás del sistema a Inicio.
- Gesto de volver: NO PROBADO (la inyección por adb no lo activa). Arranque en frío ~8 s (L1-15 conocido).
- Suplementos solo se abre desde Más > Progreso > «Suplementos».

## Incidente
El agente de navegación vio que otro proceso (había `codex.exe` en la PC) reinstaló/forzó cierre de la app QA en el ZTE a las 10:50-10:55. Verifiqué después: el APK instalado en ZTE y OUKITEL es la build 3 (`01212e3a…df10`, candidata 39 + parche de API_URL vacío).
