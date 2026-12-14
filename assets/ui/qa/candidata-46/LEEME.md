# Candidata 46 (e984e116)

Base: candidata 45 (beee1e85). Bundle: `candidata-46-e984e116.bundle` SHA-256 `c207db11c3d87f172fdc8e6704aa3469f9b75c22974321ac1a1e03faa0216eda`. Aplicar: `git fetch candidata-46-e984e116.bundle wt/cand11:cand46`. Incluye todo de c40 a c45.

A partir de los QA 81 y 82 de Claude PC (ZTE, c43):
1. **Suplementos, causa confirmada:** la linea del medidor mostro `cmp` = 8,3 a 8,5 s. Eso era mi propia sonda de diagnostico (512 nombres con `localeCompare` solo): confirma que `localeCompare(locale)` cuesta ~8,4 s en el ZTE (Hermes/Android) y que `compareKeys` (c41/c43) lo evita. Con la c43 la pantalla de Suplementos sale a los 0,76 s. La sonda se quito porque congelaba 8 s las builds QA tras mostrar la pantalla (no existia en builds de tienda).
2. **Entrenar > Mi plan:** la fila no se pintaba en el perfil qa-compras (`showCoach` solo miraba chat y compras). Ahora tambien mira `FEATURES.qaDemoPlan` (solo build QA).
3. **Enlace profundo a una ficha (frio):** la flecha llevaba a la lista y el Atras del sistema a Inicio. Ahora ambos van a Inicio.
Pendiente (no tocado): la lista duplicada en la pila tras «Explorar suplementos» (3 Atras hasta Coach); la diferencia 508/512 del indice (probablemente las 4 fichas de riesgo, que salen aparte en «Evita»: por confirmar).
Verificado: tsc 0; jest 439 suites, 4721 OK; verify:qa-config y verify:store OK. NO probado en telefono.
