# QA Encargo 38: mediciones de base con candidata-6 (7 de diciembre de 2026)

**Resultado: mediciones hechas con la «Come Feliz QA» ya instalada (candidata-6, instalada el 6-dic 17:17).** No se compiló ni se instaló nada. 0 cierres.

## Condiciones
- ZTE Z2473, Android 15, 720×1600. Cargando por USB, batería 60 %. Wi-Fi «prueba _EXT». Español, letra Normal, claro.
- Datos de la app: los de prueba de los encargos anteriores (una comida de 205 kcal, rutina «PruebaQA», series).
- Herramientas: `am start -W` (tiempo hasta el primer cuadro de la actividad), `dumpsys gfxinfo` y `dumpsys meminfo`. No hay root: el arranque en frío mata el proceso pero no vacía la caché de disco del sistema.

## 1. Peso del APK
- `base.apk` en el teléfono: **138.175.347 bytes (131,8 MB)**. Es el mismo archivo que salió de la compilación de candidata-6 (SHA-256 `5139d4b7…cb3b`). Solo arm64-v8a, sin videos.

## 2. Espacio instalado (Ajustes → Apps → Come Feliz QA → Almacenamiento)
| Concepto | Tamaño |
|---|---|
| Tamaño de la aplicación | 213,10 MB |
| Datos del usuario | 2,57 MB |
| Caché | 26,29 MB |
| **Total** | **241,96 MB** |

Captura: `1-almacenamiento.png`.

## 3. Arranque (10 veces cada uno, `arranques.csv`)
| Tipo | Mín. | Mediana | Máx. |
|---|---|---|---|
| En frío (forzar detención y abrir) | 3135 ms | 3154 ms | 3646 ms |
| En caliente (Inicio del teléfono y volver) | 69 ms | 78 ms | 100 ms |

- Las 10 en frío dieron `COLD` y las 10 en caliente `HOT`. La 1.ª y la 8.ª en frío fueron las más lentas (3,6 y 3,5 s).
- Ojo: es el tiempo hasta que Android dibuja la primera pantalla de la app; el contenido de «¿Qué quieres hacer?» puede tardar algo más. No lo medí aparte.

## 4. Fluidez (3 recorridos, `dumpsys gfxinfo` reiniciado antes de cada uno)
| Recorrido | Cuadros | Con tirones | p50 | p90 | p95 | p99 |
|---|---|---|---|---|---|---|
| R1 Inicio → «Tu día» → Hoy, 5 deslizadas abajo y 5 arriba | 827 | 17 (2,1 %) | 9 ms | 13 ms | 17 ms | 17 ms |
| R2 Registrar → buscar «arroz» con internet, 6 abajo y 6 arriba | 1074 | 29 (2,7 %) | 10 ms | 14 ms | 15 ms | 25 ms |
| R3 Entrenar → Mapa corporal → Pectoral, 4 abajo y 4 arriba | 814 | 18 (2,2 %) | 9 ms | 18 ms | 22 ms | 36 ms |

A 60 Hz cada cuadro tiene 16,7 ms. Los tres recorridos son fluidos en la mediana. El Mapa corporal es el más pesado (p99 36 ms, 2 subidas lentas de imágenes). La búsqueda tiene 11 cuadros con el hilo de la interfaz lento. Capturas: `2-inicio.png`, `3-r1-hoy.png`, `4-r2-arroz.png`, `5-r3-mapa.png`.

## 5. Memoria (`dumpsys meminfo`, PSS total)
| Momento | PSS | RSS | Native heap |
|---|---|---|---|
| Reposo en Inicio (15 s tras arrancar) | 176 MB | 284 MB | 51 MB |
| Tras R1 (Hoy) | 191 MB | 301 MB | 50 MB |
| Tras R2 (buscar) | 245 MB | 361 MB | 69 MB |
| Tras R3 (Mapa) | 287 MB | 399 MB | 81 MB |

La memoria sube con cada pantalla y en esta prueba no baja (el ZTE tiene 4 GB y la app no se cerró). No es una prueba de fugas: para saberlo habría que repetir el mismo recorrido varias veces y ver si se estabiliza.

## Estado en que quedó el ZTE
App normal y de desarrollo sin tocar. QA abierta en el Mapa corporal, con los datos de antes. Nada se compartió ni se envió.
