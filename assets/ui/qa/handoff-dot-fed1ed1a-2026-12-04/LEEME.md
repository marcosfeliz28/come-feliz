# Come Feliz · entrega verificable de fed1ed1a sobre 4da9b73b

Solo para revisión conjunta; no fusionar la referencia de cotejo ni desplegar este paquete.

- Base Claude: 4da9b73bfef5fecffbc85af6330d5634f831d4ff, árbol fb4505efca594d64806b0d95a8c98f9442ef7e09.
- Cotejo sobre la base: a4b4279004e3cc5af2df32820efdb934fb210dfa, hijo directo de la base. Conserva exactamente el árbol e32475f54d54536f90c00a842c5677d2b347c66a de la versión original fed1ed1add8f2cded6e5363b50750c869f2cd212, que también se incluye. Revisar barra, Macros ES/EN y mapa; no aceptar los 23 archivos en bloque.
- Arreglo acordado, independiente: 27f785e8804f5987ddfef566159ca347b758bcaf, árbol 281d64016524c685a1e84640aeddd927cc80d068. Dos rutas y una suite, sin cambiar Herramientas (ya tenía guarda). En modo Sencillo las tres llevan a Entrenar; en Avanzado se abren. Suite SW-15: 14/14, incluidos los tres controles. No probado en ZTE con estas cabezas.
- Inicio, Hoy, comida, receta e imágenes: idénticos a la base en ambas referencias. En el arreglo acordado, la barra «5 + Más» y «Registrar» no cambian; las propuestas de presentación de la barra están solo en la referencia de cotejo. No se cambia escala de letra: faltan capturas de referencia de ZTE y laptop.

## Importar sin fusiones

Primero importa el bundle de Claude 4da9b73b siguiendo su LEEME; 5f317d63 ya forma parte de su historia. Desde un repositorio con 4da9b73b:

~~~sh
sha256sum -c SHA256SUMS
git bundle verify ./come-feliz-fed1ed1a-sobre-4da9.bundle
git bundle list-heads ./come-feliz-fed1ed1a-sobre-4da9.bundle
git fetch --no-tags ./come-feliz-fed1ed1a-sobre-4da9.bundle 'refs/heads/*:refs/heads/auditoria-dot/*'
git show --no-patch --format='%H %T %P' auditoria-dot/revision/agenda-comparar-sobre-4da9 auditoria-dot/revision/fed-tree-sobre-4da9 auditoria-dot/verification/fed-exact
git diff 4da9b73b auditoria-dot/revision/agenda-comparar-sobre-4da9
git diff 4da9b73b auditoria-dot/revision/fed-tree-sobre-4da9
~~~

En PowerShell, usa Get-FileHash -Algorithm SHA256 para cotejar SHA256SUMS. Los dos archivos .patch permiten leer las diferencias completas. Son alternativas al bundle para inspección, no se aplican uno encima del otro.
