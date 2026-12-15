# Auditoría del prototipo privado R4 · 15-dic-2026 (sesión de obra)

Archivos recibidos de Marcos: `Come-Feliz-Fable-R4.zip`, `index.html`, `README.md`. El ZIP no trae rutas peligrosas y contiene los mismos dos archivos sueltos. Solo lectura: nada se modificó, publicó ni envió.

| Archivo | SHA-256 |
|---|---|
| `index.html` (529 346 B) | `bf02a2451c1d7c3eab6704f08b4efea9453662467c2496504f0baf1e5e74ac64` |
| `README.md` (4 790 B) | `05db501bef0bda7a7746d358c29d6faf547734dd52fc84972a37d55668a0d243` |

## Resultado: ACEPTADO COMO PROTOTIPO PRIVADO. No es apto para publicar tal cual.

### Lo que se comprobó y cumple
| Comprobación | Resultado |
|---|---|
| Pruebas en navegador (`pruebas/auditar-prototipo.js`): 320, 390, 768 y 1440 px × con JS / movimiento reducido / sin JS × ES y EN | **40 de 40 casos limpios** |
| Desbordamiento horizontal | 0 px en todos |
| Peticiones externas y errores de consola | Ninguna; el HTML es autónomo (la única URL es la licencia OFL dentro de un comentario) |
| Contraste del texto sobre fondo plano | 92 textos medidos por caso, 0 por debajo de 4,5:1 (3:1 en texto grande). El texto sobre imagen o degradado (92 de ellos en el hero) no se puede medir con este método; el README declara 15,50:1 |
| Zonas pulsables | Todas ≥ 48×48 px, también con el menú abierto (320, 390 y 768) |
| Foco por teclado | Anillo visible en todos los elementos recorridos |
| Sin JS | La página se lee entera, sin desbordamiento; el cambio de idioma no existe sin JS (lo declara el README) |
| Fuentes | 3 WOFF2 = **70 124 B**, igual que el README; las 3 cargan |
| Correos | 10 enlaces `mailto:` a `soporte@comefeliz.app`, 5 por idioma, con el plan en asunto y cuerpo |
| Reto | 21 casillas (1–21) |
| Texto prohibido | Ni «garantizado», «quema», «cura», «detox», precios, teléfonos ni «antes y después», en ES ni EN |
| Cargo de Marcos | «Marcos Feliz, Coach de fitness y de transformación. No es médico ni nutricionista.» (ES y EN) |
| Imágenes | Dos WebP incrustadas: objetos (pesa, bote sin marca, libreta, cronómetro) y un iPhone con un salmón generado. **Sin personas.** Cuatro rótulos «Vista ilustrativa» por idioma |
| Datos del salmón | 22,1 × 1,5 = 33,15 → 33,2 g; 12,4 × 1,5 = 18,6 g; 0 g, tomados de `b-salmon` (206 kcal/100 g en la base). La página **no muestra calorías** |

### Lo que impide publicarla (no son fallos del prototipo, son lo pendiente)
1. **Cuatro marcadores internos visibles** en los servicios: «[Qué incluye · pendiente de Marcos]» / «[What’s included · awaiting Marcos’s confirmation]». Falta qué incluye cada servicio (decisión de Marcos).
2. **`noindex,nofollow`** puesto a propósito; habría que quitarlo solo al publicar.
3. **Sin enlaces legales** (`/support`, `/privacy`, `/terms`, `/delete-account`) ni cargo en el pie: la portada pública los llevaba, el prototipo no.
4. **Las imágenes son generadas** (iPhone con salmón y objetos): vale como «excepción aprobada por Marcos» para el prototipo, según el README. Si se publica, hay que confirmar que esa excepción se extiende a la web pública.
5. **El iPhone es reconocible**: la decisión (i) cubre solo el prototipo privado.
6. Páginas legales del servidor (`/support`, `/privacy`, `/terms`) mencionan WhatsApp y compras; incoherente con una web que solo ofrece consultar por correo (observación de Fable, sin cambios aquí).

### Diferencias con la portada `4e1c3636` (la que se pidió publicar)
La imagen del iPhone con el salmón es **idéntica** (misma huella). La R4 quita el video de la sentadilla (hombre generado), las kcal («300 kcal»/«360 kcal») y deja `noindex`. Ver `ENCARGO-CHATGPT-WC7-BOTONES-3D.md` para la tabla de huellas.

### Límites de esta auditoría
Chromium de escritorio con medidas simuladas de teléfono. No se probó en iPhone ni Android reales, ni el envío del correo, ni rendimiento en 4G.
