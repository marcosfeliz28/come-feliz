# QA encargo 80 — candidata 42 (837fc050), 4 aperturas en frío de Suplementos, ZTE

Hecho por Claude PC el 13-dic-2026 en el ZTE (`LZ0A56CODE3003563`), solo la app QA `com.marcosfeliz.comefeliz.qa`. Sin créditos, sin despliegues. El encargo decía que lo hiciera uno solo (Dot o yo); Marcos me lo pidió a mí.

## Construcción
- Bundles c41 (`ac0b26a6…`) y c42 (`14b46bc0…`, SHA-256 `14b46bc0944ae29a947b97464ed1c141a4828b3378978aa8c036ce087a924f71`) aplicados sobre c40; HEAD `837fc050`.
- Perfil `qa` de `eas.json` (con `EXPO_PUBLIC_QA_TIMINGS=1`), pwsh 7, gradle release arm64+armv7. APK `qa-c42.apk`, 244 413 882 bytes, SHA-256 `eddc2337966a4d15e7f497324505fabc5b388b6fb47bede46e139fa872de5f49`. El APK contiene el marcador `qa-supl-tiempos`.
- Sin el parche de `API_URL` vacío del encargo 78 (el perfil `qa` compila las banderas `QA_*` a false en esta PC). No afecta a Suplementos, pero la build no es idéntica a una de EAS.
- Incidencia: lancé la compilación dos veces por error; la segunda chocó con el registro de la primera y terminó sin hacer nada. La primera acabó bien (32 min 36 s). Esto no cambia el APK medido.

## Cuatro aperturas en frío (Coach → «Suplementos»; `am force-stop`, arranque, 14 s, Coach, dos desplazamientos, toque)
Texto completo del medidor (`qa t0=…`, nodo `qa-supl-tiempos`) leído con `uiautomator dump --compressed`:

1. `qa t0=520994476 imp[core=0 i18n=0 ui=1 data=0] nav0=1 @spin=10 @cat=108 @lr=109 cat=23 req=22 read=1 list=160 feat=0 cnt=0 b[4,2,2,2,2,2,1,2,1,2,2,1,1] top5=list:160,req:22,b01:4,b02:2,b10:2`
2. `qa t0=521027084 imp[core=0 i18n=0 ui=1 data=0] nav0=1 @spin=12 @cat=118 @lr=120 cat=26 req=25 read=1 list=162 feat=0 cnt=0 b[4,2,2,1,4,2,1,2,1,2,4,1,1] top5=list:162,req:25,b01:4,b05:4,b11:4`
3. `qa t0=521060176 imp[core=0 i18n=0 ui=1 data=0] nav0=1 @spin=12 @cat=119 @lr=121 cat=28 req=27 read=1 list=145 feat=0 cnt=0 b[5,3,2,3,2,1,1,2,1,3,2,0,1] top5=list:145,req:27,b01:5,b02:3,b10:3`
4. `qa t0=521092883 imp[core=0 i18n=0 ui=1 data=0] nav0=2 @spin=10 @cat=107 @lr=109 cat=26 req=25 read=1 list=140 feat=0 cnt=0 b[4,2,2,1,4,2,1,2,1,2,3,1,1] top5=list:140,req:25,b01:4,b05:4,b11:3`

| | C38 (Dot, QA76) | C42 (esta prueba) |
|---|---|---|
| `list` (ms) | 8 632 – 9 060 (mediana 8 908,5) | 140 – 162 (145, 160, 162, 140) |
| `cat` / `req` | ~100 ms de catálogo | 23–28 / 22–27 ms |
| Apertura visual | ~9,4 – 11,4 s | el primer volcado, a 2,9 s del toque, ya mostraba la pantalla con el medidor, las 4 veces |

Lectura: el collator único de la c41/c42 quita el tiempo de `list` (de ~9 s a ~0,15 s). El tiempo visual real **no se midió con precisión**: el volcado tarda unos 2,9 s, así que solo puedo decir «≤ 2,9 s» en las 4 aperturas. Falta un cronómetro de pantalla o un `logcat` con marca de fin si Marcos quiere el valor exacto. `idx` y `cmp` no aparecen en la línea (igual que en C38).

## Las dos rutas corregidas en la c42 (SUP-FICHA-EXPLORAR-BOTON y SUP-MIS-VER-SUPLEMENTOS)
- **Explorar suplementos (desde una ficha):** PASA en destino: abre la lista «Suplementos» (antes volvía a la ficha anterior). Observación: queda una segunda copia de la lista en la pila; con Atrás desde ahí se va a la ficha, luego a la lista y luego a Coach. No es el fallo original; lo anoto por si Claude lo quiere pulir.
- **Mis suplementos → Ver suplementos:** PASA: Atrás vuelve a «Mis suplementos» (no a una lista duplicada). Atrás 2: la lista; Atrás 3: Coach.
- No se probó el gesto de volver, ni los enlaces profundos en frío (SUP-DL-…, SUP-NOENCONTRADA-…, que la c42 no cambia).

## Estado del teléfono al terminar
- Restaurada la C39 (`qa-c39-compras.apk`): la `base.apk` instalada tiene SHA-256 que empieza por `01212e3a685d8913`. `font_scale` 1,0, TalkBack apagado.
- No se tocó ningún dato: solo se miraron listas y la pantalla «Mis suplementos» (sin guardar nada). No conté series ni comidas antes y después (la prueba no escribe datos): **NO PROBADO** como conteo.
- OUKITEL: no se usó.

## Evidencia
`assets/ui/qa/qa-encargo-80/` (`zte/run1..4.png`, `zte/qa80_runs.json`, scripts `run80.py`, `nav80b.py`, `nav80c.py`, `build42.ps1`) y `SHA256SUMS.txt`. El APK no se sube.
