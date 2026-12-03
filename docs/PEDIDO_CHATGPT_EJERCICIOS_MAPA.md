# Pedido a ChatGPT SW-15: sección Ejercicios con inicio, mapa corporal y subdivisiones

Marcos (1 dic 2026) mandó 7 capturas de otra app de gimnasio como **referencia de estructura**:
«lo que a mí me interesaba era que se viera así… con todos esos lujos de detalle y esos segmentos
uno entrando hacia el otro, y viceversa. Este desglose, esas áreas, subdivisiones en español e inglés».

**Regla:** se copia solo la ESTRUCTURA (cómo se navega). No se copian el nombre, el arte, los
textos, los iconos ni los colores de esa app. Se usa nuestro estilo (Come Feliz) y nuestras imágenes.
RepDB nunca entra en las builds de tienda (`metro.store-stubs.js`) ni se manda a una IA.

## Estructura que quiere (lo que se ve en las capturas)
1. **Inicio de Ejercicios** (`src/app/(tabs)/training.tsx`): una cuadrícula de botones grandes
   (Rutinas, Ejercicios, Historial, Mapa corporal, Progreso/Medidor, Herramientas). Debajo, una
   guía corta en pasos: 1) Rutina: crea una o elige una hecha; 2) Agenda: ponla en tu semana;
   3) Registra: toca el día para anotar tu entrenamiento; 4) Historial: mira tu progreso.
   Cada paso lleva a su pantalla.
2. **Rutinas** (`routines.tsx`): un selector «Mías / Todas», un filtro por tipo (pesas, cardio,
   estiramiento, pliometría) y «+» para crear. Cada fila lleva el nombre y debajo el tipo, el lugar y el nivel.
3. **Ejercicios** (`exercises.tsx`): un buscador, un filtro por tipo y una lista con miniatura a la
   izquierda, el nombre y una flecha. Arriba, tres modos: Favoritos ★ / Mapa corporal / Buscar.
4. **Mapa corporal** (nuevo, o dentro de exercises): pestañas Pesas / Cardio / Estiramiento / Pliometría.
   - La figura de FRENTE con líneas a cada músculo: cuello, deltoide frontal, pectoral, bíceps,
     antebrazo, oblicuos, abdomen, cuádriceps, tibial, sóleo.
   - La figura de ESPALDA: trapecio, deltoide lateral, deltoide posterior, tríceps, dorsal, zona lumbar,
     glúteos, abductores, aductores, isquiotibiales y pantorrillas.
   - Cada músculo se toca y abre la lista de ejercicios de ese músculo.
   - **Usa los mapas musculares de SW-1** (lámina de anatomía, sin short, aprobados por Marcos), no los de la referencia.
5. **Lista por músculo**: una cabecera con el nombre del músculo y un filtro. Arriba van los ejercicios
   principales y, en otro estilo (cursiva o atenuado), los secundarios que también trabajan ese músculo.
6. **Historial**: Fechas / Músculos, con un selector de año, compartir, editar y «+».
7. **Ida y vuelta**: se navega de la rutina al ejercicio, del ejercicio al músculo y del músculo a sus
   ejercicios, en ambos sentidos. Siempre con un botón «Atrás» y el título visible.
8. **Bilingüe:** todo en español e inglés (i18n es/en), incluidos los nombres de los músculos.
   Ojo: ya existe un mapa de zonas (`zoneDetailEditorial.tsx`). Reúsalo y no dupliques los datos.

## Cómo entregar
- Rama `chatgpt/sw-15-ejercicios-mapa`. Pruebas en verde (tsc, eslint --max-warnings=0, jest, verify:store).
- **Antes de programar, enséñale a Marcos 2 maquetas** del inicio y del mapa corporal en nuestro estilo, y que apruebe una.
- Si los mapas de SW-1 aún no están aprobados, hazlos primero (SW-1 y SW-15 van juntos).
- Encaja con SW-14 (modo sencillo/avanzado). En Sencillo: inicio, Rutinas, Mapa y Lista. En Avanzado se suman los filtros, el Historial por músculos y las herramientas.
- No digas que probaste Android/iOS si no lo hiciste. Una línea en la sala al terminar.

## Añadido 1 dic, 16:40 UTC — «Mejora la calidad de todo eso» (Marcos, con 3 capturas)
Capturas de Marcos en modo oscuro: Planes, el filtro de Ejercicios y la lista de 609 ejercicios.
Va junto con SW-14, SW-15 y SW-16 en una sola mejora de calidad:
- **Planes:** 4 filas «No disponible» (glúteos, dieta, rutina del mes, Mi plan). Se juntan en un bloque
  «Próximamente» (pendiente de que Marcos elija en SW-14b). Arriba quedan solo las 2 ofertas reales, con más aire y la tarjeta más clara.
  El icono del short de glúteos desentona con los demás: hay que unificarlo.
- **Lista de ejercicios** (`exercises.tsx`):
  - 609 filas seguidas con tarjetas pesadas: pasa a filas planas con separador y miniatura de 48–56 px, sin caja.
  - Los chips Zona/Equipo en dos filas son confusos: van en una barra compacta, con «Filtro ›» que abre un panel.
  - Agrupa por letra o por músculo, como en la referencia de SW-15.
  - El engrane flotante tapa el texto (se ve sobre «Españ…» y sobre la primera fila): ponlo en la cabecera, no flotando.
- **Miniaturas:** confirma si vienen de RepDB. RepDB NO va en builds de tienda (`metro.store-stubs.js`):
  la versión de tienda necesita sus propias imágenes o un estado sin imagen digno. Indica en la ENTREGA cuál ves en cada build.
- En modo oscuro, revisa el contraste de los subtítulos («Sin equipo · Intermedio») y que las miniaturas claras no deslumbren.

## Añadido 3 dic — Marcos reenvía la referencia y pide hacerlo esta noche (ChatGPT)
Estado: **SW-15 NO está implementado todavía**. Claude solo escribió este pedido; el trabajo es de ChatGPT.
1. **Ficha de ejercicio** (nueva en la referencia; dentro de `exercise.tsx`): flechas ‹ › para ir al anterior y al siguiente de la lista; dificultad en cuadritos; etiquetas (compuesto, peso libre); 2 imágenes, posición inicial y final; pasos numerados; Consejos y Respiración; botones ★ favorito y «Registrar» (Log). En español e inglés.
2. **Auditoría de imágenes de ejercicios:** recorre TODOS los ejercicios del software y lista en un CSV los que tienen imagen de baja calidad o ninguna (pixelada, pequeña, de RepDB). Columnas: id, nombre, origen, ancho×alto, problema.
3. **Imágenes de calidad para los que faltan:** genéralas en un solo estilo propio (el de Come Feliz, sin copiar el arte de la referencia), 2 por ejercicio (inicio y fin), WebP, con SHA256SUMS y ENTREGA.md. RepDB nunca entra en las builds de tienda.
4. Antes de generar todo, Marcos aprueba una muestra de 3 ejercicios. Después, el lote completo.
Entrega: rama `chatgpt/sw-15-ejercicios-mapa`, un bundle verificable como el de 3e18fbd0 y una línea en la sala.
