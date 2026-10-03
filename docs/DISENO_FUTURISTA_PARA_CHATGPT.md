# Diseño futurista de Retos y planes (pedido a ChatGPT)

Pedido del dueño (3 de octubre de 2026): llevar la muestra visual de la bienvenida y de Retos y planes a
ChatGPT para que suba la calidad del diseño. Lo que devuelva ChatGPT es una **propuesta**, no un diseño
aprobado. Claude la revisa contra las reglas de abajo y solo la pasa a la app cuando Marcos la aprueba.

Capturas de la muestra actual (versión 6), a 780 × 1688 píxeles:

| # | Archivo | Pantalla |
|---|---|---|
| 1 | `diseno-futurista/1-bienvenida.png` | Bienvenida con los dos caminos |
| 2 | `diseno-futurista/2-retos-y-planes.png` | Retos y planes (pestaña Coach) |
| 3 | `diseno-futurista/3-reto-21-dias.png` | Ficha del Reto de 21 días |
| 4 | `diseno-futurista/4-un-dia-del-reto.png` | Un día del reto (próxima fase) |

## Cómo hacerlo

1. Abre ChatGPT y empieza un chat nuevo.
2. Adjunta las 4 capturas.
3. Copia y pega el **mensaje para ChatGPT** de abajo, completo.
4. Pide **una pantalla por mensaje**: «Empieza por la 1». Cuando termine, «Ahora la 2», y así.
5. Descarga cada imagen que haga y guarda también lo que escriba (colores, letras, animaciones).
6. Mándamelo todo aquí. Si alguna pantalla no te gusta, pídele otra versión antes de mandármela.

Los íconos 3D son un pedido aparte (`docs/ICONOS_3D_PARA_CHATGPT.md`). Puedes hacerlos en el mismo chat
después de las pantallas.

## Mensaje para ChatGPT (copiar y pegar)

> Eres diseñador de apps móviles. Te adjunto 4 capturas de una muestra de la app **Come Feliz**, de
> **Marcos Feliz**, coach de fitness, nutricional y de transformación. La app es internacional, en
> español (también tendrá inglés), y la usan personas de cualquier país.
>
> **Quiero que subas la calidad visual al nivel de una app premium, sin cambiar la idea.** Lo que me
> gusta y se queda:
> - fondo oscuro tipo galaxia, con aire futurista;
> - colores con significado: coral #FF8A63 para comida, violeta #9B6BFF para ejercicio, turquesa
>   #2DD4BF para salud, agua y progreso, y dorado #FFC857 para motivación;
> - en la bienvenida, esferas 3D brillantes con íconos (manzana, pesa, balanza, corazón, trofeo…) que
>   giran alrededor de la carita sonriente de la marca, y la línea de latido del corazón;
> - tarjetas de cristal inclinadas en 3D, el «21» en relieve y el anillo doble del día (comidas por fuera
>   y rutina por dentro).
>
> **Para cada pantalla, entrégame:**
> 1. Una imagen vertical del diseño mejorado, de 1170 × 2532 píxeles, con la misma estructura y los
>    mismos textos.
> 2. La lista de mejoras concretas: tipografía, tamaños, espacios, sombras, luces, profundidad e íconos.
> 3. Los colores exactos en hexadecimal y las tipografías (de Google Fonts, gratis).
> 4. Las animaciones: qué se mueve, cuánto dura y cómo queda todo quieto cuando la persona tiene activado
>    «reducir movimiento».
>
> **Reglas obligatorias:**
> - Usa exactamente los textos de abajo. No inventes productos, precios, cifras, testimonios ni reseñas.
>   No pongas precios: el precio lo muestra la tienda de Apple o Google.
> - La marca se escribe «Marcos Feliz». No lo presentes como médico, nutricionista ni profesional de la
>   salud. No prometas resultados.
> - Sin fotos de personas, caras ni cuerpos, y nada sugerente. Para el ejercicio usa un muñequito simple
>   o íconos deportivos. Sin fotos de «antes y después».
> - Nada de embarazo, fertilidad, posparto, medicinas ni suplementos. La cápsula solo puede salir como
>   ícono general de salud, sin nombre ni marca.
> - Sin emojis y sin logos de otras marcas.
> - Accesibilidad: el texto debe contrastar al menos 4,5 a 1 con su fondo; los botones miden al menos
>   44 × 44 puntos; ningún texto menor de 12 puntos; nada se entiende solo por el color.
> - Se va a programar en React Native (Expo) y debe ir fluido en teléfonos Android sencillos. Vale usar
>   degradados, sombras, desenfoque moderado, animaciones sencillas e imágenes 3D fijas (PNG o WebP). No
>   uses video de fondo, 3D en tiempo real pesado ni muchas partículas.
> - Mantén la barra de abajo: Hoy, Progreso, Registrar (botón +), Coach y Ajustes.
> - Si el texto dentro de tu imagen sale imperfecto, no importa: lo que cuenta es el estilo. Los textos
>   exactos se ponen después en el código.
>
> **Textos de cada pantalla** (lo que va entre corchetes son datos que salen del plan de cada persona):
>
> **1. Bienvenida:** «¡Te damos la bienvenida a Come Feliz!» · «Nutrición, entrenamiento y motivación en
> un solo lugar.» · «por Marcos Feliz» · «¿Qué quieres hacer?» · Opción 1: «Quiero un plan con Marcos»,
> «Reto de 21 días, plan aumento de glúteos y planes a tu medida» · Opción 2: «Quiero llevar mi nutrición
> al día», «Calcula tus calorías y macros, y anota lo que comes» · «Puedes cambiarlo cuando quieras en
> Ajustes.» · Botón «Empezar».
>
> **2. Retos y planes:** «Come Feliz» · «COACH» · «Retos y planes» · «Comida y entrenamiento, guiados por
> Marcos.» · Tarjeta del coach: «Marcos Feliz», «Coach de fitness, nutricional y de transformación» (con
> sus iniciales «MF», sin foto) · Tarjeta 1: «Reto de 21 días», «Tu guía alimenticia y rutina, día por
> día», «30 cupos por reto» · Tarjeta 2: «Plan aumento de glúteos», «Dieta y rutina enfocada en
> glúteos», «Rutina enfocada» · Tarjeta 3: «Plan personalizado», «4, 8, 12 o 16 semanas, hecho por Marcos
> para ti», «Ajuste cada 21 días».
>
> **3. Reto de 21 días:** «21» · «Reto de 21 días» · «Tu guía alimenticia y rutina, día por día» ·
> Selector «Secado» y «Aumento» · «Qué incluye»: «21 días de comidas, con porciones y macros», «La rutina
> de cada día, con instrucciones», «“Lo comí” para anotar una comida de un toque», «Otra versión en cada
> ronda» · «No sustituye a tu médico ni a un nutricionista. Los resultados son individuales: no son una
> promesa.» · «Verás el precio en la tienda antes de pagar.» · Botón «Comprobar los requisitos».
>
> **4. Un día del reto:** «Reto de 21 días · Secado» · «Día 8 de 21» · «Comidas: 1 de 4» · «Rutina:
> pendiente» · «[kcal del día]», «Proteína [g]», «Carbohidratos [g]», «Grasa [g]» · «Desayuno» con «[Comida
> de la plantilla]», «[porciones]», la marca «Anotado» y el botón «Deshacer» · «Almuerzo» con el botón
> «Lo comí» · «Rutina»: «Saltos de tijera», «[series] × [repeticiones]», botón «Hecho» · Botón «Marcar
> el día como cumplido».

## Qué hace Claude cuando vuelva

1. Compara cada pantalla con las reglas de arriba y con las de `CLAUDE.md`, y dice qué se adopta y qué no.
2. Rehace la muestra visual con lo adoptado, para que Marcos la apruebe.
3. Solo entonces la pasa a la app, dentro de la vista previa de Retos y planes, con su versión sin
   movimiento. Lo anota en `docs/AUDITORIA.md`.
