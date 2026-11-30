# Triple revisión — Encargo 19 V2

Fecha: 2026-11-30. Alcance común: archivos locales y lámina estática; **no** app, teléfono, accesibilidad interactiva ni aprobación de Marcos.

| Pieza / SHA de escala principal | Autor técnico | Editorial independiente | Producto independiente | Estado honesto |
|---|---|---|---|---|
| Crear alimento 44 · `FDCE4AB…` | PASS: original exacto, proporción y alfa conservados; inspección sobre marrón y `#10201B` | PASS: objeto mate, completo, sin halo; lápiz/cinta/perímetro visibles | PASS: hashes, RGBA, márgenes y proporción; menor separación sobre bosque anotada | CANDIDATO |
| Crear receta 44 · `72C797CF…` | PASS: portada/páginas cálidas; relieve original amplificado sin redibujar | PASS final: aro y hojas legibles con rótulo; sin halo ni fondo cuadrado | PASS final: hash, alfa, margen y proporción correctos | CANDIDATO; conservar rótulo |
| Semáforo 56 · `9BC1B819…` | PASS: planos y base abiertos; objeto completo | PASS a 56: luces y cuerpo legibles | PASS: 28 × 50 px útiles dentro de 56, sin estirar | CANDIDATO A 56 |
| Semáforo 44 · `A8C84419…` | REVISAR: 22 × 40 px útiles; no se puede ensanchar sin deformar o cortar | REVISAR: poste/base y viseras siguen estrechos | PASS técnico: archivo válido y luces reconocibles | **PENDIENTE; no sustituir a 44** |
| Diagnóstico 56 · `F8D00C1B…` | PASS: carcasa/bisel separados; pantalla y botón intactos | PASS: material mate, lectura clara, sin halo | PASS: hash, RGBA, margen y proporción | CANDIDATO |

## Iteraciones

1. Primera V2: Crear receta fue `REVISAR` editorial porque el relieve perdía contraste.
2. Corrección final: se recuperó el detalle genuino del máster mediante contraste local, sin cambiar la geometría. Los revisores editorial y técnico repitieron el pase sobre SHA `72C797CFF4D350BFD6DF017E17C6F4FE762E94BF9B6F4E96E56F10CA91BC7A45` y devolvieron PASS de archivo.
3. Semáforo 44 no se forzó para obtener un PASS. Su límite geométrico queda registrado y la recomendación es mantener 56 dp o revisar el contenedor durante implementación.

No se declara contraste AA a partir de promedios de textura. Coste externo confirmado: 0.
