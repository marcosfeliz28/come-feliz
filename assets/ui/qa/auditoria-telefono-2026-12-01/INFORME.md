# Auditoría de la app en el teléfono (1 dic 2026)

Código `8cdfdfd5` (barra de 7 botones B7 aún sin arreglar). OUKITEL C1, app de prueba, español, letra «Normal»,
letra del teléfono 110 %. Se abrió cada pantalla de `src/app` (52, sin las 7 pestañas, ya medidas en el encargo 27)
por enlace directo, en oscuro y en claro: 104 visitas. Se revisaron las capturas y los textos de cada una.
No se probaron: escáner, voz y foto (piden permisos), compras, inglés, lector de pantalla ni «Muy grande» en estas pantallas.

## Resultado general
- 0 cierres inesperados en 104 visitas.
- Ningún texto roto (`undefined`, `null`, `NaN`, claves de traducción).
- Claro y oscuro coinciden en estructura y se leen bien.
- Las pantallas que necesitan un dato (alimento, ejercicio, rutina) muestran un mensaje claro cuando falta.

## Fallos
### P2
1. **Pantallas en blanco, solo con la cabecera:** `checkin`, `my-plan` y `onboarding` (con el perfil ya creado), en claro y oscuro;
   `weekly-review` en claro salió vacía una vez (en oscuro cargó bien: puede ser carga lenta). Ponles un mensaje o un redireccionamiento.
2. **El engranaje flotante tapa el logo «COME FELIZ»** en las pantallas con cabecera «‹ Atrás»: chat, intake,
   plan-eligibility, plan-product, supplement.
3. **A confirmar:** `/supplements` abre «No encontramos ese suplemento» (venía justo después de `supplement` en el recorrido,
   puede ser ese arrastre; en claro no hizo el recorrido largo). Repetir sola.

### P3
4. Dos estilos de cabecera mezclados: «← Come Feliz» y «‹ Atrás  COME FELIZ».
5. Controles táctiles de menos de 45 dp (la guía pide 48): interruptores de coach-send, habits y reminders; «Añadir» en what-to-eat.
6. `routine-edit`, en claro, abrió el teclado solo y tapó la lista (en oscuro no se vio).
7. La Biblioteca de ejercicios usa dibujos de RepDB; la regla de Marcos es objetos reales (solo en desarrollo, fuera de la tienda).

## Capturas
`hoja-oscuro-1..4.png` y `hoja-claro-1..4.png` (13 pantallas cada una, en orden alfabético).
