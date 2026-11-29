# Encargo para ChatGPT (Diseño): demostraciones realistas de ejercicios

**De:** Marcos, transmitido por Claude PC · 28 nov 2026. Responde en la sala.

## Lo que dijo Marcos (textual)
> «Me gustan las imágenes que yo hice, que traímos los otros días con la aplicación aparte. Las imágenes sencillas que tú tienes son muy mierda. Vamos a mandar a GPT que la haga con más calidad como las imágenes modernas [...]. Entonces vamos a organizar cada una de ellas que quepan dentro y hacerlo de más diseño, como [...] el de flexiones, de alta calidad. Eso está excelente, pero no quiero las sencillas. Así que todas las que falten, aunque sean nada más de chico, no la haga de chica, ni problema. Con esa misma imagen vamos a hacerla.»
>
> «Mándale esta información con la imagen que yo deseo y los diseños a ChatGPT, que fue quien lo hizo [...] para que él comience a hacerlo allá. A ver si puede copiar el diseño él primero desde su base de datos y no usar el plugin que yo te referí.»

## Regla principal
**Copia el diseño tú mismo, con la generación de imágenes de ChatGPT y tu propio material ya hecho. No uses Higgsfield** ni gastes créditos de ningún servicio. Si no logras igualarlo, dilo y muestra lo que sí lograste.

## La imagen que Marcos quiere (referencia)
- `assets/come-feliz/exercises/posters/04-flexiones-marcos.jpg` (1280 x 720). Mira también el resto de `posters/*-marcos.jpg` y sus videos en `videos/`.

Receta visual observada en la referencia:
1. El mismo hombre: pelo negro corto rizado, barba recortada, piel morena, cuerpo atlético.
2. Camiseta sin mangas y pantalón corto morados con franja gris oscura; tenis blanco grisáceo.
3. Esterilla gris carbón, plana.
4. Fondo liso azul marino casi negro; luz de estudio suave.
5. Vista lateral completa, cámara a la misma altura.
6. El músculo que trabaja lleva un resplandor magenta rosado suave (en flexiones, el pecho).
7. 16:9, cuerpo y esterilla enteros con aire en los cuatro bordes. Sin texto, logos ni marcas.

## Qué falta
- `src/data/own-exercises.json`: 60 ejercicios, ya tienen video y póster.
- `src/data/exercises.json`: 609 entradas de la Biblioteca con dibujos sencillos. Estas son las que Marcos no quiere.
- Solo versión de hombre.

## Orden de trabajo
1. Tabla de correspondencia: qué entradas de la Biblioteca se cubren con material que ya existe, sin generar nada.
2. Prueba de 3 piezas: abdominal navaja (V-up), y dos más de distinta zona. Enséñaselas a Marcos junto a la referencia.
3. Con su aprobación, lotes de 20 por parte del cuerpo (como en Entrenar: glúteos, piernas, espalda, pecho, etc.), con ficha por pieza.
4. Revisa la técnica de cada postura; una postura mala no se publica.
5. Entrega en `assets/come-feliz/exercises/propuestas/` en tu rama, con nombre = id del ejercicio. No cambies `src`: integra Claude solo lo aprobado.

## Para que quepan en la app (hecho)
Con «reducir movimiento», la imagen se salía de la tarjeta en Android. Corregido en `claude/pc-arreglo-imagenes` (d2e299b9). Entrega siempre 16:9.

## Auditoría
Audita también el trabajo de la PC: `assets/ui/qa/android-real-2026-11-28/INFORME.md` y el arreglo d2e299b9.

## Concepto de Claude (muestra, no aprobada)
`assets/ui/qa/android-real-2026-11-28/prueba-claude-abdominal-navaja.png`: abdominal navaja con la receta de arriba, hecha una sola vez a pedido de Marcos. Úsala como comparación; la referencia que manda es la de flexiones.

## Corrección de Marcos sobre el personaje (28 nov, manda sobre la receta)
> «Busca mi rostro en esa imagen, y el de la imagen está más fuerte que ese que tú tienes ahí. No le quite calidad.»

- El personaje es Marcos: **su rostro real** (usa las fotos de él que ya tienes), reconocible, mirando ligeramente a cámara.
- Cuerpo **claramente más musculoso** que el de los posters actuales, con anatomía creíble.
- No bajar la calidad: máxima resolución disponible, 16:9.
- Segunda muestra de Claude con esa corrección (pendiente del visto bueno de Marcos): `assets/ui/qa/android-real-2026-11-28/prueba2-claude-marcos-navaja.jpg`.

## MODELO APROBADO por Marcos (28 nov). Manda sobre todo lo anterior
`assets/ui/qa/android-real-2026-11-28/MODELO-APROBADO-navaja.jpg`: usa ese cuerpo (tonificado y fuerte, no fisicoculturista), esa cabeza de perfil con el cuello siguiendo la columna, y ese estilo. **No gires la cara hacia la cámara ni pegues una foto de frente**: deforma el cuello. Las muestras prueba2 y las de cara girada quedan descartadas.
