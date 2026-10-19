# 50 mejoras sacadas de la competencia (19 de octubre de 2026)

Estudio de las apps parecidas a Come Feliz: contadores de calorías (MyFitnessPal, Cronometer, MacroFactor,
Lose It!, Yazio, FatSecret, Noom, Lifesum, Carb Manager, Fitia), apps para coaches (Trainerize, TrueCoach,
Everfit, My PT Hub, Kahunas, CoachRx) y apps de entrenamiento (Fitbod, Future, Strong, Hevy).

**Cómo leer este documento**

- Cada mejora dice **qué app la tiene**, con el enlace de donde se sacó.
- **Comprobado** = lo dice la fuente del enlace. **Inferencia** = es mi opinión o deducción, sin fuente
  que lo diga tal cual. Muchas fuentes son páginas de la propia empresa o blogs de reseñas: lo que una
  empresa dice de sí misma se marca así.
- **Esfuerzo:** S = pequeño (días), M = mediano (una o dos semanas), L = grande (más de un mes).
- **★ = una de las 10 mejores** por valor y esfuerzo (lista al final).
- Se dejaron fuera las cosas que la app **ya tiene** (diario, escáner, foto con IA, voz, recetas,
  comidas guardadas, registro rápido, copiar comida, agua, peso con tendencia, medidas, fotos de progreso
  con comparación, ayuno, revisión semanal, semáforo, Plato Come Feliz, rachas e insignias de constancia,
  tarjeta para compartir, recordatorios, exportar el diario en CSV, respaldo, códigos de oferta, mensajes
  del coach, retos de 21 días, rutinas con videos, versión más fácil de un ejercicio, cronómetro de
  descanso) y las que **ya están en la hoja de ruta** (`docs/HOJA_DE_RUTA.md`: widget, Apple Salud y
  Health Connect, ejercicio que suma calorías, metas de día de entreno, retos en grupo, micronutrientes,
  GLP-1, glucosa, describir la comida a la IA, asistente con IA, sueño y energía, PDF para el médico,
  importar recetas, perfiles de familia, comida rápida dominicana, menú y lista de compras) o en la Central
  de Marcos (`docs/CENTRAL_COACH.md`: chat con texto y audio, dietas por cliente, editar rutinas).
- Reglas que se respetan en todas: nunca prometer una transformación segura, nunca presentar a Marcos
  como médico ni nutricionista, nunca nombrar suplementos, sin planes de fertilidad ni posparto, y solo
  compras de App Store y Google Play.

## Lo que más odian los usuarios de la competencia (contexto)

Comprobado, según un análisis de reseñas de 1 a 3 estrellas de julio de 2026 (muestra propia del blog,
tomarlo como indicio): el cobro y las suscripciones son la queja n.º 1 (29 %), luego los errores de la
base de alimentos (18 %), los anuncios (15 %) y lo que hace sentir culpa o vergüenza (12 %, sobre todo
Noom con sus colores de alimentos), la sincronización (8 %) y las rachas (6 %).
Fuente: https://unstar.app/blog/calorie-tracking-apps-ranked-1-star-reviews-2026

- MyFitnessPal pasó el escáner de código de barras al plan de pago en 2022 y sigue siendo la queja más
  repetida (https://kimola.com/reports/myfitnesspal-removes-free-barcode-scanner-feature-140890).
- Yazio: cobros de renovación automática que sorprenden; Noom: cancelar exige muchos pasos (misma fuente
  de Unstar).

Inferencia: Come Feliz ya evita lo peor (pago único, escáner gratis, sin renovación). Varias mejoras de
abajo buscan no caer en la otra queja grande, la culpa.

---

## 1. Registro de comida

**1. ★ Leer la etiqueta nutricional cuando el código de barras no aparece**
- Quién: MacroFactor. Si el código no se encuentra, pasa solo a leer la tabla de la etiqueta y llena el
  alimento. Comprobado: https://macrofactor.com/label-scanner-announcement/ y
  https://help.macrofactorapp.com/en/articles/213-label-scanner
- Por qué aquí: muchos productos dominicanos y de colmado no están en Open Food Facts. Hoy la persona
  tiene que copiar la etiqueta a mano.
- Esfuerzo: M (lectura de texto en el propio teléfono, sin IA ni créditos).
- Riesgo: bajo. Mostrar «revisa los valores»: las etiquetas en español tienen otro formato (MacroFactor
  dice que el suyo está pensado para EE. UU. y Canadá).

**2. ★ Mandar el menú del día a quien cocina**
- Quién: Fitia exporta el plan a PDF «para quien cocina por ti» y deja compartir un día con otra persona.
  Comprobado (página de la empresa): https://fitia.app/features/
- Por qué aquí: en muchas casas dominicanas cocina la mamá, la abuela o una doña. Una imagen clara por
  WhatsApp («almuerzo: 1 taza de moro, 4 oz de pollo guisado, ensalada») ayuda más que la app.
- Esfuerzo: S (ya existe la tarjeta para compartir).
- Riesgo: ninguno. No incluir peso ni datos de salud en la imagen.

**3. Comparar dos alimentos lado a lado**
- Quién: Fitia («Food Comparison»). Comprobado (empresa): https://fitia.app/features/
- Por qué aquí: dudas de todos los días: plátano o yuca, pan de agua o casabe, arroz blanco o integral.
- Esfuerzo: S.
- Riesgo: no decir «mejor» ni «peor»; mostrar los números y la regla del semáforo.

**4. Armar el plato completo y ver el total antes de guardar**
- Quién: MacroFactor organiza todo el registro alrededor de un «plato» donde se van juntando alimentos
  de búsqueda, escáner y registro rápido. Comprobado:
  https://help.macrofactorapp.com/en/articles/215-how-to-log-food-in-macrofactor
- Por qué aquí: «la bandera» (arroz, habichuelas, carne y ensalada) son cuatro alimentos que se comen
  juntos. Inferencia: hay que mirar en la app si hoy se pueden marcar varios de una vez; si no, esto
  ahorra pasos.
- Esfuerzo: M.
- Riesgo: ninguno.

**5. Corregir la foto con IA hablando o escribiendo**
- Quién: Lose It! deja confirmar lo que vio la foto y añadir detalles
  (https://techcrunch.com/2016/09/29/lose-it-launches-snap-it-to-let-users-count-calories-in-food-photos/);
  Fitia deja registrar y ajustar por chat (empresa: https://fitia.app/about/). Comprobado.
- Por qué aquí: «era media taza de arroz, no una» es más rápido que tocar cada alimento.
- Esfuerzo: M. Inferencia: puede hacerse sin gastar otro crédito, con el mismo intérprete de la voz.
- Riesgo: si usa la IA, cuenta como otro envío a Claude: decirlo y cobrarlo claro.

## 2. Metas y progreso

**6. ★ Modo «sin números»**
- Quién: Cronometer deja apagar el resumen de calorías en Ajustes > Pantalla
  (https://cronometer.com/blog/tracking-nutrition-without-focusing-on-calories/); en Cronometer Pro el
  profesional puede ocultar las calorías a un cliente (https://cronometer.com/pro). Comprobado.
- Por qué aquí: hay gente que solo quiere comer mejor con el Plato Come Feliz y se agobia con las cifras.
  La culpa es una de las quejas grandes del sector.
- Esfuerzo: S.
- Riesgo: reduce riesgo. Inferencia: ayuda ante Apple y Google porque baja la presión sobre el peso.

**7. Porcentaje de grasa estimado con las medidas**
- Quién: Fitia («Automatic Body Fat Calculator», con medidas). Comprobado (empresa):
  https://fitia.app/features/
- Por qué aquí: la app ya guarda cintura, cadera y cuello; da otra señal de avance cuando la báscula no
  se mueve.
- Esfuerzo: S.
- Riesgo: decir siempre «estimado, con margen de error», nunca como diagnóstico (regla 1.4.1 de Apple:
  https://developer.apple.com/app-store/review/guidelines/).

**8. Elegir cada cuánto pesarse**
- Quién: Fitia tiene recordatorios de peso (https://fitia.app/features/). Las reseñas critican que Noom
  empuje a pesarse a diario (https://ncoa.org/adviser/healthy-living/noom-review). Comprobado.
- Por qué aquí: «una vez por semana, el lunes en ayunas» es más fácil de cumplir y menos estresante.
- Esfuerzo: S.
- Riesgo: ninguno.

**9. Logros que no son de peso**
- Quién: Trainerize tiene rachas e insignias de hábitos (https://www.trainerize.com/features/);
  Lose It! y la propia app ya tienen insignias de constancia. Comprobado para Trainerize.
- Qué añade: logros por medidas («5 cm menos de cintura»), entrenos hechos o semanas con la proteína
  cumplida.
- Por qué aquí: motiva cuando el peso se estanca. Inferencia.
- Esfuerzo: S.
- Riesgo: nunca premiar comer menos ni bajar rápido (regla que la app ya sigue).

**10. «Tu mes» en una imagen**
- Quién: Trainerize manda un informe semanal de progreso de entreno y nutrición
  (https://www.trainerize.com/features/). Comprobado. Que sea una imagen mensual para Stories es
  inferencia.
- Por qué aquí: el público de Marcos vive en Instagram; un resumen bonito («22 días anotados, 14
  entrenos») trae gente nueva.
- Esfuerzo: S–M.
- Riesgo: sin peso ni fotos del cuerpo salvo que la persona lo elija; sin «antes y después» prometiendo
  resultados.

## 3. Retención y hábitos

**11. ★ Protector de racha**
- Quién: Nutrola gasta solo un «congelador» de racha el día que no anotas
  (https://nutrola.app/ja/help/does-water-or-exercise-count-for-streak); Deficit Streak gana fichas para
  proteger la racha (https://mwm.ai/ko/apps/deficit-streak-diet-tracker/6774199817). Comprobado.
- Por qué aquí: perder 40 días de racha por un día de boda o de viaje hace que la gente abandone.
- Esfuerzo: S.
- Riesgo: ninguno. No venderlo: regalarlo (uno cada X días).

**12. ★ Hábitos diarios de sí o no**
- Quién: CoachRx (tareas diarias de «hecho / no hecho»: agua, proteína, horas de sueño)
  (https://www.coachrx.app/lifestylerx); Trainerize (hábitos programados)
  (https://www.trainerize.com/features/). Comprobado (empresas).
- Ejemplos: «comí vegetales en el almuerzo», «8.000 pasos», «nada de refresco hoy».
- Por qué aquí: es más sencillo que contar todo y lo puede asignar Marcos a cada cliente.
- Esfuerzo: M.
- Riesgo: bajo. Es una marca, no mide el sueño (eso sigue en la hoja de ruta, punto 36).

**13. Mini-lecciones de 2 a 5 minutos**
- Quién: Noom (lecciones diarias cortas con preguntas sobre comer por emociones, porciones, etc.).
  Comprobado: https://fortune.com/article/noom-review
- Por qué aquí: textos de Marcos en lenguaje dominicano («cómo comer en un bautizo», «el pica pollo del
  viernes») dan razones para abrir la app cada día.
- Esfuerzo: M (sobre todo escribir).
- Riesgo: no llamarlo terapia ni psicología clínica; no tratar trastornos de la alimentación; revisión
  profesional como los demás textos (O5).

**14. Mensaje de regreso, sin culpa**
- Quién: Future: el coach manda un recordatorio después de un día perdido
  (https://www.healthline.com/nutrition/future-fitness-review). Comprobado.
- Qué es: si alguien no anota en 3 días, un solo aviso amable («¿Seguimos? Empieza con una comida»).
- Por qué aquí: los recordatorios actuales son por hora de comida; esto rescata a quien ya se fue.
- Esfuerzo: S.
- Riesgo: solo con el permiso de notificaciones ya dado; nunca «fallaste».

**15. Retos de temporada gratis**
- Quién: Everfit (retos de Año Nuevo, https://blog.everfit.io/?p=3414); Carb Manager (retos semanales,
  https://apps.apple.com/us/app/-/id410089731). Comprobado.
- Ejemplos: «Navidad sin culpa» (cena de Nochebuena, pastelón), «Semana Santa» (habichuelas con dulce),
  «verano».
- Por qué aquí: son las fechas en que más se deja la app. Son retos de una persona, no de grupo.
- Esfuerzo: S–M.
- Riesgo: sin promesas de kilos; no confundirlos con los retos de pago de 21 días.

## 4. Coach y planes

**16. ★ Revisión semanal del cliente con Marcos (check-in)**
- Quién: Kahunas (cada semana el cliente sube datos, fotos y un formulario, y recibe respuesta en video)
  (https://apps.apple.com/us/app/better-performance-coaching/id6479328794); Everfit (formularios de
  revisión semanal, https://www.lifecoachmagazine.com/everfit-for-coaches-review/); My PT Hub
  (automatizar la revisión semanal, https://www.mypthub.net/?p=19854). Los coaches de Trainerize la
  piden en su foro
  (https://ideas.abcfitness.com/forums/167887-coach-trainer-abc-trainerize/suggestions/46882063-being-able-to-create-progress-update-forms-to-send?page=3).
  Comprobado.
- Qué es: el mismo día cada semana, un formulario corto (peso, cintura, foto opcional, «¿cómo te
  sentiste?», hambre, energía, «¿qué te costó?») que llega ordenado a la Central.
- Por qué aquí: es el corazón de un plan de 4 a 16 semanas y le ahorra a Marcos perseguir a cada
  cliente por WhatsApp.
- Esfuerzo: M (cifrado como el resto de la Central).
- Riesgo: datos de salud: cifrado, consentimiento y retención (`CENTRAL_COACH.md`). No preguntar por
  enfermedades fuera del formulario de salud.

**17. Respuesta de Marcos en un video corto**
- Quién: Kahunas («expert video feedback each week», misma fuente que el punto 16). Comprobado.
- Por qué aquí: ver y oír a Marcos crea confianza, más que un texto.
- Esfuerzo: M (subir, cifrar y guardar videos cuesta espacio).
- Riesgo: lo que diga Marcos no puede sonar a consejo médico ni prometer resultados.

**18. Lista de clientes que necesitan atención**
- Quién: Trainerize muestra el cumplimiento de cada cliente (https://www.trainerize.com/features/);
  FatSecret Professional manda al profesional un resumen diario de quién anotó
  (https://telehealthvillage.com/InnovationExchange/FatSecret.aspx). Comprobado.
- Qué es: en la Central, arriba los clientes que no anotan hace 3 días, no mandaron el check-in o no
  marcan el reto.
- Por qué aquí: Marcos atiende solo; así ve primero a quien se está cayendo.
- Esfuerzo: M.
- Riesgo: solo con lo que el cliente aceptó compartir (punto 39).

**19. ★ Mensajes automáticos escritos por Marcos**
- Quién: Trainerize («auto-messages», https://www.trainerize.com/features/); Everfit («Autoflow» manda
  mensajes programados, https://www.lifecoachmagazine.com/everfit-for-coaches-review/). Comprobado.
- Qué es: Marcos escribe una vez «día 1: bienvenida», «día 7: ¿cómo vas?», «última semana» y salen
  solos a cada cliente según su fecha.
- Por qué aquí: el cliente siente acompañamiento todos los días sin que Marcos escriba a mano a cada uno.
- Esfuerzo: M.
- Riesgo: deben ser textos de Marcos, sin IA (regla de la Central). Que se note cuándo es un mensaje
  programado y cuándo es Marcos en persona.

**20. Varios menús para elegir cada día**
- Quién: My PT Hub deja asignar varios planes para que el cliente elija con cuál anotar cada día.
  Comprobado (empresa): https://www.mypthub.net/?p=17342
- Por qué aquí: menú A con mangú, menú B con avena, menú C con casabe y huevo. Se aburre menos y se
  ajusta a lo que hay en la casa.
- Esfuerzo: M.
- Riesgo: los menús pasan por la misma revisión profesional (O5).

**21. Notas privadas y etiquetas por cliente**
- Quién: Cronometer Pro (notas y documentación por cliente, grupos de clientes).
  Comprobado (empresa): https://cronometer.com/pro
- Ejemplos: «no come cerdo», «trabaja de noche», etiqueta «12 semanas».
- Por qué aquí: Marcos recuerda el contexto de cada uno sin buscar en WhatsApp.
- Esfuerzo: S.
- Riesgo: son datos personales: cifrados igual que el resto, y se borran cuando el cliente borra su
  cuenta.

## 5. Chat y comunicación

**22. Pasar a texto los audios**
- Quién: WhatsApp pasa los audios a texto en el propio teléfono, también en español. Comprobado:
  https://blog.whatsapp.com/introducing-voice-message-transcripts
- Por qué aquí: en RD se manda todo por audio; leer es más rápido para Marcos y ayuda a quien no oye
  bien o está en el trabajo.
- Esfuerzo: M.
- Riesgo: hacerlo en el teléfono o en la PC de Marcos, nunca mandar el audio a otro servicio, para no
  romper el cifrado de extremo a extremo.

**23. Respuestas guardadas en la Central**
- Quién: Inferencia: es una pieza común de las herramientas de mensajes; Trainerize y Everfit tienen
  mensajes que se escriben una vez y se reusan (fuentes del punto 19).
- Ejemplos: «cómo medir una taza», «qué hacer si fallas un día».
- Esfuerzo: S.
- Riesgo: ninguno.

**24. Avisos solo a un grupo**
- Quién: Everfit (mensajes masivos y chat de grupo en su plan Studio,
  https://www.lifecoachmagazine.com/everfit-for-coaches-review/); Trainerize (mensajes a grupos,
  https://www.trainerize.com/features/). Comprobado (reseña y empresa).
- Qué añade: hoy los mensajes del coach van a todos o a los clientes; esto deja elegir «solo reto de
  secado», «solo plan de 12 semanas».
- Esfuerzo: S.
- Riesgo: ninguno.

**25. Mandar un video de la técnica para que Marcos la corrija**
- Quién: TrueCoach (el cliente graba la serie dentro de la app y el coach comenta).
  Comprobado (reseña de un competidor): https://www.promealplan.com/en/blog/truecoach-review-2026
- Por qué aquí: la mayoría entrena sin entrenador al lado; evita lesiones por mala técnica.
- Esfuerzo: M.
- Riesgo: videos con cara y cuerpo: cifrados, con plazo de borrado y avisando qué se guarda.

**26. Horario de atención y tiempo de respuesta visibles**
- Quién: Inferencia. Future marca la expectativa de mensajes diarios del coach (fuente del punto 14).
- Qué es: «Marcos responde de lunes a sábado, en menos de 24 horas» y una línea fija: «Si es una
  emergencia de salud, llama al 911».
- Por qué aquí: evita frustración y deja claro que el chat no es atención médica.
- Esfuerzo: S.
- Riesgo: reduce riesgo.

## 6. Entrenamiento

**27. ★ Anotar peso y repeticiones de cada serie y ver lo de la vez pasada**
- Quién: Hevy (enseña lo que hiciste la vez pasada y lo copia con un toque).
  Comprobado: https://www.hevyapp.com/features/workout-settings/
- Por qué aquí: hoy el reto marca el ejercicio como hecho; sin anotar la carga no se ve el avance ni
  hay progresión. Es la base de los puntos 28 y 29.
- Esfuerzo: M.
- Riesgo: ninguno.

**28. Récords personales y fuerza máxima estimada**
- Quién: Strong (mejores series y 1RM máximo). Comprobado (empresa): https://strong.app
- Por qué aquí: «subiste 20 libras en sentadilla» motiva aunque el peso del cuerpo no baje.
- Esfuerzo: S (después del 27).
- Riesgo: decir que la fuerza máxima es una estimación y no invitar a probarla.

**29. Sugerencia de cuánto subir la próxima vez**
- Quién: MacroFactor Workouts ajusta peso y repeticiones de una sesión a otra.
  Comprobado (empresa): https://macrofactor.com/mm-oct-2025/
- Por qué aquí: la gente no sabe cuándo subir carga. Regla simple de Marcos («si hiciste todas las
  repeticiones, sube 5 libras»).
- Esfuerzo: M.
- Riesgo: sugerencias prudentes, opcionales, y «para si sientes dolor».

**30. Calentamiento automático y calculadora de discos en libras**
- Quién: Hevy (series de calentamiento por porcentaje y calculadora de discos para la barra).
  Comprobado: https://www.hevyapp.com/features/workout-settings/
- Por qué aquí: en los gimnasios de RD se usan libras; «pon un disco de 25 y uno de 10 por lado» ahorra
  cuentas.
- Esfuerzo: S.
- Riesgo: ninguno.

**31. «Mi equipo»: casa, gimnasio de barrio o completo, y cambiar un ejercicio por otro**
- Quién: Fitbod (perfil del gimnasio con el equipo que tienes y reemplazar ejercicio).
  Comprobado: https://help.fitbod.me/hc/en-us/articles/360004429814-How-Fitbod-Creates-Your-Workout y
  https://www.techradar.com/health-fitness/fitbod-app-review
- Por qué aquí: muchos gimnasios de barrio no tienen todas las máquinas; hoy la app solo ofrece la
  versión más fácil.
- Esfuerzo: M (Marcos elige los cambios válidos).
- Riesgo: ninguno.

**32. Mapa de músculos trabajados en la semana**
- Quién: Fitbod (lleva el cansancio de cada músculo; las reseñas lo describen como mapa de calor).
  Comprobado en parte: https://www.indiehackers.com/post/fitbod-app-review-2026-honest-take-after-real-testing-45d5f07a1b
  (la fuente oficial no usa ese nombre).
- Por qué aquí: se entiende de un vistazo y la app ya tiene los dibujos de los músculos.
- Esfuerzo: S–M.
- Riesgo: no decir que mide la recuperación real; es solo lo que se entrenó.

## 7. Monetización (solo compras de App Store y Google Play)

**33. Compartir en familia los planes de pago único (iPhone)**
- Quién: Apple deja compartir en familia las compras no consumibles; se enciende por producto y no se
  puede apagar después. Comprobado:
  https://developer.apple.com/help/app-store-connect/configure-in-app-purchase-settings/turn-on-family-sharing-for-in-app-purchases
  y https://www.revenuecat.com/blog/apple-family-sharing
- Por qué aquí: en las casas latinas el iPhone de la familia se comparte; «compra una vez para tu casa»
  es un argumento fuerte.
- Esfuerzo: S.
- Riesgo: solo para Básico y Plus si son no consumibles; **no** para Coach (servicio de una persona)
  ni para los paquetes de fotos (consumibles). Google Play: **A VERIFICAR** si permite algo parecido
  con compras dentro de la app. Decidirlo antes, porque no tiene marcha atrás.

**34. Tres fotos con IA de regalo para probar**
- Quién: Fitia da 3 días de prueba del plan de pago (https://fortune.com/article/fitia-app-review/);
  MacroFactor da 7 días (https://macrofactor.com/label-scanner-announcement/). Comprobado.
- Por qué aquí: la foto con IA es lo más vistoso, pero hoy solo se prueba pagando. Probarla convence
  más que cualquier texto.
- Esfuerzo: S.
- Riesgo: costo real de la IA (decisión pendiente en `PENDIENTES.md`) y abusos: una sola vez por
  teléfono, contado en el servidor.

**35. Pasar de un plan a otro pagando solo la diferencia**
- Quién: Inferencia (no encontré esta práctica documentada en las apps estudiadas).
- Qué es: productos de mejora «Básico a Plus» y «Plus a Coach» con precio rebajado, dentro de las
  tiendas.
- Por qué aquí: quien ya pagó Básico no quiere pagar Plus completo.
- Esfuerzo: S–M (productos nuevos en las dos tiendas y en RevenueCat).
- Riesgo: textos claros de lo que incluye cada uno; precio decidido por el dueño.

**36. Paquetes de recetas o menús de temporada, de pago único**
- Quién: Lifesum y Yazio dejan casi todas sus recetas en el plan de pago (fuente de Unstar arriba);
  Carb Manager anuncia más de 5.000 recetas (https://apps.apple.com/us/app/-/id410089731). Comprobado.
  El formato de pago único es inferencia.
- Ejemplos: «Navidad fit dominicana», «loncheras para el trabajo».
- Esfuerzo: M (sobre todo contenido y fotos).
- Riesgo: revisión profesional de las recetas; sin decir que «adelgazan».

## 8. Privacidad y confianza

**37. ★ Bloquear la app con Face ID, huella o código**
- Quién: MyNetDiary («pon un código o activa la biometría para abrir la app»). Comprobado (notas de la
  versión en un sitio de terceros):
  https://www.apkmirror.com/apk/mynetdiary-com/calorie-counter-mynetdiary/calorie-counter-mynetdiary-8-9-8-release/
- Por qué aquí: el teléfono se presta mucho en la familia; el peso, las medidas y las fotos de progreso
  son privados.
- Esfuerzo: S.
- Riesgo: ninguno. En iPhone hace falta el texto del permiso de Face ID.

**38. Una pantalla «qué sale de tu teléfono»**
- Quién: Inferencia (la app ya lo explica en la política; esto lo pone en una sola pantalla).
- Qué es: «Tu diario: solo aquí. Fotos con IA: se mandan para analizarlas. Anuncios: según lo que
  aceptaste. Chat con Marcos: cifrado».
- Por qué aquí: la frase «tus datos son tuyos» ya es un punto fuerte de la tienda; verlo en la app lo
  confirma.
- Esfuerzo: S.
- Riesgo: tiene que coincidir con las declaraciones de privacidad de las tiendas.

**39. Elegir qué ve Marcos, punto por punto, y quitarlo cuando quieras**
- Quién: Hevy deja perfil privado y limitar lo social (https://www.hevyapp.com/features/social-features/);
  en Cronometer Pro el profesional ve el diario en tiempo real y se ajusta lo que ve cada cliente
  (https://cronometer.com/pro). Comprobado.
- Qué es: interruptores «compartir diario», «compartir peso», «compartir fotos», y se ve la fecha en
  que se dio el permiso.
- Esfuerzo: M.
- Riesgo: es lo que pide la política de salud de Google Play (no pedir ni recoger más de lo necesario):
  https://support.google.com/googleplay/android-developer/answer/16679511?hl=en

**40. Avisos discretos en la pantalla bloqueada**
- Quién: Inferencia; la Central ya lo decidió para el chat («Marcos te respondió», sin el texto).
- Qué es: que ningún aviso (agua, comida, revisión semanal) muestre peso, calorías ni la palabra
  «dieta» si la persona lo pide.
- Esfuerzo: S.
- Riesgo: ninguno.

**41. Tapar la cara en las fotos de progreso**
- Quién: Inferencia (no encontré una app que lo haga).
- Qué es: recortar o difuminar la cara al guardar o al mandar una foto a Marcos.
- Por qué aquí: más gente se anima a mandar fotos si no se le ve la cara.
- Esfuerzo: M.
- Riesgo: ninguno; reduce riesgo si una foto se filtra.

## 9. Accesibilidad

**42. Llenar las «etiquetas de accesibilidad» de la App Store**
- Quién: Apple anunció en 2025 una sección en la ficha de cada app con lo que soporta: VoiceOver,
  control por voz, letra grande, contraste, menos movimiento, subtítulos. Comprobado:
  https://www.businesswire.com/news/home/20250513425545/en/Apple-unveils-powerful-accessibility-features-coming-later-this-year
- Por qué aquí: la app ya hizo trabajo de letra grande y lectores de pantalla; declararlo lo hace
  visible y diferencia de la competencia.
- Esfuerzo: S (después de probar con VoiceOver, T2).
- Riesgo: declarar solo lo comprobado en un teléfono real.

**43. Voz que guía el entreno y el descanso**
- Quién: Inferencia; el modelo de Apple incluye descripciones en audio entre sus etiquetas (fuente del
  punto 42).
- Qué es: «Serie 2 de 3», «faltan 10 segundos de descanso», dicho por el teléfono.
- Por qué aquí: se entrena sin mirar la pantalla y ayuda a quien ve poco.
- Esfuerzo: S–M.
- Riesgo: ninguno.

**44. Texto de cada video de ejercicio**
- Quién: Apple pone los subtítulos entre las etiquetas de accesibilidad (fuente del punto 42).
  Comprobado.
- Qué es: debajo o encima del video, los 3 puntos de la técnica en texto que se puede leer en voz alta.
- Esfuerzo: S–M (Marcos revisa los textos).
- Riesgo: ninguno.

**45. Modo lectura fácil**
- Quién: Inferencia (no encontré una app de calorías con este modo).
- Qué es: frases cortas, dibujos y palabras de la casa («comida que llena» en vez de «macros»).
- Por qué aquí: parte del público es mayor o no está acostumbrado a estas palabras; ampliaría la
  audiencia del modo Sencillo.
- Esfuerzo: M (textos nuevos en español e inglés).
- Riesgo: ninguno.

## 10. Tiendas y crecimiento

**46. ★ Pedir la reseña en el momento feliz**
- Quién: herramienta oficial de las dos tiendas para pedir la reseña dentro de la app
  (https://developer.apple.com/design/human-interface-guidelines/ratings-and-reviews y
  https://developer.android.com/guide/playcore/in-app-review). Documentación oficial; no la abrí en esta
  revisión, revisarla antes de programar.
- Cuándo: al cumplir 7 días de racha o terminar un reto, nunca al primer día ni tras un error.
- Por qué aquí: una app nueva necesita reseñas para que la encuentren.
- Esfuerzo: S.
- Riesgo: Apple prohíbe dar premios por reseñas y pedirlas con un botón propio; usar solo la ventana
  oficial.

**47. Eventos en las tiendas para los retos**
- Quién: Google Play «contenido promocional» (antes LiveOps); MyFitnessPal aparece como ejemplo.
  Comprobado: https://android-developers.googleblog.com/2022/11/supporting-and-rewarding-great-apps-and-games-on-google-play.html
  En Apple se llaman «In-App Events» (https://developer.apple.com/app-store/in-app-events/, no abierta en
  esta revisión).
- Ejemplo: «Reto de 21 días: empieza el 1 de enero».
- Esfuerzo: S.
- Riesgo: el texto del evento pasa por la revisión de la tienda; sin promesas de resultados.

**48. Páginas de tienda distintas para cada público**
- Quién: Apple «Custom Product Pages» (https://developer.apple.com/app-store/custom-product-pages/, no
  abierta en esta revisión). Inferencia sobre el uso.
- Ejemplos: una para «comida dominicana», otra para «ganar músculo», otra para clientes de Marcos, cada
  una con sus capturas y su enlace para Instagram.
- Esfuerzo: S.
- Riesgo: sin fotos de «antes y después» que prometan un cambio.

**49. «Invita a un amigo» con códigos de oferta**
- Quién: Apple permite desde 2025 códigos de oferta para todo tipo de compra dentro de la app,
  también consumibles. Comprobado:
  https://developer.apple.com/documentation/storekit/supporting-offer-codes-in-your-app y
  https://9to5mac.com/2025/06/16/apple-let-iphone-games-offer-promo-codes-for-in-app-purchases/
- Qué es: quien invita y quien llega reciben, por ejemplo, 10 fotos con IA.
- Por qué aquí: en RD todo se recomienda boca a boca y por WhatsApp.
- Esfuerzo: M (límite de 1.000.000 de códigos por trimestre y 10 ofertas activas en Apple).
- Riesgo: **A VERIFICAR** con las reglas de cada tienda; nunca premiar reseñas; Google Play tiene sus
  propios códigos.

**50. Artículos y recetas en español en la web**
- Quién: Fitia publica artículos y guías en su web (https://fitia.app/learn/article/fitia-ai-nutrition-coach-best-tracking-macros).
  Comprobado.
- Ejemplos: «calorías del mangú», «cuántas calorías tiene un moro de guandules».
- Por qué aquí: la gente busca eso en Google y casi no hay respuestas con comida dominicana.
- Esfuerzo: M (escribir; el servidor ya publica páginas).
- Riesgo: los mismos cuidados de salud que en la app (sin promesas, Marcos como coach, sin suplementos).

---

## Las 10 mejores por valor y esfuerzo

| Orden | N.º | Mejora | Esfuerzo | Por qué primero |
|---|---|---|---|---|
| 1 | 16 | Revisión semanal del cliente con Marcos | M | Es lo que hace que los planes de 4 a 16 semanas se sientan acompañados |
| 2 | 11 | Protector de racha | S | Barato y evita el abandono más común |
| 3 | 46 | Pedir la reseña en el momento feliz | S | Una app nueva vive de sus reseñas |
| 4 | 37 | Bloqueo con Face ID o huella | S | Confianza en un teléfono que se presta |
| 5 | 6 | Modo «sin números» | S | Va contra la culpa, una de las quejas grandes del sector |
| 6 | 2 | Mandar el menú del día a quien cocina | S | Muy dominicano y reusa la tarjeta para compartir |
| 7 | 19 | Mensajes automáticos escritos por Marcos | M | Acompañamiento diario sin más trabajo para Marcos |
| 8 | 27 | Anotar peso y repeticiones por serie | M | Base para ver avance en el entreno (y para el 28 y el 29) |
| 9 | 12 | Hábitos diarios de sí o no | M | Más sencillo que contar todo y Marcos lo asigna |
| 10 | 1 | Leer la etiqueta cuando el código no aparece | M | Llena el hueco de los productos locales sin gastar IA |

## Lo que no se pudo comprobar

- Las páginas de MacroFactor sobre su registro nuevo (`macrofactor.com/new-food-logger/`) y el boletín de
  julio de 2026 no abrieron (pedían verificación); se usaron su centro de ayuda y otras entradas.
- Las páginas oficiales de Apple sobre eventos dentro de la app, páginas de producto personalizadas y la
  ventana de reseñas, y la de Google sobre reseñas, se citan por su dirección conocida, sin abrirlas en
  esta revisión.
- Si Google Play tiene algo como el «compartir en familia» de Apple para compras dentro de la app.
- Las quejas por app vienen de muestras de blogs y empresas de análisis, no de las tiendas directamente.
- Varias funciones de los competidores salen de su propia publicidad o de listados de terceros.
