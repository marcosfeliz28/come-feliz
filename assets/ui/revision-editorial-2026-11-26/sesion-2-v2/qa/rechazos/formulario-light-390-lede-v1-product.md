# Come Feliz · Formulario claro · producto independiente

**PASS para candidato de producto.** Fecha: 27 nov 2026. Responsable: auditoría independiente B, distinta del autor y la revisión editorial. Abrí `renders/formulario-light-390.png`, 780 × 1688 px, ES claro, inicio listo a 390 × 844 CSS px. SHA-256 `8d551d94982fd82fa565143b45f5a279ebf1f67f1a7598d31bf7aea583e9fd6a`.

- **Archivo.** Se leen «Cuestionario de muestra», «Pregunta 1 de 8», «Obligatoria» y las tres opciones exactas, inicialmente vacías. «Anterior» y «Siguiente» se muestran inactivos. La leyenda sobre volver y cambiar una respuesta queda visible.
- **Web.** En Chromium con movimiento reducido probé los ocho pasos a 390, incluyendo retroceder y confirmar que la elección previa seguía marcada. La revisión muestra ocho filas y bloquea el CTA antes de consentir. Al confirmar solo aparece el resultado de demostración. No observé tráfico no local ni solicitudes de escritura durante esta interacción. Las opciones iniciales miden 350 × 54 CSS px con letra 16, y los botones alrededor de 169 × 54 con letra 17. Sin desborde horizontal a 320 o 390. A 320 el inicio conserva 25 px de desplazamiento.
- **Paridad.** Pregunta, opciones y secuencia cotejadas con `PROVISIONAL_QUESTIONS` de Claude. Los datos del alcance web son de prueba y no se envían a Marcos. Alcance archivo y web, con validación clínica, app y dispositivo fuera de este pase.

Lecturas registradas en el preflight.
