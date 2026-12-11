# QA encargo 65: candidata 25

- Bundle `candidata-25-03d0a3e5.bundle`: SHA-256 69046cb1…aa84c, coincide con el LEEME; árbol a83825b3.
- APK QA construido con `npm ci` real y `prebuild --clean`: BUILD SUCCESSFUL en 17m43s; `qa-c25.apk` de 271 174 226 bytes, SHA-256 0afaf484d0f084be178b5c71ba2bc5b0f573f84444ebd9673a720c89f6ff073b.
- Probado en el ZTE Z2473 (Android 15) y en el emulador qa52_E. Informes: `assets/ui/qa/encargo-65/ZTE/QA_65_ZTE.md` y `assets/ui/qa/encargo-65/E/QA_65_EMULADOR.md`.

## Resumen, lo más grave primero

1. **FALLA, punto 2 (emulador):** «Reducir movimiento» se sigue partiendo con la letra grande del sistema. Con font_scale 1.3 sale «Reducir / movimi / ento» y «Mo/do/osc/uro»; con 2.0, «Red/ucir/mov/imie/nto». Con «Muy grande» de la app no se parte, pero el nombre encoge. La colocación nueva (nombre en su línea, estado debajo) no aparece nunca. Posible causa, sin comprobar: solo mira la letra del sistema y no el ajuste de la app.
2. **Mapa en oscuro (ZTE):** las líneas que unen nombre y músculo casi no se ven. El recuadro tiene un fondo claro fijo (`#F7F2EC`) y las líneas usan el color de texto claro.
3. **Desfases del humanoide (ambos):**
   - Deltoide posterior: el brillo cae sobre la escápula, no en la parte trasera del hombro.
   - Abductores: el brillo es una franja en el lateral del muslo, un glúteo por debajo de la cadera lateral (emulador; en el ZTE se vio OK).
   - Las otras 19 zonas coinciden. Lámina: `E/capturas/plancha_21_zonas.jpg`.
4. **Nombres diminutos en el mapa:** «Aductores (zona interna)» y «Abductores (zona lateral)», y con Muy grande también «Deltoide lateral» y «Deltoide posterior».
5. **7 zonas con 0 ejercicios:** Cuello, Deltoide frontal, Antebrazo, Tibial, Trapecio, Lumbar y Aductores. Se iluminan y avisan «0 ejercicios».
6. **Reto, detalle:** con Muy grande, la píldora «Empezar mañana» se corta por la derecha.

## Por punto

| Punto | Resultado |
|---|---|
| 1. Mapa del cuerpo | PASA con fallos: 21 zonas se iluminan al presionar y al tocar el nombre, quedan iluminadas y abren su lista; sin destellos visibles (capturas cada ~215 ms); claro, oscuro, Muy grande y Reducir movimiento. Fallos de arriba (2–5). |
| 2. Ajustes con Muy grande | FALLA (ver 1). |
| 3. Visor de fotos con TalkBack | NO SE PUDO: la QA no tiene fotos de progreso y no se añadieron fotos personales. Ya pasó en el encargo 64.4 con c24. |
| 4. Reto | PASA: título con serifa; «Repetir el reto» abre «Elige cuándo empieza tu reto»; sin «0 de 314» tras adelantar 31 días el reloj del emulador. |
| 5. Barras | PASA: las 6 pantallas con el marco nuevo, claro y oscuro. En Suplementos el logo sale más pequeño y la barra algo más alta. |
| 6. Crear alimento | PASA: «Guardar» por enlace cierra y avisa «Alimento guardado»; «2,5» kcal pide confirmar. Al editar sale «2.5» con punto. |
| 7. Bienvenida | NO SE PUDO: solo vuelve tras «Borrar todos mis datos», que está prohibido. |
| 8. Anuncios | PASA en la QA: el manifiesto no declara ACCESS_ADSERVICES_TOPICS ni ATTRIBUTION (tampoco AD_ID); la QA no carga anuncios por diseño (`ads.ts`). El bloqueo está en `app.config.ts` para todas las variantes, pero el APK de tienda no se construyó ni se comprobó que cargue anuncios. |

No reproducido: una vez, tras escribir «2,5» y enviar ESC por adb, la app acabó en «Recordatorios»; no se guardó nada y no se repitió en dos intentos.
