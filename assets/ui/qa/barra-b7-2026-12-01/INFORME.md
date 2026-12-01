# Encargo 27: barra inferior B7 (7 destinos) — NO PASA

Código `5a7b8d0f`, app de prueba, OUKITEL C1 (576×1280, ≈394 dp, letra del teléfono 110 %). 1 dic 2026.

## Falla (P1): las etiquetas se parten a media palabra
- **Letra «Normal»** (claro y oscuro): «Macro/s», «Progre/.», «Entren/a», «Ajuste/s»; seleccionado también «Plane/s».
- **«Muy grande»**: se parten las siete («Macr/os», «Progr/e.», «Entre/na», «Añad/ir», «Plan/es», «Coac/h», «Ajust/es»).
- Probable causa (sin probar el arreglo): en `src/components/EdTabBar.tsx` la etiqueta nunca baja de 16 dp
  (más el 110 % del teléfono, hasta 1.5) en celdas de ≈56 dp, con `numberOfLines={2}`.
- Para decidir: una sola línea con letra de barra más pequeña y tope bajo, o menos destinos abajo
  (maqueta A de SW-16). Con 16 dp, siete palabras no caben en este ancho.

## Otras observaciones
- Ajustes, abierto como pestaña, sigue mostrando «Atrás».
- El engranaje flotante sigue en todas las pantallas aunque Ajustes ya está abajo, y tapa texto
  (p. ej. «No disponible» en Planes y las fuentes en Ajustes).
- Progreso tiene pestaña propia y además el selector Hoy/Progreso.
- Los iconos de la barra se ven muy pequeños (24 dp).
- «Progre.», «Entrena» y «Añadir» no coinciden con los títulos Progreso, Ejercicios y Registrar.

## Pasa
- Los 7 botones abren su pantalla (claro/oscuro, Normal y Muy grande).
- Al final de cada lista (oscuro Normal y claro Muy grande) la barra no tapa contenido.
- Sin cierres inesperados (0 en el registro).

## Sin probar
Inglés, TalkBack, tamaños «Pequeña» y «Grande», final de lista en claro Normal y oscuro Muy grande.
El teléfono quedó en Oscuro y letra «Normal».
