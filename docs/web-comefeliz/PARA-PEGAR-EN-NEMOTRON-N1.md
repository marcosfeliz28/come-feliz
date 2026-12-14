**Nemotron: tu N1 no se usa. Rehazlo así.**

1. **Qué pasó.** Entregaste N1 (commit 4df879b2, carpeta `web-marcosfeliz/`) para la web de marcosfeliz.com, que está CANCELADA. No se integra nada de esa entrega. La rama `nemotron/web-marcosfeliz` queda abandonada: no la borres, no le hagas más commits y no copies nada de ella ni de `docs/web-marcosfeliz/`.
2. **Web correcta:** la de la app Come Feliz (comefeliz.app). Concepto «Sobremesa». Plano: `docs/web-comefeliz/PLANO-MAESTRO.md` (§2 a §5).
3. **Rama.** `git fetch origin && git checkout -b nemotron/web-comefeliz origin/claude/web-comefeliz`. Esto prevalece sobre `ENCARGO-NEMOTRON.md`, que dice otra rama de origen y pide `web/tokens.css`: ambas líneas quedaron desfasadas.
4. **Lo que ya existe en esa rama (no lo dupliques ni lo modifiques):** `web/estilos.css` (ya trae en `:root` los 11 colores, la escala con `clamp()`, el espaciado, los radios y las 4 curvas), `web/fuentes/` (3 woff2) y `web/index.html`. NO crees `web/tokens.css`. NO toques `estilos.css`, `index.html`, `app.js`, `fuentes/` ni `datos/`.
5. **Qué produces (2 archivos nuevos):**
   - `web/muestra.html`: enlaza `estilos.css` (ruta relativa) y usa sus variables y clases. Enseña los 11 colores con nombre y hex, los 9 estilos tipográficos, el espaciado, los radios, las 4 curvas y los pares de contraste con su cifra. CSS propio solo en un `<style>` para maquetar la muestra, sin hex nuevos.
   - `web/INFORME-N1.md`: comprobaciones con la salida cruda pegada, más una auditoría: compara cada valor de `estilos.css` con los de este texto. Si algo no coincide, lo anotas; no lo corriges.

**Valores de referencia (deben coincidir con `estilos.css`)**
- Marca (8): `--crema` #F7F5F1 · `--papel` #FFFCF7 · `--linea` #DED6C9 · `--bosque` #183E33 · `--musgo` #4F5F57 · `--terracota` #B74426 · `--noche` #0F211B · `--brasa` #E2734F
- Funcionales (3): `--arena` #EFEAE3 · `--borde-campo` #8C7F6C · `--niebla` #A9B5AD
- Familias: Source Serif 4 variable (en el CSS se llama `"CF Serif"`, variable `--serif`; pesos 400–600, cursiva 400) e IBM Plex Sans (`"CF Sans"`, `--sans`; 400/500/600). Usa `var(--serif)` y `var(--sans)`, nunca los nombres originales ni otra familia.
- Escala, móvil 360 → escritorio 1440 (px · interlineado · tracking):
  - Display hero 44→104 · 1,02→0,98 · −0,02→−0,025 em (serif 400, opsz 60)
  - Título de sección 32→64 · 1,08→1,04 · −0,015→−0,02 em
  - Subtítulo 22→32 · 1,2→1,15 · −0,01 em (serif 600)
  - Entradilla 18→22 · 1,5→1,45 · 0
  - Cuerpo 16→18 · 1,6 · 0 (máximo 62 caracteres por línea)
  - Nota y legal 14 · 1,5 · +0,005 em
  - Antetítulo 12→13 · 1,2 · +0,14 em (sans 600, mayúsculas)
  - Cifra grande 56→120 · 1,0 · −0,02 em (serif, cifras tabulares)
  - Botón 16 · 1 · +0,01 em (sans 600)
- Curvas: Mantel `cubic-bezier(0.16, 1, 0.3, 1)` 600–800 ms · Cuchillo `cubic-bezier(0.7, 0, 0.2, 1)` 320–420 ms · Pulso `cubic-bezier(0.3, 0, 0, 1)` 120 ms al pulsar y 220 al soltar, escala 0,97 · Asiento `cubic-bezier(0.34, 1.3, 0.64, 1)` 360 ms. Solo se animan `transform` y `opacity`.
- Retícula (columnas / margen / medianil): móvil 4 / 20 / 12 · tableta ≥768: 8 / 32 / 20 · escritorio ≥1120: 12 / 48 (72 desde 1440) / 24, ancho máximo 1320.
- Espaciado base 4: 4, 8, 12, 16, 24, 32, 48, 72, 112, 168. Entre secciones 72 (móvil) y 168 (escritorio). Radios: tarjeta 12, botón píldora de 52 de alto, teléfono 36. Sin sombras.
- Contrastes a mostrar: bosque sobre crema 10,86, papel 11,56, arena 9,88 · musgo sobre crema 6,21, papel 6,60, arena 5,65 · papel sobre terracota 5,30 · terracota sobre crema 4,99 · sobre noche: crema 15,38, niebla 7,90, brasa 5,42 · borde de campo sobre crema 3,59 y sobre papel 3,82. Foco: anillo de 2 px con 2 px de separación, bosque en claro y crema en noche.

**Prohibido:** Fraunces, Hanken Grotesk, el acento «latón» o cualquier color fuera de los 11; cualquier mención a marcosfeliz o marca personal; dependencias nuevas (ni npm, ni CDN, ni Google Fonts, ni URL externas); precios, teléfonos, enlaces de WhatsApp, testimonios o cifras inventadas; un segundo archivo de tokens.

**Aceptación (pega comando y salida en el informe):**
1. `git diff --name-status origin/claude/web-comefeliz..HEAD` muestra solo `A web/muestra.html` y `A web/INFORME-N1.md`.
2. `grep -ciE 'fraunces|hanken|lat[oó]n|marcosfeliz' web/muestra.html` = 0.
3. `grep -cE 'https?://|wa\.me|USD|\+1' web/muestra.html` = 0.
4. `grep -oiE '#[0-9a-f]{6}' web/muestra.html | sort -u`: solo aparecen los 11 hex de arriba, como texto de etiqueta.
5. `wc -c web/fuentes/*.woff2` con el total en bytes (objetivo 150 KB). Reporta lo que salga, no una cifra de memoria.
6. En `muestra.html` están los 11 colores, los 9 estilos, las 4 curvas y los 14 pares de contraste (da el recuento).
7. Sin desplazamiento horizontal a 360 px, foco visible y `prefers-reduced-motion` respetado: solo si lo abres en un navegador y adjuntas la evidencia.

**Regla del informe:** tres estados por línea: «COMPROBADO» (con comando y salida), «NO COMPROBADO» (y por qué) o «FALLA». No marques como hecho nada que no hayas ejecutado tú; tu informe anterior dio por hechos contrastes y pruebas a 360 px que no había corrido. Si no puedes abrir un navegador, el punto 7 va como «NO COMPROBADO» y eso es aceptable. Haz solo N1 y espera dictamen.
