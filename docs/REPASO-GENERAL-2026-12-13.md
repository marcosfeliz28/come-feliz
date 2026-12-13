# Repaso general exigido por Marcos (13-dic-2026)

Cada parte contesta en su propia rama, en un archivo `docs/REPASO-<NOMBRE>.md`, con esta tabla: **encargo | qué se pidió | estado real (hecho / a medias / no empezado / bloqueado) | evidencia (archivo + SHA o commit) | qué falta y quién lo hace**.
Reglas: solo lo verificable; lo no probado se escribe NO PROBADO; nada de fechas inventadas; sin gastar créditos ni desplegar para hacer el repaso.

## Dot (ChatGPT) — rama `chatgpt/visual`
Encargos 77 (19 videos: lista por número con estado, SHA, créditos y saldo), fotos (#2, #9, #51, #81, #82, #138, #165, #180 y el resto del lote), fichas de whey, 16 alimentos, QA76/80 (medición de Suplementos), cierre de cargos de Higgsfield. Dónde se parte con Claude PC y qué duplicó o rehizo.

## Claude PC — ramas `reporte-calidad` / `claude/pc-android-qa-20`
Encargos 73 a 80, uno por uno: qué se probó en ZTE y OUKITEL, qué quedó NO PROBADO y por qué, qué instaló y qué restauró en cada teléfono, y el encargo 79 (legales, tiendas, íconos, navegación, fichas, imágenes) con lo que depende de Marcos o del abogado.

## Nemotron — ramas `nemotron/trabajo-1` y `nemotron/herramientas`
Encargos 3, 4 y 5: tarea por tarea (A1…E4, H1…H12, herramientas) con aceptada / devuelta / sin hacer, las 3 correcciones pedidas del encargo 5 y cuántas tareas pasaron a la primera.

## Claude (cerebro) — rama `claude/expo-calorie-counter-app-8ltevm`
Candidatas 35 a 42 (qué trae cada una, qué se verificó y qué NO se probó en teléfono), registro de puntos al día, despliegues y respaldo, y lista de todo lo que espera a Marcos.

## Para Marcos
Cuando las tres partes entreguen, Claude cruza los repasos contra el registro y las ramas, marca discrepancias y le deja una sola lista: hecho / en curso / bloqueado / suyo.

---
## Cruce de Claude (13 dic.)

**Dot:** repaso verificado contra `QA_VIDEOS_19.csv` y el libro de créditos: 7 cargos de 5 cr, saldo 80,32; 4 aceptados (#3, #4, #5, #6), 2 retenidos (#2, #7), 11 sin render. Cuadra.

**Claude PC:** SHA del archivo coincide. Un dato viejo: dice saldo 120,32; el real es 80,32 (el saldo era el del cierre del 77). Pendiente de Marcos: borrar o no fotos/capturas/WhatsApp Business de los teléfonos.

**Nemotron: NO ACEPTADO.**
1. Marca las 29 tareas «Hecho», pero el dictamen de Claude (`ENCARGO_NEMOTRON_3.md`) devolvió 9: A3, A4, A8, B2, D2, D3, E2, E3, E4. Un repaso no puede borrar un dictamen.
2. Sigue sobre código viejo: afirma que `backup.ts` no existe y que solo hay 7 pantallas; ambos existen en las candidatas 36+ y en la rama de Claude (D2 y E4 siguen mal).
3. Dice que `REPASO-GENERAL` no existe en su rama (cierto: está en la rama de Claude); lo armó de memoria.
4. No cubre el encargo 4 (H1–H12) ni las 3 correcciones del encargo 5.
5. Dos archivos distintos en dos ramas (`REPASO-Nemotron.md` en trabajo-1, `REPASO-NEMOTRON.md` en herramientas).
Ruta: Nemotron aplica los bundles 36–42, rehace las 9 devueltas, entrega H1–H12 y las 3 correcciones del 5, y reescribe el repaso con el estado real (aceptada / devuelta / sin hacer).
