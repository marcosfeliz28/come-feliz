# QA Encargo 35: candidata-5 en el ZTE (6 de diciembre de 2026)

**Resultado: 3 pasos PASAN (1, 3 y 5) y 2 FALLAN (2: PDF con Firefox, y 4: fotos del reto).** Sin ningún parche local.

## Qué se probó
- Wi-Fi: antes de empezar se reconectó a mano el ZTE tocando la red ya guardada «prueba _EXT» en Ajustes → Wi-Fi (sin escribir ninguna contraseña); quedó conectado (`ping` 148 ms) (`wifi-conectando.png`).
- Candidata: `candidata-5`. Cabeza `a8ab5fd693aa302669ed0f7532518052875fbdbd` y árbol `3785bd32c29ca867b2b95fe287c8d07c1acce188` iguales a los del `LEEME.md`. SHA-256 del bundle `f24ba04e…902d`, 2198916 bytes: coincide.
- `npm ci` y `verify:qa-config` en verde. Compilada con `APP_VARIANT=qa` y las variables del perfil `qa`, en una copia limpia (`git status` vacío).
- `aapt` del APK: paquete `com.marcosfeliz.comefeliz.qa`, «Come Feliz QA». Instalada **solo** la QA encima de la anterior; la app normal (3-oct) y la de desarrollo (1-dic) no cambiaron de fecha.
- Español, claro. Letra Normal salvo en el paso 3. Capturas en `assets/ui/qa/encargo-35/`.

## Los 5 pasos
| # | Paso | Resultado |
|---|---|---|
| 1 | Buscar alimento con internet | **PASA** |
| 2 | PDF: Firefox y Drive | **FALLA** (parcial) |
| 3 | Final de Coach (normal y letra grande) | **PASA** |
| 4 | Fotos de 4 ejercicios del reto | **FALLA** (3 de 4) |
| 5 | Arranque y Entrenar → Mapa | **PASA** |

### 1. Buscar alimento con internet: PASA
- «arroz» devuelve los de Come Feliz y, más abajo, los de Open Food Facts (Arroz cigala, Copos de trigo integral y arroz…, Arroz redondo tradicional 125 g) (`1a-arroz.png`, `1b-fondo.png`).
- «pollo» devuelve Pollo guisado, Pollo frito, Pollo al horno, Pechuga a la plancha… (`1c-pollo.png`).
- Abrí «Pollo guisado» (`1d-alimento.png`) y lo registré: vuelve a Hoy con «Pollo guisado quedó en Meriendas» y «Deshacer» (`1e-hoy-deshacer.png`); Registradas 205 → 446 kcal; «Deshacer» devuelve a 205 kcal (`1f-deshecho.png`).
- Sin cierres (0 en el registro).

### 2. PDF con Firefox y con Drive: FALLA
- Diagnóstico técnico → «Abrir PDF de prueba (QA)» → selector del sistema (`2a-selector.png`) → Firefox, «Solo una vez»: Firefox no se abre.
- Mejora: ya no queda el giro de «ocupado» en la pantalla (`2b-tras-firefox.png`).
- **Falla:** al tocar otra vez el botón sale «El visor del PDF anterior sigue abierto. Ciérralo y vuelve a intentarlo.» (`2c-segundo-toque.png`, `2d-mensaje-visor-abierto.png`), aunque no hay ningún visor abierto. Se repite en cada toque (probado tres veces y esperando más de un minuto): no se puede volver a abrir el PDF, ni con Drive, sin forzar la detención de la app.
- Tras reiniciar la app, con el lector de PDF de Drive se ve «Página 1: Fixture sintetico Come Feliz» (`2e-visor-drive.png`) y Atrás vuelve a la app (`2f-atras-app.png`).
- El texto del aviso se corta en pantalla («Ciérralo y vue…»).

### 3. Final de Coach: PASA
Al final del desplazamiento, la última fila («Conoce cómo funciona») queda visible y con espacio por encima de «Ver servicios»; ninguna fila queda tapada ni pegada. Probado con letra Normal (`3a-coach-final-normal.png`), Grande (`3-coach-final-grande.png`) y Muy grande (`3-coach-final-muygrande.png`). La letra se devolvió a Normal.
- Aparte: con Muy grande la barra de abajo solo muestra Macros, Ejercicios, Registrar y «M…»; no se ven Planes ni Coach.

### 4. Fotos de 4 ejercicios del reto: FALLA (solo la sentadilla)
En la ficha del ejercicio (se abrió con `squat`, `glute_bridge`, `pushup`, `plank`, y con los nombres de la biblioteca, dio igual):
- Sentadilla: foto de Inicio y de Final (`4c-squat.png`).
- Puente de glúteos, Flexiones y Plancha: «Imagen no disponible» en Inicio y en Final (`4c-glute_bridge.png`, `4c-pushup.png`, `4c-plank.png`; vista conjunta en `hoja-reto-canonicos.png`).
- El «Reto de 21 días» no se puede abrir en la QA (dice «Todavía no tienes un reto», planes sin vista previa), y la pantalla `exercise?id=…` sale en blanco; por eso probé con la ficha de la biblioteca.

### 5. Arranque y repaso: PASA
Arranca tras forzar la detención en «¿Qué quieres hacer?» (`5a-arranque.png`); Entrenar → «Mapa corporal» abre la figura de frente con «Pectoral» (`5b-mapa.png`). 0 cierres.

## Estado en que quedó el ZTE
App normal y de desarrollo sin tocar. «Come Feliz QA» con la comida de 205 kcal y los datos de prueba de antes, en español, modo Simple, letra Normal. Wi-Fi conectado a «prueba _EXT». No se usó el modo avión. Nada se compartió ni se envió.
