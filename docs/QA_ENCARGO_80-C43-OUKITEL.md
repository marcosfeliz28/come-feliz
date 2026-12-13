# Encargo 80 · candidata 43 · OUKITEL

Commit: `ebe4b91c65fb57d4e60cccde17f082041d40b511`; árbol `7a11277f53e93317a6b0142556586615479d8ec8`; bundle C43 SHA-256 `65dd265034b8a9bddb0860fa9eecdc938d129051b79bed7a47e55454179d5a72`.
APK SHA-256 `374a52dd1a5f98c3e18f87ac4b4743ead154fcc6e2d35751b3ef8721e4b6d804`; paquete QA, firma cotejada con C39.

Cuatro arranques en frío desde Coach, OUKITEL C57 S, mediante ruta Coach; teléfono alterno pedido por Marcos. Ventanas acotadas por capturas; el límite de 3 s es el criterio del encargo. XML normal después de apertura si disponible. No mezclar el tiempo del medidor JS con la ventana visual.

## Líneas exactas y muestreo

- **1. PASA**. Toque UTC 2026-12-13T20:31:03.353+00:00; ventana visual (1.547, 2.234] s. qa t0=409934748 imp[core=0 i18n=0 ui=2 data=0] nav0=3 @spin=35 @cat=204 @lr=214 cat=57 req=55 read=2 list=45 feat=0 cnt=1 b[4,4,3,21,4,3,1,3,2,4,3,1,1] top5=req:55,list:45,b04:21,b01:4,b02:4

- **2. PASA**. Toque UTC 2026-12-13T20:31:39.395+00:00; ventana visual (1.563, 2.234] s. qa t0=409970786 imp[core=0 i18n=0 ui=2 data=0] nav0=3 @spin=24 @cat=189 @lr=199 cat=57 req=55 read=2 list=45 feat=0 cnt=1 b[4,4,4,20,3,3,1,3,3,4,3,1,1] top5=req:55,list:45,b04:20,b01:4,b02:4

- **3. PASA**. Toque UTC 2026-12-13T20:32:15.247+00:00; ventana visual (1.547, 2.219] s. qa t0=410006641 imp[core=0 i18n=0 ui=2 data=0] nav0=3 @spin=23 @cat=180 @lr=190 cat=56 req=55 read=2 list=45 feat=0 cnt=1 b[4,4,3,20,3,3,1,3,2,4,3,1,1] top5=req:55,list:45,b04:20,b01:4,b02:4

- **4. PASA**. Toque UTC 2026-12-13T20:32:51.037+00:00; ventana visual (1.547, 2.235] s. qa t0=410042431 imp[core=0 i18n=0 ui=2 data=0] nav0=3 @spin=24 @cat=173 @lr=183 cat=57 req=55 read=2 list=44 feat=0 cnt=1 b[4,4,3,21,3,3,1,3,3,4,3,1,1] top5=req:55,list:44,b04:21,b01:4,b02:4

## Línea base de otro dispositivo (no es una comparación directa)

- C38/ZTE: list=8982/9060/8835/8632 ms; ventanas ≈9,4–11,4 s (encargo 76, 4 arranques).
- C43/OUKITEL: list=45/45/45/44 ms (mediana 45.0 ms). En los cuatro, segunda captura aún cargando y tercera ya abierta; peor cota superior 2.235 s.

## Evidencia y reversión

- QA C39 restaurada: `UTC=2026-12-13T20:39:10.440+00:00 restored=True sha=01212e3a685d89135e4e321d3ffc52091fbcc809c7bcbcba2a1bf8f0b8d0df10`. Normal, TalkBack apagado; idioma y datos no se cambiaron.
- SHA-256 traspaso `01cd96e141d1fa22f97eee04b5ca94019d149e62a15c8d85b8325ca04457da0e`, restauración `a606fea96647f9a8203465a532c97514e52005df25f96005b7375c6ddc34e668`, manifiesto APK `0a10d20a77b1b9ea8f383ab8474bedead3c078f06193a0dfafdd6911d49405ab`.
- Evidencia disponible en `assets/ui/qa/qa-encargo-80/oukitel/`.

## Alcance

- ZTE con C43: NO PROBADO. El informe de Claude PC sobre C42 en ZTE permanece independiente (reporte-calidad, 3c690f31). C34 en este OUKITEL tardó aproximadamente 12–14 s en otro método (E73 fila 10); es antecedente, no comparación controlada.
- QA75 «Diferencia»: NO PROBADO. La muestra preexistente de OUKITEL contiene un solo día de series; no se sembraron datos. No se obtuvieron contadores directos en «Gestionar mis datos».
- Primera ventana C43: sin toques por arranque incompleto y anclaje visual no confirmado. C39 exacta restaurada; esos intentos no cuentan.

## Navegación en C43
- Paso preliminar: SUP-FICHA-EXPLORAR-BOTON NO PROBADO: Caseína exacta no visible; no se seleccionó otra ficha
- Paso preliminar: SUP-MIS-VER-SUPLEMENTOS FALLA: no se pudo confirmar destino esperado
- Confirmación posterior: SUP-FICHA-EXPLORAR-BOTON PASA
- Confirmación posterior: BACK UTC=2026-12-13T20:38:40.387+00:00 ADB exit=0, observacion UTC=2026-12-13T20:38:49.182+00:00
- Confirmación posterior: SUP-MIS-VER-SUPLEMENTOS PASA
- PASA el destino en ambas rutas en la repetición. En la segunda se esperaron 24 s en el índice antes de una única orden ADB KEYCODE_BACK. En el intento temprano la pantalla seguía en el índice a los 2 s; no confirma un defecto de pila ni una demora de producción. No se probó el gesto de volver ni los enlaces profundos.

## Sonda QA separada

- Observación puntual en un medidor posterior: idx=37 ms, cmp=20194 ms. C43 src/app/supplements.tsx:230–240 define idx como búsqueda vacía del otro idioma y cmp como ordenación artificial de 512 nombres con localeCompare. Esta sonda QA corre tras render y no mide la latencia real de escribir whey. La comparación primera consulta/repetición no se hizo. La sonda no pertenece a las cuatro ventanas de la tabla.
