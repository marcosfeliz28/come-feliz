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
