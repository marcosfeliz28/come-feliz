# Cotejo visual independiente · galería pendiente 18/71 · QA52/C54

Fecha del cotejo: 16-dic-2026  
Alcance: revisión estática y solo lectura de las capturas recuperadas en `qa16`. No se manipuló ningún teléfono, no se ejecutó la app y no se escribió en el repositorio.

Fuente del encargo: `docs/ENCARGO-CHATGPT-TODO-2026-12-16.md`, blob Git `b1626826b7254c5d0adfee4ea8b6b237c9e38df0`.

## Dictamen

Se recibieron **66/72 archivos esperados** para 18 rutas × 2 temas × 2 teléfonos. De ellos, **60 son vistas iniciales útiles**, **6 son pantallas negras coherentes con `FLAG_SECURE`** y **6 PNG no existen**. El resultado por ruta es:

- **PASA, vista inicial:** 9/18.
- **REVISAR, cobertura parcial:** 3/18.
- **NO PROBADO, estado requerido no visible:** 6/18.

No se observaron recortes, colisiones ni defectos nuevos de paridad claro/oscuro en las vistas iniciales útiles. Este dictamen no aprueba toque, foco, accesibilidad, desplazamiento completo, navegación ni el contenido protegido.

## Cobertura por dispositivo

| Dispositivo | Archivos | Vistas útiles | Evidencia protegida | Ausentes |
|---|---:|---:|---:|---:|
| ZTE (prefijo `9`) | 36/36 | 30 | 6 PNG negros: claro/oscuro de tres rutas | 0 |
| OUKITEL (prefijo `7`) | 30/36 | 30 | 0; las tres rutas no producen PNG | 6 |
| **Total** | **66/72** | **60** | **6** | **6** |

Las tres rutas protegidas son `/checkin`, `/export-data` y `/progress-photos`. La pantalla negra del ZTE y la ausencia de archivo en OUKITEL acreditan la protección de captura, **no** el contenido visual de la ruta.

## Resultado de las 18 rutas

`PASA` significa únicamente que la vista inicial capturada es legible en claro y oscuro en ambos dispositivos. `REVISAR` indica cobertura parcial. `NO PROBADO` indica que la captura no muestra el estado que se pretendía evaluar.

| # | Ruta | Evidencia observada | Estado |
|---:|---|---|---|
| 1 | `/` | Inicio visible en ambos teléfonos y temas; sin recorte evidente. La lámina se pixeló por nombre visible. | PASA |
| 2 | `/profile` | Formulario visible, pero el contenido continúa fuera del primer viewport; datos de perfil pixelados. | REVISAR |
| 3 | `/new-phone` | Primeros pasos visibles; la lista continúa debajo del viewport y requiere desplazamiento. | REVISAR |
| 4 | `/onboarding` | Redirige a Inicio porque ya existe perfil; no se ve el onboarding de primera ejecución. | NO PROBADO |
| 5 | `/voice` | Registro por voz y teclado visibles; paridad claro/oscuro sin colisión evidente. | PASA |
| 6 | `/scan` | Estado de permiso de cámara y alternativas manuales visibles. | PASA |
| 7 | `/photo` | Estado inicial de Foto con IA visible y legible. | PASA |
| 8 | `/pending-photos` | Estado vacío y controles iniciales visibles; el contenido inferior requiere scroll. | PASA |
| 9 | `/checkin` | ZTE negro con `FLAG_SECURE`; OUKITEL sin PNG. No hay contenido visual revisable. | NO PROBADO |
| 10 | `/export-data` | ZTE negro con `FLAG_SECURE`; OUKITEL sin PNG. No hay contenido visual revisable. | NO PROBADO |
| 11 | `/progress-photos` | ZTE negro con `FLAG_SECURE`; OUKITEL sin PNG. No hay contenido visual revisable. | NO PROBADO |
| 12 | `/coach-send` | Pantalla de revisión visible; datos de salud pixelados en la lámina. | PASA |
| 13 | `/intake` | Estado sin plan visible; nombres y datos pixelados en la lámina. | PASA |
| 14 | `/diagnostics` | Pantalla técnica visible, legible y coherente entre temas. | PASA |
| 15 | `/training-in-progress` | Solo aparece el retorno «Ir a Entrenar»; no se muestra un entrenamiento activo. | NO PROBADO |
| 16 | `/chat` | Estado «Chat no disponible» visible y coherente en claro/oscuro. | PASA |
| 17 | `/key-check` | Solo se ve la cabecera «Código de seguridad del chat»; cuerpo vacío. | REVISAR |
| 18 | `/routine-run` | Abre «Esta rutina ya no existe»; no se muestra una rutina ejecutable. | NO PROBADO |

## Privacidad y láminas

Las láminas entregadas no reproducen nombres, perfil, medidas, resúmenes de salud ni nombres de coach. Las rutas `/`, `/profile`, `/onboarding`, `/coach-send` e `/intake` están pixeladas por completo y marcadas `SANITIZADO`. Las rutas protegidas se representan como `FLAG_SECURE` o `SIN PNG`.

Archivos:

- `galeria-18-zte-sanitizada.png`: 18 pares claro/oscuro del ZTE.
- `galeria-18-oukitel-sanitizada.png`: 18 pares claro/oscuro del OUKITEL, incluidos seis cuadros `SIN PNG`.
- `galeria-18-resumen-sanitizado.png`: resumen de cobertura, estados y límites.

## Evidencia que todavía falta en teléfono

1. `/onboarding`: perfil limpio o entorno aislado para mostrar el flujo de primera ejecución, sin destruir datos reales.
2. `/checkin`, `/export-data`, `/progress-photos`: revisión presencial o grabación externa autorizada; `FLAG_SECURE` impide el PNG. No desactivar la protección para obtener evidencia.
3. `/training-in-progress`: sesión activa que permita ver el estado requerido.
4. `/routine-run`: identificador de rutina válido y vigente.
5. `/profile` y `/new-phone`: desplazamiento hasta el final y comprobación de todos los controles.
6. `/key-check`: condición/cuenta que haga aparecer el contenido del código, o confirmación documentada de que la cabecera vacía es el estado esperado.

## Límites

- Se revisaron PNG estáticos, no una sesión interactiva.
- No se comprobó toque, foco, lector de pantalla, navegación, animación, guardado ni scroll completo.
- Las capturas prueban el estado observado y su apariencia inicial; no prueban rutas o estados que no aparecen.

## Cierre

**Entregado:** cotejo estático de las 18 rutas con 60 vistas útiles y tres láminas sanitizadas.  
**NO PROBADO:** onboarding real, contenido de tres rutas protegidas, entrenamiento activo y rutina válida.  
**Bloqueado por evidencia de teléfono/estado:** los seis casos anteriores y el cierre interactivo de las tres rutas marcadas `REVISAR`.
