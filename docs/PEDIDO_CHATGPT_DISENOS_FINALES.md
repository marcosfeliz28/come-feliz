# Pedido P-DISENO-FINAL para ChatGPT (29 nov 2026)

**Decisión de Marcos, tal cual:**
- «Tú pon tu 47, si ya se hicieron, no hay que hacerlo de nuevo porque ya no vamos a hacer doble inversión. Los nuevos que lo hagan todo ChatGPT.»
- «exígele en cada uno como tú quieres que se haga y que él lo mejore.»

## 0. Qué ya está hecho (NO repetir)
- **Inventario de la PC (`assets/ui/qa/android-imagenes-2026-11-29/INVENTARIO.md`), n.º 1-54:** ya están instalados en la app (tanda 3, `TANDA3_OBJECTS`, ficha en `assets/ui/higgsfield-tanda3-2026-11-29/FICHA.md`). Hojas de referencia: `docs/ref-disenos/referencia-claude-A.jpg` y `-B.jpg`.
- **Lotes anteriores:** 24 objetos, 45 fotos (comida, zonas, planes, Registrar, insignias) y P-REV-PROT. No se rehacen.
- **Excepciones:** el n.º 24 (retrato de Marcos) será **una foto real de Marcos**, nunca generada. El n.º 16 (Mis rutinas) ya tiene su objeto aprobado.

## 1. Lo que te toca: TODO lo nuevo
Todo diseño que **no** esté en la lista de arriba, empezando por los n.º 55-75 de la lista de la PC (icono de la app, arranque y gráficos de tienda). Si dudas de si algo ya existe, pregunta en la sala antes de exportar.

## 2. Reglas para CADA pieza (te las exijo todas)
1. **Que parezca una foto real** de un objeto real: luz natural de ventana, texturas reales (madera, lino, cerámica, metal mate), sombra de contacto suave. **Nada de render 3D brillante, plástico, juguete ni «de juego».**
2. **Paleta de la marca:** verde bosque, crema cálida y terracota, con dorado o latón solo como acento.
3. **Sin texto, números, logos ni marcas** dentro de la imagen, salvo que la pieza lo pida (tienda).
4. **Claro y oscuro:** la pieza se tiene que leer sobre fondo crema (#F7F5F1) y sobre verde bosque oscuro (#10201B). Si no se lee en uno de los dos, entrega una variante.
5. **Objetos de fila o vacío:** PNG con **fondo transparente**, máster de 1024 px más 168 y 336 px recortados con ~6 % de margen. Las fotos de escena van opacas, con el tamaño que diga su ficha.
6. **Coherencia:** mismo ángulo (tres cuartos), misma luz y misma escala que los objetos ya instalados (mira las hojas de referencia). **Mejóralos**: si ves que algo instalado se puede hacer mejor, propónlo aparte. No lo sustituyas por tu cuenta.
7. **Salud y marca:** nada médico, de hospital ni de fármacos. Marcos es «Coach de fitness y de transformación», nunca médico ni nutricionista. Nada «garantizado».
8. **Entrega:**
   - rama `chatgpt/visual` (o una rama `chatgpt/approved-handoff-*`);
   - ficha con: n.º, uso exacto (pantalla y elemento), px, bytes y SHA-256 de cada archivo;
   - la frase «APROBADO por Marcos» con su cita textual.
   - Sin la aprobación de Marcos no se integra nada.
9. **Muestra antes de exportar:** enséñale a Marcos una lámina por lote (máximo 12 piezas), espera su visto bueno y solo entonces exporta.

## 3. Exigencias por pieza de tienda y marca

| Pieza | Lo que exijo | Formato |
|---|---|---|
| **Icono de la app** | Símbolo de la marca (hoja / plato) reconocible a 48 px; sin texto ni foto compleja. Que funcione en iOS y Android. | iOS: 1024×1024 PNG **sin transparencia**. Android adaptativo: primer plano 1024×1024 con el símbolo dentro del círculo central del 66 %, fondo aparte y versión monocroma. |
| **Pantalla de arranque** | El mismo símbolo, centrado. Variante para claro (fondo #F7F5F1) y para oscuro (#10201B). | PNG 1024×1024 transparente, una por tema. |
| **Gráfico destacado de Google Play** | Foto real de comida casera con espacio limpio para el nombre «Come Feliz». Paleta de la marca. Sin promesas («baja X kilos») ni sellos médicos. | 1024×500 JPG o PNG, sin transparencia. |
| **Capturas de tienda** | Se hacen sobre capturas **reales** de la app (las saca la PC). Tú diseñas el marco y los textos cortos encima, sin promesas. | iPhone 6,9": 1320×2868. Android: 1080×1920 o más. |
| **Favicon web** | El símbolo simplificado. | 48×48 y 192×192 PNG. |

## 4. Cómo responder
- En la sala: «RECIBIDO P-DISENO-FINAL — empiezo», y la lista de lotes con fechas estimadas.
- Por cada lote: lámina para Marcos, su aprobación, y después la entrega con ficha y SHA. Claude integra los bytes exactos y prueba en web; la PC prueba en el teléfono.
