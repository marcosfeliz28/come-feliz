# Cotejo de producto de Suplementos

Dictamen independiente · 2026-11-27T20:49:41.024628+00:00 · **19 PASS, 8 REVISAR y 2 NO COMPARABLE**.

Apertura individual de los 29 pares PNG, verificación de SHA-256 y dimensiones y lectura estática de la fuente de integración. Capturas integradas 1× y aprobadas 2×. Los dictámenes se limitan a estos archivos, tramos y código. No se ejecutaron en este pase la app, un teléfono físico ni una nueva evaluación clínica o de disponibilidad de enlaces.

## Evidencia y alcance

- Se abrieron los 58 archivos por separado en el orden aprobado y se verificó cada byte mediante los SHA-256 de la matriz. Cada integrada coincide además con su blob en 91b03f0.
- El código de ficha, catálogo, componentes gráficos y helpers revisado no cambia entre 91b03f0 y 9cc02a2. Hubo un cambio de traducción en el aviso desplegado sobre el rol de Marcos. Los PNG auditados muestran el aviso cerrado. Marcos confirmó que el proyecto cuenta con un nutricionista distinto de él. Ese rol es independiente de la procedencia y de la revisión oficial de una fuente concreta.
- La comparación de siete objetos completos de datos por ID entre 191584d y 9cc02a2 dio igualdad. En Vitamina D se conservan MedlinePlus, Health Canada y fabricante. Whey conserva MedlinePlus y fabricante separados. Shatavari conserva PDF NIH DSLD 243652 como etiqueta del fabricante de raíz en polvo. Complejo B conserva el campo none. Fitoceramidas conserva los dos enlaces PMC y PubMed como publicaciones indexadas y el campo dose sigue ausente. Esto no confirma el contenido remoto de PubMed.
- La ficha integrada monta Qué es, evidencia, bloque de cantidad condicional, precauciones, usos y fuentes en un ScrollView. Los títulos de cantidad conservan la clasificación del dato. La integración omite el rótulo separado Tipo: estudiada de V2 y conserva el tipo en el título Cantidades estudiadas. La nota de consulta se imprime antes del enlace. El retorno y la apertura de fuentes están definidos en código, sin prueba de interacción física.
- La carga de catálogo declara 13 lotes con 512 registros crudos y nueve categorías. Proteínas 24, Aminoácidos 47, Vitaminas 38, Minerales 54, Ácidos grasos 22, Rendimiento 30, Plantas 191, Probióticos 7, Otros 99. El código calcula conteos, búsqueda y filtrado, y usa botón Atrás en lugar del rótulo inerte retirado del prototipo.
- PASS indica paridad de producto en el tramo comparable, con diferencias menores de ajustes de línea y espaciado descritas en filas. REVISAR incluye brechas frente a lo aprobado o una corrección editorial aprobada que se pierde. NO_COMPARABLE indica que falta una captura equivalente, aunque se pudo verificar contenido parcial.

## Dictamen por par

### 01 · vitamin-d-light-390 · PASS

Cabecera ES clara. Vitamina D, términos de búsqueda, aviso de consulta y evidencia moderada atribuidos a MedlinePlus. La cantidad empieza al final y continúa en ScrollView. La última línea del aviso deja «médico.» solo.

- Aprobada · `2b60b064dd680af2fc90a9d4f742a7047db0e26352232b6bc7cc85b52de6bc7b`
- Integrada · `894ce8670b191d6994cbab6bb3538b1d78b3dcc7f895dfe2122aed859b5e6251`

### 02 · vitamin-d-dark-390 · PASS

Cabecera ES oscura. Mismos datos, evidencia, enlace y aviso que en la aprobada oscura. La cantidad continúa al desplazar. Queda «médico.» solo al final del aviso.

- Aprobada · `7fbec8f25a2b13684a7dc9cc4dcb2035de4da57ed43530bba75eb5faf8d4895f`
- Integrada · `4c97d89391ff9b0ae2a7ce19e28cb6fec0ca5211f2cd32c59ca3f50cbbd1e3b1`

### 03 · vitamin-d-en-dark-320-amount · PASS

Cantidad EN oscura. Referencia para adultos. Conserva 600 IU (15 mcg) al día de 19 a 70 y 800 IU (20 mcg) después de 70, consulta antes del enlace oficial y cautelas. El ajuste de scroll imagen a imagen no corta el bloque de cantidad.

- Aprobada · `a84127b38ac1febc3b84dc4776f4ecb94559c01a7d4e1125166f6fd2300c4f49`
- Integrada · `96224241722785dff07a83d3a183e77c49e91472b50a004f1c9cd9c7ed2dd1ec`

### 04 · vitamin-d-es-light-320-cautions · PASS

Precauciones ES claras. Se ven las cuatro cautelas aprobadas, incluidas hipercalcemia como aumento de calcio en sangre y consulta por medicación, embarazo o lactancia. Los dos usos y el inicio del modo de toma coinciden.

- Aprobada · `d085db5f0cec5975d6fc0a524288d734f98897a79656ce6249c29f2c3ffcc286`
- Integrada · `13c622fb2c2abdf914e3859b821cbf489883689cede431ba6589814c8db05b88`

### 05 · whey-protein-light-390 · REVISAR

Cabecera ES clara. La aprobada presenta «Sin fotografía individual» y evidencia y fuente a la vista. La integración incorpora una ilustración de botella y plato, rotulada «Fotografía ilustrativa», que desplaza ambas. El recurso individual whey-protein.webp está registrado en código. Evidencia, fuente y cautelas siguen en la ficha.

- Aprobada · `5168f00769133b0061fa61c67926dc672c3aa7377511682d080a719902212736`
- Integrada · `97d98c84d394fcd1117a5ad23a74d837ef1064cc22b017a75462e18cbfcd4593`

### 06 · whey-protein-dark-390 · REVISAR

Cabecera ES oscura. El mismo gráfico individual sustituye el aviso y el bloque blanco domina el primer viewport. Su rótulo lo llama fotografía. Evidencia moderada, MedlinePlus y cautelas siguen bajo el scroll en código.

- Aprobada · `5240a287997ac51afa4b690cd7081a7bf768b850133008675bb80e0936a5eee8`
- Integrada · `f6567fb3e087a01f7df861915f74923fe0f954f0249077c69e358fec30eded14`

### 07 · whey-protein-en-dark-320-amount · PASS

Cantidad EN oscura. Conserva estudiada en el título, hasta 30 gramos al día durante hasta 6 meses, nota de consulta y enlace MedlinePlus. Mantiene alergia a leche e interacciones. El enlace del fabricante queda separado en Fuentes.

- Aprobada · `ac2a5bbb05637d0a06668190996fc8cc22fd9cbf9aa40a0e10a1ddcd8934b3a3`
- Integrada · `a408b2860666bfddd549dd69d9dc1c06195b0055aff98dfef48317a86943cfe5`

### 08 · whey-protein-es-light-320-cautions · PASS

Precauciones ES claras. Se leen la alergia a leche de vaca, los efectos a cantidades altas, las interacciones citadas y la consulta general. Los usos y el inicio del modo de toma coinciden con el literal aprobado.

- Aprobada · `79671a279bf9549fc6e60bec502074c82f6b875eeb47121f44bf541d45a2ceda`
- Integrada · `4980b4c0bc9c805355bcc7cec006d1f730ac7fb677640ec08996a366be250edd`

### 09 · shatavari-light-390 · PASS

Cabecera ES clara. Raíz, binomio en cursiva, dato de fabricante, evidencia insuficiente y enlace PDF. La cantidad y el alcance del producto enlazado continúan al desplazar. El rótulo sobre revisión oficial se refiere a la fuente.

- Aprobada · `7a4f72072f2c68d7192d49e18f1cd4eb64afacbfcfb748654f646636fdb8476f`
- Integrada · `11145f6b940373fb2e6a291e4fcc4f64ec64d496b83993e729ec43a5a119ebe1`

### 10 · shatavari-dark-390 · PASS

Cabecera ES oscura. En oscuro se conservan raíz en polvo, binomio, aviso de fabricante, evidencia insuficiente y PDF. El bloque de etiqueta conserva consulta y alcance del producto.

- Aprobada · `efa165a9a0da5e5132e59bda3485e19354e58146f37da63f3e043d02dca97c3b`
- Integrada · `0d07da284edecd412e033df0de987bc5ecb5694e72a601abf31798a9116b4164`

### 11 · shatavari-en-dark-320-amount · PASS

Cantidad EN oscura. El bloque de etiqueta preserva 2 cápsulas dos veces al día y 1000 mg de polvo de raíz por 2 cápsulas. Conserva consulta y alcance del producto antes del PDF del fabricante.

- Aprobada · `d6e614c0afe9bdd2740894773c173b1afbed4c28f5ef5b17a9a2cc5a481e7ff6`
- Integrada · `ac5bf5e5c39ca63a27bf8ec46d6c8d6ea12fd1c698f9a194acda6e119ab82c8c`

### 12 · shatavari-es-light-320-cautions · PASS

Precauciones ES claras. Se ven las tres cautelas, incluido el consejo ante reacciones adversas. El uso tradicional se atribuye al fabricante y el modo a la etiqueta o indicación médica.

- Aprobada · `0a7ed609c0619e67450795284ecc30fe066f5879e7966228989c0caff780da76`
- Integrada · `3faf5b3243af7aa81edf642e465a0e9b1563030ff98ea765e29771bd8a093d56`

### 13 · b-complex-light-390 · PASS

Cabecera ES clara. Se conservan evidencia limitada, falta de respaldo para más energía y enlace MedlinePlus. La cantidad con tipo none aparece más abajo según código. El aviso deja «médico.» solo.

- Aprobada · `10fcd34b0d4d066887804eaa3550a5aeb70ff9ad5c66d32b6f027c92c404d28d`
- Integrada · `0532cd212a60275f442f90662b0a0e27080b7a3231af3c63a068ea4559c30387`

### 14 · b-complex-dark-390 · PASS

Cabecera ES oscura. Mismos datos y fuente en oscuro. El bloque posterior explica que la fuente no indica una cantidad para adultos. El aviso deja «médico.» solo.

- Aprobada · `b1a7411754430db96ebd94d338ffaf3408105bb88126ecfd0bce3e27cebfb7ed`
- Integrada · `768d2a0d146b6aaf2e36c641c1966845bc577ff49aec4ba3cf8c8f19c99be2c4`

### 15 · b-complex-en-dark-320-amount · PASS

Sin cantidad en la fuente EN oscura. Se conserva el bloque explícito «No amount in the source» con texto para adultos, consulta, enlace y tres cautelas. El registro tiene tipo none y carece de valor numérico.

- Aprobada · `44f49936b8b0c6cd4004ca3e59a2f39e4a37e97058b5488367fd03d765f4c9c4`
- Integrada · `12f146d75a9601884031f02060c6dcee6c80e08f1f6fe01a03e8e06654ca0aee`

### 16 · b-complex-es-light-320-cautions · PASS

Precauciones ES claras. Tres cautelas completas, usos populares separados y modo de toma literal. El bloque anterior none sigue antes de precauciones.

- Aprobada · `19b519db543c70a04cfcc1c9325d1335007ec829afc68747871056df61427ef9`
- Integrada · `8bf20bc1ef2161ec4539e84fd66703b941b5a2b862ecffa3cfcf16fec69afc71`

### 17 · phytoceramides-light-390 · REVISAR

Cabecera ES clara. Literales, evidencia limitada, sesgo de industria y enlace intactos. El texto enlazado «(PMC)» queda solo cuando la referencia aprobada lo agrupaba con «meta-analysis». Es el ajuste editorial autorizado en RF4 que la integración no preserva en esta vista. La ficha sigue sin dato ni bloque de cantidad.

- Aprobada · `7a1a9c4bb831b9b062a83b464fddd0a50b5aad26007dd03f489c3a5b4ea88e12`
- Integrada · `a471ba27d354b2aa2a8807d47e118104c1e989b24b470b2a82dba3f51dc21fef`

### 18 · phytoceramides-dark-390 · REVISAR

Cabecera ES oscura. Mismo quiebre de la fuente con «(PMC)» aislado en oscuro. La atribución, la segunda publicación y las cautelas siguen presentes en código. No hay campo ni bloque de cantidad.

- Aprobada · `2af1f1b0434c04cb8436f56d9ecc288cc913ad4dce4a4c77ee08f4d889ad0943`
- Integrada · `dfb8b2b09a1369cfe8aa68bd20d84b2674420212608cb96821641fcbd0eaa52f`

### 19 · phytoceramides-en-dark-320-amount · PASS

Evidencia EN oscura. El sufijo amount del nombre del archivo no describe el tramo. Ambos empiezan en evidencia y conservan el límite de estudios pequeños y ligados a la industria, la referencia PMC y tres cautelas. El registro carece del campo dose.

- Aprobada · `79ae0f472ed0465231f02f121b7f8198f02bfbcbedbd8fc1323bf5e3ec13c432`
- Integrada · `b379aaa49c82b6c55187ef7cce2e918e473badd58134364ee30b13ab7bacdcb0`

### 20 · phytoceramides-es-light-320-cautions · PASS

Precauciones ES claras. Las tres cautelas, incluido alérgeno de trigo u otro cereal, uso, modo e inicio de efectos son comparables. Las dos publicaciones aparecen en Fuentes y no existe bloque de cantidad.

- Aprobada · `63dbd719d57a4971069b9ebd075edbdafd9529239a65f38981a04b1c29249040`
- Integrada · `4d2eb50eb2bf88cda355283abcb4d356171b14f3c5b4d2307c58d8d7e38dd0cf`

### 37 · categorias-light-390 · PASS

Catálogo ES claro. Cambia la cabecera de marca sola a Atrás y marca a la derecha. El botón tiene acción de navegación con retorno alternativo en código. Se mantienen consulta, campo, filtro, nota anterior a fotos y conteos 24 y 47 visibles.

- Aprobada · `53b7f7ec4ec5dae099bae065c03c1f0a85fa259b951d1e7293b75ace5f78728b`
- Integrada · `af4184a3e8b16c5ef8650354061d331b0fac221de4a0a8a657dcd725419548e1`

### 38 · categorias-dark-390 · PASS

Catálogo ES oscuro. Misma adaptación de la cabecera en oscuro. Se conservan aviso, texto «Fotografías representativas» antes de la retícula y las primeras cuatro fotos.

- Aprobada · `194596218931c49094c9c224bd4be6dcd4753a166836a624f1cd17a922ce8b42`
- Integrada · `44b6bbdf4e40576c04439bd3adb3b044b126919ebfeef189f4a7f93234300a01`

### 39 · spirulina-light-390 · REVISAR

Cabecera Espirulina ES clara. La foto cuadrada y el pie coinciden. Cambian rótulos y orden a «Qué es» antes de evidencia, que queda fuera de la captura. El código conserva MedlinePlus y cantidades estudiadas, pero omite la fecha de consulta aprobada y sustituye «posible efecto» por «posiblemente eficaz» para bajar la presión.

- Aprobada · `16059480cc8f04a568b9d33435860f7c528936186ad5f701ff6167a983e13b64`
- Integrada · `cc7efb763991c924d79aa9865eaf811b5898c6586c42b6a85fd0960fd7a34a9f`

### 40 · spirulina-dark-390 · REVISAR

Cabecera Espirulina ES oscura. Foto y pie completos. En oscuro la cabecera de plantilla y el inicio de «Qué es» sustituyen la jerarquía de evidencia visible de la aprobada. El código mantiene clasificación limitada, fuente, cantidad y riesgos, con redacción distinta y sin fecha de consulta.

- Aprobada · `817a154631f13a2c3cf2ae48bbce16141f822249398e951ea476b949e82e6a03`
- Integrada · `7a8bf6af118b5265173343e744b867cde02cc9944977761166d48d7157c2f5ae`

### 41 · valeriana-light-390 · REVISAR

Cabecera Valeriana ES clara. Se conservan binomio en cursiva, ausencia de foto, evidencia insuficiente y enlace NCCIH. Se omite «Consultada: 27 nov 2026» y «Qué es» adelanta usos para el sueño y los nervios. La cantidad deja de entrar completa en el cuadro, aunque el literal y la consulta están en el scroll.

- Aprobada · `41e98f926b6f001da33f0e4057c078558a3eb515779317cd422f31e74be8acae`
- Integrada · `1e05fe3779106fa416c287275270dd8d4afe2f1f9cc5330b1b746885b74616ee`

### 42 · valeriana-dark-390 · REVISAR

Cabecera Valeriana ES oscura. La plantilla oscura mueve «Qué es» antes de evidencia y omite fecha de consulta. NCCIH y la incertidumbre se mantienen. El mismo literal estudiado continúa bajo el scroll con atribución y consulta.

- Aprobada · `4a405facbf3ef74363f13df9b7e8ae1425a871272671cd302c3468bfaa999065`
- Integrada · `4a443e3d3953af970a68c65154f3d18605455ca1b08d97fc8d3d4be6e463a697`

### 52 · categorias-en-dark-320 · PASS

Catálogo EN oscuro 320. Se conserva aviso, búsqueda, filtro, nota representativa antes de fotos y 24 / 47. La cabecera incorpora Back con acción real definida. Los demás conteos no caben en esta captura.

- Aprobada · `2b8651f8a89b5353277ca36ac6861d5f5e452b36a237d62a989f31943f95c161`
- Integrada · `27e3e380ef6add2d238e48c81b70893085b5748ab971dee2b7c1e3d93f51bd82`

### 54 · spirulina-en-dark-320 · NO_COMPARABLE

Espirulina EN oscura 320. La aprobada empieza en foto y evidencia. La integrada empieza en Amounts studied. El código de referencia y el PNG integrado conservan 1 a 10 gramos al día hasta 6 meses, MedlinePlus y la consulta. Falta pareja integrada del inicio para verificar visualmente ese tramo a 320.

- Aprobada · `5983115116dfa74608aeb74ea3c8881734603a6cc4b0ebe17dc555f256e8f651`
- Integrada · `1eb24c8f4e001be0a400e9e7f6e847a84d592f2682665604506ada149b156454`

### 62 · valeriana-en-dark-320 · NO_COMPARABLE

Valeriana EN oscura 320. La aprobada empieza en nombre, evidencia y fecha. La integrada empieza en Amounts studied. El código de referencia y el PNG integrado conservan 300 a 600 mg al día hasta 6 semanas, NCCIH y la consulta. Falta pareja integrada del inicio a 320. La fecha tampoco se renderiza en el código revisado.

- Aprobada · `f30b21d4bac677590a24c3c3e3b23561e7a8ecd19c5c70fcf8f6239b7e864c72`
- Integrada · `2fa9feded19966545911f45136d86465e63239c2221c7a71b2fc810353df11d2`

## Fuentes del cotejo

- [Matriz de 29 pares](matriz-suplementos.json)
- [Datos de procedencia del anexo](../../revision-editorial-2026-11-26/sesion-2-anexo-suplementos/qa/procedencia-catalogo.json)
- [Texto de las fichas V2](../../revision-editorial-2026-11-26/sesion-2-v2/modules/supplements.js)
- Código Git `9cc02a2` en `src/app/supplement.tsx`, `src/app/supplements.tsx`, `src/components/supplementsEditorial.tsx`, `src/components/supplementImages.ts`, `src/lib/supplementDisplay.ts` y lotes `src/data/supplements/`.
