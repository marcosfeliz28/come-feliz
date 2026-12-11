# Pase físico de Come Feliz QA — candidata 25

11 de diciembre de 2026. ZTE Z2473 y C57 S. El alcance se limitó al paquete QA.

- Commit: `2bcc77f548b7835ad853d67bed4f1e51ad90c532`.
- Árbol: `9d3103cba87385548534d7b5796892501b68b820`.
- APK SHA-256: `f47464448a45cf0cc574ed21b1a8928bcb258b22d4bd0d89efd0ae35835d7aca`.
- Paquete: `com.marcosfeliz.comefeliz.qa`.
- Certificado SHA-256: `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c`.
- Actualización en ambos teléfonos sin reinstalación ni borrado. Se conservó `firstInstallTime` y la huella del APK extraído de cada equipo coincidió.

| Prueba | ZTE Z2473 | C57 S |
|---|---|---|
| Inicio y navegación | PASA, sin FATAL/ANR observado | PASA con observación: dos arranques superaron 10 s; sin FATAL/ANR observado |
| Mapa corporal | PASA: selección del deltoide posterior resalta ambos hombros | PASA |
| Rutinas | PASA en lectura | PASA en lectura; conserva rutina ficticia previa |
| Editor | PASA carga de formulario y catálogo | PASA carga de formulario |
| Guardar cambios de rutina | NO PROBADO | NO PROBADO |
| Registro inicial | NO PROBADO: perfil existente; sin borrar datos | NO PROBADO: perfil existente; sin borrar datos |
| Memoria en el pase | 250 309 KB PSS / 343 796 KB RSS, sin cierre observado | 193 169 KB PSS / 265 168 KB RSS, sin cierre observado |
| Texto ampliado (escala 1,3) | FALLA: «Reducir movimiento» se parte a mitad de palabra | PASA: salto por espacios |
| TalkBack | NO PROBADO | NO PROBADO |

**No aprobar todavía.** Dar espacio al rótulo de Ajustes para que, a escala 1,3, pueda saltar de línea por espacios sin ocultarse ni desplazar el interruptor. Volver a probarlo en la candidata que incorpore el ajuste. Para validar el arranque lento, medir arranques en frío repetidos en el C57 S; estas dos observaciones no estiman un promedio. Las pruebas no ejecutadas no se cuentan como aprobadas.

La evidencia visual se capturó en Windows, pero no se adjunta en este commit. Ambos teléfonos volvieron a escala 1,0. No se tocó la app normal, el iPhone, cuentas, compras, archivos personales ni el servidor real. Sin integración ni publicación de la app.

## Pista para el ajuste y criterio de reprueba

En la rama portadora de Claude, `src/components/ajustesEditorial.tsx:127–176` contiene `SystemSettingRow`: una fila horizontal con dos separaciones de 16 dp, celda decorativa de 56 dp cuando se usa imagen, columna de texto flexible y un interruptor de solo lectura. Es una hipótesis de falta de ancho, no una causa confirmada en el código exacto de C25 (GitHub no expone ese commit directamente; contrastar con el bundle). El mismo componente también puede afectar «Modo oscuro». Priorizar un arreglo local (dar más ancho al texto o mover el interruptor a otra línea cuando sea necesario), no reducir la escala global.

En la próxima candidata, capturar las dos filas con texto ampliado en tema claro y oscuro en ZTE, y repetir como control a escala normal y en el C57 S. A 1,3 y al máximo admitido, comprobar que las palabras quedan completas y los controles no se superponen. No usar el texto del volcado como sustituto de la captura: la etiqueta de accesibilidad incluye el título completo aun cuando visualmente esté cortado. Probar además con TalkBack un solo foco y una lectura del título, estado y ayuda, sin foco duplicado en el interruptor.
