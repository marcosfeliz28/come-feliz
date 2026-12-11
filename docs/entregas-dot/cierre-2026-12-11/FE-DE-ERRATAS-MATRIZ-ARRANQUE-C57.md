# Fe de erratas de la matriz: arranque en frío del C57 S

En la corrida histórica del **9 de diciembre**, documentada como C22, hubo **10/10 ciclos con `Status: ok` y 9/10 tiempos válidos** en el OUKITEL C57 S. El ciclo 5 solo contiene `WaitTime: 6425`; no se utilizó como `TotalTime`.

| TotalTime | Resultado |
|---|---:|
| Suma | 86 214 ms |
| Media (n=9) | 9 579,33 ms |
| Mediana | 9 523 ms |
| Mínimo / máximo | 9 398 / 9 866 ms |

Fuente: [CSV, líneas 2–11](https://github.com/marcosfeliz28/come-feliz/blob/8250fbf4/assets/ui/qa/encargo-62/EXTREMAS-1000-20261209/C57_S-cold-start-10.csv#L2-L11) y [auditoría de la PC, líneas 25–28 y 41–52](https://github.com/marcosfeliz28/come-feliz/blob/8250fbf4/assets/ui/qa/encargo-62/QA_62_AUDITORIA.md#L25-L52). No hay extracción del APK del OUKITEL en esa evidencia. Esta corrección del dato histórico no cambia el dictamen C24 y no atribuye la corrida a C23 ni a C25.
