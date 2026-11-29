# Iconos premium de «Añadir comida» · entrega visual final

Lote completo de once piezas en la dirección 2.5D/3D aprobada para Come Feliz. Los objetos conservan titanio satinado, esmalte verde bosque, crema y terracota, con luz neutra de estudio, relieve contenido y transparencia real.

## Alcance

- Objetos 3D RGBA para `registrar-voz`, `registrar-foto-ia`, `registrar-escanear` y `registrar-arma-tu-plato`.
- Glifos SVG editables para `registrar-arma-tu-plato`, `registrar-foto-para-despues`, `registrar-favoritos`, `registrar-comidas-guardadas`, `registrar-copiar-dia`, `registrar-crear-alimento`, `registrar-crear-receta` y `registrar-buscar`.
- Originales 1254 × 1254 y exportaciones PNG para las cajas móviles requeridas.
- Matriz de hashes y dimensiones en `manifest-final.json`.
- Comparación real sobre los dos fondos en `qa-registrar-iconos-claro-oscuro.png`.
- Una `FICHA-FINAL.md` por ID.

## Aprobación

Marcos aprobó la dirección y las once piezas mostradas en dos grupos con «ME GUSTARON TODAS!» y «PERFECTO». La aprobación es visual; Claude todavía debe integrar los bytes exactos y probar la ruta real.

## Contrato de integración

1. No incrustar texto dentro de las imágenes. El texto ES/EN y el nombre accesible siguen en React Native.
2. Marcar las imágenes como decorativas y conservar blancos táctiles de al menos 48 dp.
3. Usar 56/112/168 para las cuatro piezas grandes y SVG a 20–24 para los accesos pequeños.
4. Mantener acciones, orden y condiciones existentes en `/add`.
5. Recapturar 320/390, ES/EN, claro/oscuro y letra grande; la lista debe comenzar dentro de 320 × 700.

## Límites comprobados

- Archivo y render estático: comprobados.
- Fondos claro/oscuro: comprobados en la lámina QA.
- App, teléfono, lector de pantalla, foco, interacción y reflujo final: no comprobados; corresponden a Claude tras integrar.

## Reflujo de la maqueta editable

La maqueta de contexto se recapturó en ES/EN, 320/390, claro/oscuro y letra ampliada. Las acciones secundarias ahora usan una cuadrícula que envuelve el contenido: no hay recorte horizontal y el inicio de la lista permanece visible en la vista normal de 320 × 700. En letra ampliada la página crece verticalmente y requiere desplazamiento, sin ocultar ni truncar controles. Esta comprobación es web estática local, no React Native ni teléfono.

Auditoría editorial independiente de los once bytes finales: PASS. Confirmó lectura a 48/56 px, coherencia de materiales y ausencia de halo visible sobre ambos fondos. El relieve interior de `registrar-crear-receta` pierde detalle fino a 48 px, pero el libro y el SVG simplificado conservan la semántica. Mantener el alfa al integrar.

Reauditoría independiente de producto tras corregir el reflujo: PASS web estático. Las fuentes oficiales cargan, texto funcional parte de 16 px, controles miden al menos 48 px, el placeholder supera 4.5:1, `registrar-crear-alimento.svg` conserva libreta y lápiz en oscuro y no hay desborde lateral. El inicio de la lista queda aproximadamente en y=571 normal y y=680 con letra grande a 320 px. React Native, lector de pantalla y teléfono siguen sin prueba.
