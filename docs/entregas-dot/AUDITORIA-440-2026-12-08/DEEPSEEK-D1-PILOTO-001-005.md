# DeepSeek · D1 piloto · 001–005

- Conversación verificada: [DeepSeek — 2+2](https://chat.deepseek.com/a/chat/s/636435ce-2d1c-4281-8709-5f340c3bbd51) (prueba de Marcos sincronizada; distinto del diagnóstico fallido).
- Consulta: candidata-18 `65185ba7`, extractos cribados y numerados de `src/app/_layout.tsx:13–32` y `tsconfig.json:2–7`, paquetes del repo `e0ee3c10`. El navegador convirtió los 2,68 KB de la consulta en TXT. No se adjuntó el monolito ni se ejecutó código.
- Recepción: 2026-12-08T12:18:06.632Z. Cobertura: 5/5 del piloto, 5/220 de DeepSeek. El modelo no usa P0–P4 ni escapa los semicolons internos; no importar directamente como CSV. Faltan 215 criterios y ninguno de estos cinco constituye defecto confirmado.

## Respuesta visible, sin normalizar

```text
id;bloque;estado;prioridad;evidencia;hallazgo;solución;esfuerzo;confianza;id_previo
001;Arquitectura general;NO VERIFICABLE;Media;src/app/_layout.tsx:13-32;El extracto solo muestra imports del layout raíz; no hay evidencia de la arquitectura global ni del backend Worker/D1 ni de la Central Electron;Falta evidencia de estructura global, configuración de backend y Central; Alto; Baja; Ninguno
002;Separación de responsabilidades;PARCIAL;Media;src/app/_layout.tsx:13-32;El layout concentra imports de startup, storage, features, audio, PDF, ficheros, drafts, push, navegación, store y componentes; sugiere posible mezcla de responsabilidades en el punto de entrada;Revisar si el layout delega inicialización y side-effects a módulos dedicados; Medio; Media; Ninguno
003;Acoplamiento excesivo;PARCIAL;Media;src/app/_layout.tsx:13-32;Muchos imports desde distintos dominios en un solo archivo; no se puede medir acoplamiento real sin ver dependencias internas;Analizar grafo de dependencias y ciclos; Medio; Baja; Ninguno
004;Estructura de carpetas;NO VERIFICABLE;Media;tsconfig.json:6-7;Se observan rutas src/app, lib, store, components, config y exclusiones server/coach-app; no hay árbol completo;Falta árbol de directorios completo; Bajo; Baja; Ninguno
005;Principios SOLID;NO VERIFICABLE;Media;src/app/_layout.tsx:13-32;Sin ver implementaciones de módulos no se puede evaluar SRP/OCP/LSP/ISP/DIP;Falta código de lib/store/components y contratos; Alto; Baja; Ninguno
FIN D1-001-005.
```
