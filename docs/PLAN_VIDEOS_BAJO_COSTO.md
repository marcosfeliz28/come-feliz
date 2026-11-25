# Plan: videos de ejercicios gastando lo menos posible

Pedido del dueño (25 nov 2026): «Esos videos que faltan, cuando lo hizo ChatGPT, gastó mucho token de esa aplicación.
Hagan un levantamiento cómo pueden hacer los videos y que se gaste lo menos token posible.»

## Primero: qué existe ya
- Según `assets/ui/h4/criterios-video-h4.md`, ya existen **122 videos (61 movimientos × 2 variantes)**. No hay que
  generarlos otra vez. Lo que falta es la **lista que dice a qué ejercicio de la app va cada video**: eso es texto,
  casi no gasta créditos. Claude prepara un borrador y Marcos lo aprueba.
- 8 ejercicios ya muestran el video de Marcos (commit ec57f6e).

## Para videos nuevos: de más barato a más caro
1. **Reusar antes de crear.** Un mismo movimiento sirve para varias entradas (por ejemplo, la sentadilla con y sin
   peso usa el mismo movimiento). Antes de generar, revisar la lista y la matriz `assets/ui/h4/matriz-atlas-catalogo.md`.
2. **Un solo cuerpo 3D, muchas animaciones (lo más barato a la larga y va con «todo 3D»).** Se hace UNA vez el modelo
   3D de alta calidad (el del atlas, musculoso y masculino) y se le aplican animaciones de movimiento. Cada ejercicio es
   una animación del mismo modelo, no un video nuevo: se renderiza o se muestra en 3D dentro de la app (GLB en el visor
   que ya existe). Pendiente de verificar: licencia de uso comercial de la biblioteca de animaciones que se use.
3. **Si hay que generar video con IA (Higgsfield u otro):**
   - partir de una imagen fija ya aprobada (imagen → video), no de texto solo: menos intentos fallidos;
   - clips cortos que se repiten en bucle (unos pocos segundos), sin sonido;
   - resolución de prueba baja para aprobar el movimiento; la versión final solo cuando el movimiento esté aprobado;
   - una variante por movimiento, no dos, salvo que Marcos pida la segunda;
   - en lotes, con el mismo estilo y la misma cámara, para no repetir pruebas;
   - nunca regenerar por detalles que se arreglan sin IA (recortar, acelerar, poner portada).
4. **Antes de cada lote:** escribir en la sala cuántos videos, con qué herramienta y el costo estimado en créditos;
   empezar con uno de prueba.

## Quién hace qué
- ChatGPT: decide la herramienta y hace los videos o animaciones (todo lo visual es suyo).
- Claude: borrador de la lista video → ejercicio, conexión en la app, pruebas.
- Marcos: aprueba la técnica de cada movimiento y la lista.
