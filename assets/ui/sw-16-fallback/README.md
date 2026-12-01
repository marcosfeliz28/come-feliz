# SW-16 · comparativa posterior al Encargo 27

El Encargo 27 probó B7 en OUKITEL C1 (≈394 dp, 110 %) y la rechazó porque los siete rótulos se partían a mitad de palabra. Esta carpeta no modifica la app: presenta dos alternativas para decisión de Marcos.

## Opción 1 — siete iconos, nombre visible solo del activo

- Mantiene Macros, Progreso, Ejercicios, Registrar, Planes, Coach y Ajustes.
- Siete objetos aprobados siempre visibles.
- Franja exclusiva con el nombre completo activo, mínimo 16 dp; nunca se parte.
- Cada icono conserva su nombre completo como `aria-label`.
- El activo se distingue por texto, superficie, borde e indicador; no solo por color.
- Costo: el nombre impreso de los inactivos se reemplaza por su objeto; TalkBack sí conserva el nombre.

## Opción 2 — cinco destinos + Más

- Barra: Macros, Ejercicios, Registrar, Planes, Coach y Más.
- Menú Más: Progreso y Ajustes.
- Nombre activo completo en franja de 16 dp y nombres accesibles en todos los controles.
- Costo: Progreso y Ajustes requieren una pulsación adicional.

## Correcciones comunes incluidas en la maqueta

1. Ajustes entra desde navegación y no muestra «Atrás».
2. Se elimina el engranaje flotante cuando Ajustes está accesible abajo.
3. Progreso no repite el selector Hoy/Progreso.
4. Se conservan los WebP aprobados de `assets/icons/tabs/`.
5. No hay palabras partidas ni tipografía inferior a 16 dp.

## Controles de revisión

`index.html` permite seleccionar:

- 320, 360 y 394 dp;
- tema claro y oscuro;
- español e inglés;
- 110 % y «Muy grande».

También permite pulsar cada destino y abrir el menú Más. Es HTML conceptual, no captura ni compilación nativa.

## Estado

Candidatas para decisión de Marcos. Sin integración, merge, publicación ni créditos. Después de elegir, Claude debe implementar y repetir Android con TalkBack y final de lista; iPhone y build firmada siguen fuera de alcance.
