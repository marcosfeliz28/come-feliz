# Etapa 5: la dieta como imagen bonita para descargar

## Estado: lista para construir (referencia recibida el 18 dic 2026)
Marcos (17 dic 2026): «comida, cantidades, yo te puedo enviar una imagen de como quiero que se vea». El 18 dic envió la
imagen de referencia, un «Plan de Alimentación Personalizado» de un cliente, y dijo: «Más o menos así». Es una guía de
estilo y orden, no una copia exacta.

La referencia **no está en git** porque lleva fotos y datos de un cliente real. Marcos te la pasa directo en su PC
(guárdala, si hace falta, en una carpeta fuera del repo). Esta descripción basta para construir.

## Cómo se ve la referencia (de arriba abajo)
1. **Cabecera**
   - Título en dos líneas: «Plan de Alimentación» + «Personalizado» (la segunda en letra de mano, color de acento).
   - Nombre de la persona en grande, en mayúsculas.
   - Fila de datos con iconos: edad, estatura (pies y metros), peso (lb y kg).
   - A la izquierda, fotos «Antes» y «Después» de la persona.
   - A la derecha, dos bloques con etiqueta tipo píldora:
     - **Objetivo**: una o dos líneas (ej.: pérdida de grasa, definición).
     - **Estructura del plan**: lista con checks: comidas al día, días del plan, rotación semanal, fechas de inicio y fin.
2. **Tabla de comidas**
   - Columna izquierda «Comida»: icono, «Comida 1 · Desayuno» y su horario (ej.: 7:00 – 9:00 am). Igual para
     Almuerzo, Merienda y Cena.
   - Tres columnas de días agrupados con su abreviatura: «Lunes – Jueves (L – J)», «Martes – Sábado (M – S)»,
     «Miércoles – Viernes – Domingo (X – V – D)».
   - Cada celda: foto del plato a la izquierda y una tarjeta blanca a la derecha con viñetas «alimento + cantidad»
     (ej.: «Pechuga de pollo 220 g», «5 huevos enteros», «Fresas (3 uds)»).
3. **Indicaciones clave**: lista con checks (hidratación, entrenamiento, descanso, ajustes según evolución).
4. **Firma** del coach en letra de mano y logo de la marca.

Estilo: fondo azul petróleo muy oscuro, acentos verde menta, tarjetas blancas con texto oscuro, todo en una sola imagen
vertical de alta resolución.

## Decisiones (Claude, 18 dic 2026; Marcos puede cambiarlas)
- **Marca**: escribir «Coach Marcos Feliz» (con z) y **no** poner «El Prototipo»; esa marca quedó atrás. La referencia
  trae «Marcos Félix» y «EL PROTOTIPO»: no copiarlos. Usar el logo de Come Feliz o solo la firma.
- **Colores**: fondo oscuro como la referencia, con los verdes de la app; letras de la app (Source Serif 4 para títulos,
  IBM Plex Sans para el resto). La línea manuscrita de «Personalizado» y la firma pueden usar una letra de mano con licencia.
- **Fotos Antes/Después**: salen solo si la persona tiene fotos de progreso en la app y marca «Incluir mis fotos». Por
  defecto, apagado (son fotos del cuerpo y la imagen se comparte por WhatsApp). Sin fotos, la cabecera se reacomoda.
- **Datos personales**: nombre, edad, estatura y peso salen como en la referencia, porque es la dieta de esa persona.
  Nada de salud (condiciones, medicinas) en la imagen.
- **Fotos de platos**: usar `assets/food-photos` cuando el alimento tenga foto aprobada; si no, un icono o ilustración
  del grupo de alimento. Nunca fotos de internet sin derechos. Antes de usar cualquier imagen, seguir `assets/AGENTS.md`.
- **Agrupación de días**: sale del plan `v:2` (`src/lib/planContent.ts`). Los días con el mismo menú van en una columna;
  máximo 3 columnas por imagen. Con más de 3 menús distintos, se genera una segunda imagen.

## Cómo se construye
- Un componente `DietSheet` en React Native que pinta la hoja a partir del plan (o del diario del día), fuera de
  pantalla, y se captura con `react-native-view-shot` como PNG. Se comparte o guarda con `expo-sharing`. Un solo PNG.
- Textos en `es.ts` y `en.ts` (la imagen sale en el idioma de la app). Números con `formatNumber`.
- Salida de 1080 px de ancho como mínimo, vertical, cerca de la proporción de la referencia (casi cuadrada) o 4:5.

## Criterios de aceptación
- Botón «Descargar mi dieta» en «Mi plan» y en «Mis macros de hoy».
- Mismo orden que la referencia: cabecera, tabla de 4 comidas × hasta 3 grupos de días, indicaciones, firma.
- Cada alimento lleva su cantidad. Ningún texto se corta, ni con nombres largos (probar con «Yautía o ñame hervido 150 g»).
- Sin «El Prototipo» y con «Feliz» bien escrito.
- Fotos Antes/Después apagadas por defecto.
- Pruebas: un test del componente con un plan de 3 grupos de días y otro con 5 menús distintos (2 imágenes).
- Marcos aprueba una muestra en la sala antes de unirlo.

## Avance
- [x] Imagen de referencia recibida (18 dic 2026)
- [ ] Componente `DietSheet` y botón de descarga
- [ ] Muestra aprobada por Marcos
