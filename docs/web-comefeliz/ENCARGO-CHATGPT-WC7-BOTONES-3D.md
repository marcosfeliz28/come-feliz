# Encargo a ChatGPT (Dot) · WC7 · Botones en 3D para la web de Come Feliz

Pedido de Marcos (15-dic-2026): «quiero botones en 3D». Autorizó pasarlo a ChatGPT. Es solo diseño; **no se publica nada** (sigue vigente la orden de Marcos de no publicar ni tocar el DNS hasta que él apruebe; ver `ESTADO-PUBLICACION.md`).

## BASE EXACTA (corrección de las 15-dic, tras comprobar huellas)
La base es **el archivo R4 que tienes en tu PC** (`Come-Feliz-Fable-R4\prototipo-privado\index.html`), **no** el del repositorio. Comprueba la huella antes de empezar (`sha256sum` / `Get-FileHash`); si no coincide, no es la base y avisa.

| Archivo | SHA-256 completo |
|---|---|
| **BASE · R4 `index.html`** (529 346 bytes) | `bf02a2451c1d7c3eab6704f08b4efea9453662467c2496504f0baf1e5e74ac64` |
| **BASE · R4 `README.md`** (4 790 bytes) | `05db501bef0bda7a7746d358c29d6faf547734dd52fc84972a37d55668a0d243` |
| Imagen del iPhone con el salmón dentro de la base (WebP 748×935, 84 084 bytes) | `4950f0863be6239a412b0531c1ca62013dfa43af86b9d5a57b5b6d38b4e99445` |
| Imagen de los objetos (pesa, bote sin marca, libreta, cronómetro; WebP 1350×900, 222 492 bytes) | `504dde9fa2b857f16cff5efce5722fdcf4c4bdd802685221c87d7b73bf405feb` |

Cómo se reconoce la R4: tarjeta del salmón **sin kcal** («Proteínas 33,2 g · Carbohidratos 0 g · Grasas 18,6 g»), **sin ningún `<video>`**, con `noindex,nofollow`, un solo iPhone con el salmón y la imagen de objetos.

**NO usar como base:**
| Archivo | SHA-256 | Por qué no |
|---|---|---|
| `chatgpt/visual:assets/web-comefeliz/FASE1-4.1/prototipo-privado/index.html` | `35b587b2ab4abe1c640052c93ff8bfdaf0abe7a18a2d115bf7d9909c26a07f6a` | Versión vieja del prototipo que sigue en git: lleva el video de la sentadilla (hombre generado), «300 kcal» y «360 kcal». |
| `chatgpt/visual:assets/web-comefeliz/publicacion/index.html` (`4e1c3636`) | `dba32a5ac5df98fc8ff13408d5aa13f076c8b4ef0e8680615ac3b61652a68830` | Portada devuelta por Fable (17 correcciones) y detenida por orden de Marcos. Mismo iPhone con salmón, pero con video, «300 kcal» y sin `noindex`. |
| `claude/web-comefeliz:web/index.html` («Sobremesa», crema y verde bosque) | `747f11a3cd13931567cf593a29973eaf00e4bc9a106e7ae525582058644ae395` | Otra línea de diseño, sin salmón ni iPhone. WC1/WC6 (textos e inglés) se hicieron para esa. No es la base de WC7. |

Nota: la **imagen** del iPhone con el salmón es idéntica en la portada `4e1c3636` y en la R4 (misma huella). Lo que cambia entre una y otra es el resto de la página, no esa foto.

## Qué hacer
Dar a los botones de la web un aspecto en relieve (3D): luz arriba, borde inferior más oscuro que simula grosor, sombra suave debajo, y al pulsar el botón «se hunde». Es un cambio de estilo: **el texto, las anclas y los `mailto:` no cambian**.

**Base:** el R4 de la tabla de arriba (por huella, no por ruta). Entrega una copia nueva con el cambio; no toques la anterior.

**Botones que cambian** (lista de la revisión 4): «Ver planes» (inicio y pie), los cuatro «Consultar por correo» de los servicios, el del Reto de 21 días, el menú (☰ / Cerrar) y el botón de idioma (EN · English / ES · Español). El botón «App en pruebas» es una etiqueta, no un botón: no se toca.

## Reglas
- Solo los colores que ya están en la lámina A del README: acción **brasa** `#E2734F` con texto `#10201B` (5,46:1), crema `#F7F5F1`, verde `#10201B`/`#192C25`. El relieve se hace con sombras y degradados de **esos mismos tonos** (más claro arriba, más oscuro abajo). Si necesitas un tono nuevo, declárlo en la lámina con su contraste, como pide el README.
- Solo CSS. Sin imágenes nuevas, sin JavaScript nuevo, sin librerías, sin peticiones externas. El archivo sigue siendo autónomo.
- Animación solo con `transform` y `opacity`; con `prefers-reduced-motion` el botón cambia de estado sin moverse.
- Contraste del texto ≥ 4,5:1 en cada estado (normal, foco, pulsado); borde del botón ≥ 3:1 contra el fondo.
- Zona pulsable ≥ 48×48 px; el relieve no la reduce ni mueve el texto a otro lugar al pulsar más de 2 px.
- Foco visible de 3 px (el actual) en todos los botones, sin que lo tape la sombra.
- Sin desbordamiento horizontal a 320, 390 y 1440 px, en español e inglés, y con JavaScript apagado (los botones siguen siendo enlaces con su aspecto 3D).
- No cambies la copia ni las decisiones ya confirmadas: sin precios, sin teléfonos, Marcos como «Coach de fitness y de transformación».

## Aceptación (la comprueba la sesión de obra)
1. `diff` contra el prototipo: solo CSS (y, si hace falta, clases). Mismo texto, mismos enlaces.
2. Pares de contraste de los botones medidos en pantalla en cada estado y anotados en la lámina.
3. Playwright a 320/390/768/1440 px, ES/EN, con y sin JS y con movimiento reducido: 0 desbordamiento, 0 botones por debajo de 48 px, foco visible.
4. Dos o tres capturas de los botones (normal, foco, pulsado) en cada ancho.

## Fuera de este encargo: el video 360°
Marcos también pidió «ese video que dé un 360 mientras hace el ejercicio». **No lo hagas todavía.** Es un video nuevo de una persona haciendo el ejercicio, lo que choca con la regla de no mostrar personas generadas por IA (Fable bloqueó la portada `4e1c3636` por exactamente esto) y cuesta créditos de generación. Queda esperando la decisión de Marcos: si acepta una persona generada en ese caso, o si prefiere otra forma de mostrar el ejercicio (por ejemplo una ilustración de objetos o un maniquí sin rostro girando). Cuando decida, saldrá un encargo aparte, con presupuesto.
