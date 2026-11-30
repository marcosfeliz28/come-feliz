# Resolución del QA independiente de G

El informe `QA-PRODUCTO-INDEPENDIENTE.md` conserva el hallazgo histórico sobre el primer HTML fijo de 390 px.

Ese hallazgo quedó resuelto: G1 activa una composición propia con `size=320`, conserva el contenido funcional a 16 px o más y produce claro/oscuro de 640 × 1400 (320 × 700 @2x). La variante ya no recorta chip, cifras ni barras; la navegación refluye dentro de sus cinco celdas.

Los cuatro finales vigentes de G1 y sus SHA están en `SHA256-G.txt`. Esta resolución solo acredita archivos y render local; no acredita app ni teléfono.
