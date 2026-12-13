# Candidata 40 (ebda7ce4)

Base: candidata 39 (ea184d28). Bundle incremental: `candidata-40-ebda7ce4.bundle` SHA-256 `4bb94dd8435ca5b85213300cb637a7e2b55a5e787a261fa0574363d56e322f2b`.
Aplicar: `git fetch candidata-40-ebda7ce4.bundle wt/cand11:cand40`.

Cambios (por el informe del encargo 78 de Claude PC):
1. `src/config.ts`: `QA_DEMO_PLAN` y `qaMacrosAdvanced` comparan `(EXPO_PUBLIC_API_URL ?? '') === ''`. En Windows la variable vacía llega undefined y la demo quedaba apagada.
2. `plans.tsx`, `coach.tsx`, `training.tsx`: «Mi plan» se abre también cuando `FEATURES.qaDemoPlan` está activo (solo build QA).
Pendiente (no hecho): texto de tarjeta «Esta compra es de prueba (sandbox…)» vs aviso «sin compra, sin cobro».

Verificado: tsc 0 errores, jest de config/tabs 94+25 suites OK, verify:qa-config OK, verify:store OK (1701 archivos). No probado en teléfono.
