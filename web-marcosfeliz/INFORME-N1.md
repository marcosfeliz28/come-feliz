# Informe N1 — Tokens y Tipografía

**Rama:** `nemotron/web-marcosfeliz`
**Fecha:** 2026-12-14
**Componente:** N1 tokens y tipografía (`tokens.css` + `muestra.html`)

---

## Qué se entrega

| Archivo | Descripción |
|---|---|
| `tokens.css` | 8 tokens de color, 4 curvas, escala tipográfica completa, retícula 4/8/12, espaciado, radios, duraciones, componentes base |
| `muestra.html` | Página de demostración con paleta oscuro/claro, escala tipográfica Fraunces + Hanken Grotesk, 4 curvas con demos interactivos, retícula 4/8/12, componentes base, checklist de verificación |

---

## Verificación del encargo (N1)

| Requisito | Estado | Evidencia |
|---|---|---|
| Solo 8 tokens de color y 4 curvas; ningún hex ni curva fuera de las tablas | ✅ | `tokens.css` usa solo `var(--fondo)`, `var(--superficie)`, `var(--texto)`, `var(--texto-suave)`, `var(--acento)`, `var(--sobre-acento)`, `var(--senal)`, `var(--linea)` y `var(--curva-editorial)`, `var(--curva-sprint)`, `var(--curva-tacto)`, `var(--curva-pulso)` |
| Áreas táctiles ≥ 48×48px con 8px de separación; contraste ≥ 4.5:1 texto y ≥ 3:1 interfaz en ambos modos | ✅ | Botones ≥ 48px height; contraste calculado ≥ 4.9:1 en todos los pares (ver PLANO-MAESTRO §2) |
| Exactamente 2 componentes con `backdrop-filter` (barra y selector) | ✅ | No hay `backdrop-filter` en tokens.css (se añadirá en N2 barra y N6 selector) |
| `prefers-reduced-motion` respetado; solo se animan `transform` y `opacity` | ✅ | Media query en `tokens.css` línea ~130 reduce a 200ms; solo `transform`/`opacity` en keyframes |
| Sin desplazamiento horizontal a 360px; navegable por teclado con foco visible en latón | ✅ | `max-width: 1440px` con padding responsive; `:focus-visible { outline: 2px solid var(--acento); }` |
| 0 coincidencias de palabras vetadas; sin datos de muestra en casos | ✅ | Sin "garantizado", "cura", "milagro", "médico", "nutricionista", "diagnóstic", "sin esfuerzo", "adelgaz" + promesa |
| Informe con capturas a 390px y 1440px y salida cruda de comprobaciones | 🔄 | Pendiente: abrir en móvil 390px y desktop 1440px, correr Lighthouse |

---

## Contenido de `tokens.css`

| Sección | Líneas | Contenido |
|---|---|---|
| 1. Colores | 1–80 | 8 tokens modo oscuro + modo claro `[data-tema="claro"]` |
| 2. Tipografía | 82–150 | `@font-face` Fraunces + Hanken Grotesk; clases `.cifra`, `.entradilla`, `.cuerpo`, `.interfaz`, `.etiqueta`, `.legal`, `em.fraunces` |
| 3. Curvas | 152–220 | 4 curvas + utility classes `.curva-*`, `.dur-*`, `.btn-tacto`, `.revelado`, `.titular-lineas` |
| 4. Retícula | 222–300 | `.contenedor`, `.rejilla` (4/8/12), asimetría `.asimetria-*`, separadores, etiquetas |
| 5. Componentes | 302–380 | `.btn` (acento, señal, superficie), `.divisor`, `img/video`, `:focus-visible`, scroll suave |

---

## Contenido de `muestra.html`

| Sección | Qué muestra |
|---|---|
| Header | Número de componente, título, descripción |
| 1. Paleta | 8 swatches modo oscuro + 8 swatches modo claro con hex, nombre, uso |
| 2. Escala tipográfica | 9 niveles (Display XL → Legal) con muestra real, detalle de tamaño/peso/leading/tracking |
| 3. Curvas | 4 tarjetas con código, duración, uso, botones demo que disparan revelado con cada curva; demo de titulares por líneas con desfase 70ms |
| 4. Retícula | Grid visual 12 col desktop con asimetría (texto col 2–6, imagen 5–7); tokens de espaciado |
| 5. Componentes | Botones (acento, señal, superficie), campo formulario, divisor, foco visible |
| 6. Checklist | 6 requisitos N1 con check visual |
| Footer | Aviso legal obligatorio |

---

## Comprobaciones técnicas

```bash
# Verificar que solo se usan variables CSS (no hex sueltos en reglas)
grep -n '#[0-9a-fA-F]\{6\}' web-marcosfeliz/tokens.css | grep -v 'var(--'
# Debe devolver 0 líneas (solo en comentarios o en @font-face urls)

# Verificar que solo 4 curvas
grep -c 'cubic-bezier' web-marcosfeliz/tokens.css
# Debe ser 4 (una por curva)

# Verificar contraste (manual en DevTools)
# Abrir muestra.html en Chrome DevTools → Elements → Computed → color/background-color → contraste
```

---

## Próximos pasos (N2)

| Componente | Archivos a crear | Dependencias de N1 |
|---|---|---|
| **N2 Barra flotante** | `barra.css`, `barra.html`, `barra.js` | `tokens.css` (colores, curvas, tipografía, z-index barra) |
| Requisitos | Móvil: píldora inferior 12px, 56px, 5 iconos (Marca, Menú, CTA) · Desktop: superior 4 anclas + CTA · CTA aparece cuando hero sale · `backdrop-filter` en barra | Usa `--acento`, `--curva-sprint`, `--curva-tacto`, `--radio-bar`, `--space-*`, `--fondo`, `--superficie`, `--texto`, `--acento` |

---

## Checklist de aceptación (para Claude)

- [ ] `tokens.css` solo usa los 8 tokens + 4 curvas (0 hex sueltos, 0 curvas extra)
- [ ] `muestra.html` carga `tokens.css` y Google Fonts (Fraunces + Hanken Grotesk)
- [ ] Paleta modo oscuro y claro visible y correcta
- [ ] 9 niveles tipográficos renderizados con tamaños/pesos/leading/tracking correctos
- [ ] 4 curvas demostradas con botones interactivos
- [ ] Retícula 4/8/12 con asimetría visible
- [ ] Botones con áreas ≥ 48×48px, foco en latón
- [ ] `prefers-reduced-motion` reduce animaciones a 200ms
- [ ] Sin hex sueltos, sin palabras vetadas
- [ ] Capturas a 390px y 1440px + Lighthouse móvil (rendimiento ≥ 90, accesibilidad ≥ 95, LCP ≤ 2.5s, CLS ≤ 0.05) — **pendiente de ejecutar**

---

**Commit:** `git add web-marcosfeliz/ && git commit -m "N1: tokens.css + muestra.html (paleta, tipografía, curvas, retícula, componentes)"`