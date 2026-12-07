# Consulta abierta a Gemini y DeepSeek: qué agregar, modificar o corregir en Come Feliz (7-dic-2026)

**Para Dot:** pásales este archivo y los anexos (sin claves ni datos privados). Entrega sus respuestas textuales en `docs/entregas-dot/CONSULTA-ABIERTA-2026-12-07/`, un archivo por modelo.

## Qué es Come Feliz
App móvil (Expo/React Native, Android e iOS) de un coach dominicano, Marcos Feliz, «Coach de fitness y de transformación». Viene con un servidor (Cloudflare Worker con D1/R2) y una app de escritorio para las coaches, «la Central» (Electron). Las coaches son Marcos Feliz y Génesis Vargas.

Áreas:
- **Hoy:** el diario del día.
- **Macros:** calorías y macros, alimentos dominicanos, combos, escáner, voz y fotos IA.
- **Rutina:** 88 ejercicios propios con foto y video, mapa del cuerpo, anotar series, rutinas y récords.
- **Suplementos:** 512 fichas con fuentes oficiales, nivel de evidencia por uso, dosis máximas y avisos de seguridad.
- **Progreso:** peso, medidas y fotos.
- **Planes y retos con coach:** formulario de salud, entrega en 2 días laborables, PDF, versiones, chequeo semanal con fotos y chat cifrado.

## Decisiones ya tomadas (no rehacerlas; sí señalar riesgos)
- **Estructura de cobro aprobada** (ver anexo 3, §7):
  - Macros básica gratis y Macros avanzada de pago, con 10 fotos IA incluidas.
  - Rutina gratis hasta que existan programas de Marcos; después, Rutina avanzada.
  - Versión completa.
  - 10 productos de planes:
    - Reto Secado y Reto Aumento de **28 días** (30 USD);
    - Plan completo de 1, 2 y 3 meses (150, 285 y 330 USD);
    - Glúteos de 1, 2 y 3 meses (15 % menos que el plan completo);
    - Solo rutina y Solo dieta de 1 mes.
  - Un plan activo incluye la versión completa sin anuncios.
- Cobro solo dentro de la app (Apple/Google) por ahora.
- **Horario:** L–V 9–18 y sábado 9–12 (hora de República Dominicana), domingo libre. La entrega es en 2 días laborables y los feriados cuentan.
- Proteína calculada sobre el peso de músculo, con % de grasa opcional y tope para personas delgadas.
- **Suplementos:**
  - solo se muestran «Evidencia fuerte» y «Evidencia moderada», sin frases negativas de evidencia;
  - las sustancias peligrosas no se pueden marcar «Lo tomo».
- Nada médico ni «garantizado». Nunca se pierde lo que un usuario ya guardó o compró.

## Lo que les pedimos
Una lista **numerada y priorizada** (alta, media o baja; esfuerzo pequeño, medio o grande) de:
1. **Agregar:** funciones que faltan y que harían la app más útil o más vendible para el público dominicano y latino. Por ejemplo: retención, hábitos, motivación, comunidad o integración con el reloj.
2. **Modificar:** cosas existentes que conviene simplificar, reordenar o renombrar.
3. **Corregir:** riesgos de tienda (Apple/Google), privacidad, accesibilidad, rendimiento en Android de gama baja (el teléfono de prueba es un ZTE con poca memoria) y coherencia de textos.

Por modelo:
- **Gemini:**
  - experiencia del cliente, diseño y contenido visual;
  - qué haría que alguien pague y renueve sin sentirse engañado;
  - qué confunde a un usuario no técnico.
- **DeepSeek:**
  - arquitectura, seguridad y datos;
  - permisos por área y compras (restaurar, migrar a usuarios actuales);
  - sincronización con el servidor y rendimiento;
  - pruebas automáticas que faltan.

Cada punto debe incluir **por qué** y, si es posible, **cómo**. Si algo depende de una suposición, que la marquen como suposición.

## Anexos (en la rama claude/expo-calorie-counter-app-8ltevm)
1. `docs/LEVANTAMIENTO-AREAS-Y-COBRO.md`: estado actual por área, 111 puntos.
2. `docs/BENCHMARK-COBRO-APPS-FITNESS.md`: mercado y reglas de las tiendas.
3. `docs/AUDITORIA-INDEPENDIENTE-AREAS-Y-COBRO.md`: auditoría y estructura aprobada (§7).
4. `docs/AUDITORIA-MACROS-DISENO.md`, `docs/AUDITORIA-MACROS-CALCULOS.md`, `docs/AUDITORIA-PLANES.md` y `docs/AUDITORIA-SUPLEMENTOS.md`.
5. `docs/AUDITORIA-SEGURIDAD-2026-12-07.md` y `docs/revisiones-dot/2026-12-07-PRIVACIDAD-Y-CORRECCIONES.md`.
