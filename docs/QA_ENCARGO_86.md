# QA encargo 86 y 85b (Claude PC)

> **CORRECCIÓN (ver `docs/QA_ENCARGO_86B.md`):** los 5 ejercicios sin botón en la rutina NO son un fallo: son diseño (`MEDIA_PROVISIONAL`). Se reclasifican PASA por diseño. Además, «llave cambiada» fue una simulación en memoria y los 4 `send` 200 son 3 de la difusión + 1 individual.


Candidata probada: C46 (APK SHA `517b7e94…c5a5`) para videos y rutinas; C51 (`c532683c`, APK SHA `f81e95cad37b0989d487f75478dd61a10925bdc8f1af180fbbdd4c8e0360b4a4`, 258,628,796 B, no está en Git) para conteos. Solo app QA. Teléfonos: ZTE y OUKITEL. Evidencia: `assets/ui/qa/qa-encargo-86/`.

## 1. Los 58 videos en la pantalla de técnica de una rutina (C46)
Método: rutinas «QA86 A–K» (ZTE) y «QA86 O» (OUKITEL); por ejercicio: Ver técnica → Ver la demostración → fotogramas durante 5 s (Pausar presente, 0 negros, ≥2 cambios). Límite: `screencap` tarda ~0,8 s, salen 3–6 fotogramas por prueba, no 20.
- **PASA 52 de 58 tras la medición fina (49 en el barrido + Curl martillo, Elevación de rodillas y Tríceps leve); 1 NO CONCLUYENTE (Plancha); 5 NO PASAN.** Detalle del barrido inicial: 49. Incluye los 10 que faltaban en el primer barrido (ZTE: 5; OUKITEL: pushup y 4 remos) y Curl con mancuernas (falló una vez con la PC ocupada compilando; repetido dos veces, pasa).
- **NO PASA 5: no existe el botón «Ver la demostración» en la rutina**: `cf-sw15-step-ups` (Subida a banco sin carga), `extension-de-cadera-en-maquina`, `press-cerrado-con-barra`, `toques-de-talon`, `cf-sw15-banded-lateral-walk`. Reproducido en **los dos teléfonos**, con scroll completo y lista de nodos: solo hay dos fotos fijas y «Ver ficha del ejercicio». En la ficha (OUKITEL, `screenrecord` 6 s, ~146 fotogramas, 0 negros, Pausar/Reproduciendo) los 5 **sí se reproducen con movimiento** (31/39, 39/39, 37/39, 27/39 y 39/39 pares con cambio): el video existe y el fallo está solo en la pantalla de técnica de la rutina (`oukitel/ou_fichas5.json`). Fallo real de la app, no del teléfono.
- **Medición fina posterior (ZTE, `screenrecord` 6 s, ~145 fotogramas, `zte/zte_movimiento_fino.json`):** Curl martillo y Elevación de rodillas: movimiento claro y cíclico (PASA). Extensión de tríceps: movimiento leve y cíclico (PASA con reserva, poco más de un ciclo en 6 s). Plancha: casi estática (0,01–0,03; isométrica, esperable; no puedo distinguir animación sutil de compresión): NO CONCLUYENTE.
- ~~NO CONCLUYENTE 4~~ (antes de la medición fina; movimiento bajo con el método): Curl martillo, Elevación de rodillas en estación, Plancha (isométrica, esperable) y Extensión de tríceps con mancuerna. Curl martillo y Elevación muestran cambio visible entre primera y última captura (`zte/rc_*`); en la ficha de C44 los 58 pasaron (`QA_TODOS_LOS_VIDEOS.md`).

## 2. Conteos antes/después de «Gestionar mis datos» (C51)
La línea `qa-conteos` solo existe desde C51 (Ajustes → Diagnóstico técnico); C46 no la muestra, así que **la continuidad C46→C51 queda NO PROBADA** (la app QA no es depurable y no hay otra lectura equivalente).
- Con datos ficticios no vacíos (1 serie de «Press de pecho en el piso», 20 lb × 10, y 1 comida «Arroz blanco», en Meriendas):
  - Antes: `Series: 1 · Comidas: 1`. Después de abrir «Gestionar mis datos» (solo vista, sin pulsar nada) y reabrir Diagnóstico: `Series: 1 · Comidas: 1`. Capturas recortadas idénticas (`c51/conteos_antes.png`, `conteos_despues.png`).
- Lectura inicial con la C51 recién instalada sobre C46: `0 · 0` (los datos de prueba se crearon después).
- **PASA**: abrir «Gestionar mis datos» no cambia los conteos.

## 3. Central (Electron, servidor local, clientes ficticios)
Ver `central/`. Interfaz real: lista de 3 clientes; «Mensajes para todos» publicó el aviso (aparece en «Últimos mensajes»); «Se enviará a 3 clientes» y envío 3/3 (200); respuesta individual visible en el chat. **Hallazgo:** el primer intento de publicar dio «Esta petición ya se usó» (401 `coach_replay`: el servidor exige hora creciente por petición firmada y la Central hace consultas en paralelo); el reintento dio 201. Seguridad de `/panel` PASA (`central/A-panel-seguridad.txt`). Sin claves en los archivos.

## 4. Diferencia (OUKITEL)
PASA: la palabra no se parte con fuente 1.0, 1.3, 2.0 y «Muy grande» (`oukitel/diferencia_oukitel_*.png`), con modo «Vista completa».

## 4b. Pendiente
- Medición fina hecha (sección 1). Sin pendientes de medición salvo la Plancha, que queda NO CONCLUYENTE.
- Modo de la app en el OUKITEL: «Sencillo» marcado (`oukitel/ou_modo_app_fila.png`).

## 5. Estado final
- ZTE: C39 restaurada (SHA instalado `01212e3a…0df10`), fuente 1.0, TalkBack apagado, español/claro sin cambios. Quedan en la app QA las rutinas «QA86 A–K» y «QA83 videos», una serie y una comida ficticias; no borré nada.
- OUKITEL: C39 restaurada (SHA igual), rutinas «QA86 O» y «QA86 P» creadas.
- Servidor local y Electron detenidos; `.dev.vars` local restaurado.
- Sin APK en Git, sin créditos, sin despliegue.
