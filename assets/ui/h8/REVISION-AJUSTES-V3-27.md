# H8 · Ajustes editorial V3 · candidato para Marcos

**Estado:** revisión visual, sin aprobación de Marcos, integración ni prueba en teléfono. **Coste de generación:** 0 créditos; Chrome local y vectores HTML/CSS. La pantalla de la app debe construirse con texto y controles editables; estos PNG son referencias de revisión.

## Diez vistas para revisar

| ID | Pantalla | Claro | Oscuro | Destino real o alcance |
| --- | --- | --- | --- | --- |
| H8-01/02 | Ajustes | [390 claro](renders-v3/h8-v3-settings-light-390.png) | [390 oscuro](renders-v3/h8-v3-settings-dark-390.png) | `(tabs)/settings.tsx` |
| H8-03/04 | Perfil | [390 claro](renders-v3/h8-v3-profile-light-390.png) | [390 oscuro](renders-v3/h8-v3-profile-dark-390.png) | `profile.tsx` |
| H8-05/06 | Privacidad | [390 claro](renders-v3/h8-v3-privacy-light-390.png) | [390 oscuro](renders-v3/h8-v3-privacy-dark-390.png) | `privacy-info.tsx`; datos cotejados con `docs/PRIVACIDAD.md` y `src/i18n/es.ts` de Claude |
| H8-07/08 | Diagnóstico | [390 claro](renders-v3/h8-v3-diagnostics-light-390.png) | [390 oscuro](renders-v3/h8-v3-diagnostics-dark-390.png) | `diagnostics.tsx`; estado inicial de ejemplo |
| H8-09/10 | Permisos | [390 claro](renders-v3/h8-v3-permissions-light-390.png) | [390 oscuro](renders-v3/h8-v3-permissions-dark-390.png) | **Espécimen contextual**, sin ruta propia; ejemplos visuales, no estados leídos del teléfono |

Editables: [HTML](ajustes-editorial-v3.html) y [CSS](ajustes-editorial-v3.css). Las exportaciones de control a 320 × 700 incluyen inicio, mitad y final del desplazamiento; las de 390 × 844 incluyen inicio y final. Todas se exportan a 2× con [renderizador](render-ajustes-v3.py) y [SHA-256](SHA256SUMS-H8-V3.txt).

## Reglas de integración

- Usar Source Serif 4 e IBM Plex Sans ya licenciadas en `assets/fonts/`, verde bosque, crema y terracota. Tipografía funcional desde 16 px; controles principales 52 px, segmentos y Atrás al menos 48 px. Barra de cinco destinos solo en Ajustes; pantallas de pila con Atrás. Los permisos se presentan dentro de cada función real, no como una ruta nueva.
- Movimiento reducido refleja la preferencia del sistema. Los tres estados de permisos son ejemplos separados; la app no debe fingir que consultó el estado real. Si se deniega cámara, ofrecer búsqueda por nombre; si se deniega micrófono del chat, escritura.
- Privacidad conserva detalles de consentimiento, servicios, cifrado y respaldos del mapa vigente. Claude debe cotejar de nuevo los textos exactos y el comportamiento antes de usar esta pieza; la maqueta no prueba cifrado, almacenamiento ni solicitud de permisos.
- La línea de anuncios en iPhone se propone **más precisa que `es.ts` actual**: sin permiso de rastreo hay anuncios no personalizados; con permiso pueden personalizarse. La corrección sigue `docs/PRIVACIDAD.md`. Claude debe alinear ES/EN y comprobar el comportamiento antes de integrar Privacidad.
- Los botones del HTML son visuales e inertes. El foco, toque, carga, validaciones, persistencia, lector de pantalla, texto ampliado, scroll en app y movimiento reducido en dispositivo siguen sin prueba. No trasladar un `disabled` de la maqueta a una acción real.

## Puerta de revisión

El archivo [TRIPLE-QA-H8-V3-27.md](TRIPLE-QA-H8-V3-27.md) registra los tres pases sobre los hashes finales. Hasta entonces, los diez IDs permanecen candidatos. Mostrar estas diez imágenes a Marcos juntas y registrar solo los IDs que apruebe. Claude puede auditar rutas y copy; **no integrar todavía**.
