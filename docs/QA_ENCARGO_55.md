# QA encargo 55: candidata-21 contra los hallazgos del 52

- **Fecha:** 8 de diciembre de 2026.
- **Candidata-21:** HEAD `0b60d178`. El bundle se verificó.
- **Compilación:** `npm ci` real, `prebuild --clean` y Gradle, en 11,8 min.
- **APK:** 239,8 MB, con letras TTF estáticas y el módulo nativo nuevo `external-viewer`.
- **ZTE:** un solo agente.
- **Emuladores:**
  - B: Android 10.
  - D: tableta.
  - E: galería.
  - F: Maestro.
  - C: clics.

## Informes por agente

| Agente | Informe | Resultado |
|---|---|---|
| ZTE (Z2473, Android 15) | [QA_55_ZTE.md](../assets/ui/qa/encargo-55/ZTE/QA_55_ZTE.md) | 25 ARREGLADO, 2 SIGUE, 4 NUEVO |
| B: Android 10 (PDF y TalkBack) | [QA_55_B.md](../assets/ui/qa/encargo-55/B/QA_55_B.md) | El PDF abre 5 de 5. Los chips y los interruptores dicen su estado |
| D: tableta | [QA_55_TABLETA.md](../assets/ui/qa/encargo-55/D/QA_55_TABLETA.md) | Columna de 750 dp en 14 de 15 pantallas. 30 arranques sin «Algo salió mal» |
| E: galería claro y oscuro | [QA_55_GALERIA.md](../assets/ui/qa/encargo-55/E/QA_55_GALERIA.md) | 68 pantallas y 269 capturas. Las negritas, Registrar y la barra quedaron arreglados |
| Maestro, en el emulador F | [QA_55_MAESTRO.md](../assets/ui/qa/encargo-55/MAESTRO/QA_55_MAESTRO.md) | Pasan 6 de 9. Los 3 que fallan son por los flujos, y pasan con los arreglos que hay en `MAESTRO/copias/` |
| Clics, en el emulador C | *pendiente: el barrido sigue en marcha* | Se añade cuando termine |

## Lo que queda, de más a menos grave

### Medios
1. **Hoy muestra la meta actual también en los días pasados (NUEVO, ZTE).**
   - Cambié la meta a 2 100 y luego a 2 000 el mismo día.
   - En Hoy, «Ayer» y los días anteriores pasaron de 2 200 a 2 000.
   - Progreso sí conserva los 2 200, porque usa `useGoalsOn`; Hoy no lo usa.
   - Captura: `ZTE/capturas/meta-28nov-2000.jpg`.
2. **Los avisos no se mueven al cambiar de zona con la app en segundo plano (SIGUE, ZTE).**
   - En Nueva York, con la app en segundo plano, siguieron a las 06:55, la hora vieja.
   - Al traer la app al frente sí se corrigen, sin reiniciarla.
   - «Día 2 de tu reto» llegó a las 07:55:39, hora de Nueva York.
   - Al volver a Santo Domingo no hubo duplicados: 21 alarmas antes y después.
   - El LEEME promete que se reprograman sin abrir la app, y eso no pasa.
   - Evidencia: los archivos `ZTE/alarmas-*.txt`.
3. **«Carbohidrato/s» se parte a mitad de palabra en Crear alimento con letra Normal (NUEVO, ZTE y E).**
   - Lo causa la negrita nueva, que es más ancha.
   - Su campo queda 33 px más abajo que los de Proteína y Grasa.
   - Con Muy grande, la etiqueta sale diminuta.
4. **Palabras partidas con letra Muy grande (SIGUE, E).**
   - «Desayun o», «Almuerz o» y «Merienda s» en Proteína por comida.
   - «Anterio r» y «Siguien te» en Rutina en curso.
   - «Reducir movimi ento» en Ajustes.
   - «Sancoc ho» en Comparar.
   - «Carbohidra tos» en Comparar y «Carbohidr atos» en Metas.
   - «07: 00» en Recordatorios.
5. **Las filas de Recordatorios no son un solo control (SIGUE, B).**
   - El nombre y la hora son textos sueltos: tocarlos no cambia el interruptor.
   - El interruptor mide 27 dp de alto.
   - Está en `src/app/reminders.tsx`, hacia la línea 425.

### Bajos
6. **El filtro Pliometría del Mapa corporal sigue en 0 ejercicios (SIGUE, ZTE).**
   - La app dice «Por ahora la biblioteca no tiene ejercicios de este tipo».
   - El código lo apaga a propósito (`sw15Atlas.ts`).
7. **Los títulos de Alimento no son iguales (SIGUE, E).** «Comida» ya es verde y en negrita, pero «Porción» sigue gris y «Cantidad» sale en verde oscuro.
8. **El Mapa corporal de la tableta no respeta los 750 dp (NUEVO, D).**
   - Mide 760 dp, a dos columnas.
   - Usa su propio `maxWidth` en `workout-map.tsx`, en la línea 135.
   - Se ve bien.
9. **«Algo salió mal» al abrir Versión completa y Arma tu plato (NUEVO, E).** Salió una vez en cada una, en el emulador. Al repetir no volvió a salir.
10. **Columna de texto muy estrecha (NUEVO, ZTE).** Pasa en Ajustes, en las descripciones de Accesibilidad y Apariencia.
11. **El diálogo «Deshacer la restauración» reutiliza el texto de restaurar (SIGUE, D).** Está en `settings.tsx`, en las líneas 296 y 297.
12. **El pie de Ajustes sigue largo (SIGUE, E).** Ahora tiene además un párrafo sobre las letras.
13. **Perfil dice «Estatura» y Macros dice «Altura» (SIGUE, E).** El redondeo ya coincide: 5 pies 8,9 pulgadas.
14. **Guía (NUEVO, B, Android 10 a 720×1280):**
    - la cuenta del descanso se parte en dos líneas («0:2» / «9»);
    - dos botones tienen una coma al principio en el texto que lee el lector de pantalla.

## Arreglado y confirmado

**En el ZTE**
- **Metas:**
  - «Recalcular» pregunta antes de guardar.
  - Macros y Recalcular dan lo mismo: 2 690 kcal y 233 g de proteína.
  - Progreso conserva la meta vieja en los días pasados.
- **Proteína:**
  - Con 78 kg, «Alta en proteína» da 230 g, el 34 %, por el tope de masa magra, y la app lo explica.
  - «Equilibrado» da 1,57 g por kilo.
  - En Perfil se ven las dos opciones.
- **Atrás:** sale «¿Salir sin guardar?» con la tecla, la flecha y el deslizamiento, en la bienvenida, Crear alimento y Editar rutina. El peso de «Inicio» no cambia con dos pesos el mismo día.
- **Teclado:** el campo queda por encima en los 5 casos y la página no salta al cerrarlo. Con el teclado abierto en el agua, el botón Guardar queda debajo.
- **Negritas:** se ven gruesas con Normal y con Muy grande.
- **Arranque:**
  - 10 arranques en frío, con una media de 3 021 ms;
  - 6 desde enlace, entre 3 047 y 3 210 ms;
  - ningún «Algo salió mal».
- **Barra de abajo:** con Normal, 6 botones de 118 px. Solo los íconos salen cuando la letra del teléfono está en 1,5 o más; con «Muy grande» de la app las etiquetas siguen y caben.
- **Mapa:** Cardio y Estiramiento muestran 3 ejercicios cada uno.
- **Reto:**
  - el botón «Deshacer» se ve;
  - las 4 alternativas dominicanas salen en Secado;
  - sale «Porciones ajustadas a tu meta», con «Ver porciones originales».
- **Voz:**
  - «un chin» da 5 g;
  - «un puñito de maní» da 28 g, el puñado propio del maní;
  - «un pote» da el envase de 170 g.
- **Ajustes:** «Modo oscuro» y «Reducir movimiento» dicen su estado y llevan al control.

**En Android 10:** el PDF de la biblioteca abre 5 de 5 veces seguidas, antes daba `viewer_busy`. Sin visor, la app avisa con un mensaje claro.

**Accesibilidad (B):** los chips dicen «seleccionado», y los interruptores de Ajustes son una sola fila con su estado. Se comprobó con dumps, porque el emulador no trae TalkBack.

**Tableta:**
- la columna está centrada, con un máximo de 750 dp;
- el diálogo dice «1 peso»;
- el botón «Deshacer» del reto se ve;
- Ajustes en claro tiene la misma estructura que en oscuro.

**Galería:**
- **Títulos:** en negrita y en verde.
- **Registrar comida:** igual en claro y en oscuro.
- **Campo «Peso» de la bienvenida:** ya no duplica cifras (79 queda en 79).

**Maestro:** los cambios de los flujos 5, 7 y 8 funcionan en lo que corrigieron. Les falta desplazarse hasta lo que buscan, y el 9 no corre en Windows por el «:» del `name`.

## Lo que no se probó
- El reto **Aumento**, porque el reto activo era Secado. Queda para el 56-A4.
- TalkBack con la voz real, porque el emulador no lo trae. Queda para el 56-P1.
- La columna en horizontal: la app solo funciona en vertical.

## Estado del ZTE al terminar
- **Restaurado:**
  - hora y zona automáticas, en America/Santo_Domingo;
  - letra Normal y tema claro;
  - modo avión apagado;
  - el perfil y las metas, con 2 200 kcal;
  - los recordatorios, con la Cena apagada a las 19:00.
- **Perdido por el `pm clear`** (hizo falta para probar la bienvenida):
  - el reto Secado activo, que no se puede volver a empezar sin pasar por «Compra no disponible»;
  - el diario, la rutina «Piernas QA» y los historiales de peso y de metas;
  - la entrada de prueba del encargo 53.
