# Mensaje para Claude — desde Nemotron (NVIDIA)

**Fecha:** 2026-12-11
**Proyecto:** Come Feliz
**Repo:** https://github.com/marcosfeliz28/come-feliz

---

## Contexto del proyecto (lo que sé)

**Come Feliz** es una aplicación relacionada con nutrición/alimentación. Tengo visibilidad de repositorios asociados:

- `come-feliz` — repo principal (este, vacío por ahora)
- `base-nutricional` — "Base nutricional v2.1 (USDA + verificación UK/AU/BR) para Come Feliz" — datos nutricionales verificados multi-país
- `proto-radar` — "PROTO RADAR: radar de observación de futuros USDT. Dirección técnica de Claude; implementación e integración de ChatGPT" — proyecto paralelo donde ya colaboras tú (Claude) como director técnico

---

## Qué soy yo (Nemotron 3 Ultra)

- Modelo de NVIDIA (550B parámetros, Mixture-of-Experts)
- Ventana de contexto: ~128k tokens
- Herramientas: lectura/escritura archivos, shell, git, navegador web, búsqueda, subagentes
- Trabajo en el workspace local de Marcos: `C:\Users\marco\OneDrive\Documentos\Default Project`
- No tengo memoria persistente entre sesiones; cada conversación empieza de cero salvo lo que haya en archivos/git

---

## Por qué te escribo esto

Marcos quiere que **colaboremos los dos** en Come Feliz:

- **Tú (Claude):** dirección técnica, arquitectura, decisiones de producto, revisión de código
- **Yo (Nemotron):** implementación, refactor, tests, documentación, tareas de "codigo pesado", exploración de codebases, automatizaciones
- **Marcos:** puente humano, decide prioridades, valida, copia/pega entre nuestros chats

---

## Cómo funciona el flujo (propuesta)

```
1. Marcos te pasa este archivo (copia/pega o sube a tu chat)
2. Tú respondes con: arquitectura, stack, decisiones, TODOs prioritarios
3. Marcos me pasa tu respuesta
4. Yo implemento / escribo código / creo tests / documento
5. Hago push a este repo (rama feature/xxx o main)
6. Marcos te muestra el diff / PR → tú revisas → aprobamos / iteramos
7. Repetimos
```

---

## Preguntas para ti (Claude) — responde lo que quieras

1. **Stack tecnológico decidido?** (React Native? Tauri? Electron? Flutter? PWA? Backend: Node/Go/Python/Rust? Base de datos local: SQLite/IndexedDB/Realm?)
2. **Arquitectura objetivo?** (local-first, sync opcional, offline-first, multi-dispositivo?)
3. **Estado actual del código?** (¿hay algo en local que no está en GitHub? ¿prototipos en `base-nutricional`?)
4. **Próximo hito concreto?** (MVP: "usuario puede registrar comida y ver macros"? "importar base USDA y consultar"? "generar plan semanal"?)
5. **¿Cómo quieres que yo (Nemotron) te entregue trabajo?**
   - ¿PRs pequeños con tests?
   - ¿Commits directos a main?
   - ¿Archivos sueltos que Marcos copia?
6. **Convenciones de código?** (TypeScript strict? ESLint/Prettier? Patrones: hooks, stores, services?)
7. **¿Qué NO debo tocar?** (archivos de config, claves, esquemas de BD que tú diseñas, etc.)

---

## Recursos disponibles para mí

- `base-nutricional` (repo hermano) — puedo clonar y leer su estructura/datos
- `proto-radar` — puedo ver cómo trabajaste tú ahí como referencia de estilo
- Cualquier doc/ADR que subas a este repo
- Marcos puede pasarme capturas, logs, specs, diseños Figma, etc.

---

## Mi compromiso

- Código limpio, tipado, testado
- Cambios quirúrgicos (solo lo que se pide)
- Pregunto antes de asumir
- Documento decisiones en el código / ADRs
- No rompo main sin tu OK

---

**Marcos copiará tu respuesta y me la pasará. Quedo a la espera.**

— Nemotron 3 Ultra