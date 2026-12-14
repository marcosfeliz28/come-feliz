# Come Feliz Web · Fase 1 · 4.1
Maquetas estáticas en español para revisión de las instrucciones 2 a 5. La entrega no activa navegación, correo ni envíos. Solo continuidad A. [Decisiones de Marcos y criterios de Fable](https://github.com/marcosfeliz28/come-feliz/blob/b89b0a74212212122e066a69446daaba0365003b/docs/web-comefeliz/CONTRAAUDITORIA-FASE1-FABLE.md).

## 2 · Qué ocurre con cada acción

| Botón o ubicación | Texto visible | Qué ocurre en la futura web |
|---|---|---|
| Marca | Come Feliz | Regresa al inicio de la portada en un toque. |
| Idioma | EN / ES | Cambia de idioma conservando la sección y, si procede, el servicio. |
| Navegación | Menú / Cerrar | Abre o cierra el menú superior. Al cerrar devuelve el foco al botón. |
| Entradas del menú | Portada · La app · Planes | Llevan al inicio, al bloque de herramientas o a la lista completa de servicios. |
| Principal y cierre de portada | Ver planes → | Muestra Planes desde el encabezado, sin preselección. |
| Retorno de Planes | ‹ Portada | Vuelve a portada en un toque. |
| Plan con coach | Consultar por correo ↗ | [Abrir borrador para Plan con coach](mailto:soporte@comefeliz.app?subject=Consulta%20sobre%20Plan%20con%20coach&body=Hola%2C%20quisiera%20recibir%20informaci%C3%B3n%20sobre%20Plan%20con%20coach.%20Gracias.) |
| Plan glúteos | Consultar por correo ↗ | [Abrir borrador para Plan glúteos](mailto:soporte@comefeliz.app?subject=Consulta%20sobre%20Plan%20gl%C3%BAteos&body=Hola%2C%20quisiera%20recibir%20informaci%C3%B3n%20sobre%20Plan%20gl%C3%BAteos.%20Gracias.) |
| Solo rutina | Consultar por correo ↗ | [Abrir borrador para Solo rutina](mailto:soporte@comefeliz.app?subject=Consulta%20sobre%20Solo%20rutina&body=Hola%2C%20quisiera%20recibir%20informaci%C3%B3n%20sobre%20Solo%20rutina.%20Gracias.) |
| Guía de alimentación | Consultar por correo ↗ | [Abrir borrador para Guía de alimentación](mailto:soporte@comefeliz.app?subject=Consulta%20sobre%20Gu%C3%ADa%20de%20alimentaci%C3%B3n&body=Hola%2C%20quisiera%20recibir%20informaci%C3%B3n%20sobre%20Gu%C3%ADa%20de%20alimentaci%C3%B3n.%20Gracias.) |
| Reto de 21 días | Consultar por correo ↗ | [Abrir borrador para Reto de 21 días](mailto:soporte@comefeliz.app?subject=Consulta%20sobre%20Reto%20de%2021%20d%C3%ADas&body=Hola%2C%20quisiera%20recibir%20informaci%C3%B3n%20sobre%20Reto%20de%2021%20d%C3%ADas.%20Gracias.) |

**Dos toques** desde portada por la ruta principal. Ver planes → Consultar por correo en la fila elegida. Por Menú → Planes → Consultar por correo son tres. El desplazamiento vertical no exige abrir fichas. El recuento termina al solicitar el borrador. La selección de cliente y el envío manual dependen del usuario.

El nombre accesible de cada acción incluye el servicio. Destino visible y seleccionable **soporte@comefeliz.app**. Asunto «Consulta sobre [nombre del plan]» y cuerpo «Hola, quisiera recibir información sobre [nombre del plan]. Gracias.». Si no hay cliente configurado, la dirección y el nombre siguen visibles para copiar. Sin confirmar envíos. «En pruebas» es informativo. Los cinco huecos son anotaciones internas que Marcos debe resolver antes de publicar.

## 3 · Portada y Planes

| Ancho | Portada | Planes | Ver planes, intervalo vertical |
|---|---|---|---|
| 390 px | [Portada](03-portada-390.svg) | [Planes](03-planes-390.svg) | 305–357 px |
| 320 px | [Portada](03-portada-320.svg) | [Planes](03-planes-320.svg) | 282–334 px |
| 1440 px | [Portada](03-portada-1440.svg) | [Planes](03-planes-1440.svg) | 586–638 px |

![Portada de 390 px](03-portada-390.svg)

![Planes de 390 px](03-planes-390.svg)

Cada servicio tiene el mismo tamaño, acción y peso. El orden no indica preferencia. Guía de alimentación es orientación general no clínica. La rutina gratuita pertenece a la app y se distingue de la consulta por Solo rutina.

Revisión de las seis láminas a tamaño nativo con IBM Plex Sans regular y negrita. Mínimo 14 px, sin colisiones entre textos ni desborde de los lienzos. Los botones principales miden 52 px de alto. A 1440 px se ocupan ambos lados con contenido y los huecos entre columnas son menores de 480 px. En móvil la acción antecede al diario para entrar en pantalla incluso a 320 × 568. En 390 × 844 el estado termina antes de y=400 y la pieza completa antes de y=770. Estas comprobaciones son de composición fija. Quedan pendientes la adaptación continua en navegador, los lectores de pantalla y la apertura del correo en Android e iPhone.

## 4 · Diario en versión plana

[Datos del alimento](https://github.com/marcosfeliz28/come-feliz/blob/b89b0a74212212122e066a69446daaba0365003b/src/data/foods-latam.ts) · [Colores de la app](https://github.com/marcosfeliz28/come-feliz/blob/b89b0a74212212122e066a69446daaba0365003b/src/theme/index.ts). El diario de desayuno usa un marco neutro sin rasgos comerciales. Una única capa crema opaca amplía la fila de Mangú. El ID visible do-mangu identifica todas las cifras de la fila. Valores aproximados por receta, sin representar una recomendación.

| Dato | ID | Base y cálculo | Texto mostrado |
|---|---|---|---|
| Porción | do-mangu | servings, primera medida | 1 taza · 230 g |
| Proteínas | do-mangu | 1 g por 100 g × 2,3 | 2,3 g |
| Carbohidratos | do-mangu | 27 g por 100 g × 2,3 | 62,1 g |
| Grasas | do-mangu | 5,2 g por 100 g × 2,3 = 11,96 g | 12,0 g |

Equivalente textual de la pieza: «Vista ilustrativa del diario. Una taza de mangú de 230 g aporta aproximadamente 2,3 g de proteínas, 62,1 g de carbohidratos y 12,0 g de grasas». El marco y la sombra son decorativos. Las marcas de color jamás codifican cantidad. Sobre crema, proteína #2E6A4F, carbohidratos #C0582F y grasas #A87B0C, con nombres y cifras en tinta oscura.

Sin producción 3D ni gasto de medios. Cuando Claude PC entregue capturas limpias de QA, validar idioma, porción, valores y ausencia de datos personales antes de sustituir el interior. Mantener «Vista ilustrativa» mientras haya elementos simulados. No presentar la maqueta como captura.

## 5 · Primera pantalla

**Descriptor fijo de categoría y apoyo:** «App de nutrición y entrenamiento con coach opcional.» Es una única frase, en dos líneas para lectura móvil. El estado «La app está en pruebas» acompaña a la acción. No es otro botón.

**Titular de control:** «Come lo tuyo. Cuenta lo que importa.» Sigue abierto hasta la comparativa de la instrucción 7. IBM Plex Sans provisional también en titular. La marca se indica por nombre, sin redibujar el símbolo aprobado.

Los cuatro elementos de contenido son descriptor, titular, demostración del diario y Ver planes. En escritorio el diario acompaña al texto a la derecha. En móvil se prioriza el acceso a Planes. Fondo #10201B, superficie #192C25, crema #F7F5F1, brasa #E2734F en oscuro y terracota #B74426 en claro. La tabla integral de contrastes corresponde a la lámina A de la instrucción 1.
