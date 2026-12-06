# QA Encargo 34: candidata-4 en el ZTE (6 de diciembre de 2026)

**Resultado: los 7 pasos PASAN, sin ningún parche local.** Hay 3 detalles y un efecto secundario en el teléfono (ver al final).

## Qué se probó
- Candidata: `candidata-4`. Cabeza `d423fb92a7b0baafd658776b0a3813739ccd5bef` y árbol `70a4807a0ea29cb0aa2019515b4b2d69550821cd` iguales a los del `LEEME.md`. SHA-256 del bundle `b751b649…c5f6`, 2179987 bytes: coincide.
- `npm ci` (con `expo-intent-launcher`) y `verify:qa-config` en verde (salida 0).
- Compilada con `APP_VARIANT=qa` y las variables del perfil `qa` de `eas.json`, en una copia limpia de la candidata (`git status` vacío): ningún parche local.
- `aapt` del APK: paquete `com.marcosfeliz.comefeliz.qa`, nombre «Come Feliz QA», permiso INTERNET presente, sin `MobileAdsInitProvider`.
- Instalada **solo** la QA encima de la anterior en el ZTE Z2473. La app normal (3-oct) y la de desarrollo (1-dic) no cambiaron de fecha.
- Español, letra Normal, claro. Capturas en `assets/ui/qa/encargo-34/`.

## Los 7 pasos
| # | Paso | Resultado |
|---|---|---|
| 1 | Arranque de fábrica | **PASA** |
| 2 | Buscar alimento, con y sin red | **PASA** |
| 3 | Chequeo | **PASA** |
| 4 | Macros: opciones con texto | **PASA** |
| 5 | Mis rutinas: «Crear rutina» arriba | **PASA** |
| 6 | Lector PDF | **PASA** (con notas) |
| 7 | Repaso rápido | **PASA** |

### 1. Arranque de fábrica: PASA
Se abrió 3 veces (dos tras forzar la detención y una desde el inicio sin forzar); siempre en «¿Qué quieres hacer?», con proceso vivo y 0 cierres en el registro (`1-arranque-1.png`, `1-arranque-2.png`, `1-arranque-3.png`).

### 2. Buscar alimento: PASA
- Con Wi-Fi (icono visible), «arroz» devuelve resultados: Arroz blanco, Arroz con pollo, Arroz con leche… (`2a-busqueda-wifi.png`).
- En modo avión, otra búsqueda («pollo») muestra los resultados locales con la etiqueta «sin internet» (`2b-busqueda-avion.png`). Más abajo, en «Productos (Open Food Facts)», sale «No se pudo conectar. Revisa tu internet.» con el botón «Reintentar» (`2c-mensaje-internet.png`). La app no se cierra (proceso vivo, 0 cierres).
- No pude comprobar el resultado en línea de Open Food Facts con red: ver el efecto secundario del final.

### 3. Chequeo: PASA
Coach → «Enviar chequeo» (`3a-coach-enviar-chequeo.png`) → formulario con «¿Cómo te sentiste?» del 1 al 5, «Compartir mi peso», tres preguntas y «Lo recibe: Marcos Feliz, tu coach» (`3b-formulario.png`, `3c-formulario-abajo.png`) → «Enviar a Marcos Feliz» → pide confirmar (`3d-enviar-mensaje-qa.png`) → mensaje claro: «Esta versión de la app todavía no puede enviar el chequeo, así que no se envió nada y tus respuestas se quedan en este teléfono.» (`3e-mensaje-qa.png`) → Atrás vuelve a Coach (`3f-atras-coach.png`).

### 4. Macros: PASA
Las opciones de «Actividad habitual» y «Tu intención ahora» muestran su texto, en español (`4a-opciones-es.png`: Sedentaria/Poco movimiento… Bajar/Mantener/Subir) y en inglés (`4b-opciones-en.png`: Sedentary… Lose weight/Maintain weight/Gain weight). El idioma se devolvió a español.

### 5. Mis rutinas: PASA
«Crear rutina» está arriba de Mis rutinas en Sencillo (`5a-rutinas-sencillo.png`) y en Avanzado (`5d-rutinas-avanzado.png`). La pantalla Entrenar (`5c-entrenar-sencillo.png`, `5e-entrenar-avanzado.png`) solo ofrece «Mis rutinas». Macros se devolvió a Simple.

### 6. Lector PDF: PASA (con notas)
Diagnóstico técnico → «Abrir PDF de prueba (QA)» (`6a-boton-pdf.png`) abre el selector de aplicaciones del sistema (`6b-selector4.png`). Con el lector de PDF de Drive se ve «Página 1: Fixture sintetico Come Feliz» (`6c-visor-fixture.png`), y Atrás vuelve a la app (`6d-atras-a-la-app.png`).
- Con Firefox («Solo una vez») no se abrió ningún visor, y el botón de la app se quedó con el giro de «ocupado» hasta cerrar la app (probado dos veces).
- WPS Office abre el archivo pero pide aceptar sus términos y la recogida de datos del teléfono; no los acepté.

### 7. Repaso rápido: PASA
Inicio (`7a-inicio.png`) → «Tu día» → Hoy (`7b-hoy.png`); Entrenar → «Mapa corporal» con la figura de frente y «Pectoral» (`7c-mapa.png`); Ajustes → «Guardar respaldo del dispositivo» muestra el aviso y se canceló sin crear nada (`7d-guardar-aviso.png`).

## Detalles
- **D1 (P2)** Si el visor elegido no abre el PDF (caso Firefox), el botón queda «ocupado» sin mensaje de error y sin poder reintentar hasta reiniciar la app.
- **D2 (P3)** La pantalla Entrenar solo muestra «Mis rutinas»; «Crear rutina» solo se ve dentro de Mis rutinas.
- **D3 (P3)** Con letra Normal, la fila «Enviar chequeo» de Coach queda justo debajo del encabezado y, si se toca cerca del borde inferior, se pulsa el botón fijo «Ver servicios» (me pasó una vez).

## Efecto secundario en el ZTE
Para probar sin red usé el modo avión (`cmd connectivity airplane-mode`) y lo volví a apagar (avión = 0). Después, el teléfono **no recuperó la conexión**: Wi-Fi desconectado (la red guardada que está al alcance, «prueba _EXT», llega a −82 dBm) y sin servicio móvil (`OUT_OF_SERVICE`); apagar y encender el Wi-Fi no lo arregló. Hay que reconectar el Wi-Fi a mano en el teléfono.

## Estado en que quedó el ZTE
App normal y de desarrollo sin tocar. «Come Feliz QA» tiene los datos de prueba de antes y las preferencias del encargo anterior: español, modo Simple. Sin conexión a internet (ver arriba). Nada se compartió ni se envió.
