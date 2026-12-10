# QA encargo 56: candidata-22 (PARCIAL; falta la lista B del C57 S)

## Lista A, en el ZTE: casi todo PASA

**Lo más grave primero:**
1. **A-6, falla leve:** en Hoy, el título «Come Feliz» no se puede tocar y no lleva a Inicio. En Macros y en las demás pantallas, el logo sí lleva a Inicio.
2. **A-2.4, falla leve con letra Muy grande:**
   - Al guardar una serie de plancha o de rutina, la confirmación «Serie N anotada.» queda fuera de la pantalla.
   - En la rutina, la tarjeta «Descanso» baja el formulario unos 370 px.
   - Con letra Normal se ve bien.
3. **Sin confirmar:**
   - «Anotar serie» (`workout-exercise?id=squat&intent=log`) no guardó en varios toques seguidos. Después funcionó 3 de 3.
   - Una vez, «Explorar» en Entrenar abrió el navegador de ZTE. Al repetirlo, abrió la Biblioteca.

**Resultados por punto:**

| Punto | Resultado |
|---|---|
| A-1 | Maestro 9 de 9 en el ZTE: **PASA** |
| A-2 | El teclado no tapa el campo ni el botón, en Normal y en Muy grande: **PASA** (salvo A-2.4) |
| A-3 | Pliometría muestra los dos textos y ninguna zona tiene 0 ejercicios: **PASA** |
| A-4 | «Ver cómo se hace» abre la ficha. Aumento muestra lechosa (día 1), maní y tilapia (día 2) y pollo (día 3), en español y en inglés: **PASA** |
| A-5 | Registrar comida tiene la misma estructura en las 4 combinaciones: **PASA** |
| A-6 | El logo no lleva a Inicio desde Hoy: **FALLA leve** |
| A-7 | Títulos y subtítulos en verde y negrita; la estatura es la misma en las dos pantallas (5 pies 10 pulg): **PASA** |
| A-8 | Con el reto empezado, una sola alarma diaria a las 07:55:39, y «Descanso terminado» llega en segundo plano: **PASA**. El aviso de hoy a las 7:55 no se vio llegar porque no había reto. |
| A-9 | APK de 3 ABI: 248,12 MiB. Solo arm64 se estima en unos 199,39 MiB, +0,50 MiB: **PASA** |
| P-1 y P-2 | PENDIENTE: persona |

**Sigue abierto del 55:** el 55-6a. Tras cambiar de zona, los avisos en segundo plano se quedan con la hora vieja.

Detalle y capturas: `assets/ui/qa/encargo-56/A/`.
