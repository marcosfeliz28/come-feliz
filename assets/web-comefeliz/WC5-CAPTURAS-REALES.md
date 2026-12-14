# WC5 · Capturas reales necesarias para comefeliz.app

Inventario de capturas de una versión de producción en español. No autoriza crear datos, activar funciones, publicar pantallas ni generar imágenes. Todas las capturas deben excluir datos personales, chat activo y compra activa.

| ID | Pantalla exacta | Estado que debe verse | Contenido permitido | Debe ocultar o evitar | Archivo propuesto |
|---|---|---|---|---|---|
| C01 | Diario del día | Resumen diario con calorías y barras de macros visibles | Comidas dominicanas verosímiles ya disponibles en producción | Nombre, correo, notificaciones, identificadores y cualquier dato real de una persona | `01-diario-macros.png` |
| C02 | Búsqueda de alimentos | Resultados de búsqueda para alimentos dominicanos | Resultados reales de producción, sin crear entradas nuevas | Historial personal, teclado con sugerencias privadas y alimentos no publicados | `02-busqueda-dominicana.png` |
| C03 | Rutina | Rutina con ejercicios, series y un récord visible | Rutina real de producción con datos demostrativos ya existentes | Chat, compra, información del cliente y estados de edición incompletos | `03-rutina-series-record.png` |
| C04 | Mapa corporal | Vista completa del mapa corporal con una zona seleccionada | Estado real publicado y etiquetas legibles | Datos de salud, medidas corporales y perfiles personales | `04-mapa-corporal.png` |
| C05 | Ficha de ejercicio | Ejercicio con video disponible dentro de la pantalla | Ficha real y clip real de la biblioteca; usar póster en la captura | Reproducción fuera del teléfono, controles rotos o material presentado como cliente | `05-ejercicio-video.png` |
| C06 | Ficha de suplemento | Nivel de evidencia y aviso visibles en la misma vista | Ficha real de producción, sin recomendar consumo | Marcas comerciales innecesarias, afirmaciones añadidas y datos sin revisar | `06-suplemento-evidencia.png` |
| C07 | Retos y servicios | Listado de retos y servicios sin botones de compra | Estado real de producción; texto “próximamente” si ya existe | Botones de compra, chat, precios no confirmados y funciones apagadas aparentando estar activas | `07-retos-servicios.png` |

## Especificación de captura

- Fuente: dispositivo real o emulador con compilación de producción identificada.
- Idioma: español.
- Orientación: vertical; conservar la barra de estado solo si no expone información.
- Resolución maestra: nativa del dispositivo; exportar derivado AVIF a 780 px de ancho para la pieza del teléfono.
- Recorte: incluir la pantalla completa de la app dentro del marco previsto; no cortar títulos, avisos ni navegación necesaria.
- Datos: usar únicamente contenido verosímil ya presente en producción; no suplir huecos manualmente.
- Privacidad: modo avión cuando sea posible, notificaciones desactivadas y cuentas de demostración sin datos personales.
- Trazabilidad: registrar compilación, dispositivo, fecha UTC, ruta exacta y responsable de revisión.
- Peso objetivo del derivado: 45 KB por captura; es un objetivo técnico pendiente de validación, no una razón para degradar texto.
- Capturar una variante estática por pantalla para movimiento reducido y ahorro de datos.

## Secuencia de obtención

1. Confirmar compilación y cuenta de demostración autorizada.
2. Revisar cada pantalla antes de capturar.
3. Tomar la captura maestra sin editar contenido.
4. Verificar que no haya chat ni compra activos.
5. Revisar privacidad a tamaño completo.
6. Crear el derivado sin alterar datos, proporciones ni colores de la app.
7. Registrar SHA-256 del maestro y del derivado.

## Criterios de rechazo

- Chat, conversación, número de teléfono o compra visibles como activos.
- Precio no confirmado.
- Datos personales, condiciones de salud, peso o medidas.
- Función apagada presentada como disponible.
- Contenido inventado, reconstruido o generado.
- Retoque que cambie cifras, textos, estados o colores del producto.
- Captura de desarrollo cuando existe una de producción autorizada.

## Fallback del paso Retos y servicios

Si no existe una captura legítima sin compra ni chat, no se fabrica una. La maqueta usa el logo real sobre noche con el texto “Planes con coach: próximamente en la app” hasta recibir una captura válida.
