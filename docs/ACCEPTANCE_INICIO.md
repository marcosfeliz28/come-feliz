# Aceptación verificada / pendiente

## Verificable en este parche

- [x] `/` es una pantalla de Inicio independiente de Macros.
- [x] La primera visita llega a Inicio sin abrir onboarding.
- [x] El invitado no monta una pantalla de área antes de la redirección contextual.
- [x] Chat, intake, rutinas creadas y rutinas entregadas continúan detrás del guard de perfil.
- [x] `returnTo` tiene allowlist y rechaza rutas externas o privadas.
- [x] Las rutas de datos, ingreso e intake conservan el guard para perfiles existentes.
- [x] `(tabs)` deja de renderizar la barra global; no se edita Rutinas/Ejercicios.
- [x] Today se mueve a `/today` y se elimina únicamente su redirección automática de arranque.
- [x] Atrás, Inicio y fallback de Android tienen funciones puras cubiertas por pruebas.
- [x] La cuadrícula de Inicio usa 16 dp laterales a 360 dp, dos columnas de 158 dp, targets de al menos 44 dp, safe area y texto de 16 dp o más.

## Requiere checkout completo / dispositivo

- [ ] Aplicar el parche al SHA base y ejecutar `npm ci`.
- [ ] Ejecutar `npm run lint`, `npm run typecheck` y la suite Jest completa.
- [ ] Abrir Expo en web o emulador a 360 × 800 y revisar texto grande 1.3×.
- [ ] Verificar deep link `comefeliz://today` sin historial y Android Back real.
- [ ] Integrar primero o después el parche de Rutinas y resolver solo conflictos del layout, conservando su barra local.
- [ ] Al incorporar los otros candidatos, alinear aliases con `/macros`, `/library` y `/coach-area/*` siguiendo el contrato de privacidad.
- [ ] Antes de registrar el candidato Coach, poner todo `coach-area` detrás del guard de perfil; su layout actual no lo hace.
- [ ] Probar en ZTE por una persona autorizada; esta sesión no accedió al teléfono.
