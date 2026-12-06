# candidata-3 · candidata-2 + lector PDF de Biblioteca (solo QA)

- Bundle: `candidata-3-3eaee74e.bundle`, 2158012 bytes, SHA-256 `fa383f2bb157be4c8297df68fdbe39dd1fe578a1ca46da9698f6a81a96523e8e`.
- Cabeza `3eaee74e7d0cb9a226871398adcf048b9e306cf1`; requisitos ya en la rama de Claude.
- Contenido: candidata-2 (`defd3a51`) + lector PDF de Dot (`c68065f7`) + 3 correcciones de Claude. Sin ellas, el botón nunca abría el PDF en un APK de release. Añade la dependencia `expo-intent-launcher ~57.0.1` **sin permisos nuevos**.
- **Hace falta `npm ci`** en el checkout, porque hay una dependencia nueva.
- Nube: tsc 0, ESLint 0, **Jest 245/245 suites, 2174 pruebas aprobadas**, verify:qa-config OK, verify:store BLOQUEADO como se espera.
- El botón «Abrir PDF de prueba» solo aparece en Android dentro de `com.marcosfeliz.comefeliz.qa` (Diagnóstico/Biblioteca). Abre un PDF sintético. El recetario dominicano sigue bloqueado.
