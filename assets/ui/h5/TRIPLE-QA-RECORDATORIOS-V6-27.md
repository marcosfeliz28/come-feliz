# Triple revisión · H5 Recordatorios V6

Base final del lote: 96 PNG a 2×, `SHA256SUMS-H5-REMINDERS-V6.txt`, SHA-256 del manifiesto `6482512D4B14008255BA2C8BC0A1F6E8C768E471CF2593E5C0E3A4145E646217`.

| Pase | Evidencia y alcance | Dictamen |
| --- | --- | --- |
| A · diseño | Cotejé la estructura con `a4d2c4c`; rendericé 96 PNG; abrí los ocho `es-390-top`, `web-es-light-320-middle`, `blocked-en-dark-320-middle`, `granted-es-light-390-bottom` y `web-en-dark-320-bottom`. `check-recordatorios-v6.py`: 32/32 estados en Chrome local sin desbordamiento horizontal, mínimo 16 px, objetivos de 48 px, aviso solo en fila activa, Agua visible en medio y desplazamiento hasta el final. | PASS estático para el diseño candidato. |
| B · auditor editorial independiente | Verificó 96/96 hashes. Abrió 16 PNG finales representativos de los cuatro estados, ES/EN, 320/390 y ambos temas, repartidos arriba/medio/abajo. Identificó primero el texto de días que prometía avisos. Se cambió a descripción neutral de selección y reabrió muestras finales. | PASS editorial en las 16 muestras inspeccionadas. No afirmó revisión visual individual de los otros 80. |
| C · auditor de producto independiente | Verificó 96/96 hashes y comparó estados y cadenas con el código `a4d2c4c`. Abrió las 16 capturas `320-middle` y ocho `320-bottom`; confirmó Cena y Agua completas a 320, CTA web/off/blocked/granted, avisos condicionales y ejemplos de días. Detectó la falta inicial de tramo medio y los apóstrofos/espacios EN; corregidos antes del pase final. | PASS de producto estático en los cuatro estados. |

La única diferencia de copy buscada frente al i18n vigente son `daysAll` y `daysSome`, cuya propuesta evita afirmar que los avisos suenan sin acceso o con los interruptores apagados. Los botones del HTML son especímenes inertes. No se probaron la app, el teléfono, pulsaciones, permisos, ajustes del sistema ni entrega de notificaciones. Falta visto bueno de Marcos y la auditoría de integración de Claude.
