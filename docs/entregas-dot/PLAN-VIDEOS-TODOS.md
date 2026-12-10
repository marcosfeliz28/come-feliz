# Come Feliz — PLAN DE VIDEOS PARA CLAUDE (todos, sin generar)

**Corte:** 2026-12-10 UTC  
**Estado:** documento privado de decisión; no integrado, no publicado y sin ejecución de generación.  
**Decisor final:** Claude. Marcos conserva la aprobación técnica/editorial del ejercicio.

## 1. Regla de oro

Este plan organiza material existente y una futura producción. No autoriza generar, gastar créditos, subir referencias privadas, enlazar medios a fichas, modificar la app ni publicar. Antes de producir cualquier clip, Claude debe elegir el ID canónico y la variante exacta; el nombre parecido no basta.

## 2. Fuentes reales recuperadas

1. **Catálogo canónico declarado:** repositorio privado `marcosfeliz28/come-feliz`, ref `f0a23a6522370f687e7657c37e965c15e76e2be9`, `src/data/own-exercises.json`, 60 fichas. La evidencia local conserva el cruce, pero no los bytes de ese JSON; Claude debe volver a leer la ref elegida antes de integrar.
2. **Catálogo histórico con foto y video:** `cf-historical-recovery/Come_Feliz_61_ejercicios_122_videos_ES_EN.zip`. Contiene 61 IDs, 122 posters JPG y 122 MP4, una variante Marcos y una variante mujer por ID.
3. **Inventario real de video:** `Come-Feliz-Auditoria-159-Videos.zip`, `01-inventario-completo-159.csv`: 159 archivos, 159 SHA distintos, todos 1280×720 y 24 fps según el inventario.
   - 122 archivos de guía histórica (61 × 2 personajes).
   - 37 archivos `assets/own-exercises/videos`.
   - 95 `LEGIBLE EN MUESTRAS`.
   - 8 `REHACER ENCUADRE`.
   - 8 `REHACER TÉCNICA`.
   - 23 `REVISAR`, 4 `REVISAR ENCUADRE`, 21 `REVISAR TÉCNICA`.
4. **Revisión dinámica del carril externo:** `come-feliz-video-external-master-20261206-v3/RECONCILIACION-59-39-16.md`: 42 PASS técnicos provisionales, 5 HOLD, 1 archivo faltante dentro del histórico de 48.
5. **IDs externos reconciliados:** `come-feliz-video-external-master-20261206-v4/RECONCILIACION-ID-42.csv`: 41 jobs coinciden inequívocamente con 36 IDs; un job de marcha en el sitio no coincide con `caminata-con-mancuernas`.
6. **Fotos nuevas reales:** `cf-entrega-total-stage/fotos/INVENTARIO-FOTOS.csv`. Son pares inicio/final con SHA y estado explícito `candidato_no_aprobado` o `retenido`; no se convierten en fotos canónicas por estar presentes.
7. **Piloto reutilizable ya validado:** `come-feliz-block3-reuse-20261209/`: cinco remux sin recodificar, 5.041667 s, 121 cuadros, H.264 1280×720/24, sin audio y flujo decodificado idéntico al original.

## 3. Estados que Claude debe usar

| Estado | Significado operativo | Acción |
|---|---|---|
| **ACEPTADO** | Existe archivo, ID/variante/equipo coinciden, el movimiento completo fue revisado y no hay defecto bloqueante conocido. Sigue siendo provisional hasta Claude/ZTE. | Puede entrar al piloto o a un lote de revisión. No publicar automáticamente. |
| **RETENIDO** | Existe archivo, pero hay defecto técnico, de continuidad, apoyo, encuadre, identidad o decisión editorial pendiente. | No sustituir, no generar por inercia y no mezclar con “falta”. |
| **FALTA** | No existe archivo de video recuperable para la variante requerida, o el catálogo canónico exige una variante sin candidato exacto. | Solo aquí se abre una futura orden de producción, después de confirmar ID y presupuesto. |
| **NO VERIFICABLE** | El archivo existe, pero la toma o la evidencia no permite comprobar un criterio concreto. | Es RETENIDO con causa `NO_VERIFICABLE`; no contarlo como faltante ni como fallo técnico demostrado. |

Un clip puede estar `ACEPTADO` para revisión de lote sin estar aprobado para integración o publicación.

## 4. Reconciliación de IDs y alias — no duplicar

- `puente-con-mancuerna` no es `puente-gluteos`: la carga visible define la variante.
- `pantorrilla-en-maquina-de-pie`, `pantorrilla-en-maquina-sentado`, `elevacion-talones-pared`, pantorrilla Smith y pantorrilla con mancuerna son variantes distintas.
- `press-de-hombros-con-mancuernas`, `press-de-hombros-en-maquina` y `press-vertical-con-barra` son tres fichas, no tres nombres para un mismo medio.
- `apertura-en-maquina` (pecho) no es `apertura-posterior-en-maquina` ni `apertura-inversa-banco`.
- `extension-de-cadera-en-maquina` no sustituye `patada-cuadrupedia`.
- `peso-muerto-rumano-en-smith`, `peso-muerto-rumano`, `peso-muerto-unilateral` y `peso-muerto-con-barra` no son intercambiables.
- `paso-lateral-en-semisentadilla` sin banda no sustituye `caminata-lateral-banda`.
- Marcha con mancuernas en el sitio no sustituye `caminata-con-mancuernas`, que exige desplazamiento real.
- `levantamiento-en-w`, `superman`, `bird-dog` y `elevacion-contralateral-prono` conservan IDs separados.
- `estiramiento-pecho` de pie y `estiramiento-de-pecho-en-marco` son variantes separadas.
- Para candidatos múltiples no elegir por fecha o tamaño: `bicho-muerto` (3), `abdominal-en-maquina` (2), `remo-inclinado-con-mancuernas` (2) y `extension-de-triceps-en-maquina` (2) requieren decisión editorial de un solo master.

## 5. Catálogo histórico con foto real recuperada

Los siguientes 61 IDs tienen poster y MP4 para Marcos y mujer en el ZIP histórico. La presencia prueba inventario, no aceptación técnica:

`sentadilla`, `puente-gluteos`, `zancada`, `flexiones`, `flexiones-rodillas`, `superman`, `plancha`, `saltos-tijera`, `caminata`, `hip-thrust`, `puente-una-pierna`, `patada-cuadrupedia`, `abduccion-cuadrupedia`, `almeja-banda`, `caminata-lateral-banda`, `sentadilla-sumo-mancuerna`, `sentadilla-bulgara`, `zancada-atras`, `peso-muerto-rumano`, `subida-banco`, `frog-pump`, `sentadilla-goblet`, `sentadilla-frontal-mancuernas`, `zancada-lateral-mancuernas`, `press-pecho-mancuernas`, `press-inclinado-mancuernas`, `curl-martillo`, `remo-unilateral-banco`, `peso-muerto-unilateral`, `encogimiento-mancuernas`, `extension-triceps-sobre-cabeza`, `patada-triceps`, `elevacion-diagonal`, `elevacion-frontal`, `apertura-inversa-banco`, `curl-biceps-sentado`, `elevacion-lateral`, `flexion-munecas`, `extension-munecas`, `bird-dog`, `flexiones-pared`, `postura-nino`, `elevacion-contralateral-prono`, `crunch`, `crunch-inverso`, `plancha-lateral-rodillas`, `plancha-lateral-piernas`, `elevacion-talones-pared`, `estiramiento-pantorrilla`, `estiramiento-pecho`, `estiramiento-flexor-cadera-zancada`, `estiramiento-cadera-90-banco`, `estiramiento-triceps`, `estiramiento-mariposa`, `perro-boca-abajo`, `extension-rodilla-sentado`, `plancha-alta-rotacion`, `movilidad-tobillo-pared`, `equilibrio-una-pierna`, `marcha-sentado`, `estiramiento-biceps-sentado`.

**Regla de recuperación:** usar el número de archivo histórico solo como localizador. El ID textual y la variante de equipo/personaje son la identidad. Si el catálogo actual de 60 no contiene uno de los 61 históricos, queda `RETENIDO_ALIAS_O_FICHA_RETIRADA`, nunca se recrea automáticamente.

## 6. Inventario propio real: clasificación inicial

### 6.1 Aceptados como base de comparación

El inventario de 159 marca 11 propios `LEGIBLE EN MUESTRAS`; deben conservarse y pasar revisión dinámica antes de promoción final:

`apertura-en-maquina`, `apertura-posterior-en-maquina`, `curl-con-barra`, `elevacion-de-rodillas-en-estacion`, `jalon-al-pecho-en-maquina`, `peso-muerto-con-barra`, `prensa-de-piernas`, `puente-con-mancuerna`, `remo-con-barra`, `remo-en-maquina-de-aire`, `sentadilla-con-barra`.

### 6.2 Retenidos con archivo existente

- **Retoma técnica explícita:** `caminata-con-mancuernas`, `extension-de-cadera-en-maquina`, `levantarse-del-piso-sin-salto`.
- **Revisión de equipo/apoyo/continuidad:** `abdominal-en-maquina`, `abduccion-en-maquina`, `bicho-muerto`, `curl-en-maquina`, `curl-femoral-sentado`, `dominada-asistida`, `estiramiento-de-cadera-arrodillado`, `estiramiento-de-pecho-en-marco`, `extension-de-rodilla`, `extension-de-triceps-en-maquina`, `levantamiento-en-w`, `pantorrilla-en-maquina-de-pie`, `pantorrilla-en-maquina-sentado`, `peso-muerto-rumano-en-smith`, `press-de-hombros-con-mancuernas`, `press-de-hombros-en-maquina`, `press-de-pecho-en-maquina`, `press-vertical-con-barra`, `remo-en-maquina-con-apoyo`, `remo-inclinado-con-mancuernas`, `rodar-barra-desde-rodillas`, `rotacion-de-torso-en-maquina`, `toques-de-talon`.

`NO_VERIFICABLE` se aplica como causa, no como ausencia, cuando la toma oculta agarres, apoyo, lateralidad o el segundo lado.

### 6.3 Falta demostrada

- Job externo `70bd6397-c066-4930-a58a-ea48d361ff0a`: no produjo MP4; es `FALTA_ARCHIVO` y no debe contarse como clip revisado.
- Todo ID presente en el catálogo canónico de 60 que no aparezca, por coincidencia exacta, en los 159, en el ZIP histórico o en los 36 IDs externos queda `FALTA_POR_CONFIRMAR_CATALOGO`. No asignar nombre hasta volver a leer `src/data/own-exercises.json` en la ref elegida.
- Las cuatro propuestas editoriales del bloque 4 (`press-pallof-de-pie`, `pronacion-supinacion-mancuernas`, `extension-espalda-pelota`, `curl-nordico-asistido`) no son faltantes del catálogo actual: son propuestas sin integrar.

## 7. Especificación maestra de clips futuros

- **Lienzo:** 1280×720 exactos, 16:9, píxel cuadrado.
- **Duración:** 4–6 s; objetivo 5.0 s.
- **Cadencia:** 24 fps constante preferida.
- **Cámara:** fija, sin zoom, paneo, órbita, corte ni cambio de lente.
- **Audio:** ninguna pista de audio.
- **Movimiento:** una repetición completa; inicio y final pueden usarse como cuadros guía, pero nunca como dos fotos enlazadas o animadas.
- **Bucle real:** la referencia editorial de “final” representa la posición intermedia o pico del movimiento; el video continúa y vuelve a la postura inicial antes de terminar. El último fotograma debe enlazar con el primero sin salto. No pedir al modelo que conecte dos posturas terminales diferentes ni invertir el movimiento para fabricar un retorno que cambie la técnica.
- **Encuadre:** cuerpo y equipo necesarios completos; margen superior/lateral; manos, pies, discos, banco, plataforma y puntos de apoyo nunca cortados.
- **Fondo:** contraste suficiente contra ropa, extremidades, carga y equipo; sin texto, logos ni personas adicionales.
- **Archivo:** MP4 H.264 compatible, `moov` al inicio (`faststart`), inicio temporal 0, sin cuadros corruptos.

## 8. Criterios técnicos por tipo

### Continuidad

- Inicio → fase de esfuerzo → control → regreso completo, sin teletransporte de manos, pies, carga, banco o máquina.
- Identidad, ropa, equipo, número de discos y geometría permanecen constantes.
- Los ejercicios alternos muestran ambos lados cuando la ficha dice alternar; si el clip representa un lado solamente, declararlo en la ficha y no fingir alternancia.
- Estáticos: entrada breve, postura sostenida legible y salida o regreso; no confundir una pose aislada con una repetición.

### Apoyos

- Pie completo o antepié visible según la técnica; talón no flota cuando debe permanecer apoyado.
- Rodillas, codos, pecho, espalda o pelvis mantienen el contacto indicado con banco, pared, colchoneta o almohadilla.
- En máquina, el cuerpo contacta los pads correctos y el pivote se alinea con la articulación pertinente.
- Barras, mancuernas y agarres permanecen en manos sin cambiar forma o atravesar el cuerpo.

### Encuadre

- Plano general solo cuando el desplazamiento lo exige; movimientos pequeños de muñeca, escápula o tobillo requieren plano más cercano.
- Vista 3/4 para verificar lateralidad, ambos codos/manos y simetría; perfil cuando el recorrido articular sea la prioridad.
- En press vertical, barra y ambos discos completos en la fase alta.
- En pasos/caminatas, dejar espacio de recorrido y conservar ambos pies visibles.
- En ejercicios de suelo, mostrar toda la colchoneta útil y el perfil lumbopélvico.

### Técnica

- Una repetición controlada, sin rebote ni rango inventado.
- Columna y pelvis estables cuando la ficha lo exige; articulación objetivo produce el movimiento.
- La resistencia mecánica se mueve de forma coherente con palanca, cable, pila o trineo.
- No considerar “correcto” un clip solo porque el nombre o el prompt coincide; revisar el movimiento completo.

## 9. Piloto de cinco — primero, sin generación ahora

Claude debe revisar primero los cinco candidatos ya existentes en `come-feliz-block3-reuse-20261209/candidates/`:

1. `curl-femoral-sentado`
2. `pantorrilla-en-maquina-de-pie`
3. `pantorrilla-en-maquina-sentado`
4. `peso-muerto-rumano-en-smith`
5. `press-vertical-con-barra`

Cada uno tiene original, derivado, SHA y validación temporal en `come-feliz-block3-reuse-20261209/CANDIDATOS.csv`. El piloto termina con una decisión por clip: `ACEPTAR_MASTER`, `RETENER_CAUSA` o `RECHAZAR_VARIANTE`. No continuar por mayoría automática.

Este es el **piloto gratuito de revisión de cinco existentes**: costo nuevo `0`, consumo `0` y generación `0`. No confundirlo con un piloto nuevo cotizado.

### Piloto nuevo cotizado — no autorizado

Si más adelante Claude y Marcos autorizan producir cinco faltantes inequívocos, el estimado sería:

- Wan 3.0: 5 × 7.50 = **37.50 créditos**.
- Kling 4.0 image-to-video: 5 × 12.50 = **62.50 créditos**.

Este segundo piloto no está autorizado ni reservado. No seleccionar sus cinco IDs hasta fijar faltantes reales contra el catálogo canónico.

## 10. Lotes posteriores de diez

Solo después de que Claude cierre el piloto:

- **Lote 1 — máquinas, candidato único:** prensa, extensión de rodilla, curl en máquina, jalón, dominada asistida, abducción, press de pecho, press de hombros, remo con apoyo, elevación de rodillas.
- **Lote 2 — pesos libres, candidato único:** sentadilla con barra, peso muerto con barra, remo con barra, curl con barra, press con mancuernas, puente con mancuerna, apertura en máquina, apertura posterior en máquina, extensión de cadera en máquina, remo de aire.
- **Lote 3 — suelo/estiramientos, candidato único:** levantamiento en W, estiramiento de cadera arrodillado, estiramiento de pecho en marco, rollout, rotación de torso, toques de talón y otros cuatro IDs exactos que Claude confirme en la ref canónica.
- **Lote 4 — candidatos múltiples:** bicho muerto, abdominal en máquina, remo inclinado con mancuernas y extensión de tríceps en máquina. Primero seleccionar un solo master por ID; completar hasta diez únicamente con IDs canónicos sin duplicados.
- **Lotes siguientes:** máximo diez IDs exactos, agrupados por familia de cámara/equipo para reducir variación. No rellenar un lote con aliases ni variantes parecidas.

Paso lateral, levantarse del piso y tríceps en máquina permanecen retenidos si Claude mantiene la pausa vigente; este plan no la levanta.

## 11. Cotización, saldo y presupuesto

Cotización verificada por conector Higgsfield en la cuenta habitual, comunicada el 2026-12-10. No se abrió ni ejecutó generación desde este plan y no se subieron medios privados.

- **Plan/saldo visible:** Ultra, **286.32 créditos**.
- **Configuración cotizada:** 5 s, 720p, 16:9, un clip, sin audio solicitado.
- **Presupuesto autorizado para gastar:** **0 créditos** hasta instrucción explícita.

| Preset real cotizado | Tipo | Costo estimado por clip | Piloto nuevo de 5 | Capacidad máxima teórica con 286.32 | Saldo teórico tras máximo uniforme |
|---|---|---:|---:|---:|---:|
| Wan 3.0 | video según preset cotizado | 7.50 créditos | 37.50 créditos | 38 clips | 1.32 créditos |
| Kling 4.0 | image-to-video, 720p | 12.50 créditos | 62.50 créditos | 22 clips | 11.32 créditos |

Los valores son **estimados de cotizador**, no garantía de generación, formato final ni gasto. Las capacidades 38 y 22 suponen precio uniforme, cero reserva, cero reintentos y ningún otro cargo; no son un compromiso de cobertura. Una previsión responsable debe reservar al menos una retoma por clip y recalcular con el precio visible inmediatamente antes de cualquier autorización.

Ambos catálogos cotizados aceptan cuadro inicial y final. Para producir un bucle, el cuadro llamado “final” se usa como guía del pico/intermedio y el clip debe regresar a la postura inicial dentro de sus 5 s. No se encadenan dos posturas distintas como si fueran un bucle.

Para Kling, la opción “sin audio” del cotizador requiere verificación del archivo entregado. Si apareciera una pista de audio, preparar un derivado mudo por remux y conservar original, derivado, SHA y validación temporal; no asumir silencio por la interfaz.

### Cobertura de faltantes conocidos

- Archivo externo faltante documentado: **1** (`70bd6397…`), pero su `catalog_id`/variante exacta sigue pendiente.
- Faltantes conocidos con variante inequívoca y aprobada para producir: **0**.
- Subtotal cotizable de faltantes inequívocos: **0.00 créditos** en este corte.
- No presentar una cifra histórica como “catálogo C22”: ese conjunto no está fijado por una lista canónica accesible. Los huecos siguen abiertos hasta leer los 60 IDs de la ref elegida y cruzarlos uno a uno.

Cuando exista autorización nueva, la orden debe registrar: proveedor/cuenta, fecha UTC, preset exacto, resolución, duración, créditos por intento, saldo visible actualizado, IDs canónicos, variante/equipo, reserva de retomas y cobertura conservadora. Cotizar sin subir referencias privadas y detenerse antes de generar.

## 12. Checklist de cierre para Claude

1. Leer de nuevo los 60 IDs de la ref que se vaya a integrar.
2. Emitir un alias map unívoco `fuente → catalog_id`; cero destinos múltiples silenciosos.
3. Verificar SHA y disponibilidad de foto inicio/final y MP4.
4. Clasificar cada ID en `ACEPTADO`, `RETENIDO` o `FALTA`; añadir `NO_VERIFICABLE` solo como causa del retenido.
5. Cerrar el piloto de cinco.
6. Elegir un único master en cada grupo duplicado.
7. Solo entonces preparar lotes de diez y, si hay autorización nueva, cotización actual.
8. Probar en ZTE antes de integrar; integración y publicación requieren decisión separada.

## 13. Comprobación de no acción

- Videos generados: **0**.
- Créditos consumidos: **0**.
- Referencias privadas subidas: **0**.
- Archivos de app modificados: **0**.
- Medios integrados o publicados: **0**.

## Anexo A — alternativa Google Flow con Veo 3.1 Lite

**Propósito:** dejar una alternativa pública para una futura decisión de Claude. Este anexo no autoriza iniciar sesión, transferir fotos, crear un proyecto, generar, comprar créditos, gastar ni publicar. Tampoco sustituye ni modifica la documentación de Higgsfield de la sección 11.
### A.1 Base oficial consultada

Según la documentación pública de Google Flow consultada el 2026-12-10:

- Todas las cuentas reciben **50 créditos de Flow por día**; los créditos diarios no usados no se acumulan y el siguiente refresco se activa a partir de la primera generación. Los planes de pago añaden créditos mensuales. Fuente: [Manage your Google Flow credits](https://support.google.com/flow/answer/16526234?hl=en).
- Veo 3.1 Lite crea videos de **4, 6 u 8 segundos**, en **720p**, con ambos aspect ratios, y admite `Frames to Video: First` y `Frames to Video: First and last`. Fuente: [Learn about Google Flow models & supported features](https://support.google.com/flow/answer/16352836?hl=en).
- La tarifa pública de Veo 3.1 Lite es **5 créditos por generación para Google AI Ultra** y **10 créditos para los demás usuarios**. Algunos Ultra 20x pueden tener modo Lower Priority a 0 créditos, sujeto a elegibilidad. Las tarifas y límites pueden cambiar y deben confirmarse en Settings antes de generar.

### A.2 Cotización pública frente a saldo real

| Dato | Estado en este plan |
|---|---|
| Créditos diarios publicados | 50 por día, según ayuda oficial. |
| Tarifa pública no Ultra | 10 créditos por generación Veo 3.1 Lite. |
| Tarifa pública Ultra | 5 créditos por generación; no atribuirla a la cuenta sin verificar el plan. |
| Saldo real de la cuenta Google habitual | **NO VERIFICADO**; no se inició sesión ni se consultó cuenta. |
| Región y elegibilidad de Flow/Veo | **NO VERIFICADAS**. |
| Presupuesto autorizado | **0 créditos**. |

La cifra de 50 diarios es una asignación pública, no prueba que hoy estén disponibles en una cuenta concreta. Sin verificar región, cuenta, plan, saldo visible y costo mostrado en Settings, no existe cobertura operativa confirmada.

### A.3 Configuración objetivo y límites

- Modelo de referencia: **Veo 3.1 Lite**.
- Resolución: **720p**.
- Orientación: **horizontal 16:9**.
- Duración compatible más cercana al plan: **4 s o 6 s**; Flow no publica una opción de 5 s para Veo 3.1 Lite.
- Modo previsto: `Frames to Video: First and last`, solo después de aprobar las referencias exactas.
- La documentación oficial confirma ambos aspect ratios y cuadros primero/último, pero este anexo no afirma contenedor, códec, fps, ausencia de audio ni comportamiento de exportación. Todo eso requiere inspeccionar el archivo real.

### A.4 Regla técnica de repetición

Para una repetición fluida, la postura del primer y del último fotograma debe coincidir: `inicio → pico/intermedio → regreso al inicio`. Un clip `inicio → pico` demuestra solo **media repetición** y no es un bucle, aunque use dos cuadros de referencia. No usar una postura final distinta como último fotograma de un supuesto loop.

Antes de aceptar un resultado se debe comprobar:

1. continuidad de ida y regreso;
2. identidad y geometría constantes;
3. apoyos visibles durante todo el ciclo;
4. primer y último fotograma equivalentes;
5. resolución/aspect ratio reales del archivo exportado;
6. presencia de audio y creación de derivado mudo por remux si hiciera falta;
7. marca de agua visible y/o metadatos de procedencia del archivo exportado;
8. condiciones de descarga/exportación y uso aplicables a la cuenta y región;
9. SHA del original y de cualquier derivado.

### A.5 Piloto prioritario propuesto — no autorizado

Priorizar, si Claude y Marcos autorizan una prueba futura, **un solo piloto de apoyo de pies con el par identificado como “v2 #81”**. El archivo local vacío no representa el estado del Drive. El coordinador raíz verificó en la carpeta privada (`shared=false`) las dos fases PNG de 1536×1024 y emitió `PASS` editorial/producto:

- **Fase baja:** [Drive privado](https://drive.google.com/file/d/1F6_I2-C7Hx7QbqeNKdKSS8zPJ09GOvV7/view), SHA-256 `bfecfb43b386186b569adf4ef758047f21e4900e0753647b7dac60c6d6416fc4`.
- **Fase alta:** [Drive privado](https://drive.google.com/file/d/19qWaC3rIyDXeULH7HooX578vinLoL-79/view), SHA-256 `4cb1e32553bbbc103cdcb48559ce85e8819167f0ff9ca18c33ad2afa744fd1eb`.

Estado corregido: `PAR_V2_81_COMPLETO_EN_DRIVE_PASS_EDITORIAL_PRODUCTO`. Este PASS valida las dos imágenes y su coherencia editorial/producto; **no existe prueba de video** y no autoriza generación, descarga, transferencia fuera del Drive, integración ni publicación.

Objetivo del piloto: comprobar si Flow mantiene simultáneamente el antepié sobre el apoyo correcto, el disco estable sobre la pierna, el recorrido del talón, la geometría del banco/equipo y el regreso exacto a la postura inicial.

Puertas previas obligatorias:

- verificar que Google Flow esté disponible en la región y cuenta habitual;
- verificar plan, saldo real y tarifa visible en Settings;
- volver a cotejar en Drive ambos IDs, dimensiones y SHA inmediatamente antes de cualquier uso;
- obtener autorización separada para transferir o usar las fotos como referencias; el PASS actual no la concede;
- confirmar que la variante es inequívoca para el ID canónico elegido;
- confirmar política de marca de agua/procedencia y exportación;
- aprobar 4 s o 6 s y el criterio de bucle;
- obtener autorización separada para subir referencias y generar.

Hasta cumplir todas las puertas: **0 archivos transferidos, 0 créditos presupuestados, 0 generaciones y 0 publicaciones**.

