# Regresión web independiente · Sesión 2 V2

**PASS** · 27 nov 2026, 11:07:08 a 11:08:03 UTC. Chromium headless con DPR 2 y movimiento reducido. Once rutas, dos temas, ES/EN, 320 × 700 y 390 × 844 px. Los cinco hashes de la implementación coinciden al inicio y al cierre.

| Cobertura | Resultado |
|---|---|
| 528 combinaciones nominales | Estados generales y variantes de Formulario, Requisitos, Seguimiento y Chat. Verifiqué título principal, idioma, tamaños mínimos de texto y controles visibles, nombres de botón y anchura. Cero desbordamientos horizontales detectados. |
| 88 vistas nominales al 200 % | El control real `textScale=2` duplica el tamaño computado de H1 y activa el reflujo. Cero desbordamientos horizontales. |
| 18 estados críticos al 200 % | Nueve escenarios bilingües de Chat, resumen y error de Formulario, Requisitos y reembolso. Todos conservan el contenido dentro de los límites horizontales del panel. |
| 12 recorridos de interacción | Selección de plan y reto, precio y destino, filtros de requisitos, ocho preguntas y edición, confirmar/reintentar localmente, catálogo de 512 entradas, foco de teclado, estado de Seguimiento y privacidad expandida. |
| 96 comprobaciones dirigidas dentro de las matrices | 16 de Catálogo, 32 de imagen y pie exterior, 32 de literal, tipo y fuente de cantidades estudiadas y 16 de tipografía de Valeriana. Estas comprobaciones reutilizan combinaciones anteriores. |

Las nueve fotos de Catálogo se decodificaron en cada una de las 16 configuraciones. Las 144 mediciones dieron cajas cuadradas y resoluciones nativas de 384 px a tamaño nominal y de 1024 px a texto 200 %. El aviso de fotografías representativas precede a la retícula y la cabecera carece de un control Atrás inoperante. Espirulina conserva los 1024 × 1024 px nativos, la caja cuadrada y el pie exterior. Los pies de Coach y Espirulina miden 16 o 32 px según la escala. Valeriana carga la cara IBM Plex Sans Italic real para el binomio y conserva en redonda el complemento.

Comparé ambos bloques de cantidades con `src/data/supplements/batch-01.json` del snapshot `191584d23a8a4dacf452bc7c91c1018ea431641b`, con SHA del catálogo concordante. Los literales ES/EN conservan el tipo estudiada y la URL oficial. La fecha es de consulta de la fuente. El bloque indica consultar a un médico y explicita que la cantidad descrita no constituye una recomendación personal. Fuente, cantidad y precauciones se alcanzan por desplazamiento.

La búsqueda de frases retiradas abarcó cabecera, cuerpo y estados de Requisitos, Formulario, Seguimiento y Chat. También se abrió Privacidad y avisos para comprobar su texto. Cero apariciones de las frases retiradas sobre privacidad, cifrado, lectura o entrega a Marcos y reembolso real. Cero excepciones de JavaScript, fallos de recursos, operaciones de escritura o tráfico externo durante las pruebas. El protocolo detectó dos aserciones obsoletas en la primera ejecución, sobre un selector de fuente que ahora tiene dos instancias y la formulación española de privacidad. Se actualizaron las aserciones y se repitió íntegra la matriz. El código de la maqueta se mantuvo durante ambas ejecuciones.

| Archivo | SHA-256 de inicio y cierre |
|---|---|
| `core.js` | `0119a8b7210693e1c4bddf028c2b6de3ddb6e1b7c3c9798e55556652c472c507` |
| `editorial.css` | `4c99deffb5d5fe8d0bf1c0578ce20cae34fda6af58ce458f741f5870dd016f4e` |
| `modules/coach-services.js` | `617ce3463d894925d0374c00385541e35dd0a60e13a3d4b268eaf590811ffdc2` |
| `modules/forms-chat.js` | `6c2bb998148356e243561be42742f2485205b1c91d09f468bd90e7fe4a557d52` |
| `modules/supplements.js` | `d47f65b8bf50449bdbf5028e35a6601c96d364c75f23deb71e36e31405a5126b` |

La regresión abarca el prototipo local. Las pruebas de app, teléfono físico, lector de pantalla nativo y conformidad WCAG integral quedan fuera. No se produjeron capturas ni se modificó la interfaz. [Script reproducible](regresion-final-web.cjs) · [Registro JSON](regresion-final-web.json)

## Reproducción

Con el sitio local servido y Playwright instalado, ejecutar `node qa/regresion-final-web.cjs` desde la carpeta de la sesión. `REVIEW_BASE` permite usar otra URL base. `REVIEW_CHROMIUM` permite especificar el ejecutable de Chromium. `REVIEW_CATALOG` permite cotejar un `batch-01.json` local y verificar su SHA exacto. Si se omite, se usan los dos objetos archivados en el delta. [Delta de referencia](delta-dosis-documentadas.json)
