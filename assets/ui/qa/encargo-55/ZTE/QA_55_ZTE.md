# QA encargo 55 en el ZTE: candidata-21 contra los hallazgos del encargo 52

- **Fecha:** 8 de diciembre de 2026, de 21:15 a 22:15 (hora de Santo Domingo).
- **Teléfono:** ZTE Z2473, Android 15, 720×1600.
- **App:** QA `com.marcosfeliz.comefeliz.qa`, candidata-21 instalada como actualización.
- **Capturas:** están en `capturas/`, en JPG de 540 px de ancho. Las revisé todas: no salen correos, navegador, WhatsApp, la barra de notificaciones ni Recientes.
- **Teclado:** el borde de arriba lo medí con `dumpsys window`: `InsetsSource type=ime frame=[0,1089][720,1600]`. Es decir, el teclado empieza en y = 1089.

## Resumen
- **ARREGLADO: 25.**
- **SIGUE: 2.** Son el filtro Pliometría y los avisos con la app en segundo plano.
- **NUEVO: 4.**

## Tabla

| # | Hallazgo (encargo 52) | Estado | Evidencia |
|---|---|---|---|
| 1a | «Recalcular con mi perfil» guardaba sin preguntar | **ARREGLADO** | Ahora sale el aviso «¿Usar la meta calculada con tu perfil?» con la meta propuesta (2 690 kcal, 233 g de proteína, 203 g de carbohidratos y 105 g de grasa). «Cancelar» dejó 2 200 / 165 / 220 / 75 y «Usar esta meta» guardó la nueva. `recalcular-confirma.jpg` |
| 1b | Macros y Recalcular daban metas distintas | **ARREGLADO** | Con el mismo perfil, el Área Macros da 2 690 kcal, 233 g, 203 g y 105 g, igual que Recalcular. `macros-res.jpg` |
| 1c | Cambiar la meta dos veces el mismo día cambiaba los días pasados | **ARREGLADO en Progreso** | Cambié la meta a 2 100 y luego a 2 000 el mismo día. El «Resumen de la semana pasada» (30/11 al 6/12) siguió diciendo «1 440 / 2 200». `prog-semana.jpg`. Hoy no usa el historial: ver Nuevo 1. |
| 2a | Con 78 kg, «Alta en proteína» sale cerca del 40 % (o menos si hay tope) | **ARREGLADO** | Con 172 lb (78 kg): 2 680 kcal y 230 g de proteína, el 34 %. La app explica que queda en el 34 % «por el tope de 3,75 g por kilo de masa magra… y nunca más de 3 g por kilo de peso». Con el perfil real (79,2 kg): 233 g, el 35 %. `macros-78kg.jpg` y `macros-res.jpg` |
| 2b | «Equilibrado» se queda en 1,6 g/kg o menos | **ARREGLADO** | Con 79,2 kg, Recalcular propone 124 g, que son 1,57 g/kg. `recalc-equilibrado.jpg` |
| 2c | Las dos opciones se ven en Perfil y se sabe cuál está elegida | **ARREGLADO** | Se ven las dos tarjetas y la elegida tiene el radio marcado. También salen en el paso 4 de la bienvenida. `perfil-proteina.jpg` |
| 3a | Bienvenida: Atrás borraba lo escrito | **ARREGLADO** | La tecla Atrás (keyevent 4) y el deslizamiento desde el borde muestran «¿Salir sin guardar?». En el paso 1 no hay flecha en pantalla. En los pasos 2 a 5, el botón «Atrás» vuelve al paso anterior y conserva los datos. `atras-bienvenida-back.jpg` |
| 3b | Crear alimento: Atrás borraba lo escrito | **ARREGLADO** | La tecla Atrás, la flecha de pantalla y el deslizamiento muestran el aviso. «Seguir editando» conserva «Borrador QA». `atras-crear-back.jpg` |
| 3c | Editar rutina: Atrás borraba lo escrito | **ARREGLADO** | Lo mismo con las 3 formas de salir. Al pulsar «Salir», el nombre siguió siendo «Piernas QA». `atras-rutina-back.jpg` |
| 3d | El peso de «Inicio» cambiaba con dos pesos el mismo día | **ARREGLADO** | Registré 174,0 y después 173,5 lb el mismo día. «Inicio» siguió en 174,6 lb y el cambio pasó a −1,1 lb. `peso-inicio.jpg` |
| 4a | Teclado en Macros | **ARREGLADO** | El campo Peso pasó de [95,1292][585,1388] a [95,968][585,1064] con foco. Termina en 1064, encima de 1089. `kb-macros.jpg` |
| 4b | Teclado en Perfil | **ARREGLADO** | Grasa corporal pasó de [107,1309][571,1405] a [107,969][571,1065]; 1065 < 1089. `kb-perfil.jpg` |
| 4c | Teclado en el agua de Hoy | **ARREGLADO** | El botón estaba en y = 1128–1224. El campo «Agua del día» quedó en [100,968][571,1064]. El botón Guardar sí queda bajo el teclado. `kb-agua.jpg` |
| 4d | Teclado en «Mi porción» | **ARREGLADO** | El campo Peso pasó de [501,1198][624,1294] a [501,968][624,1064]. `kb-porcion.jpg` |
| 4e | Teclado en los macros de Crear alimento | **ARREGLADO** | Proteína pasó de [107,1451][194,1547] a [107,969][194,1065]. `kb-crear.jpg` |
| 4f | Al cerrar el teclado, la página saltaba al final | **ARREGLADO** | Después de ESC, cada campo volvió a su sitio: Macros a 1296 (antes 1292), Perfil a 1309, agua a 1288 y porción a 1198. |
| 5 | Negritas que no se veían gruesas | **ARREGLADO** | «Sexo», «Unidades», «Año de nacimiento» y «Hombre» se ven gruesos con Normal y con Muy grande. En `titulos-zoom.jpg` del encargo 54 se veían finos. `negrita-normal-perfil.jpg` y `negrita-muygrande-perfil.jpg` |
| 6a | Avisos tras cambiar de zona, con la app en segundo plano | **SIGUE** | En Nueva York, con la app en segundo plano, las alarmas siguieron en 06:55 (la hora vieja) durante 80 s. Al volver a Santo Domingo en segundo plano se corrieron a 08:55 y 09:00. Archivos `alarmas-1-NY-fondo.txt` y `alarmas-3-SD-fondo.txt` |
| 6b | Reprogramar al volver al frente, sin reiniciar | **ARREGLADO** | Al traer la app al frente en Nueva York, quedaron en 07:55 y 12:55 hora local, sin reiniciarla. Adelanté el reloj y «Día 2 de tu reto» llegó a las 07:55:39 de Nueva York (12:55:39 UTC). Al volver a Santo Domingo y al frente: 21 alarmas, las mismas que al empezar, sin duplicados. Archivos `alarmas-0` a `alarmas-4` |
| 7 | «Algo salió mal» al arrancar | **ARREGLADO** | No salió en 10 arranques en frío ni en 6 en frío desde un enlace (today, macros, add ×2). Los tiempos están abajo. `arranque-final.jpg` |
| 8a | Barra de abajo con Normal: los 6 botones caben | **ARREGLADO** | Bordes: Macros [4–123], Ejercicios [123–241], Registrar [241–360], Planes [360–479], Coach [479–597] y Más [597–716]. Todos miden 118–119 px y no hay que deslizar. `barra-normal.jpg` |
| 8b | Con letra muy grande, solo los íconos | **ARREGLADO, con nota** | Con «Muy grande» de la app, las 6 etiquetas siguen visibles y caben (`barra-muygrande.jpg`). Solo los íconos salen cuando la letra del teléfono es grande: con `font_scale` 1,5 se ven solo íconos y cada botón dice su nombre al lector de pantalla (`barra-fontscale15.jpg`). Así está en el código (`TAB_ICON_ONLY_SCALE = 1.5`). |
| 9a | Mapa corporal: Cardio | **ARREGLADO** | Muestra «Estos ejercicios no van por zona · 3 ejercicios», con Caminata y Saltos de tijera, entre otros. `mapa-cardio.jpg` |
| 9b | Mapa corporal: Estiramiento | **ARREGLADO** | 3 ejercicios: de cadera y de pantorrilla, entre otros. `mapa-estiramiento.jpg` |
| 9c | Mapa corporal: Pliometría | **SIGUE** | Dice «Por ahora la biblioteca no tiene ejercicios de este tipo». En el código, `sw15Atlas.ts` tiene `case 'plyometric': return false`. `mapa-pliometria.jpg` |
| 10a | «Deshacer» del reto casi no se veía | **ARREGLADO** | Ahora es un botón con borde y fondo, al lado de «Anotado en tu diario». `reto-deshacer.jpg` |
| 10b | Alternativas dominicanas (Secado) | **ARREGLADO en Secado** | Fresas → «Lechosa 91 g». Pechuga de pavo → «Pechuga de pollo a la plancha, sin piel 153 g» (días 3, 6 y 9). Almendras → «Maní tostado sin sal 25 g. No uses maní si tienes alergia al maní.» Salmón → «Alternativa voluntaria: Tilapia a la plancha 136 g y Aguacate 116 g.» (día 2). `reto-pavo.jpg`. **Aumento no se probó:** el reto activo era Secado, y para cambiarlo habría que empezar otro. |
| 10c | Porciones ajustadas a la meta | **ARREGLADO** | Sale «Porciones ajustadas a tu meta de 2,200 kcal.» con el botón «Ver porciones originales». `reto-pavo.jpg` |
| 11a | «un chin de azúcar» | **ARREGLADO** | Azúcar blanca, 5 g, 19 kcal. No lo guardé. `voz-chin.jpg` |
| 11b | «un puñito de maní» | **ARREGLADO, con nota** | Sale «1 puñado · 28 g», no 30 g, porque el maní ya tiene su propio puñado de 28 g. Así lo dice `voice.ts`: el puñito de 30 g solo se usa cuando el alimento no tiene puñado propio. `input text` no acepta la ñ, así que lo escribí sin acentos («un punito de mani»); la app quita los acentos al leerlo. No lo guardé. `voz-punito.jpg` |
| 11c | «un pote de yogur» | **ARREGLADO** | Yogur natural (entero), «1 envase · 170 g». No lo guardé. `voz-pote.jpg` |
| 12 | «Modo oscuro» y «Reducir movimiento» en Ajustes | **ARREGLADO** | Las dos filas dicen «Desactivado», también al lector de pantalla («Modo oscuro, desactivado»). Al tocarlas llevan a Apariencia (Sistema/Claro/Oscuro) y a Movimiento (Sistema/Activado/Desactivado). `ajustes-acc.jpg`, `oscuro-destino.jpg` y `reducir-destino.jpg` |
| N1 | Hoy muestra la meta actual también en los días pasados | **NUEVO** | Después de cambiar a 2 000, «Ayer» y los días hasta el 26 de noviembre dicen «Meta 2,000 kcal». Antes decían 2 200. Progreso sí guarda la meta vieja, porque `useGoalsOn` solo lo usan Progreso, Mes, Constancia y CompareCard; Hoy no. `meta-28nov-2000.jpg` |
| N2 | «Carbohidrato/s» partido a mitad de palabra en Crear alimento con letra Normal | **NUEVO** | La etiqueta «Carbohidratos» se corta en dos líneas (la «s» sola) y su campo queda 33 px más abajo que Proteína y Grasa (1484 contra 1451). `kb-crear.jpg` |
| N3 | Columna de texto muy estrecha en Ajustes › Accesibilidad y Apariencia | **NUEVO (bajo)** | La descripción de «Reducir movimiento» se parte en 9 líneas y una de ellas tiene solo «y», porque «Desactivado» le quita el ancho. `ajustes-acc.jpg` |
| N4 | Avisos en segundo plano tras cambiar de zona | **NUEVO (es parte de 6a)** | El LEEME dice que «se reprograman a la hora local, sin reiniciar la app». Eso pasa solo al volver al frente. Quien no abra la app tras un viaje recibe los avisos una hora corridos. |

## Nuevos (resumen)
1. **Hoy usa la meta de hoy para los días pasados.** Después de cambiar la meta, «Ayer» y los días anteriores muestran la meta nueva. Progreso sí conserva la vieja. Es un problema medio: el cliente ve otra meta en los días que ya pasaron.
2. **«Carbohidrato/s» se parte a mitad de palabra** en Crear alimento, con letra Normal y a 720 px. El campo queda desalineado.
3. **La columna de texto es muy estrecha** en las filas de Accesibilidad y Apariencia de Ajustes. Es cosmético.
4. **Los avisos no se mueven con la app en segundo plano** al cambiar de zona. Solo se corrigen al abrir la app.

Además:
- La meta del día del alta (punto 1c en la bienvenida) no se pudo ver en pantalla: después de `pm clear` no hay días pasados con datos que la muestren.
- Con el teclado abierto en el agua de Hoy, el botón Guardar queda debajo del teclado. El campo sí se ve.

## Tiempos de arranque (`am start -W`, todos COLD)

| # | Modo | TotalTime (ms) | ¿«Algo salió mal»? |
|---|---|---|---|
| 1 | force-stop y abrir | 3 440 | No |
| 2 | ídem | 2 927 | No |
| 3 | ídem | 2 950 | No |
| 4 | ídem | 2 969 | No |
| 5 | ídem | 3 057 | No |
| 6 | ídem | 2 996 | No |
| 7 | ídem | 3 074 | No |
| 8 | ídem | 2 929 | No |
| 9 | ídem | 2 929 | No |
| 10 | ídem | 2 938 | No |
| **Media 1–10** | | **3 021** | |
| 11 | enlace `today` | 3 152 | No, abre en «Hoy» |
| 12 | enlace `macros` | 3 052 | No, abre en «ÁREA MACROS» |
| 13 | enlace `add` | 3 210 | No, abre en «REGISTRAR COMIDA» |
| 14 | enlace `today` | 3 168 | No |
| 15 | enlace `macros` | 3 047 | No |
| 16 | enlace `add` | 3 181 | No |

## Estado del teléfono al terminar
- **Teléfono:** `uimode night no`, `font_scale` 1.0, `auto_time` 1 y `auto_time_zone` 1 en America/Santo_Domingo. Modo avión apagado.
- **App:** letra Normal y Apariencia «Sistema», que se ve clara. Vista completa, como antes. Quedó al frente, en Inicio.
- **Perfil reintroducido como estaba:** QA Cliente, Hombre, 1992, mayor de 18, libras y pies, 5 pies 10 pulgadas, 174,6 lb, grasa corporal vacía, actividad Media, Mantener mi peso y Alta en proteína.
- **Metas:** 2 200 kcal, 165 g de proteína, 220 g de carbohidratos, 75 g de grasa y 2,8 L de agua.
- **Recordatorios:** Desayuno a las 08:00, activado. Almuerzo a las 13:00, activado. **Cena a las 19:00, apagado.** Agua apagado. Horario de descanso apagado. Todos los días menos el miércoles. Mensajes del reto activados. El permiso de notificaciones está concedido.

**No se pudo restaurar, por el `pm clear`:**
- **El reto de 28 días (Secado, día 1 el 8 de diciembre):** ya no está activo. Para empezarlo hay que pasar por «Retos y planes», que dice «Compra no disponible», y no hice ninguna compra. Sin reto activo, hoy hay 14 alarmas en vez de 21.
- **Lo que había en el diario:** las comidas, el agua (3 750 ml), las 4 series, la rutina «Piernas QA» y el historial de pesos y de metas.
- **La entrada de prueba del encargo 53 (2026-12-09, 1500 kcal):** desapareció, así que mañana la meta seguirá en 2 200.
- **Peso:** hoy quedaron 3 registros del mismo día (174,0, 173,5 y 174,6). Como el último gana, el peso actual es 174,6.
