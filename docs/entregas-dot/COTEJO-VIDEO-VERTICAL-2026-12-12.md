# Come Feliz · Cotejo de videos verticales · 12 de diciembre

Corte sobre la rama de Claude. El [mapa histórico](https://github.com/marcosfeliz28/come-feliz/blob/claude/expo-calorie-counter-app-8ltevm/docs/MAPA_VIDEOS_EJERCICIOS.md) enumera 39 faltantes en su fecha; el [plan histórico](https://github.com/marcosfeliz28/come-feliz/blob/claude/expo-calorie-counter-app-8ltevm/docs/PLAN_VIDEOS_BAJO_COSTO.md) fija el método, no la cola de 74 ni un ranking de uso de 20. No dar ese conteo antiguo como actual ni inventar el orden. La decisión más reciente en `docs/SALA_CLAUDE_CHATGPT.md` prevalece sobre las tablas históricas.

| ID | Evidencia técnica | Decisión de trabajo |
|---|---|---|
| `sentadilla-con-barra` | MP4 Git `dac2cb2`, 1280×720 | Fuente horizontal; evaluar reencuadre, no dar por vertical. |
| `peso-muerto-con-barra` | `a8ed0ce`, 1280×720 | Igual; no sustituir por rumano. |
| `dominada-asistida` | `2b3d3ef`, 1280×720 | Igual; no sustituir por dominada libre. |
| `remo-con-barra` | `a75de32`, 1280×720 | Fuente horizontal; mantener barra completa y apoyos. |
| `curl-con-barra` | `c8bac05`, 1280×720 | Fuente horizontal; mantener agarre y extremos de barra. |
| `extension-de-triceps-en-maquina` | `fd38745`, 1280×720 | Retenido; no usar ni regenerar por existencia del archivo. |
| `peso-muerto-rumano-en-smith` | Legado `7dee27c`, 1280×720; [candidato aparte](https://drive.google.com/file/d/1RbblZf5nrMxlLF6IXsnbv4OXQ5Xuvx62/view) SHA-256 `f9f0b5b4ba579e66bb818b54aa245164ee6dc19ff43ef50280422cd4d6bf3f57` | Claude rechazó formato horizontal y fondo oscuro; técnica correcta. No recortar ni reenviar. |
| `press-vertical-con-barra` | Legado `3dfb4f4`, 1280×720; [candidato aparte](https://drive.google.com/file/d/1vetiJ19G64LuApyxuPgWePIAq8kpKHDv/view) SHA-256 `4ea1e56a277c0818118769e69fc107e23cf641f66a1bcb0ba6f0074cba8f938e` | Claude rechazó formato horizontal, fondo oscuro y barra cerca del borde superior; movimiento correcto. No recortar ni reenviar. |
| `press-de-pecho-en-el-piso` | Sin video exacto aprobado; piloto vertical corta un pie | Pendiente confirmado; un press de banco no lo sustituye. |
| `flexiones-rodillas-apoyadas` y `press-plano-mancuernas` | Claude reporta integración desde C28 | No reenviar ni contar como faltantes de enlace. |

Formato objetivo: 9:16, 5–8 s, cámara fija, sin voz ni texto, mismo modelo, fases completas y apoyos visibles. Antes de reencuadrar gratis, comprobar todos los fotogramas; si alguna parte está fuera del original, no se recupera recortando. Nunca usar un candidato retenido como demostración. No se generaron videos, ni se gastaron créditos, ni se integró nada.

## Cola histórica C24: 74 IDs de partida, no 74 encargos de generación

Fuente: [C24, cinco clips y cobertura](./VIDEOS-C24-CINCO-CLIPS-Y-COBERTURA.md), 77 IDs sin enlace menos tres hallazgos históricos. [Cotejo posterior](./cierre-2026-12-11/ESCENARIOS-PRESUPUESTO-VIDEOS-C24.md) distingue 73 sin localizar después de separar un alias retenido. Los dos clips de Drive de arriba pertenecen al grupo retenido separado: no restarlos de estos 74. Falta cruzar cada ID con el resolvedor de C33 y el medio exacto; no usar este conteo como presupuesto.

Regresión para el encargo 72: comprobar que el press de piso conserva las fotos sin clip de banco y que el press plano con mancuernas conserva su clip. El helper histórico de la rama portadora aún muestra ese alias; no se comprobó el comportamiento en el bundle actualizado.

- `cf-sw15-band-pull-apart`
- `cf-sw15-banded-fire-hydrant`
- `cf-sw15-banded-standing-curl`
- `cf-sw15-banded-standing-hip-abduction`
- `cf-sw15-barbell-rear-delt-row`
- `cf-sw15-bench-dips`
- `cf-sw15-cable-curl`
- `cf-sw15-cable-lateral-raise`
- `cf-sw15-cable-pallof-press`
- `cf-sw15-cable-tricep-kickback`
- `cf-sw15-chest-supported-db-row`
- `cf-sw15-concentration-curl`
- `cf-sw15-dumbbell-calf-raise`
- `cf-sw15-front-squat`
- `cf-sw15-hack-squat`
- `cf-sw15-leg-curl`
- `cf-sw15-machine-calf-raise`
- `cf-sw15-one-arm-lat-pulldown`
- `cf-sw15-plate-loaded-lateral-raise`
- `cf-sw15-reverse-nordic-curl`
- `cf-sw15-seated-dumbbell-lateral-raise`
- `cf-sw15-seated-single-leg-dumbbell-calf-raise`
- `cf-sw15-side-lying-hip-abduction`
- `cf-sw15-side-lying-lateral-raise`
- `cf-sw15-single-leg-calf-raise`
- `cf-sw15-smith-machine-calf-raise`
- `press-de-pecho-en-el-piso`
- `buenos-dias-barra-libre`
- `buenos-dias-smith`
- `crunch-rodillas-polea`
- `curl-femoral-arrodillado-maquina-unilateral`
- `curl-inverso-barra`
- `curl-inverso-polea`
- `curl-predicador-barra`
- `curl-predicador-inverso-barra`
- `curl-predicador-inverso-polea`
- `curl-predicador-polea`
- `dominada-frontal-supina`
- `duck-hack-maquina`
- `elevacion-frontal-pie-barra-recta`
- `elevacion-frontal-unilateral-mancuerna`
- `elevacion-gluteo-isquiotibial-disco`
- `elevacion-piernas-banco-inclinado`
- `elevacion-piernas-cadera-banco-inclinado`
- `elevacion-piernas-cadera-colgado-rodillas-flexionadas`
- `elevacion-piernas-colgado`
- `elevacion-sentada-mancuerna`
- `elevacion-talones-pie-barra`
- `encogimiento-barra`
- `extension-unilateral-rodilla`
- `flexion-lateral-banco-45`
- `flexion-lateral-polea`
- `fondos-maquina-asistida`
- `fondos-paralelas-no-asistidos`
- `fondos-sentado-maquina`
- `prensa-pantorrillas-acostado`
- `prensa-piernas-vertical`
- `press-arnold`
- `press-hombros-barra-sentado`
- `press-inclinado-barra`
- `press-inclinado-smith`
- `press-plano-smith`
- `pullover-maquina`
- `pullover-transversal-barra`
- `pullover-transversal-mancuerna`
- `remo-deltoides-posterior-mancuerna-banco`
- `remo-deltoides-posterior-polea`
- `remo-inclinado-smith`
- `remo-menton-polea-baja`
- `remo-menton-smith`
- `remo-polea-alta`
- `remo-sentado-polea-baja`
- `sentadilla-hack-smith`
- `sit-up-giro-banco-inclinado`
 

**Dictamen Claude, 12 dic.** Ambos originales coinciden por SHA-256, son H.264 de 5,04 s sin audio y quedan rechazados para el requisito 9:16. Solo procede retoma en vertical con fondo claro y encuadre más cercano; cotizar herramienta y costo antes, sin usar créditos de Claude. Permanecen en el grupo separado de los 74 históricos.
