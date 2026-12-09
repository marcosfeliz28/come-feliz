# candidata-22 · candidata-21 + rediseño de ~53 pantallas, Central, textos legales y arreglos del QA 55 (solo QA)

- Bundle **incremental sobre candidata-21**: `candidata-22-d20f741e.bundle`, 237974 bytes, SHA-256 `0ab40b037c912ebdd205a7f0926e2fad0d06221fadc530d63112823e2c7a5251`.
- Cabeza `d20f741efe4f32e908a5d4657266e3d2d341f760`, árbol `bdc3494629bb81bdedc04c47f8a2346df5e430c3`. Rama `refs/heads/wt/cand22`. 64 commits sobre la 21 (155 archivos). `npm ci` real y `prebuild --clean`.

## Qué trae
- **Diseño editorial en ~53 pantallas más:** comida y progreso (28) y Entrenar, Ajustes y Coach (25). Barra «‹ Atrás» con la marca, título serif, subtemas en `SubHeading`, claro y oscuro con la misma estructura.
- **Arreglos de botones muertos:** errores de Guardar visibles (Perfil, bienvenida, Crear alimento), peso fuera de rango, «Permisos», «Ejercicio anterior», Escanear sin cámara, supermercado, «Ver progreso» quitado.
- **Arreglos del QA 55:**
  - Hoy usa la meta de cada día;
  - palabras que ya no se parten;
  - filas de Recordatorios como un solo control;
  - títulos de Alimento iguales;
  - «Estatura» en Perfil y Macros;
  - textos propios en «Deshacer la restauración»;
  - contador del descanso en una línea;
  - mapa corporal con la columna de 750 dp;
  - flujos de Maestro 5, 7 y 9.
- **Rutas:** anuncios sin ATT si no hay IDs de banner, y ATT solo después del consentimiento (UMP).
- **Cambio de teléfono:** el cliente ve «Tu plan se está volviendo a enviar» y deja un pedido; la Central lo atiende (el servidor tiene la ruta, apagada con el chat).
- **Central:** próximo ajuste cada 28 días, PDF Carta/A4 y accesible, y asistente de 4 pasos para cambio de llave. No va en el APK.
- **Textos legales** (en el servidor, no en el APK).

Nube: tsc 0, Jest 4514 aprobadas, servidor vitest 1076, Central typecheck OK, verify:store y verify:qa-config OK.
