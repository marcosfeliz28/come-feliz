# QA encargos 70 y 71: candidata 30 (`0cc6ad91`) en ZTE y OUKITEL (11–12 dic 2026)

**Build probado:** candidata 30 (`0cc6ad91`) aplicando en cadena los bundles c25→c26→c27→c28→c29→c30 (los 6 verificados con `git bundle verify`). APK QA, solo `com.marcosfeliz.comefeliz.qa`. arm64 para el ZTE; para el OUKITEL (32 bits) arm64+armeabi-v7a, mismo código. SHA-256 (primeros 16): `qa-c30-v7.apk` e40e4a5142ddf4dc, `qa-c30-freeze3.apk` 31915ed47a6b57e4. La candidata 31 solo añade documentación: no hizo falta reinstalar.
Nada con créditos. Nada fuera de la app QA. Nada borrado.

## Resultado resumido
| Punto | Resultado |
|---|---|
| Coach «GV» con letra grande | **PASA** a 1,3 y 2,0 del sistema. **FALLA** con «Muy grande» de la app: el círculo GV todavía cubre parte de la «F» de «MF» (`mg-coach.jpg`). |
| Interlineado a 2,0 | **PASA**: Coach, Entrenar, Ajustes e Inicio a 2,0 con líneas normales. |
| Entrenar en una columna | **PASA** a 1,3, 2,0 y «Muy grande»: «Registrar entrenamiento» en una línea. |
| Libreta de «Días que anotaste» en oscuro | **PASA**: sobre ficha arena (`const-osc.jpg`). Inicio y Entrenar en oscuro también se leen. |
| «Reducir movimiento» en Ajustes → Accesibilidad | **FALLA** a 1,3 del sistema y con «Muy grande» de la app: el **título no se dibuja** y la fila queda altísima (el botón mide ~930 px de alto; en el árbol de accesibilidad el botón no tiene texto y el título no existe). A 2,0 **sí** se ve bien (`acc-2.0.jpg`); a 1,3 falla (`acc-1.3.jpg`, `mg-acc.jpg`). En Preferencias el rótulo «Reducir movimiento» se ve bien. Causa probable: la rama «apilada» de `SystemSettingRow` (`ajustesEditorial.tsx`, `stacked = scale >= 1.3 || cramped`, bloque con `flexBasis:'100%'`): a 1,3 el título queda sin dibujar. No lo arreglé en esta candidata. |
| Mapa de 21 zonas, claro | **PASA**: frente 10 + espalda 11 = 21 etiquetas, todas con su nombre y botones de «Frente/Espalda» (`mapa-*.jpg`). Se ve igual en el OUKITEL (`mapa-C57S...jpg`). **No probado en oscuro.** |
| Compartir | **PASA** a 1,0 / 1,3 / 2,0. El botón «Compartir» abre el selector del sistema (no envié nada) y «Atrás» vuelve a la app. Sin cierres. |
| TalkBack (árbol de accesibilidad, ZTE) | **PASA con detalles.** Inicio, Compartir, Coach, Entrenar y Planes: 0 controles sin nombre (`*.csv`). Detalles: (a) en Compartir hay un segundo `Switch` sin nombre, junto al «Mostrar calorías y macros» que sí lo tiene; (b) el botón «Atrás» expone además su glifo (un carácter privado de la fuente de iconos) como texto suelto; (c) la bandera 🇩🇴 se expone como texto suelto. Misma limitación de siempre: la PC no puede hacer los gestos reales ni oír la voz. TalkBack quedó **apagado** al terminar. |
| Visor de fotos con TalkBack | **NO probado**: no hay fotos de progreso en la QA y no las creé. |
| Reto de 28 días | **NO probado**: necesita un reto empezado y las compras no están disponibles en la QA. |
| Letra «Muy grande» en Ajustes | Probada en Preferencias, Inicio, Coach, Entrenar y Ajustes. Fallos arriba (GV y «Reducir movimiento»). No probé 1,3/2,0 + «Muy grande» juntos. |

## Memoria (`dumpsys meminfo`, TOTAL PSS en KB; 1 corrida por celular)
Recorrido por **deep links** (aproximación del de `docs/MEMORIA_ANDROID.md`, no los toques de la interfaz): Inicio 15 s → Hoy → Registrar → Mapa (pila de 4 niveles) → Atrás ×2 → Mapa → Ejercicios → Rutinas → Inicio del teléfono. Archivos: `memoria.csv`, `memrun.sh`.

| Paso | ZTE sin | ZTE con | OUKITEL sin | OUKITEL con |
|---|---|---|---|---|
| 1 Inicio | 186 209 | 204 991 | 158 250 | 159 339 |
| 2 pila de 4 niveles | 275 943 | 290 657 | 211 778 | 209 614 |
| 3 Atrás | 297 129 | 302 993 | 224 396 | 217 225 |
| 4 Mapa→Ejercicios→Rutinas | 290 414 | 299 589 | 228 450 | 222 710 |
| 5 en segundo plano | 244 808 | 259 810 | 203 501 | 208 384 |

- El APK «con» es el mismo commit compilado con `EXPO_PUBLIC_FREEZE_ON_BLUR=1` y la caché de Metro borrada (la primera vez salió idéntico por caché; lo detecté con `cmp`, y comprobé la marca `[memoria] freezeOnBlur=1` dentro del paquete). En el OUKITEL salió la línea de `ReactNativeJS`; **en el ZTE no apareció en logcat** (el APK instalado es el mismo archivo).
- **Conclusión:** con `freezeOnBlur` **no baja el PSS más de 10 MB en ningún paso** (en el ZTE sube; en el OUKITEL baja ~2–7 MB en los pasos 2–4). Según el criterio del documento, se queda apagado. Con ni sin la bandera hubo cierres.
- El crecimiento viene de apilar pantallas: +90–110 MB en el ZTE y +50–65 MB en el OUKITEL al abrir 4 niveles, y **no se recupera** al volver atrás. Eso apunta a la pila de pantallas, no a la bandera. Una sola corrida por celular, con variación entre corridas de ~10–20 MB (el «Inicio» difiere 19 MB en el ZTE entre «sin» y «con»): tómalo como indicio, no como medida.

## Lo que no hice / límites
- Mapa en oscuro, Reto, visor de fotos con TalkBack, y gestos reales de TalkBack: no probados.
- Letra «Muy grande» probada solo en el ZTE; en el OUKITEL solo mapa y memoria.
- Sin imágenes nuevas: no gasté créditos.
- Error mío durante la prueba: `uiautomator dump` con rutas de Git Bash escribía a otra carpeta y dejó un árbol viejo; repetí los volcados con `MSYS_NO_PATHCONV=1` y solo uso esos.

## Cambios en el teléfono
ZTE: tema claro, letra 1,0 del sistema, tamaño de la app «Normal», TalkBack apagado. OUKITEL: sin cambios de ajustes. Ambos con el APK QA `qa-c30-v7`.
