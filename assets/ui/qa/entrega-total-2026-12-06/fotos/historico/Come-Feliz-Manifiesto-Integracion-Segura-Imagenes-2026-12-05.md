# Come Feliz — manifiesto de integración segura de imágenes

Fecha: 2026-12-05  
Alcance: cinco pares visuales y cinco fases individuales materializados desde Biblioteca.  
Resultado: **0 activos autorizados para sustitución automática**. Los diez IDs coinciden con fichas reales del catálogo, los bytes coinciden con sus manifiestos y todos se leen a 320 px; siguen siendo candidatos, no aprobados ni integrados.

## Paquetes cotejados

| Paquete | Custodia | Bytes | SHA-256 verificado |
|---|---|---:|---|
| `Come-Feliz-Candidatos-Visuales-2026-12-05-R2.zip` | Biblioteca privada (sin enlace) | 22,071,536 | `ef0e756188567556abfb9f82d158c1e6640df2a32b5ab2e8abaaeabef271d36b` |
| `Come-Feliz-Fases-Individuales-2026-12-05.zip` | Biblioteca privada (sin enlace) | 14,235,238 | `993143f78e0eddd2207a770674b4f738659999359c1b1722f2d6244d97e6cef9` |
| `Come-Feliz-Correcciones-Smith-y-Movilidad-2026-12-05.zip` | Biblioteca privada (sin enlace) | 5,455,751 | `a26255d4dd2bfe10d314e0f94e24de1c449fa66e8495529bb2cadfdc311e55f9` |

## Separación obligatoria

- Pares completos: `pantorrilla-en-maquina-sentado`, `curl-martillo`, `extension-de-triceps-con-mancuerna`, `remo-en-maquina-con-apoyo`, `estiramiento-de-pecho-en-marco`.
- Fases individuales: `plancha-lateral-corta`, `toques-de-talon`, `levantarse-del-piso-sin-salto`, `zancada-hacia-atras`, `peso-muerto-rumano-en-smith`.
- `estiramiento-de-pecho-en-marco` es movilidad; no debe contarse como fuerza directa ni incorporarse al mapa muscular por esa vía.
- Ninguna de las cinco fases individuales puede usarse como par.
- El nuevo `estiramiento-de-pecho-en-marco.webp` (`bc21824…`) no es el candidato histórico `88-estiramiento-de-pecho-en-marco.webp` (`75b03c9f…`); no sustituir por nombre sin hash.

## Revisión visual y técnica

- PASS de integridad: los SHA-256 de los diez medios coinciden con los manifiestos incluidos.
- PASS de legibilidad editorial: se revisaron los diez originales y proxies temporales de 320 px; sujeto, equipo y pose se distinguen.
- NO aval técnico: no hubo dictamen de coach ni aprobación del usuario para estos bytes.
- RETENER por evidencia insuficiente o continuidad: `remo-en-maquina-con-apoyo`, `levantarse-del-piso-sin-salto`, `zancada-hacia-atras`, `peso-muerto-rumano-en-smith`.
- HOLD sin sustitución hasta aval: los otros seis candidatos.

## Regla de integración

Solo copiar un activo cuando coincidan simultáneamente: ID de ficha, nombre/variante, equipo, cobertura de fase, SHA-256 aprobado y aprobación explícita. Con el estado actual no se reemplaza ninguna referencia existente, no se toca Atlas y no se publica.

El detalle por archivo está en `Come-Feliz-Manifiesto-Integracion-Segura-Imagenes-2026-12-05.csv`.
