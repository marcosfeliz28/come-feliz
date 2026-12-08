# Encargo 52: resumen final (candidatas 19 y 20)

8 de diciembre de 2026.
- Un solo agente usó el ZTE: siguió 48 → 49 → 50 → 51 y después hizo el 54. Los demás agentes trabajaron en emuladores y en la PC.
- Desde la candidata-19 (encargo 53) y la candidata-20 (encargo 54), el 51, el 52 y el 53 se repitieron sobre la versión nueva.

## Informes

| Informe | Agente o lugar | Tema |
|---|---|---|
| [QA_ENCARGO_51](QA_ENCARGO_51.md) | ZTE, 5 h, c20 | La app usada como un cliente real, con memoria y monkey. |
| [QA_ENCARGO_53](QA_ENCARGO_53.md) | ZTE, c20 | Fotos privadas, exportar, recordatorios, crudo/cocido y meta por fecha. |
| [QA_ENCARGO_54](QA_ENCARGO_54.md) | ZTE + agente E, c20 | Comparación con las 13 capturas de Marcos, antes y después. |
| [QA_ENCARGO_50](QA_ENCARGO_50.md) | ZTE | Memoria: freezeOnBlur, recorridos y bucles. |
| [QA_52_EMULADOR_B](QA_52_EMULADOR_B.md) | B y K | Android 10 y el visor de PDF. |
| [QA_52_EMULADOR_C](QA_52_EMULADOR_C.md) | C | Pantalla pequeña. |
| [QA_52_EMULADOR_D](QA_52_EMULADOR_D.md) | D | Tablet y Android 16. |
| [QA_52_GALERIA](QA_52_GALERIA.md) y [QA_54_GALERIA](QA_54_GALERIA.md) | E | Galería de todas las pantallas (c19 y c20). |
| [QA_52_CLICS](QA_52_CLICS.md) y [QA_52_CLICS_C20](QA_52_CLICS_C20.md) | F | Cada clic (c19 y c20; 979 clics en la c20). |
| [QA_52_MEDIOS_EJERCICIOS](QA_52_MEDIOS_EJERCICIOS.md) | G | Fotos y videos de ejercicios. |
| [QA_52_CENTRAL](QA_52_CENTRAL.md) | H | Huecos de Central. |
| [QA_52_TEXTOS](QA_52_TEXTOS.md) | I | Textos. |
| [QA_52_SERVIDOR_LOCAL](QA_52_SERVIDOR_LOCAL.md) | J | Servidor local, RevenueCat y límite de peticiones. |
| [QA_52_MEMORIA_EMULADOR](QA_52_MEMORIA_EMULADOR.md) | Emulador | Memoria. |

## Hallazgos, del más grave al menos grave

### Graves
1. **«Recalcular con mi perfil» borra la meta del cliente sin preguntar, y las dos calculadoras no coinciden** (encargo 51).
   - Área Macros da 2 180 kcal y «Recalcular» da 2 700.
   - «Recalcular» guarda solo, sin Guardar ni confirmación, y Atrás no devuelve la meta anterior.
2. **La proteína contradice la regla de la propia app** (encargo 51).
   - Perfil dice «≤1,6 g/kg y nunca más del 35 %», pero con 78 kg salen 230–233 g, el 42 %. Con esa regla el tope sería unos 125 g.
3. **Atrás pierde lo escrito sin avisar.** Pasa en la bienvenida, en Crear alimento y en Editar rutina. Además, el peso del mismo día reemplaza el «Inicio» (encargo 51).
4. **Error al arrancar: «Algo salió mal / Reintentar».**
   - Lo causa SQLite (prepareAsync, ERR_USING_RELEASED_SHARED_OBJECT).
   - En la c19 salió 2 veces en el ZTE y más o menos 1 de cada 25 arranques en la tablet D. Se provocaba con force-stop y reabriendo rápido.
   - **En la c20 salió 0 veces** en 5 h: 10 arranques en frío, 10 salidas y reaperturas y 9 rondas de monkey.
   - Agente E sí lo vio en la c19 al abrir en frío desde un enlace (Mes, Formulario, Crear alimento y Rutina).
   - Hay que seguir vigilándolo, pero en la c20 no apareció.
5. **El historial de metas pierde una entrada si la meta cambia el mismo día** (`src/lib/goalHistory.ts`, `recordGoalChange`).
   - Si el historial solo tiene la entrada de hoy (la que crea la bienvenida), el filtro `from < today` la quita.
   - Sin esa entrada, los días pasados leen la meta nueva.
   - Arreglo: si `out` queda vacío y hay `previous`, añadir `previous` como `SINCE_START`.

### Medios
- **Recordatorios tras un cambio de zona horaria** (encargo 54, paso 11): llegan **una hora corridos** hasta que la app se reinicia. Volver a planear al pasar al frente usa la zona vieja, que Hermes guarda en caché. No se duplican. Arranque en frío ×5 (paso 10): media de 3,1 s, sin errores.
6. **El teclado tapa el campo que se está escribiendo.**
   - Pasa en Macros, Perfil, el agua de Inicio, «Mi porción» y los macros de Crear alimento. Al cerrar el teclado, la página salta al final.
   - Causa: en Android 15 la app se dibuja de borde a borde y `adjustResize` ya no achica la ventana. Solo `food.tsx` y `onboarding.tsx` usan `KeyboardAvoidingView`.
7. **Los títulos no salen en negrita en Android.**
   - El XML de las letras apunta todos los pesos al mismo archivo variable, sin `fontVariationSettings`.
   - Seguramente afecta a todo texto en negrita o seminegrita.
   - Arreglo: incluir los TTF estáticos Bold y SemiBold.
8. **Coach no cabe en la barra de abajo**, incluso con letra Normal, y solo aparece al deslizar la barra. Con Muy grande solo se ven Macros, Ejercicios y Más.
9. **Los filtros Estiramiento, Cardio y Pliometría del mapa corporal dan 0 ejercicios** en todas las zonas, aunque la biblioteca sí los tiene.
10. **Android 10: el visor de PDF funciona solo la primera vez.** Después, `libraryPdfIntent.ts` devuelve `viewer_busy`.
11. **«Deshacer» casi no se ve** después de «Lo comí» en el reto: `GButton variant=secondary`, en `Galaxy.tsx` líneas 233–234.
12. **«Ver cómo se hace» de la Guía dice «Este ejercicio no está en la lista»** y obliga a tocar otra vez para llegar a la ficha.
13. **Registrar comida sigue distinto en claro y en oscuro** (agente E).
14. **Lector de pantalla:** muchos chips y casillas no dicen si están marcados. Las filas con interruptor llevan otro interruptor interno sin nombre (agente F).

### Bajos
15. **Cada vez que la app se abre en el ZTE, el aviso de Recientes bloquea las notificaciones de Expo.**
16. **Tres flujos de Maestro fallan por el propio flujo, no por la app:**
    - el 5 tiene un subtítulo distinto en oscuro;
    - el 7 espera que la app vuelva a Inicio, y ya no vuelve;
    - el 8 necesita un timeout de `scrollUntilVisible` de 60–120 s.
17. **Cosas de texto:**
    - «Se guardarán estas 1 fotos»: ver el detalle abajo.
    - La ayuda de Ajustes aún dice que la app vuelve a Inicio al cambiar la letra.
    - La tablet dice «1 pesos».
    - Con Muy grande se cortan palabras («Desayun o»; c19) y el texto guía de la búsqueda de ejercicios.
    - Perfil y Macros redondean distinto la estatura.
    - Hay un aviso de React Native que se repite 85 veces: `".5" is not a valid number`.
18. **Medios de ejercicios:** ya ninguno muestra la pesa, pero se mezclan tres estilos: 3D violeta, fondo blanco y fotos de gimnasio.
19. **Central (agente H):** quedan huecos.
20. **Servidor (agente J):**
    - RevenueCat respondió 503.
    - La comprobación de capacidad comparte el límite de 30 peticiones por hora.
21. **Tablet:**
    - No tiene ancho máximo de columna (unos 750 dp).
    - No se pudo probar en horizontal; es un riesgo en Android 16.
22. **En Ajustes, «Modo oscuro» y «Reducir movimiento» salen deshabilitados y sin respuesta.**

## Memoria y estabilidad (c20, ZTE, 5 h)
- **Fallos:** 0 crashes, 0 ANR, 0 cierres por memoria.
- **PSS:** mínimo 323 MB, máximo 551 MB (justo antes de un monkey) y 390 MB al final. No hay una fuga clara.
- **freezeOnBlur:** sigue apagado, como se acordó en el encargo 50.

## Lo que necesita una persona
- **Encargo 49, pasos 2 y 4:** requieren a una persona.
- **«Se guardarán estas 1 fotos»:** se vio en la c19. En la c20 no se pudo reproducir: con 1 foto no aparece «Guardar todas», y con 2 el texto está bien.

## Estado del teléfono
El teléfono quedó así:
- La app QA en letra Normal y apariencia del sistema.
- `uimode night no`, `font_scale` 1.0, hora automática y modo avión apagado.
- La app al frente, en Inicio.

Hay que tener en cuenta:
- **Meta de mañana:** el historial de metas de la QA guarda la prueba del encargo 53, una entrada de 2026-12-09 con 1500 kcal. Mañana la meta será 1500.
- **Bluetooth:** quedó encendido; no se anotó cómo estaba al empezar.
