# Come Feliz · Servicios y audiovisuales · 16 diciembre 2026

## 310 y 301 · PASA integridad del candidato. Publicación pendiente de «publica» de Marcos

Los GET de https://comefeliz.app/ y https://comefeliz.app/en/ devolvieron exactamente el HTML de web/index.html y web/en/index.html de [WC8.1, 6adcb7a4](https://github.com/marcosfeliz28/come-feliz/tree/6adcb7a4/web). El candidato de [Revisión B](https://github.com/marcosfeliz28/come-feliz/blob/a2aa0224/docs/revisiones-dot/2026-12-16-REVISION-B.md) aún no estaba servido. El cotejo se limita a estas dos rutas. Las doce referencias a wa.me por HTML mantienen orden y destino. No abrí WhatsApp ni envié mensajes.

| Ruta | SHA-256 público | SHA-256 candidato |
|---|---|---|
| / | 42f07a873794b2b262e47af3580532c7e6b3d0bd1f54c3080222acd0c5773954 | 2bbf7f2dd072722b7698a8e95f86e159a40fb720f4bfbd7ffb33a7dd88214380 |
| /en/ | df67b408cba71a72fc861fb13a113d43ea2dbec08cd1f43e01b6fb4e4d9fb2ea | db7f3047af82e6ade708bd15c7a0c1105aa5927291a2bf8d7fa775adf7cb46e3 |

Preparé [servicios.patch](servicios.patch) para Obra. En copia aislada de los dos HTML originales comprobé git apply --check, aplicación y --reverse --check. En Windows los finales CRLF cambian la huella. Con `git -c core.autocrlf=false apply servicios.patch` sobre originales LF se obtuvieron los dos SHA exactos del candidato. Aplicar solo en copia limpia si las bases coinciden. Si cambió la portada, revisar el diff antes de integrar. Tras la orden expresa, Obra deberá cotejar las dos rutas, enlaces, foco visible y alternativa por correo. NO PROBADO el candidato en producción.

## 9, 10, 25, 216 y 218 · Un inventario y un presupuesto

[Lista de 20](https://github.com/marcosfeliz28/come-feliz/blob/0625f911/docs/LISTA-19-VIDEOS-2026-12-13.md), [QA original](https://github.com/marcosfeliz28/come-feliz/blob/a2aa0224/docs/QA_VIDEOS_19.csv) y [ocho integrados](https://github.com/marcosfeliz28/come-feliz/blob/a2aa0224/docs/entregas-dot/AUDITORIA-C44-OCHO-VIDEOS.md). Cruce con C55 c59b17ebdf95875097f91d941f9ff776e101525a.

- 8 con video en la app. #1 conserva la reserva por trayectoria de mancuernas. #3 retoma, #4, #5, #6, #8, #9 y #11 coinciden con las siete huellas buenas del CSV. No contabilizar ambos intentos del #3 como dos ejercicios.
- 6 retenidos, #2, #7, #10, #12, #14 y #19. Otros 4 están en el bloque sin render, #17, #16, #18 y #15.
- 2 de la lista sin video asignado y fuera de esas diez piezas, #13 crunch-rodillas-polea y #20 cf-sw15-side-lying-hip-abduction. No inferir su descarte ni encargarlos. El recuento de 17 no queda respaldado. Mantener fuera del gasto hasta que Marcos confirme su destino.

[Tanda del 18](tanda18.csv) incluye los diez IDs en orden, los veinte archivos de referencia verificados por decodificación, sus huellas y una instrucción específica por ejercicio. Usar poses solo para postura y equipo. Presentador de malla azul violeta, fondo oscuro, toma fija horizontal de cuerpo y equipo completos, un ciclo con retorno, 720p, cinco segundos, sin sonido. Comparar inicio, extremo y vuelta. Rechazar recortes, alteración de anatomía o equipo, más de un ciclo y cualquier fallo del criterio de la fila.

El 18, esperar autorización y comprobar tarifa, disponibilidad y saldo. Un intento por ID a 5 créditos estimados, 50 en total. [Cotización anterior](https://github.com/marcosfeliz28/come-feliz/blob/a2aa0224/docs/entregas-dot/COTIZACION-E77-Y-P249-2026-12-14.md) documenta un recorte gratuito de 2,709 s para #7. Antes de gastar en ese ID pedir dictamen de Claude sobre el recorte. Si se acepta, estimación 45, sin sustituciones. Detener tras dos rechazos consecutivos. No añadir Step-ups ni extensión en máquina a esta autorización. Gasto de esta revisión 0.

## 195 y 233 · PASA integridad de archivos

[Inventario de C55](medios-C55.csv). Ejecuté searchSw15Library sin filtros, libraryRowThumb y ownExerciseVideo para marcos y mujer. El campo retenido_por_lista refleja VIDEOS_UNDER_REVIEW, que admite variantes de presentador. El CSV registra solo las rutas devueltas por el código, con una fila alterno cuando cambia el archivo. Las rutas son relativas al repositorio en C55.

- 167 resultados, 167 miniaturas decodificadas con Pillow, cero rutas sin archivo y cero huellas de miniatura duplicadas.
- 60 IDs con video resuelto y 18 archivos alternativos distintos, 78 MP4 únicos. OpenCV decodificó 10 508 cuadros en total y cada cuenta coincide con la declarada en su archivo. La política de la rutina puede seguir mostrando fotos. Estos valores no son una aprobación técnica del ejercicio ni del render en pantalla.
- cf-sw15-cable-curl sigue usando sw15-approved en la lista y carece de video en la biblioteca. Conservar el par actual. Para #10 exigir agarre recto, dos manos y placas móviles antes de un cambio. La comprobación física de lista, ficha y rutina en ambos temas ya figura en [Ronda 3](https://github.com/marcosfeliz28/come-feliz/blob/a9a1aa92/docs/revisiones-dot/2026-12-16-PRUEBAS-C54.md). No se repitió.
