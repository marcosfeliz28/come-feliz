# Encargo 76 · C38 · ZTE

C38: commit `3eb0c7a4df53355068207433e99967aa758dbada`; árbol `3617a80c7021bf8980b85bf1e980c1e008030d80`; bundle SHA-256 `bbbd11daf61f584d9933c63199c39ba244fda2a93c079fbbc55bb3807db171b4`. APK SHA-256 `f8fe6b0770e27b4275e5794b1f04479903a39c24b50776b2cfd8df9b749d2199`. Paquete `com.marcosfeliz.comefeliz.qa`, firma v2 y mismo certificado C39.

Cuatro arranques en frío desde Coach. La primera vía de selección de UI falló cuatro veces antes del toque (dump comprimido 137); no se cuenta como ejecución física del paso. En la segunda vía el botón se verificó visualmente antes de cada toque. Capturas muestreadas durante la carga y dump normal al terminar. PASA se refiere al medidor, no a que el tiempo de apertura sea aceptable. No se modificaron datos, idioma ni tamaño de letra.

## Salidas exactas

- 1. **PASA**. ZTE Z2473; C38; toque UTC 2026-12-13T14:53:22.688+00:00. qa t0=501762639 imp[core=0 i18n=0 ui=1 data=0] nav0=2 @spin=14 @cat=103 @lr=105 @lp=9310 cat=22 req=21 read=1 list=8982 feat=0 cnt=0 b[3,2,2,2,2,2,1,2,1,2,2,0,1] top5=list:8982,req:21,b01:3,b02:2,b10:2 Apertura visual entre 9.406 y 11.421 s según muestreo.

- 2. **PASA**. ZTE Z2473; C38; toque UTC 2026-12-13T14:53:49.737+00:00. qa t0=501789679 imp[core=0 i18n=0 ui=1 data=0] nav0=2 @spin=10 @cat=104 @lr=106 cat=23 req=22 read=1 list=9060 feat=0 cnt=0 b[4,2,2,1,3,2,1,2,1,2,2,0,1] top5=list:9060,req:22,b01:4,b05:3,b02:2 Apertura visual entre 9.407 y 11.422 s según muestreo.

- 3. **PASA**. ZTE Z2473; C38; toque UTC 2026-12-13T14:54:16.744+00:00. qa t0=501816685 imp[core=0 i18n=0 ui=1 data=0] nav0=1 @spin=10 @cat=103 @lr=106 cat=22 req=21 read=1 list=8835 feat=0 cnt=1 b[4,2,2,1,2,2,1,2,1,2,2,0,1] top5=list:8835,req:21,b01:4,b02:2,b10:2 Apertura visual entre 9.438 y 11.438 s según muestreo.

- 4. **PASA**. ZTE Z2473; C38; toque UTC 2026-12-13T14:54:43.823+00:00. qa t0=501843769 imp[core=0 i18n=0 ui=1 data=0] nav0=2 @spin=10 @cat=103 @lr=105 cat=22 req=22 read=1 list=8632 feat=0 cnt=0 b[4,2,2,2,2,2,1,2,1,2,2,1,1] top5=list:8632,req:22,b01:4,b02:2,b10:2 Apertura visual entre 9.406 y 11.422 s según muestreo.

## Custodia y reproducción

- Rollback C39 exacto confirmado: `UTC=2026-12-13T14:55:19.067+00:00 restored=True sha=01212e3a685d89135e4e321d3ffc52091fbcc809c7bcbcba2a1bf8f0b8d0df10`.
- Log de traspaso inicial SHA-256 `8e8c1a69528fdbdb2d8a767623c5f50bd7bdb8a1001bd6395c5cfab44820ff3c`; verificación final SHA-256 `91c034d99b50a0b61d9595b72507cf6ed501d5248b67b2d0b505c3dc004b5526`; manifiesto APK SHA-256 `f735febe00badcb98b40c0f1278be3c4946d4c311e77b9734527802acb4821cd`.
- Evidencia: `assets/ui/qa/qa-encargo-76/zte/`. Capturas recortadas para omitir notificaciones; CSV anota hora de cada toque y las huellas.
- QA75 «Diferencia» OUKITEL y cifras en «Gestionar mis datos»: NO PROBADO. No hay segundo registro comprobado ni perfil Android aislado; no se sembraron sesiones ni se pulsaron botones de respaldo/borrado.
