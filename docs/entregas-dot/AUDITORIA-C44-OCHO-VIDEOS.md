# Candidata 44 · auditoría de los ocho MP4 integrados

C44 exacta: `2bcc7d076c5500d9821397c7c596dbdb2c72afaa` sobre C43 `ebe4b91c`. SHA-256 del bundle cotejado: `1e30a9bdb8c57129d8a94f2bfe14e6e6824f0d63cb22002a85bb9417e6bca227`. Se extrajeron solo los ocho blobs añadidos de `assets/own-exercises/videos/`; cada MP4 se decodificó completo y se inspeccionaron 12 cuadros equidistantes, incluidos principio y fin. Los ocho son 1280×720, 121 cuadros a 24 fps, sin audio, decodificación sin error. Los siete de Dot coinciden con sus SHA de QA; el #1 de PC coincide con el original del encargo. No instalé ni reproduje en teléfono: E83 de Claude PC es otra prueba.

| ID | Dictamen | Observación |
|---|---|---|
| press-de-pecho-en-el-piso | **Recomiendo retirar el MP4 de la candidata de producción y conservarlo como referencia aprobada por Marcos** | Entre ~1,36 y 3,64 s las mancuernas se desplazan hasta caderas/muslos, no se mantienen sobre la línea del pecho en el punto bajo; el archivo coincide con la reserva documentada. No volver a generar un ejercicio de piso; Claude decide si la ficha conserva el par válido o queda sin MP4. No cambié nada. |
| cf-sw15-front-squat | Conservar | Barra frontal sobre hombros, codos altos, pies visibles y un retorno; es la retoma correcta, no la sentadilla trasera retenida. |
| cf-sw15-hack-squat | Conservar | Plataforma y apoyo del torso visibles, carro recorre las guías, pies en contacto. |
| buenos-dias-barra-libre | Conservar | Barra detrás sobre hombros, bisagra dominante, leve flexión de rodillas y retorno. |
| remo-sentado-polea-baja | Conservar | El agarre llega al abdomen y regresa, bloque sube y baja, pies apoyados y torso estable. |
| cf-sw15-one-arm-lat-pulldown | Conservar | Polea alta, agarre unilateral y bloque seleccionado visibles, tirón y retorno; no cubre el distinto par de fotos #138. |
| fondos-paralelas-no-asistidos | Conservar | Ambas manos sobre barras, pies suspendidos; sin apoyo asistido en el fondo. |
| curl-predicador-barra | Conservar | Brazos apoyados, barra EZ libre, un ciclo. |

## Huellas del material auditado

```
39235826f4132862b42a186ecef8b870745013d7b4daf9ee8ee737820e941792  buenos-dias-barra-libre.mp4
700104c224bf3f2a118cc0bc8be2e1cb42552c92b9aac666dbfc3a7337248302  cf-sw15-front-squat.mp4
adfd4e78257f7794a4ed4936a56c3488ab0fc3cedc842d760ceb373cf5a49bdc  cf-sw15-hack-squat.mp4
01d27212157bdda4cd9b48b89d6a065d63bc24dc8bb762e5b50c5d957f443859  cf-sw15-one-arm-lat-pulldown.mp4
b8ba31963b9d2f9efeeaf282f2af5df2535f72ca844341877e5f9aaaca183f9e  curl-predicador-barra.mp4
b67bfe79a0127f8005646faf6792b8844a58c3558830248e276a68314ec2bea7  fondos-paralelas-no-asistidos.mp4
a4e214d108c460f9c00f24adaf0ad046642559c0396447f4609090a320225f6e  press-de-pecho-en-el-piso.mp4
7bb07550436667503e4003c1c66722966d69c8005885c7d6dbc1ff439ad40baa  remo-sentado-polea-baja.mp4
```

**Pendiente:** reproducción real en ficha y rutina, sin pantalla negra, tamaño instalado y regla de preferencia video/fotos en tres ejercicios cf-sw15. No extrapolar el resultado de decodificación a un teléfono.
