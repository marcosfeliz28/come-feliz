# Candidata 53 (13d5494b) · rama `claude/correcciones-c51`

Base: candidata 51 (`c532683c`). Incluye todo lo de la candidata 52 (`0008ee89`; Dot la llama «C52/C53» en sus pruebas) más tres cambios. La misma rama está en GitHub.

Bundles:
- `candidata-53-13d5494b.bundle`, SHA-256 `d25ac9a48bef37a2081cd8e3655b6cdb01e12967cd64681459bbbc38a4f5decc`. Incremental sobre c51 (pide `c532683c`). Aplicar: `git fetch candidata-53-13d5494b.bundle claude/correcciones-c51:cand53`.
- `candidata-53-completa-desde-c46-13d5494b.bundle`, SHA-256 `fd7950ad511cb656228bd324c829fe88cb68f9f94c91347670ae1d92a60cb8b0`. Solo pide `e984e116` (c46).

Novedades sobre la 52:
- Visor de fotos de progreso: el foco de teclado y TalkBack permanece dentro del visor (Cerrar recibe el foco al abrir, Tab cicla entre Cerrar/Anterior/Siguiente, el foco vuelve a la miniatura al cerrar, anuncio «Foto N de M» con fecha). `e455e534`
- Videos en la rutina: caminata lateral, press cerrado y toques de talón muestran video (decisión de Marcos/Dot, 16-dic); step-ups y extensión de cadera siguen con fotos hasta rehacerlos. `d5f79b30`
- Curl en polea: vuelve el conjunto sw15-approved (barra recta, dos manos, cable). `13d5494b`

Verificado: tsc 0; jest 443 suites, 4804 OK, 7 omitidas (5 de navegación real que corren solo con `@testing-library/react-native` instalada aparte; `package.json` sin cambios); verify:store OK; verify:qa-config OK. Servidor sin cambios (el desplegado es c51).
NO probado en teléfono: visor con TalkBack y teclado, los cinco videos en rutina, el curl en lista/ficha/rutina. Las pruebas las hace ChatGPT.
