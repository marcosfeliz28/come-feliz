# WC5 · Capturas reales necesarias para comefeliz.app

Inventario de capturas de una versión de producción en español. No autoriza crear datos, activar funciones, publicar pantallas ni generar imágenes. Todas deben excluir datos personales, chat activo y compra activa.

| ID | Pantalla exacta | Ruta en la app, por confirmar al capturar | Estado que debe verse | ¿Muestra una persona generada? | Debe ocultar o evitar | Archivo |
|---|---|---|---|---|---|---|
| C01 | Diario del día | [CONFIRMAR RUTA EN LA APP] | Resumen diario con calorías y barras de macros; comidas ya presentes en producción | No | Nombre, correo, notificaciones e identificadores | `01-diario-macros.png` |
| C02 | Búsqueda de alimentos | [CONFIRMAR RUTA EN LA APP] | Búsqueda con alimentos dominicanos ya publicados | No | Historial personal, sugerencias privadas y entradas no publicadas | `02-busqueda-dominicana.png` |
| C03 | Rutina | [CONFIRMAR RUTA EN LA APP] | Rutina con ejercicios, series y un récord; imagen fija para el paso Ejercicio | No | Chat, compra, información de clientes y estados incompletos | `03-rutina-series-record.png` |
| C04 | Mapa corporal | [CONFIRMAR RUTA EN LA APP] | Mapa completo con una zona seleccionada | No | Datos de salud, medidas y perfiles personales | `04-mapa-corporal.png` |
| C05 | Ficha de ejercicio | [CONFIRMAR RUTA EN LA APP] | Ficha sin reproducir el video; póster solo después de revisar su origen | Por comprobar | Reproducción del video de biblioteca, controles rotos o presentación como cliente | `05-ejercicio-ficha.png` |
| C06 | Ficha de suplemento | [CONFIRMAR RUTA EN LA APP] | Nivel de evidencia y aviso visibles en la misma vista | No | Recomendaciones añadidas, marcas innecesarias y datos sin revisar | `06-suplemento-evidencia.png` |
| C07 | Retos y servicios | [CONFIRMAR RUTA EN LA APP] | Listado sin botones de compra ni chat activos | Por comprobar | Precios no confirmados y funciones apagadas aparentando actividad | `07-retos-servicios.png` |

## Reparto de los cuatro pasos

| Paso | Captura |
|---|---|
| Comida | C01 |
| Ejercicio | C03, imagen fija |
| Suplementos | C06 |
| Retos y servicios | C07 |

El paso Ejercicio usa C03 como imagen fija mientras Marcos no decida sobre los videos de biblioteca generados con IA. Ningún material de la biblioteca se llama real.

## Especificación común

- Las siete capturas se obtienen en el mismo dispositivo, orientación y proporción.
- Fuente: compilación de producción identificada y cuenta de demostración autorizada.
- Idioma: español. **Decisión pendiente:** confirmar si la versión EN necesita otro juego capturado en inglés.
- Resolución maestra nativa; derivado AVIF a 780 px de ancho.
- No se crean ni modifican cifras, textos, estados o colores.
- Registrar compilación, dispositivo, proporción, fecha UTC, ruta confirmada y revisor.
- Objetivo de 45 KB por derivado, pendiente de prueba sin degradar texto.
- Capturar variante estática para movimiento reducido y ahorro de datos.

## Secuencia

1. Confirmar la ruta exacta en la app y anotarla en la tabla de entrega.
2. Comprobar que la compilación no muestra chat ni compra activos.
3. Revisar la columna de persona generada.
4. Capturar el maestro sin alterar contenido.
5. Verificar privacidad a tamaño completo.
6. Crear el derivado sin alterar datos ni proporciones.
7. Registrar SHA-256 de maestro y derivado.

## Rechazo y fallback

Se rechaza cualquier captura con datos personales, chat o compra activos, precios no confirmados, función apagada presentada como disponible o contenido reconstruido. Si C07 no existe en un estado legítimo, se usa el logo autorizado sobre noche con “Planes con coach: próximamente en la app”. Si C05 no puede excluir el video bloqueado, no se usa.
