# Entrenar V2.2 — Pecho, seis miniaturas candidatas

Revisión visual de la lista de **Pectorales**. [Claro, seis ejercicios @2×](entrenar-v2_2-revision-6-light@2x.png) · [Oscuro, seis ejercicios @2×](entrenar-v2_2-revision-6-dark@2x.png). La interfaz permanece editable en [HTML](entrenar-lista-v2_2.html), [CSS](entrenar-lista-v2_2.css) y [JS](entrenar-lista-v2_2.js); cada foto original y WebP está separado en `media/`. El [manifiesto](manifest-v2_2.json) registra ID, nombres ES/EN, equipo, dimensiones, bytes, referencia y SHA-256.

## Identidad y procedencia

La ruta comprobada en la rama de Claude `e652cd9` es `/workout` → tarjeta `chest` → detalle `pectorals` → seis `ExerciseTile` de `src/data/own-exercises.json` → `/workout-exercise?id=<ID>`. Se corrigió el ID `pushup` de la maqueta V2 a `flexion-en-el-piso` de esta ruta. `pushup` sigue siendo otra clave de la guía de videos, no un séptimo ejercicio de esta lista. Los stills exactos de los seis IDs son figuras técnicas de baja resolución: sirvieron para cotejar el movimiento, no se reutilizaron como fotos. Los pósteres de los videos 25 y 41 no se sustituyeron silenciosamente: sus variantes no son el mismo gesto/superficie.

| ID real | Nombre ES / EN | Equipo | Foto |
| --- | --- | --- | --- |
| `flexion-en-el-piso` | Flexión en el piso / Push-up | ninguno | PNG aprobado `18-flexion-hero.png` reutilizado sin modificación |
| `flexion-inclinada` | Flexión inclinada / Incline push-up | ninguno | ChatGPT Imagen, fotografía nueva |
| `press-de-pecho-en-el-piso` | Press de pecho en el piso / Dumbbell floor press | mancuerna | ChatGPT Imagen, segunda toma; primera rechazada por solape de agarres |
| `press-de-pecho-en-maquina` | Press de pecho en máquina / Machine chest press | maquina | ChatGPT Imagen, fotografía nueva |
| `press-plano-con-barra` | Press plano con barra / Barbell bench press | barra | ChatGPT Imagen, fotografía nueva |
| `apertura-en-maquina` | Apertura de pecho en máquina / Machine chest fly | maquina | ChatGPT Imagen, fotografía nueva |

Las nuevas fotos se generaron con prompts de texto: la herramienta no aceptó rutas locales Windows como referencia. Los originales exactos se compararon **después** con el catálogo y los stills. No declarar que estos PNG son fotogramas de los videos. Cinco fotos nuevas finales, una reutilizada; seis WebP RGB de 768 px de lado largo suman **379.062 B**. Los PNG son archivo HD. La primera toma rechazada del press en piso está aislada en `media/rechazadas/`, fuera del manifiesto y del HTML. Coste externo confirmado: **0 créditos**; no se consultó un saldo de terceros.

## QA y estado

`render-v2_2.py` abrió las seis imágenes en Chrome local a 320 × 700 y 390 × 844, claro/oscuro, capturó scroll completo por segmentos @2×, comprobó fuentes, desborde de texto y pestañas; también EN 320, foco con Enter y movimiento reducido. Las hojas de revisión despliegan toda la lista sin barra solo para comparar fotografías. Los botones son un espécimen: al pulsar muestran aviso; no navegan a la ficha real. Texto funcional 16–17 px, filas 110/121 px, fotos 90/104 px con `object-fit: contain`.

Triple pase sobre los hashes finales: autor — procedencia, catálogo y exportación, **PASS archivo/web**; revisor editorial independiente — seis fotos, anatomía, equipo y material, **PASS como candidatos** tras corregir el press en piso; revisor independiente de producto — 320/390, claro/oscuro, ES/EN, scroll, decodificación y legibilidad, **PASS como candidatos** tras recaptura del press. Dictámenes basados en archivos y capturas web, sin aval técnico del coach, sin prueba de app ni teléfono. La inspección de la primera foto rechazada no se heredó: ambos revisores repitieron el pase del WebP nuevo SHA `d3c4010ad8a2d6345535e62431f8fd187e7a8476aa65b5296b53a1a792254a1e`.

**Estado:** seis candidatos para revisión de Marcos, no aprobados ni enviados a integración. Claude debe conectar solo si Marcos aprueba estos IDs exactos, conservar el atlas/V2.1 intactos y entonces verificar técnica, ruta real, ES/EN, tema, tamaño, foco, Atrás y teléfono. No se modificó `src`, videos, atlas, permisos o publicación.
