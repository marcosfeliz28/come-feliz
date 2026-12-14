# QA encargo 85 · candidata 46 · ZTE Z2473 + Central local

**Build:** `cand46` = commit `e984e11645e3381ef42506b21490f83045085186`; bundle `candidata-46-e984e116.bundle` SHA-256 `c207db11…216eda` (verificado). Compilada sin caché de Metro (`expo export --clear` + borrado de carpetas de bundle), marcador `qa-compras-plan-demo` = 1 y `qa-supl-tiempos` = 1 dentro del APK. APK `qa-c46.apk` (258.581.168 B) SHA-256 `517b7e9432d0550254316e7f70a9908776022860c93fa23558e3a62ee6e5c5a5` (no está en Git). Solo la app QA `com.marcosfeliz.comefeliz.qa`; instalada con `install -r` (sin desinstalar ni borrar datos). Sin créditos, sin generación, sin despliegues.
**Estado inicial:** C39 (`qa-c39-compras.apk` SHA `01212e3a…df10`), español, claro, letra 1,0, TalkBack apagado.

| Punto | Resultado | Evidencia |
|---|---|---|
| 1 Compilar C46 + marcador + SHA | PASA | arriba; `gradle46` BUILD SUCCESSFUL (4,7 min) |
| 2 Rutina QA83, pasos 1–7 con reproducción real | PASA (7/7) | tabla abajo; `zte/paso{N}_inicio.png`, `_repro.png`, `_repro2.png`, `rutina85.json`, `mont_pasos.png` |
| 3a Entrenar → fila abre la demo «Mi plan» | PASA | `zte/c46_entrenar_fila.png`, `c46_entrenar_abre.png`. La fila se llama «Rutinas de Marcos · Vienen con un plan…» (no «Mi plan»); al tocarla abre «Mi plan · DEMOSTRACIÓN» |
| 3b Suplementos, 4 aperturas en frío | PASA | pantalla utilizable (estable) a 0,71–0,77 s (≤ 1 s); primer cambio a 0,24–0,26 s; tras cargar la lista se desplaza (4/4); la línea del medidor ya no trae `cmp`; `zte/qa85_runs.json`, `zte_run{1-4}_*.png` |
| 3c `comefeliz-qa://supplement?id=creatine` en frío ×2 | PASA | flecha de la app → Inicio; Atrás del sistema → Inicio (`deeplink85.json`, `c46_dl_*`) |
| 4a Conteos de series/comidas antes y después | **NO PROBADO** | «Gestionar mis datos» no muestra conteos de series ni de comidas (ni en C39 ni en C46; solo textos de respaldo), así que no hay cifras comparables. No sembré ni cambié datos |
| 4b Central con wrangler dev/D1 local | PASA (lógica) · **NO PROBADO la interfaz Electron** | tabla Central abajo; `central/` |
| 5 Restaurar C39 | PASA | `install -r` de la C39; APK instalado extraído con SHA `01212e3a…df10` = el original; 244.414.550 B; letra 1,0, TalkBack apagado |

## Paso 2: rutina QA83 (C46)
Para cada paso: Ver técnica → «Ver la demostración» → 6 s de capturas cada 0,25 s. «Pasa» = aparece «Pausar»/«Reproduciendo», 0 fotogramas negros y movimiento en ≥ 2 pares. Sin par de fotos (fallback) en ninguno; ninguno es isométrico.

| Paso | Ejercicio | Resultado | Pares con movimiento | Negros |
|---|---|---|---|---|
| 1 | Sentadilla frontal con barra (`cf-sw15-front-squat`) | PASA | 7/7 | 0 |
| 2 | Sentadilla en máquina hack (`cf-sw15-hack-squat`) | PASA | 7/7 | 0 |
| 3 | Press de pecho en el piso (`press-de-pecho-en-el-piso`) | PASA | 5/7 | 0 |
| 4 | Buenos días con barra (`buenos-dias-barra-libre`) | PASA | 6/7 | 0 |
| 5 | Remo sentado en polea baja (`remo-sentado-polea-baja`) | PASA | 6/7 | 0 |
| 6 | Jalón unilateral en polea alta (`cf-sw15-one-arm-lat-pulldown`) | PASA | 4/7 (movimiento sutil, máx. 0,9) | 0 |
| 7 | Fondos en paralelas (`fondos-paralelas-no-asistidos`) | PASA | 5/7 | 0 |
| 8 | Curl predicador | NO REPETIDO en C46 (visto solo en C44, QA 83) | — | — |

## Central local (agente de apoyo; solo `wrangler dev --local` + D1 local, clientes «Cliente Ejemplo A/B/C»)
| Punto | Estado |
|---|---|
| Worker local arranca, migraciones 0001–0024, `/health` {"ok":true} | PASA |
| Difusión «Un mensaje a cada cliente» (`broadcastSend` + `CoachClient` reales): enviados 3, fallidos 0, recibidos y descifrados 3/3 | PASA |
| Repetir el anuncio no duplica | PASA |
| Aviso «Mensajes para todos» (`broadcast-create`, audiencia `all`): lo ven 3/3; tras `broadcast-delete`, 0/3 | PASA |
| Mensaje a un cliente (B): B recibe 2, A y C siguen con 1 | PASA |
| Petición sin firma → 401; cliente con llave cambiada se omite en el plan | PASA |
| vitest difusión/chat/coach-messages: 4 archivos, 165 tests | PASA |
| Interfaz Electron (`npm start`) y capturas | **NO PROBADO**: `settings:server` exige `https://` y el worker local es `http`; Electron usaría `%APPDATA%\Central de Marcos` (riesgo para la llave real); pide PIN/DPAPI; requería control de pantalla |
Código de la Central probado: `cand82` = ebe4b91c (c43, donde está la difusión; sin cambios de Central en c44–c46 que yo conozca). Audiencia `coach` del aviso corto no probada (consulta RevenueCat, prohibido). Fuera de horario, pausas entre tandas de 20 y > 20 clientes: solo por vitest.
Hallazgos: (1) listar planes exige `PLANS_ENABLED=true`, si no 503 `not_enabled` (no se vio qué muestra la Central en ese caso); (2) el chat exige cuenta vinculada (403 `account_required`), un cliente sin cuenta no sale en la difusión; (3) `.dev.vars` no se recarga en caliente; (4) `/panel` responde 200 sin autenticación (página de entrada; la API del panel no se probó). Quedan en `central85\` la base D1 local ficticia y claves locales de prueba (fuera de la evidencia).

## Archivos
`assets/ui/qa/qa-encargo-85/{zte,central,scripts}` con `SHA256SUMS.txt`. Capturas sin Perfil ni Ajustes de datos personales.
