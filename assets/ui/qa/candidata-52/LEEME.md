# Candidata 52 (0008ee89) · rama `claude/correcciones-c51`

Base: candidata 51 (`c532683c`). La misma rama está en GitHub (`claude/correcciones-c51`) y es lo que Dot compiló como «C52/C53» en sus pruebas (C52 = `fdc2fd34`, C53 = esta cabeza `0008ee89`).

Bundles:
- `candidata-52-0008ee89.bundle`, SHA-256 `2c57c842973c9dfc9d6a5f69a17e6bd6d740bfa1d44cd28ebd6b4f50bbbf8ef4`. Incremental sobre c51 (pide `c532683c`). Aplicar: `git fetch candidata-52-0008ee89.bundle claude/correcciones-c51:cand52`.
- `candidata-52-completa-desde-c46-0008ee89.bundle`, SHA-256 `7d2a63071d14dea51519babad9cec282f9b65ff78ae184bb0fe952b142829d58`. Solo pide `e984e116` (c46) y trae todo hasta `0008ee89`.

Qué trae (12 commits sobre c51; detalle en `docs/INFORME-CORRECCIONES-C51-2026-12-15.md`):
- «Explorar suplementos» ya no duplica la lista en la pila (A, A2 y enlace directo, con pila real de expo-router).
- Mapa corporal: anclas de Deltoide lateral, Deltoide posterior y Abductores dentro de su zona, y prueba de pertenencia exclusiva de las 21 anclas.
- Central: cola serial de peticiones firmadas y un solo reintento ante `coach_replay` (sin 401).
- «Diferencia» crece y se apila con la letra del sistema y con «Muy grande» de la app.
- Aviso de repeticiones/peso que nombra el límite superado.

Verificado: tsc 0 (app y Central); jest 442 suites, 4795 OK, 7 omitidas (5 de navegación real que solo corren con `@testing-library/react-native` instalada aparte; `package.json` no cambia, `npm ci` intacto); servidor vitest 75 archivos, 1160 OK; verify:store OK; verify:qa-config OK.
Probado en teléfono por Dot (ronda C52 y C53, ZTE y OUKITEL): Suplementos A, A2 y B 6/6 cada uno, mapa 504/504, repeticiones y pesos, «Diferencia» 12/12, Central 3×10 con 0 errores 401, cambio de llave en D1 local limpia, conteos C46→C51. Informes: `docs/revisiones-dot/2026-12-15-PRUEBAS-C52.md` y `-C53.md` (rama `chatgpt/visual`).
NO probado: punto 110 con toque inmediato tras desplazar (FALLA 0/10, comportamiento de Android; con pausa de 950 ms pasa), TalkBack con voz y gestos, escalas de letra cruzadas completas, la causa del «Algo salió mal» intermitente al abrir Progreso, servidor real y despliegue.
Pruebas de aquí en adelante: las hace ChatGPT (orden de Marcos, 15-dic).
