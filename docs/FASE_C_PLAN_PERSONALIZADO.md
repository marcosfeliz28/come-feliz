# Fase C: el plan personalizado, de la compra al plan entregado (diseño, 24 de noviembre de 2026)

Lo que falta para que un cliente **compre un plan personalizado y Marcos lo atienda** desde la Central. Usa lo que
ya existe: la compra y los estados de la fase B (`FASE_B.md`, `src/lib/planService.ts`), el cifrado `cf-box-v1`
(`src/lib/e2e.ts`), el chat y los planes por cliente (`CENTRAL_COACH.md`, C2, C6) y la revisión semanal.
Todo apagado (`PLANS_ENABLED`, `CHAT_ENABLED`, `FEATURES.plansStore`, `FEATURES.chat`) hasta que el dueño lo encienda.

## El recorrido

```
App: compra plan_N ──▶ servidor: servicio «form_pending»
App: formulario de salud + cuestionario (cifrados para Marcos) ──▶ servidor: guarda la caja, pasa a «in_review»
Central: «Planes por hacer» ──▶ Marcos lee el formulario, escribe el plan (días con comidas y rutina, v:2)
Central: «Entregar» ──▶ servidor: plan cifrado ligado al servicio, estado «delivered» + aviso sin contenido
App: «Mi plan» ──▶ el cliente activa el día 1 ──▶ «active»; «Lo comí» va al diario; las series al registro
Central: «No viable» (con mensaje) ──▶ «not_viable»; el reembolso lo hace la tienda (FASE_B, reembolso)
```

## Datos y servidor

| Pieza | Diseño |
|---|---|
| Tabla `plan_intakes` (migración 0018) | `service_id` (único), `box` (cf-box-v1, texto ≤ 60 000), `created_at`, `updated_at`. El servidor **no puede leerla** |
| `POST /v1/plans/intake` (cliente) | Sesión + cuenta. El servicio debe ser suyo, de tipo plan y estar en `form_pending` o `in_review` (puede corregir antes de que Marcos entregue). Guarda la caja y pasa a `in_review`. Límite: 10 por hora |
| `POST /v1/coach-app/services` (Central, firmada) | Lista de servicios de plan con estado, semanas, fechas, cliente, si tiene formulario. Sin datos de salud en claro |
| `POST /v1/coach-app/intake` (Central) | Devuelve la caja del formulario de un servicio |
| `POST /v1/coach-app/service-status` (Central) | `in_review → delivered` o `in_review → not_viable`, siguiendo `planService.ts`. Avisa al cliente sin contenido |
| `coach_plans` | Columna nueva `service_id` (opcional): el plan entregado queda ligado a su compra |
| Borrado | «Borrar mis datos del plan» y «Borrar mi cuenta» borran también `plan_intakes`. Retención: lo mismo que el servicio |

## Formulario y cuestionario

- Las preguntas vienen de un JSON (`formulario-salud.json` y `cuestionario-plan.json`, paquete D del instructivo
  de ChatGPT), **aprobadas por Marcos**. Mientras tanto, unas preguntas provisionales mínimas.
- La app pinta el formulario desde el JSON (una pregunta por pantalla), con la confirmación «Marcos no es médico
  ni nutricionista». Las respuestas se cifran para la llave de Marcos y la del propio cliente.
- No se piden diagnósticos ni medicamentos.

## Plan `v:2` (días con comidas y rutina)

- `{ v: 2, title, notes?, weeks, days: [{ label, meals?: [{ name, items: [{ food, amount }] }], exercises?: [{ exercise?, name, sets, reps, rest? }] }] }`.
- `exercise` (opcional) es el id de la biblioteca propia: si está, «Anotar series» abre ese ejercicio.
- La app lee `v:1` y `v:2`. La Central escribe `v:2` solo para servicios de fase C (apps nuevas); a clientes del
  chat sin compra sigue enviando `v:1`.
- **El reto firmado de 21 días no cambia.**

## Seguridad (lo revisa Opus en C8)

Datos de salud solo cifrados de extremo a extremo; el servidor guarda cajas que no puede abrir. La Central valida
cada cambio de estado contra `planService.ts`. Nada de salud en avisos, registros del servidor ni nombres de
archivo.

## Reparto

| Parte | Quién |
|---|---|
| Este diseño y la revisión de seguridad | Opus |
| Servidor (migración, rutas, pruebas) | Agente barato, revisado por Sonnet |
| App (formulario, «Mi plan» v:2, activar, series del plan) | Agente barato, revisado por Sonnet |
| Central («Planes por hacer», formulario, entregar, no viable) | Agente barato, revisado por Sonnet |
| Preguntas y textos | ChatGPT propone (paquete D), Marcos aprueba |
| Productos en las tiendas, encender, compras de prueba | Dueño, por la noche |
