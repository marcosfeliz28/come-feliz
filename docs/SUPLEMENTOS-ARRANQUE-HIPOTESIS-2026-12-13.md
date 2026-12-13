# Suplementos tarda ~9-10 s en frío (L1-15): hipótesis ordenadas por sospecha (13 dic 2026)

Estado: SIN verificar en teléfono. Hilo JS al 85-98 % durante la espera = JS síncrono. Las cifras de abajo son de Node 22 en el PC
(V8), solo sirven para el orden de magnitud y para comparar entre sí; el ZTE (Hermes 32 bits, ~100-200x más lento en JS puro) puede
reordenar la lista. Por eso existe el medidor QA (abajo): él decide.

Benchmark del PC (script de un solo uso, no se commitea): JSON.parse de los 13 lotes (1,93 MB) 10,6 ms; `norm()` (NFD + 4 regex)
de 3 textos x 512 fichas x 2 idiomas (307 000 caracteres) 16,8 ms; ordenar 512 nombres con `localeCompare(b, 'es')` 7,6 ms (con
`Intl.Collator` 1,2 ms; con `<` 0,5 ms). Total medido en el PC: ~40 ms. Para llegar a 9 s hace falta algo ~200x más lento por
operación o una operación que en Hermes no sea lineal.

## Lista (de más a menos sospechosa)

1. `localeCompare(b, locale)` en `searchSupplements` (src/lib/supplements.ts, orden por nombre y desempate) y en `relatedSupplements`.
   Sospecha (no comprobada): con un segundo argumento Hermes/Android crea un colador de ICU en cada llamada: ~4 600 comparaciones por orden. Es el
   único punto que en el PC ya es 15x más caro que la alternativa (7,6 vs 0,5 ms) y que en el teléfono cuesta una llamada nativa
   por comparación. Mide el medidor: `cmp=`. Arreglo si se confirma: `Intl.Collator` una vez, o ordenar por la clave ya
   normalizada con `<` (la clave NFD ya no tiene acentos).
2. Los 13 `require()` de JSON (src/lib/supplementCatalog.ts): Metro los entrega como literales JS gigantes (1,93 MB de fuente); Hermes
   del release ejecuta el literal al llamar `require`. En 32 bits con poca memoria puede haber GC en cadena. Mide `req=` y `b[...]`
   (por lote). Si un lote domina, mirar su tamaño; si todos igual, es el coste por byte. Arreglo posible: `JSON.parse` de un string
   (más rápido en Hermes que un literal grande), o lotes cargados bajo demanda por categoría.
3. `norm()` sobre 512 fichas x (nombres + `what` + `usedFor`) = ~150 000 caracteres por idioma (src/lib/supplements.ts). `normalize('NFD')` en
   Hermes Android usa ICU/tablas propias y 4 regex sobre cadenas largas; solo ocurre una vez por idioma gracias a la caché. Mide
   `idx=` (claves + orden del otro idioma, en frío) menos `cmp=`. Arreglo: claves solo de nombres al abrir, `other` perezoso.
4. Los tres `useMemo` grandes (`list`, `feat`, `cnt` en src/app/supplements.tsx): `list` encadena search + filtro + partición + 2
   copias; en el PC < 5 ms. Medidos como `list=`, `feat=`, `cnt=`. Poco probable salvo que la hipótesis 1 viva dentro de `list`.
5. Primer montaje de `SupplementsContent`: cabecera con 9 `CategoryTile` (imágenes 384 px, 5-14 KB; la 1024 px solo con texto
   grande, 25-57 KB), `FlatList` con `initialNumToRender` 12 y `removeClippedSubviews`. Decodificar 9 WebP de 384 px es nativo, no hilo
   JS; el hilo JS sí paga `useTranslation` + `t()` por fila. Mide `@lr=` y `@lp=` (primer render y primer fotograma después).
6. Imports de la ruta (i18n, supplementImages, editorial, theme): si expo-router evalúa todas las rutas al arrancar, ya están
   pagados antes del toque y `imp[...]` sale ~0; si no, son parte de la espera. Mide `imp[core i18n ui data]` y `nav0`.
7. Imágenes de lista a 1024 px: solo con texto grande (`large`) y 9 como máximo; descartada como causa de JS al 90 %.
8. `JSON.parse` de 1,9 MB como tal: 10,6 ms en el PC; si Metro entrega los `.json` como literal (no comprobado en el bundle), se paga como el punto 2.

## Cómo leerlo con el medidor (solo build QA)

Perfil `qa` de eas.json activa `EXPO_PUBLIC_QA_TIMINGS=1`. Abrir Suplementos en frío y hacer
`uiautomator dump`: el nodo con resource-id/content-desc `qa-supl-tiempos` lleva el texto
`qa t0=… imp[core=… i18n=… ui=… data=…] nav0=… @spin=… @cat=… @lr=… @lp=… cat=… req=… read=… idx=… cmp=… list=… feat=… cnt=… b[13 lotes] top5=…`.
`@x` = ms desde el primer render de la pantalla; `x=` = duración. Código: src/lib/qaTiming.ts (cabecera con el formato completo).
La build de tienda no lo lleva: `npm run verify:store` busca `qa-supl-tiempos`, `nav0=` y `top5=` en el bundle.

## No verificable sin teléfono
Los tiempos en Hermes 32 bits; si `performance.now()` en release tiene resolución gruesa; que el dump muestre el nodo
(la línea es `position: absolute` abajo, sin tocar la barra de abajo); qué parte de `imp[...]` es de verdad coste de la ruta.
