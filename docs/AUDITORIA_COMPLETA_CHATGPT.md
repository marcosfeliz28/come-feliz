# Auditoría completa de Come Feliz para ChatGPT (29 nov 2026)

**Para Marcos:** pásale a ChatGPT solo este enlace y la frase «Audita el software completo siguiendo este documento»:
https://github.com/marcosfeliz28/come-feliz/blob/claude/expo-calorie-counter-app-8ltevm/docs/AUDITORIA_COMPLETA_CHATGPT.md

**Para ChatGPT:**
- Solo audita: **no cambies código, imágenes ni configuración** de la rama principal.
- Escribe los hallazgos en `docs/AUDITORIA_CHATGPT_RESULTADO.md`, en tu rama `chatgpt/visual`, y avisa en la sala con una línea.
- Mientras auditas, Claude sigue trabajando: integra imágenes nuevas y prepara el chat con PDF. Audita la punta que haya cuando empieces y anota su SHA.

## 1. Mapa del software

```mermaid
flowchart TB
  subgraph Telefono["App Come Feliz (Expo / React Native, también web)"]
    Tabs["Pestañas: Hoy · Progreso · Registrar · Coach · Ajustes<br/>src/app/(tabs)"]
    Hoy["Hoy: anillos, comidas, Herramientas<br/>(Revisión semanal, Ayuno, Proteína por comida, Rutinas)"]
    Reg["Registrar: búsqueda, código de barras, foto con IA,<br/>favoritos, recientes, recetas"]
    Prog["Progreso: peso y tendencia, medidas, fotos, logros,<br/>hábitos, suplementos, entrenamiento"]
    Coach["Coach: planes y retos, Mi plan, formulario,<br/>chat cifrado (apagado), servicios comprados"]
    Ajus["Ajustes: metas, unidades, apariencia, copias,<br/>privacidad, legal, diagnóstico"]
    DB[("SQLite en el teléfono<br/>src/db · historial, comidas, pesos")]
    Store["Estado: src/store (zustand)"]
    Tabs --> Hoy & Reg & Prog & Coach & Ajus
    Hoy & Reg & Prog & Ajus --> Store --> DB
  end

  subgraph Nube["Servidor (Cloudflare Worker, server/)"]
    API["Rutas: account, session, analyze (IA de fotos),<br/>plans, products, credits, intake, coach,<br/>chat, coachMessages, content, webhooks, admin, panel"]
    KV[("Datos del servidor<br/>cuentas, mensajes cifrados, compras")]
    API --> KV
  end

  subgraph Fuera["Servicios externos"]
    RC["RevenueCat<br/>(compras de planes)"]
    IA["Proveedor de IA<br/>(análisis de foto)"]
    Push["Notificaciones push"]
  end

  Panel["Panel de Marcos<br/>(server/src/pages/panel.ts, coach-app/)"]

  Coach -- "compras verificadas, chat" --> API
  Reg -- "foto con IA (con consentimiento)" --> API
  API --> IA
  RC -- "webhook de compra" --> API
  API --> Push
  Panel --> API
```

## 2. Qué auditar (en este orden)

1. **Promesas y textos:** Marcos es «Coach de fitness y de transformación», nunca médico ni nutricionista. Nada «garantizado», ninguna promesa de kilos. Revisa `src/i18n/es.ts` y `en.ts`, y las pantallas de planes.
2. **Compras y datos del cliente:** que ninguna ruta pueda borrar compras, historial o respaldos por un error. Revisa `src/lib/planSyncRunner.ts`, `server/src/routes/plans.ts`, `webhooks.ts` y `account.ts`.
3. **Privacidad y salud:** consentimiento antes de la IA, qué sale del teléfono y el cifrado del chat. Revisa `docs/PRIVACIDAD.md`, `src/lib/aiConsent.ts` y `server/src/lib/chat.ts`.
4. **Builds de tienda:** RepDB **nunca** entra en las builds de tienda (`metro.store-stubs.js`). Planes muestra «Vista previa · Compra no disponible».
5. **Calidad visual (ojo de diseñador):** recorre la app en web, a 320 y 390 px, en claro y oscuro. Lista cada imagen o icono que todavía se vea pobre, plano o «de juego». **Las imágenes nuevas deben parecer fotos reales de objetos reales.**
6. **Accesibilidad:** letra «Muy grande», lector de pantalla (etiquetas) y contraste.
7. **Errores de lógica:** calorías y macros, tendencia de peso, Revisión semanal, Ayuno y reparto de proteína.

## 3. Cómo reportar

Usa una tabla por hallazgo: **gravedad** (bloquea / importante / menor), **pantalla o archivo:línea**, **qué pasa**, **cómo reproducirlo** y **arreglo propuesto**.

Separa lo que **viste o probaste** de lo que **supones**. Nada de «está todo bien» sin evidencia.

## 4. Referencias

- **Estado y reglas:** `docs/HANDOFF.md`, `CLAUDE.md`, `AGENTS.md`.
- **Guía anterior, con más detalle de reglas:** `docs/GUIA_AUDITORIA_CHATGPT.md`.
- **Revisiones del 29 nov:** `docs/REVISION_*_2026-11-29.md`.
- **Pruebas en teléfono real:** `assets/ui/qa/android-*`.
