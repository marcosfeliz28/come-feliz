# Anexo privado de validación física — Come Feliz QA

Estado: **privado; no enviado a revisores**. Este anexo es independiente del paquete técnico v1.

## Identidad comprobada

| Elemento | Valor |
| --- | --- |
| Candidata funcional | `a01e16ed` |
| Configuración de empaquetado QA | `f7e8b102`, hijo directo de `a01e16ed` |
| SHA-256 del APK QA | `4288FF81C7962A5FAF15C241C633036EBC0E7FCA1B21337EFE9C53E89ACF545F` |
| Dispositivo observado | ZTE Blade A56 |
| Aislamiento | La variante QA se instaló de forma aislada; la aplicación normal permaneció intacta |

No se incluye el APK, una clave de firma, un número de serie, una cuenta, una ruta personal ni datos reales.

## Evidencia física comunicada

Los puntos siguientes corresponden a observación física ya realizada sobre la variante QA identificada arriba:

| Área | Resultado observado | Clasificación |
| --- | --- | --- |
| Instalación | Instalación aislada en ZTE Blade A56 | `PASS-FÍSICA` |
| Arranque | La aplicación arrancó | `PASS-FÍSICA` |
| Comida ficticia de hoy | Alta y acción `Deshacer` completadas | `PASS-FÍSICA` |
| Serie ficticia | Alta y borrado completados | `PASS-FÍSICA` |
| Mapa | Pantalla recorrida | `PASS-FÍSICA` |
| Mis récords | Pantalla recorrida | `PASS-FÍSICA` |
| Idioma | Secuencia ES → EN → ES completada | `PASS-FÍSICA` |
| Aplicación normal | Permaneció intacta | `PASS-FÍSICA` |

La evidencia se limita exactamente a esos recorridos. “Pantalla recorrida” no implica validación exhaustiva de contenido, accesibilidad, rendimiento o persistencia fuera de lo observado.

## Evidencia visual local no adjunta

Las capturas fueron revisadas y empaquetadas localmente, pero no se subieron. Por tanto:

- no forman parte de este anexo;
- no se presentan como evidencia verificable por un tercero;
- no se infieren de ellas datos adicionales;
- su ausencia no invalida la distinción entre observación física comunicada y revisión documental independiente.

## Límites y pruebas no realizadas

| Caso | Estado |
| --- | --- |
| Fecha pasada | `NO PROBADO` |
| Edición de una serie existente | `NO PROBADO` |
| TalkBack | `NO PROBADO` |
| Modo avión | `NO PROBADO` |
| Rendimiento sistemático | `NO PROBADO` |

Tampoco se afirma, salvo donde figure expresamente arriba, cobertura de rotación, tamaños de pantalla, reinicio en frío repetido, consumo de memoria, ANR, accesibilidad completa, permisos, compras, respaldos, sesiones, aislamiento entre perfiles ni pruebas de servidor.

## Criterio para uso posterior

Al incorporar este anexo a una revisión técnica:

1. mantener separadas la candidata `a01e16ed`, la configuración `f7e8b102` y la identidad criptográfica del APK;
2. no sustituir resultados de código o pruebas locales por observaciones físicas;
3. no marcar los casos no probados como aprobados;
4. no adjuntar capturas hasta que exista una decisión explícita de compartirlas y se revise que no contienen información sensible;
5. no combinar evidencia de otros APK, ramas o dispositivos.

