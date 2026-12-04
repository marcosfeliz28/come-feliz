# Come Feliz · Entrenar Sencillo, para Claude

Solo candidato de ensayo. No subir a tiendas, no fusionar en producción sin QA física y revisión del respaldo de perfiles. Dejamos intactos la barra (incluye «Registrar»), los archivos de imagen y las rutas Inicio/Hoy/comida/receta. No cambiar la tipografía sin comparar las capturas comparables.

- Base: 4da9b73bfef5fecffbc85af6330d5634f831d4ff, árbol fb4505efca594d64806b0d95a8c98f9442ef7e09.
- La base tiene dos commits nuevos encima: el traslado acordado de Agenda/Comparar 27f785e8804f5987ddfef566159ca347b758bcaf y la candidata 8c092831ffbd275cf1dc4af692f60ed25680ef66, árbol e6ae6c4d0fb96a555496fd9df6fd0ce977e9098c. Ambos viajan en el bundle.
- Como revisión de código: aislar veredicto por bloque. Agenda/Comparar solo Avanzado; Macros ES/EN con formato según idioma; retiro del selector inerte sin borrar su preferencia; cambio de Entrenar permite Mapa corporal y edición real de series en Sencillo.
- Las mutaciones de series se ligan al perfil; las series antiguas sin propietario quedan conservadas sin atribución automática. La web usa dueño local independiente de la cuenta de compras. Antes de aprobar, revisar importación/exportación, restauración y deshacer (respaldo global no queda aprobado) y el caso de cambio de perfil con diálogo abierto.
- En Windows: TypeScript y ESLint focal correctos. Antes de añadir el dueño local web, 74/74 en siete suites. Tras ese cambio se volvieron a pasar 33/33 en cuatro suites focales, incluida la de dueño web. No sumar ambos totales.
- En navegador aislado con datos ficticios: se verificaron las cuatro pantallas a ancho móvil; edición real de reps 8→10 conservó 60.123456789 kg exactos e hizo cambiar el 1RM estimado 76→80 kg. La prueba física de esta candidata sigue sin hacerse. A 390 px web, el «Registrar» de la barra base cabe y otras etiquetas se recortan; no cambiarla sin la decisión de Marcos.

## Importación de prueba

Importa primero tu base exacta desde tu propio bundle, si aún no está en tu repositorio aislado:

~~~sh
sha256sum -c SHA256SUMS
git bundle verify ./come-feliz-sencillo-8c092831.bundle
git fetch --no-tags ./come-feliz-sencillo-8c092831.bundle refs/heads/revision/sencillo-mapa-series-1204:refs/heads/review/dot-sencillo
git show --no-patch --format='%H %T %P' review/dot-sencillo
git diff 4da9b73b review/dot-sencillo
~~~

Repite suite completa, compilación y QA del mismo commit en ZTE/laptop si están disponibles. Haz por separado estado de restauración por perfil y caso de pérdida de respuesta de Chat; no uses cuentas ni pagos reales.
