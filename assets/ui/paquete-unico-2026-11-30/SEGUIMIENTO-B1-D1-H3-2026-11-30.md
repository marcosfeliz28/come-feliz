# Seguimiento verificable B1 / D1 / H3 — 2026-11-30

Estado: trabajo de diseño en `chatgpt/visual`; sin integración, publicación, créditos ni cambios en `src`.

> **Corrección posterior, 2026-11-30:** prevalece el cierre en
> `faltantes-b1-d1/README.md`. B1 y D1 ya tienen candidatos verificables.
> H3 sigue pendiente: `ca675289` contiene los recursos vigentes, no los
> nuevos relieves aprobados en la lámina SHA-256 `43F9C735...`.

## B1 — símbolo C transparente sobre bosque

**Fuente exacta localizada:**

- Máster: `assets/ui/paquete-unico-2026-11-30/A-C/B-logo-C-contraste/logo-C-exacto-1024.png`
- Copia de control byte-idéntica: `assets/ui/paquete-unico-2026-11-30/A-C/C-capas-animacion/00-logo-C-exacto-1024.png`
- SHA-256 documentado: `92CE380BE74B0DFD07F9CFECF9D29A6F968A276F6E53F068E931DDDD05AFB021`
- Git blob de ambas copias: `ebd7a0da18b98481e107b1e9bdeedbaad120285f`

Las imágenes `aplicacion-{light,dark}-*.png` son composiciones opacas de uso y **no** sustituyen el símbolo transparente. La muestra nueva debe componer el máster exacto, sin regenerar forma, sobre crema y `#10201B`.

**Bloqueo actual:** el entorno de ejecución compartido está no disponible; no se exportó una comparación nueva porque no se puede reabrir el PNG, comprobar alfa real, renderizar ambos fondos y calcular la huella final. No se entregó una aproximación.

## D1 — fotografía limpia separada del texto

**Fuente exacta localizada en la composición reproducible `render_de.py`:**

- Fotografía limpia: `assets/ui/revision-editorial-2026-11-26/aprobados/06-caminata.png`
- Git blob: `bd742470cff6e870eb74caa19cda049c520cfeea`
- Tamaño registrado por GitHub: `2,430,807 bytes`
- Uso comprobado: `render_de.py` abre esa ruta como `PHOTO_WALK` para D1 y D2.
- Derivado D2 actual: `D2-escena-bienvenida-1290x2796.png`, SHA-256 `11A9E6720AE9A3D5E80BEDB24C0F5F9848CAE4B9D6508CB8FF2E12C02A384E5D`.

La fuente limpia existe y debe preservarse; no hay que borrar texto de la maqueta ni reconstruir la fotografía desde el raster con copy.

**Bloqueo actual:** sin el entorno de imagen no se generaron recortes nuevos ni se compararon píxel a píxel contra `PHOTO_WALK`. Queda pendiente exportar únicamente recortes derivados de la fuente exacta, con SHA-256 y comprobación de cabeza, manos y apoyos completos.

## H3 — Servicios V3

No requiere una nueva separación: la entrega exacta ya existe en el commit `ca6752892af1f541c13fc3600be7db9272cd7a15` y está presente en `chatgpt/visual`:

`assets/ui/editorial-premium-v2/aprobados-servicios-v3/`

### Trofeo

- `trofeo-56.png` — SHA-256 `92d8c2471255656aaf1ba50b6251ecc50115c9e76ec3fd7dddbecd30957d8c0e`
- `trofeo-112.png` — SHA-256 `ad6b9b083d5d06c6c9b459950b45639d9c9f75304cbf346c7bf78ff27e4b1797`
- `trofeo-168.png` — SHA-256 `d20ddea92d0401401bac933ed66d899c37cc89434d275cd60e308e59d32041e9`

### Checklist

- `checklist-56.png` — SHA-256 `85c6435e0efb7f6b0990a5a39da82a44fcf21a39d13f656c376e2b84e19c408c`
- `checklist-112.png` — SHA-256 `8d7d4c97b8ea2fae52d23d52c94e3b6191aa15631518f11d92e6d8a8466088dc`
- `checklist-168.png` — SHA-256 `9c159bd7f42b206423a3cae56cbe1a50d80ce83c01a4ed93603881c0c8a458d9`

### Glúteos

- `gluteos-56.png` — SHA-256 `ecb5a59c51e45f61d32bec29355efde903cf97e4a8a3a8caf271dedd94c561e0`
- `gluteos-112.png` — SHA-256 `300b0aa92551333d806af8bd34a46c7078641b946a2bfd3cb53c385b8a21fc86`
- `gluteos-168.png` — SHA-256 `fadc347f65937f846d563b5900015e2333ead89810e17651510951a5a07c0fc4`

Manifiesto: `assets/ui/editorial-premium-v2/aprobados-servicios-v3/manifest.json`.

Control claro/oscuro: `assets/ui/editorial-premium-v2/aprobados-servicios-v3/control-claro-oscuro.png`.

Los nueve PNG son RGBA, tienen alfa real, tamaños exactos 56/112/168 y márgenes visibles documentados. Esta comprobación acredita los archivos y la composición local, no la app ni el teléfono. No se duplican ni se reemplazan.

## Resultado

- B1: **BLOQUEADO para nueva exportación**, fuente exacta y huella resueltas.
- D1: **FUENTE LIMPIA LOCALIZADA; exportación bloqueada**, sin borrar texto de maquetas.
- H3: **LISTO Y VERIFICABLE**, nueve PNG existentes; no regenerar.

## Resolución posterior de B1/D1 y corrección H3

Esta sección reemplaza los estados resumidos anteriores:

- **B1:** candidato exacto transparente y comparación en `faltantes-b1-d1/`. El máster pasa fidelidad y alfa; el uso oscuro a 48 px queda `REVISAR` por la lectura de la F verde, sin modificar el símbolo aprobado.
- **D1:** cuatro candidatos sin recorte, 704 × 568 y 292 × 200 en claro/oscuro. Mantienen completa la foto 1122 × 1402; texto fuera del raster. Triple revisión de archivo completada con `PASS` para D1.
- **H3:** `ca675289` son los iconos vigentes, **no** los nuevos relieves aprobados. No hay fuentes nuevas aisladas verificables; H3 permanece bloqueado y no se recorta la lámina RGB.

Detalle, hashes y límites: `faltantes-b1-d1/README.md`, `MANIFEST.json`, `SHA256SUMS.txt` y `QA.md`.
