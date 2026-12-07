# QA Encargo 42: candidata-9 en el ZTE y la Central (7 de diciembre de 2026)

**Resultado:**
- **PASAN:** Suplementos y TalkBack en Suplementos.
- **Borrar todos mis datos** pasa, pero restaurar la copia sigue cerrándose por falta de memoria.
- **No se puede probar el chat** porque está apagado en la QA.
- **La Central:**
  - el borrador se conserva al cerrar y volver a abrir;
  - la cuenta atrás de colores **FALLA en la lista**, aunque sí se ve bien dentro de cada plan.

## Qué se probó
- **Candidata-9:**
  - bundle `candidata-9-73403dba.bundle` de 136 863 bytes, con SHA-256 `548bf0cd…4f929ab7e`; coincide con el LEEME;
  - es incremental sobre la candidata-8 (prerrequisito `4d0fe9c7`) y `git bundle verify` dio OK;
  - cabeza `73403dba`, árbol `85460234a8ac453dd50dd4c1fa7e05f43d0321ac`.
- **`npm ci` real** en una copia nueva (`cand9`), sin enlaces a otra carpeta. También `npm ci` real en `coach-app`.
- `verify:qa-config` en verde. Compilé solo la QA, con el perfil `qa` de `eas.json` y sin parches; `git status` quedó vacío. Gradle tardó 9,4 min.
- **APK:** 161 334 981 bytes (**153,9 MB**), con SHA-256 `7c29c108…f0422b5`.
  - Son 2,07 MB menos que la candidata-8 (155,8 MB), como dice el LEEME.
  - `aapt`: `com.marcosfeliz.comefeliz.qa`, «Come Feliz QA».
- **Instalación:** solo la QA. La app normal sigue con su fecha (3-oct).
- Capturas en `assets/ui/qa/encargo-42/`; las de la Central, en `central/`.
- Se hizo después de la limpieza del encargo 43, con menos apps en el teléfono.

| # | Paso | Resultado |
|---|---|---|
| 1 | Suplementos | **PASA** |
| 2 | TalkBack en Suplementos | **PASA** (con nota) |
| 3 | Borrar todos mis datos y restaurar | **PASA** el borrado; **FALLA** la restauración sin liberar memoria |
| 4 | Horario del chat | **NO SE PUEDE PROBAR**: el chat está apagado en la QA |
| 5 | Central en Windows | **PASA** el borrador; **FALLA** el color de la cuenta atrás en la lista |

### 1. Suplementos: PASA
- **El catálogo usa iconos de categoría** y no fotos de marca: Proteínas 24, Aminoácidos 47, Vitaminas 38, Minerales 54, Ácidos grasos 22, Rendimiento 28, Plantas 189, Probióticos 7… (`1-sup-a.png`).
- Debajo del título se ve **«Marcos es Coach de fitness y de transformación, no médico ni nutricionista.»**, y también en cada ficha.
- **«Evita»** está al final, después de la Z, con el texto «Sustancias prohibidas o de alto riesgo. Están aquí para que sepas qué son, no para usarlas.» Incluye DMAA, Efedra, SARMs y Yohimbe (`1-sup-fin.png`).
- **DMAA** abre con el aviso rojo «Sustancia prohibida o no aprobada: evítala». Incluye la nota de la WADA para quien compite y dice «Sin fotografía individual» (`1-sup-dmaa.png`).
- **«batida»** da 50 fichas, todas de proteínas: aislado de suero, caseína, ganador de masa… (`1-sup-batida.png`).
- **«Relacionados»** aparece en la ficha del aislado de suero: caseína micelar, colágeno, proteína de huevo… (`1-sup-relacionados.png`).
- **Accesos:**
  - desde **Coach**, la tarjeta «Suplementos» (`1-acceso-coach.png`);
  - desde **Hoy**, la fila «Suplementos» en «Tu día» (`1-acceso-hoy.png`).
  - Los dos abren el catálogo.
- Detalle (P3): justo después de desplazar la pantalla, **el primer toque no hace nada** y hay que tocar otra vez. Pasó en Hoy y en Coach.

### 2. TalkBack en Suplementos: PASA (con nota)
Leído en el árbol de accesibilidad, como en el encargo 39. No probé los gestos reales de TalkBack.
- **Enlaces:** «Abrir fuente: FDA: DMAA in Products Marketed as Dietary Supplements · se abre en el navegador» (`2-dmaa-fuentes.png`).
- **Categorías:** etiquetas cortas, como «Proteínas, 24 fichas, filtro».
- **Fichas:** «Abrir ficha de Zinc».
- Nota: la coma del encargo 39 (D1) sigue en Ajustes, por ejemplo en «, Borrar todos mis datos de este teléfono, …».

### 3. Borrar todos mis datos (solo la QA)
- **Ajustes → «Borrar todos mis datos de este teléfono»** (`3-fila.png`): «Deja la app como recién instalada. No toca tu cuenta en el servidor.»
- **El aviso** explica qué se borra, que no se puede deshacer y que no borra lo del servidor. Ofrece **«Guardar copia primero»**, «Continuar» y «Cancelar» (`3-modal.png`).
- **Guardar copia primero:**
  - abre el menú de compartir (Drive, Gmail, Quick Share, Bluetooth, WhatsApp) y no da opción de guardar en el teléfono (`3-guardar.png`);
  - la subí al Drive de norexos2804, igual que en el encargo 41: es un archivo de 4292 bytes, solo con datos de prueba;
  - la bajé a la PC y la puse en Descargas del teléfono.
- **Escribir BORRAR:**
  - «Borrar todo» está **desactivado** (`enabled=false`) hasta que se escribe BORRAR, y se activa después (`3-dialogo.png`, `3-borrar-escrito.png`);
  - aviso: «Listo: se borraron los datos de este teléfono. Empezamos de cero.» (`3-tras-borrar.png`);
  - **vuelve a la bienvenida** (`3-bienvenida.png`).
- Detalle: con el teclado abierto, la tecla Esc cierra el diálogo y se pierde lo escrito.
- **Restaurar la copia: FALLA en el primer intento.**
  - Completé la bienvenida y fui a Ajustes → «Restaurar respaldo del dispositivo» → elegí el archivo (`3-selector.png`).
  - Android **cerró la QA por falta de memoria** (`LOW_MEMORY`, 445 MB de RSS, a las 11:54:20) y se volvió a la pantalla de inicio del teléfono.
  - Fue con el teléfono ya limpio (encargo 43) y 1,4 GB disponibles. Es el mismo fallo P1 del encargo 41.
- **Con `am kill-all` antes, funcionó:**
  - el aviso lista 2 alimentos, 1 peso, 11 series y 2 rutinas (`3-restaurar-aviso.png`);
  - «Datos restaurados.»;
  - Hoy vuelve a mostrar 357 kcal (`3-hoy-restaurado.png`).

### 4. Chat: NO SE PUEDE PROBAR
- `comefeliz-qa://chat` muestra «Chat no disponible. La conversación con tu coach no está disponible en esta versión de Come Feliz.» y «Función no habilitada» (`4-chat.png`).
- El perfil `qa` tiene `COME_FELIZ_CHAT=0` y el horario solo sale en la cabecera del chat abierto (`chatView.tsx:167`).
- El texto existe en el código: «Respondemos de lunes a viernes, de 9:00 a 18:00 (hora de República Dominicana).» (`es.ts:814`).
- Para verlo en el teléfono hace falta una compilación con el chat encendido.

### 5. Central de Marcos en Windows
- **Compilada desde esta rama** (`cand9/coach-app`):
  - `npm ci` real; Electron 45.5.0 salió de la caché local, sin descargarlo otra vez;
  - `npx tsc --noEmit` dio 0 errores y `npm run build` terminó bien.
- **El servidor fue SIMULADO** dentro de la PC, con el mismo arnés de los encargos 23 y 30-nov (`central-harness/src/harness42.ts`):
  - todas las salidas de red estaban bloqueadas y el autotest lo confirmó;
  - 4 clientes ficticios y un formulario de prueba;
  - «Entregar» y cambiar el estado se rechazan a propósito;
  - **no se envió nada a clientes reales ni al servidor real.**
- **Borrador: PASA.**
  - Escribí título, desayuno, almuerzo, cena y rutina, y salió «Borrador guardado en esta PC».
  - Cerré Electron del todo y lo volví a abrir: los 5 campos seguían iguales y la lista decía «· borrador guardado».
  - `drafts.bin` pesa 370 bytes y no contiene el texto en claro.
  - Capturas: `central/42-5a-borrador-escrito.jpg`, `central/42-5a-borrador-tras-reabrir.jpg`.
- **Cuenta atrás: FALLA en la lista.**
  - Los textos y el orden están bien: «atrasado 66 h», «faltan 6 h» y «faltan 54 h», con el más urgente primero.
  - Pero en «Por preparar» **las tres se ven del mismo gris** (`central/42-5b-cuenta-atras.jpg`).
  - Dentro de cada plan sí salen verde, ámbar y rojo (`central/42-5b-dentro-ok.jpg`, `-soon`, `-late`).
  - **Causa:** `coach-app/src/renderer/style.css:28` (`.msg small { color: var(--muted) }`) pesa más que `.due-ok/.due-soon/.due-late` (líneas 89-91). Se arregla con, por ejemplo, `.msg small.due-ok` (y lo mismo para soon y late).
- **Otro fallo (P2): la caja de los días del editor está aplastada.**
  - El contenedor de días (`app.ts:1085`) es un `.log` (flex con overflow:auto, `style.css:25`) dentro de otro `.log`.
  - Mide unos 74 px de alto, así que se ve un solo campo a la vez, con su propia barra de desplazamiento (`central/42-5a-borrador-tras-reabrir.jpg`).
- No probé el `.exe` empaquetado ni cerrar la Central con texto aún sin guardar.

## Lo más importante para corregir
1. **P1 Memoria**: restaurar el respaldo sigue cerrando la QA (`LOW_MEMORY`), aun con el teléfono limpio. Es el mismo fallo de los encargos 39 y 41.
2. **P2 Central**: el color de la cuenta atrás no se ve en la lista (CSS) y la caja de días del editor está aplastada.
3. **P3**:
   - el primer toque después de desplazar no responde;
   - Esc cierra el diálogo de BORRAR;
   - la coma delante de las etiquetas de Ajustes (D1).
4. **Para decidir**: si se quiere probar el horario del chat, hace falta una QA con el chat encendido.

## Nota para Marcos
- En el Drive de norexos2804 hay ahora **dos** archivos de prueba `comefeliz-respaldo-2026-12-07.json`: el del encargo 41 y el de este.
- El conector no puede borrarlos; bórralos tú cuando quieras.
- Solo tienen datos ficticios de la QA.
