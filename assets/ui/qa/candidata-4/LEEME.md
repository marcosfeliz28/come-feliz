# candidata-4 · arreglos del Encargo 32 + lector PDF (solo QA)

- Bundle: `candidata-4-d423fb92.bundle`, 2179987 bytes, SHA-256 `b751b649ee873a608a4caa0bd057be5c3348c02ecea807b04c63e52f465fc5f6`.
- Cabeza `d423fb92a7b0baafd658776b0a3813739ccd5bef`, árbol `70a4807a0ea29cb0aa2019515b4b2d69550821cd`. Requisitos ya en la rama de Claude.
- **`npm ci` obligatorio**, por la dependencia nueva `expo-intent-launcher`.
- Compilar SOLO `APP_VARIANT=qa` → paquete `com.marcosfeliz.comefeliz.qa`. **Sin parches locales.** Si hace falta uno, es un FALLA.

## Qué arregla sobre candidata-2
- **A1, cierre al arrancar:** el plugin QA quita `MobileAdsInitProvider`, pone el id de muestra público de AdMob y el JS nunca inicia anuncios en QA.
- **A2, cierre al buscar un alimento:**
  - la app QA conserva INTERNET; no habla con ningún servidor de Come Feliz, solo con Open Food Facts;
  - sin red, la búsqueda muestra «Revisa tu internet» en vez de cerrarse;
  - Open Food Facts se rinde a los 15 s.
- **Paso 3:**
  - Coach muestra «Enviar chequeo» (en QA, o cuando el chat esté activo);
  - `/checkin` siempre muestra el formulario: sentirse 1–5, peso opcional, 3 preguntas y «Lo recibe: Marcos Feliz»;
  - en QA, al enviar explica que no se envió;
  - Atrás vuelve a Coach.
- **Paso 4:** las opciones de Actividad/Intención de Macros vuelven a mostrar su texto (tarjetas a lo ancho).
- **Paso 2:** «Crear rutina» arriba en Sencillo y Avanzado.
- **Incluye** el lector PDF de candidata-3.

## Verificado en la nube
- tsc 0, ESLint 0.
- **Jest 248/248 suites, 2194 pruebas aprobadas.**
- verify:qa-config OK: el manifiesto QA quita el proveedor de anuncios, conserva INTERNET y `allowBackup=false`.
- La configuración de la app normal es idéntica byte a byte (sha256 `f3e01779…`).
- verify:store BLOQUEADO, como se espera.
