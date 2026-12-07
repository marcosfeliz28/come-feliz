# Revisión de la tanda candidata-6 (puntos 2 a 8) — para Marcos

Revisión de solo lectura. Rama `chatgpt/entrega-total`, carpeta `tanda-candidata-6/`. Se contrastó con el commit base `6c3dc72` del repo. No se envió ni publicó nada.

## Veredictos

| # | Entrega | Veredicto |
|---|---|---|
| 1 | Cartas de permiso de fotos (5 marcas) y alternativa de fotos propias | CORREGIR (menor) |
| 2 | Privacidad y Términos (borrador para abogado) | CORREGIR (importante) |
| 3 | Ficha de tienda SW-4 ES/EN | BIEN, con 3 ajustes |
| 4 | Consentimiento de Génesis y requisitos del recetario | BIEN |
| 5 | Micronutrientes USDA | BIEN (recomendación: aprobar solo la Fase A) |
| 6 | Revisión web de arranque oscuro y primer uso | BIEN (severidades algo infladas) |
| 7 | Central de Marcos: error al restaurar | BIEN, creíble |

## 1. Cartas de permiso de fotos

**Qué es.** Cinco cartas bilingües, una por marca: Optimum Nutrition, NOW Foods (3 fotos), Thorne (2), Klean Athlete (2) y Nature's Way. Cubren las 9 fotos de categoría. Cada carta pide confirmar por escrito un permiso no exclusivo, sin regalías, solo para República Dominicana, 12 meses, solo en la app y en las fichas de tienda. Incluye una matriz interna de evidencia (todo en "PENDIENTE DE COTEJO") y una alternativa de 9 fotos propias (6 horas, US$0).

**Calidad.** Buena. Es prudente: no afirma que haya permiso ni afiliación, y pide exactamente los activos y hashes. Los hashes de las 18 miniaturas coinciden con `sources.json` (comprobé 3). Los 9 originales NO están en el repo, así que sus hashes no se pueden verificar; el documento lo reconoce.

**Problemas.**
- Las cartas firman «Marcos **Félix**», pero el repo y la marca usan «Marcos **Feliz**». Confirme la grafía de su apellido.
- Los nombres de archivo del anexo (`proteinas-384.webp`) no coinciden con los del repo (`thumbs/proteinas.webp`, `acidos_grasos.webp`). Es cosmético, pero un archivo no coincide con otro.
- Las cartas no dicen que la versión gratuita lleva anuncios de AdMob. Una marca puede objetar que sus fotos se vean en una app con publicidad. Conviene decirlo para que el permiso sea válido.
- «Solo República Dominicana»: las dos tiendas permiten limitar los países de distribución. La frase de que quizá no se pueda limitar es débil. Defina si la app saldrá solo en RD.
- Los enlaces a las imágenes de las marcas no se pudieron comprobar.
- La alternativa propia no tiene precio real; las 6 horas son estimación del autor.

**Marcos decide o hace.**
1. Buscar las constancias de permiso que dice tener (por foto o por marca) y guardarlas en privado. Si existen y cubren app y tienda, NO envíe las cartas.
2. Si falta alguna, decidir si envía la carta (con el apellido corregido y mención de anuncios) o usa fotos propias o ilustraciones neutras.
3. Hasta tener constancia, las fotos no deben salir en tienda ni en la app de producción.

## 2. Privacidad y Términos

**Qué es.** Dos borradores bilingües marcados «NO PUBLICAR», más una tabla de trazabilidad con el código revisado y las fuentes oficiales (Ley 172-13, Ley 358-05, Apple, Google).

**Calidad.** Honesta y cuidadosa, con muchos huecos marcados entre corchetes. Pero está escrita sobre la APK de QA, no sobre la app de producción. Por eso no sirve todavía como política de tienda.

**Contrastado con lo que debe decir.**
- Datos locales: correcto.
- Respaldo en el teléfono (JSON/CSV, confirmación y verificación al restaurar, sin fotos): correcto y consistente con el código y `docs/PRIVACIDAD.md`.
- Open Food Facts (solo texto o código, más IP): correcto.
- RevenueCat (identificador no anónimo): correcto y mejor que antes.
- Marcos «Coach de fitness y de transformación», no médico ni nutricionista, sin promesas de resultados: está en Términos §2. Correcto.
- Nada «garantizado»: correcto.

**Problemas (de más a menos grave).**
1. **No habla de anuncios de producción.** Solo dice «QA no activa anuncios». Falta AdMob, el ID de publicidad, el formulario de consentimiento, ATT en iPhone y el aviso de que los planes de pago no llevan anuncios. La página real del servidor (`server/src/pages/legal.ts`) ya lo describe. Sin esto, la política sería falsa en producción.
2. **El chat con el coach cifrado queda fuera.** Solo se dice que no se describe como activo. Falta: cifrado de extremo a extremo, retención (12 meses texto; 90 días audio y PDF), copia en el teléfono y en la PC del coach, y que el asistente del coach envía texto descifrado a Anthropic (Claude) para redactar borradores. No debe omitirse. Además hay un riesgo de promesa: nunca decir «nadie más lo ve».
3. **Faltan el servidor (Cloudflare), la foto con IA, los avisos push, la cuenta vinculada y las retenciones.** Todo está en `docs/PRIVACIDAD.md`.
4. El borrador separa «QA» de «tienda» con frases condicionales. Un lector no sabrá qué aplica. Se necesita una versión única de producción.
5. Términos: no cubre las compras de planes, retos o créditos de foto con las condiciones reales de reembolso que ya existen en `legal.ts` (devolución a criterio de Marcos, «escribirnos no garantiza ninguna devolución»). Edad mínima, foro y ley aplicable están en blanco.
6. Hay afirmaciones sobre iPhone («excluye diario y fotos de iCloud») que el propio repo marca «A VERIFICAR» en un iPhone real. No deben publicarse como hecho.

**Marcos decide o hace.**
1. Datos legales del operador: nombre legal, domicilio y país, y correos de privacidad y soporte. Hoy son campos vacíos.
2. Edad mínima y países de distribución.
3. Contratar abogado dominicano. Entregarle estos borradores junto con `legal.ts` y `docs/PRIVACIDAD.md`. Debe revisar datos de bienestar, datos de menores y retenciones, entre otras cosas.
4. Decidir qué funciones saldrán encendidas en la primera versión de tienda (anuncios, chat, IA, planes). La política se escribe sobre esa lista.

## 3. Ficha de tienda SW-4

**Qué es.** Nombre, subtítulo, descripción corta y larga, palabras clave y notas de versión, en ES y EN.

**Longitudes (las medí).**

| Campo | Resultado |
|---|---|
| Nombre ES/EN | 29/30, en límite |
| Subtítulo App Store ES/EN | 28 y 23, en límite (≤30) |
| Descripción corta Google Play ES | 78, en límite (≤80) |
| Descripción corta Google Play EN | 71, en límite |
| Descripción larga ES/EN | 892 y 829, en límite (≤4000) |
| Palabras clave | 74 y 69 bytes (≤100), en límite |
| Notas de versión | 143 y 127 (≤500), en límite |

**Precisión y riesgos de política.**
- No hace afirmaciones de salud, de resultados ni de «garantizado». Dice «valores aproximados» y que no sustituye a un profesional. Bien.
- No anuncia IA, compras, chat, planes, suplementos ni escáner, que no están comprobados.
- Dice «con comida latina» y menciona mangú, moro y habichuelas. Compruebe que esos tres platos existen en la app instalada.
- **Ajuste 1.** «coach de fitness y de transformación» va en minúscula y sin comillas. Su título oficial es «Coach de fitness y de transformación».
- **Ajuste 2.** La ficha no menciona anuncios ni compras. En Play Console hay que marcar «Contiene anuncios» y «Compras en la app». Si no, hay riesgo de rechazo.
- **Ajuste 3.** El nombre «Calorías y Macros» está bien. Pero las fotos de suplementos no deben estar en las capturas hasta aclarar el punto 1.
- Palabras clave: «peso» y «proteína» son neutras. Sin problema.

**Marcos decide.** Aprobar o cambiar la frase «creada con Marcos Feliz». Capturas nuevas desde la compilación final.

## 4. Consentimiento de Génesis y recetario

**Qué es.** (a) Un formulario de autorización de imagen para que Génesis aparezca en el perfil de Coach y en las fichas de tienda. (b) Una lista de recepción y derechos para el recetario dominicano, en estado EN ESPERA.

**Calidad.** Buena. El formulario es voluntario, no exclusivo, limitado a una foto concreta, con plazo (propuesta de 12 meses) y territorio. Prohíbe expresamente publicidad, IA y clonación. Prevé retiro y exige permiso aparte del fotógrafo. Cita el art. 44 de la Constitución, la Ley 65-00 y el Decreto 362-01.

**Problemas.**
- Faltan campos que debe llenar: nombre legal, foto exacta (anexo A), plazo, pago, contactos.
- No habla de menores de edad (si la persona lo fuera).
- Es borrador: lo debe revisar un abogado dominicano antes de firmarse.
- El recetario: la lista es completa y evita inventar autoría o licencia. No hay PDF.

**Marcos hace.** Entregar el PDF final del recetario y decir quién es el autor y quién tiene los derechos. Hablar con Génesis; definir si hay pago. Pasar el formulario al abogado.

## 5. Micronutrientes USDA

**En palabras simples.** La app ya trae, en cada alimento, seis datos: vitaminas A y C, calcio, hierro, magnesio y potasio. Hoy no se muestran. La propuesta es ponerlos en un bloque plegable «Vitaminas y minerales» en la ficha del alimento, con «Sin dato» cuando falte. No se guarda nada nuevo del usuario ni se tocan las metas de macros.

**Verificado.** La base de la app pesa 11.026.432 bytes (13.552 alimentos). Las columnas existen y los conteos coinciden (A 12.401, C 12.868, calcio 13.463, hierro 13.468, magnesio 13.176, potasio 13.271). La base editorial es de 72 MB: meterla al APK sería un error, y el documento lo dice.

**Peso del APK.** La Fase A suma 0 bytes de datos y solo un poco de código. Eso es creíble. El peso final no está medido. La Fase B (más nutrientes y totales por día) pide un presupuesto de ≤1 MiB de descarga, que es objetivo, no medición.

**Riesgos.** Datos mal mapeados (crudo/cocido, unidades) y confundir «sin dato» con cero. Lenguaje: no debe sonar a diagnóstico de carencias ni a recomendación de suplementos. El azúcar añadida queda fuera.

**Recomendación.** Aprobar solo la Fase A. Es barata y segura. Dejar la Fase B para después de ver cómo se usa. Pedir a un nutricionista una revisión de una muestra de platos dominicanos. Sus textos de «valores aproximados» deben decir que es información, no consejo.

## 6. Revisión web de arranque oscuro y primer uso

**Qué se hizo.** Se probó la versión web en Edge a 390 y 320 px, con datos ficticios. Se recorrió Registrar, bienvenida y el formulario de 4 pasos hasta guardar. Hay 4 capturas, y el informe reconoce que una está recortada a 300 px.

**Hallazgos.**

| Hallazgo | Severidad dada | Mi opinión |
|---|---|---|
| Sin fondo temprano ni indicador de carga al arrancar en web (vacío unos 300 ms, oscuro a 1,4 s) | P2 | P3. No se probó un destello blanco real |
| La bienvenida solo ofrece «Empezar», sin Volver | P2 | P2 razonable |
| Barra inferior recorta etiquetas a 320 px (Mac…, Co…, Ejerci…) | P2 | P2 razonable; confirmar en el teléfono real |
| Validación del paso 1 genérica («Check this value») | P3 | P3 |

**Calidad.** Honesta: no inventa evidencia y declara que no equivale a una prueba nativa. Es una prueba de la versión web, no de la APK ni del ZTE. El guardado completo no se repitió en español. Falta el JPEG del final.

**Marcos hace.** Nada urgente. Pasar los hallazgos a quien hace la prueba en Android (Encargo 36) para confirmarlos en el teléfono.

## 7. Central de Marcos: error al restaurar

**Qué pasa.** Al escribir una frase incorrecta y pulsar «Ya tengo una copia de la llave», la pantalla vuelve a empezar sin ningún aviso y borra lo escrito.

**Causa raíz.** Comprobé el código en `coach-app/src/renderer/app.ts`. La función `call()` guarda el error en una variable global y la borra en la siguiente respuesta exitosa. Al fallar la restauración, `renderError()` vuelve a ejecutar `setup()`. Esa función pide `setup:status`, que tiene éxito y borra el error antes de que el formulario nuevo dibuje su aviso. El mismo fallo afecta al botón «Crear la llave», que usa el mismo patrón.

**Es creíble.** Sí, totalmente: el código lo confirma. Es un bug de interfaz, no del cifrado ni de datos. Limitación: se probó con Electron 38, no con el 45 del manifiesto, y con un IPC simulado, sin restauración real.

**Corrección propuesta.** Mostrar el error en el formulario abierto, sin volver a pedir estado. Diferenciar error, cancelación y éxito. Desactivar el botón mientras trabaja. Es pequeña y de bajo riesgo. Debe probarse con Electron 45 y una copia sintética, incluido el camino de crear.

**Marcos decide.** Aprobar el arreglo. Mientras tanto, si una restauración «no hace nada», es que la frase está mal.

---

## Qué debe decidir o hacer Marcos, en orden

1. Confirmar la grafía de su apellido (Feliz o Félix) y corregir las cartas.
2. Buscar las constancias de permiso de las fotos. Si no están, decidir si las pide o usa fotos propias.
3. Datos legales del operador (nombre, domicilio, correos) y edad mínima.
4. Contratar abogado para política, términos, consentimiento de Génesis y recetario.
5. Decidir qué funciones salen en la primera versión de tienda (anuncios, chat, IA, planes). La política depende de eso.
6. Aprobar la Fase A de micronutrientes.
7. Aprobar el arreglo de la Central de Marcos.
8. Entregar el PDF del recetario con autor y derechos.
