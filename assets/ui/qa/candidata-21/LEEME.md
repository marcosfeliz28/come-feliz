# candidata-21 · candidata-20 + arreglos de los encargos 49–54, reglas de retos, platos dominicanos y proteína al 40 % (solo QA)

- Bundle **incremental sobre candidata-20**: `candidata-21-0b60d178.bundle`, 1279513 bytes, SHA-256 `f4cf8bd58401327fbe5af8222d593291594f62254abd883f7d8a7de10010bb17`. Pesa más porque trae los TTF estáticos.
- Cabeza `0b60d178a5ae83a9c1945e92df47c8fa0377d64b`, árbol `b93d31272946b5e36dad3923f7547d599224b1ee`. Rama `refs/heads/wt/cand21`.
- **`npm ci` real y `prebuild --clean` obligatorios:** hay un módulo nativo nuevo (`modules/external-viewer`) y letras estáticas en el XML de fuentes de Android.

## Arreglos del QA
- **Metas:**
  - «Recalcular» muestra la meta propuesta y guarda solo con «Usar esta meta»;
  - Macros y Recalcular dan lo mismo;
  - el historial de metas ya no pierde el día del alta.
- **Atrás:** «¿Salir sin guardar?» en la bienvenida, Crear alimento y Editar rutina. El peso de «Inicio» se conserva aunque se registre otro peso el mismo día.
- **Teclado:** el campo con el foco queda sobre el teclado en todas las pantallas Screen/EdScreen. Al cerrar el teclado, la página vuelve donde estaba.
- **Negritas en Android:** TTF estáticos IBM Plex Sans y Source Serif 4.
- **Recordatorios:** tras cambiar de zona horaria se reprograman a la hora local, sin reiniciar la app.
- **PDF en Android 10:** el visor abre siempre, también la segunda vez en adelante (módulo nativo `external-viewer`).
- **SQLite al arrancar:** una sola conexión, que se reabre una vez si da `ERR_USING_RELEASED_SHARED_OBJECT`.
- **Ajustes:** «Modo oscuro» y «Reducir movimiento» dicen su estado y llevan al control.
- **Barra de abajo:** 5 + Más caben sin deslizar. Con letra muy grande se ven solo los íconos, con su nombre para el lector de pantalla.
- **Mapa corporal:** Cardio, Estiramiento y Pliometría muestran sus ejercicios sin zona.
- **Reto y Guía:** «Deshacer» del reto visible; «Ver cómo se hace» abre la ficha directo.
- **Registrar comida:** igual en claro y en oscuro.
- **Lector de pantalla:** chips con su estado y filas con interruptor como un solo control.
- **Tableta:** columna de 750 dp como máximo.
- **Textos:** plurales («1 peso», «esta foto»), palabras partidas con letra Muy grande, aviso «.5» quitado.
- **Maestro:** flujos 5, 7 y 8 corregidos.

## Contenido y decisiones de Marcos
- **Platos dominicanos (L3-09):** alternativas opcionales en Secado y Aumento (lechosa, pollo a la plancha, maní sin sal, tilapia con aguacate).
- **Porciones del reto según la meta** (×0,80–1,30, redondeo a 5 g, la proteína nunca baja).
- **Voz:** «un chin» 5 g, «un puñito» 30 g, «un pote» = el envase o 150 g.
- **Proteína:** «Alta en proteína» al 40 % (40/25/35), con los topes de siempre. «Equilibrado» no cambia. Las dos opciones se ven en Perfil y en la bienvenida.

Nube: tsc 0, Jest 4403 aprobadas, servidor vitest 1064, Central typecheck OK, verify:store y verify:qa-config OK.
El servidor de producción ya está actualizado (migraciones 0019–0024, Worker 99590669), aunque esta QA no lo usa.
