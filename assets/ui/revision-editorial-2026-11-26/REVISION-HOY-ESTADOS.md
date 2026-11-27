# Hoy: vacío, carga y error

Seis composiciones candidatas de la pantalla Hoy, con el [HTML/CSS editable](hoy-estados.html). Las capturas no son imágenes para instalar como interfaz.

| Estado | Claro | Oscuro |
| --- | --- | --- |
| Sin comidas ni movimiento | [PNG](renders/hoy-empty-light.png) | [PNG](renders/hoy-empty-dark.png) |
| Carga | [PNG](renders/hoy-loading-light.png) | [PNG](renders/hoy-loading-dark.png) |
| Error de actualización tras día vacío | [PNG](renders/hoy-error-light.png) | [PNG](renders/hoy-error-dark.png) |

Control a 320 px: [vacío oscuro](renders/hoy-empty-dark-320.png), [error oscuro](renders/hoy-error-dark-320.png). El contenido se desplaza bajo una pestaña fija; el botón de agua queda después del primer pliegue en el ancho 320. Capturas principales: 390 × 844 CSS, exportadas a 780 × 1688. Controles: 320 × 700 CSS, exportados a 640 × 1400.

El estado vacío representa **0 / 2,000 ml**, «+ 250 ml» y «Sin movimiento registrado»; no atribuye ejercicio o comida no guardados. El estado de carga usa esqueletos sin cifras. El error representa una actualización fallida después de un día que ya estaba vacío: propone reintentar y conserva esos valores previos. Se cotejó que `src/app/(tabs)/index.tsx` tiene resumen vacío cuando `entries.length === 0`, esqueleto mientras carga y `ErrorNote` con reintento. En la app actual, `WaterRow` permanece visible durante carga y el error conserva las tarjetas existentes; esta composición de carga con esqueleto de agua es una propuesta que requeriría implementación de Claude después de la aprobación. No se ha integrado.

Se mantienen las fotos principales aprobadas de Hoy que ya fueron cotejadas en [AUDITORIA-HOY-Y-RELEVO-CLAUDE.md](AUDITORIA-HOY-Y-RELEVO-CLAUDE.md). Estas vistas de estado no contienen fotos. El agua a 0 se presenta solo con cifra y barra vacía; no se coloca el vaso aprobado, porque su foto contiene un nivel de agua distinto. El archivo aprobado `assets/water/vaso-agua.webp` en la rama de Claude conserva blob Git `1afed7d3163e596e44f302f210ba9f0dc050e7d9` y no se alteró ni sustituyó. La meta de 2,000 ml es el valor predeterminado del ejemplo, no una meta universal. Cero créditos, cero videos y ningún cambio de lógica. Pendientes: revisión de Marcos y prueba en la app/teléfono por Claude, incluyendo accesibilidad y scroll con texto ampliado.
