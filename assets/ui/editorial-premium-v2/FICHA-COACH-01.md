# Ficha por pieza · COA-01 Coach premium V2

**Estado:** candidata visual, sin integración en `src`, publicación ni aprobación de Marcos.

## Referencia y límites

- Pantalla correspondiente a la fila 088 de Sesión 2. Fuente de escena aprobada: `assets/ui/revision-editorial-2026-11-26/aprobados/24-coach-hero-consulta.png`, 1536 × 1024, SHA-256 `0d13f1c177fd241b7b96b15661e55a2013d1d077de85d1ee06b62dc7083e0586`.
- La foto se conserva intacta y se marca **Illustrative scene / Escena ilustrativa**. El retrato de Marcos no se inventa: tarjeta con iniciales MF hasta que él proporcione su foto.
- Cargo EN en Title Case solicitado por Marcos: **Fitness and Transformation Coach**. Se compone en dos líneas equilibradas: “Fitness and” / “Transformation Coach”. ES: “Coach de fitness” / “y de transformación”. Nota: Marcos no es médico ni nutricionista.
- Retos y Mensajes aparecen como Soon/Pronto. La maqueta no activa chat, compra ni rutas.

## Lecturas obligatorias

Se releían antes de esta revisión/exportación: `.agents/skills/come-feliz-editorial/SKILL.md`, `assets/ui/revision-editorial-2026-11-26/sesion-2-v2/PROMPT-POR-PIEZA.md`, `assets/ui/RECORDATORIO-DIRECCION-Y-CHEQUEO.md` y `assets/ui/PROMPT_EDITORIAL_MAESTRO.md`. Referencia 24 abierta a tamaño completo. SHA de lecturas: skill `7b6b94e93618bb39418f50075d05e41ec3722463bedd81669ae7e7b57e985cab`; prompt por pieza `fb083c44a01e53e93c7216ec7d5b116c1abae45277eb4d98e7c83ca1433b6195`; recordatorio `ccf4a454e292ed2177bbf38dd8a30273f422d09b14a4a6912936a1790af31ebc`; prompt maestro `0177681ba61bceca6afe52c8de836078e2d34f12dad2a450df2cfd98cd665658`.

## Finalista revisable y autoría

- HTML editable: `coach-premium-v2.html`, SHA-256 `8b8ec6d88b12ee901d10d4d94a512a5323687cd7d61d9055278dc311c33bae31`.
- Captura EN/claro: `capturas/coach-v2/coach-v2-en-light-390x844.png`, 390 × 844, DPR 1, SHA-256 `947dae52ae466756e77d49fec8c623cfbdef7015cddf08bdb8a97b4da51f29fd`.
- Imagen fuente visible a 390: 306 × 204 px; a 320: 276 × 184 px. Conserva relación 3:2 y foto completa, sin recortar coronilla/mano/tableta. Leyenda independiente debajo de la foto; no invade el motivo.
- Cuatro pasadas de autor: composición; elementos/identidad; material/luz; texto/controls/recorte. Materiales elevados de tarjetas/medallón y botón, biseles y sombra de contacto sobria; iconos pequeños vectoriales sobre placas; texto nítido y sin relieve. CTA claro con texto blanco sobre gradiente desde `#B74426` (5,43:1 aproximado) a `#9F3922` (6,81:1); oscuro con tinta bosque sobre terracota clara.
- La captura principal muestra dos filas y el pie fijo completo; el resto del contenido, incluida la nota de rol, se consulta por desplazamiento. A 320 × 700 parte del contenido requiere scroll. Chromium midió cero desbordamientos horizontales y cero errores de página en 320/390, 700/844, EN/ES y claro/oscuro.
- El mockup es estático: CTA, fila Planes y navegación no responden; no se representan foco/teclado reales ni estados de app. Los identificadores no son `button` falsos ni controles `aria-disabled` activos. La nota en pantalla avisa que es un estudio visual. Sin prueba de app, teléfono o imprenta.

## Triple chequeo de este hash

- **Autor técnico:** PASS limitado a archivo/captura web; descrito arriba.
- **Editorial independiente — PASS limitado:** `/root/auditoria_imagenes_b`, 28 nov 2026; reabrió el HTML `8b8ec6d88b12ee901d10d4d94a512a5323687cd7d61d9055278dc311c33bae31`, captura `947dae52ae466756e77d49fec8c623cfbdef7015cddf08bdb8a97b4da51f29fd` y foto original 24. Alcance Chromium: EN/claro, 390 × 844. Confirmó imagen completa con caras, manos y tableta; leyenda fuera del motivo; “Transformation Coach” unido en dos líneas; distinción de identidad MF; sombras/biseles y jerarquía sobrios. No es aval de app, dispositivo o imprenta.
- **Producto independiente — PASS:** `/root/auditoria_paridad`, 28 nov 2026, alcance Chromium/web estático. Reabrió exactamente HTML `8b8ec6d88b12ee901d10d4d94a512a5323687cd7d61d9055278dc311c33bae31` y PNG `947dae52ae466756e77d49fec8c623cfbdef7015cddf08bdb8a97b4da51f29fd`; reproducción píxel a píxel. Doce casos 320×700/844 y 390×844 en ES/EN y claro/oscuro; 0 overflow/errores; foto/leyenda y cara/manos/tableta completas; nota de rol y Soon/Pronto disponibles por scroll; chevrón idéntico, 0 tab-stops/acciones falsas; CTA 52px, contraste medido de glifos ≥5.7293:1 claro y ≥7.6403:1 oscuro; nav alineada. Medidas detalladas: `/workspace/scratch/coach-v2-product-renewed/medidas.json`.
- No se heredarán dictámenes anteriores: las primeras versiones detectaron cargo huérfano, recorte y superposición de la leyenda, además de problemas de semántica/foco de una maqueta estática. Se corrigieron y esos bytes fueron reemplazados.
- **Reverificación final del autor — PASS:** reabrió la captura exacta final después de los dos pases; confirmó foto/leyenda/cargo y dos filas completas en 390 × 844.
- Triple chequeo por archivo: autor PASS, editorial PASS limitado a EN/claro/390, producto PASS en las 12 variantes. Aprobación de Marcos, integración en Claude, validación en dispositivo y calidad para imprenta: **pendientes**.
