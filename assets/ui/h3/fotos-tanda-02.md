# H3 · Fotos faltantes · Tanda 02

Fecha: 2026-11-25  
Estado: **6/6 aprobadas visualmente; pendientes de registro e integración por Claude**

## Cotejo previo anti-duplicados

Antes de generar se compararon `docs/FOTOS_PARA_CHATGPT_153.md`, `src/lib/foodPhotoIds.ts` y `src/lib/foodPhotosByFood.ts` en `chatgpt/visual` y `claude/expo-calorie-counter-app-8ltevm`.

- Ambas ramas: 93/153 IDs registrados; 60 faltantes.
- Los 12 destinos de esta tanda (miniatura + detalle por ID) estaban ausentes en ambas ramas.
- No se modificó el registro de aplicación.
- No se generó valeriana ni ningún suplemento.

## Entrega

| ID | Nombre cotejado | Trabajo Higgsfield | 1024 WebP | Miniatura 384 WebP | QA |
|---|---|---|---:|---:|---|
| `b-sardinas` | Sardinas en lata (en salsa de tomate) | `1028aa73-2e55-4998-ad85-b48df507b7aa` | 215776 B · `0755b972…` | 23096 B · `a2472b0e…` | Aprobada |
| `b-salmon` | Salmón al horno | `52983de8-4874-4129-be6d-b78266c733fb` | 148556 B · `7a9e23ee…` | 15588 B · `b152f4c7…` | Aprobada |
| `b-arroz-integral` | Arroz integral cocido | `0b2eea15-ec46-4a80-8a61-b021e22f38c7` | 128506 B · `b1eb5286…` | 16684 B · `8398aae8…` | Aprobada |
| `b-pasta` | Pasta cocida | `6274e652-2406-44aa-8471-cb1f42a3e2cf` | 145738 B · `ecb2a56a…` | 17844 B · `eb975ed7…` | Aprobada |
| `b-papa-hervida` | Papa hervida | `fdd46818-e683-4bce-8b90-06846be317ea` | 119008 B · `4895bcdd…` | 14070 B · `b637a5c6…` | Aprobada |
| `b-pure-papa` | Puré de papa | `b7881501-13ec-4d7c-8ac7-775e6020e23a` | 144216 B · `2a56fcc3…` | 16110 B · `781f2316…` | Aprobada |

Rutas:

- detalle: `assets/food-photos/webp/<id>.webp`
- lista: `assets/food-photos/thumbs/<id>.webp`

## Generación y coste

- Modelo informado por la herramienta: `aurora-img-alpha`, salida fuente 1024×1024 PNG.
- Se hicieron seis solicitudes distintas en un único lote, sin reintentos.
- Preflight confirmado por Higgsfield: **4.5 créditos** (4 + 2 imágenes).
- La respuesta de generación no expuso un débito final separado; no se inventa un coste distinto.

## QA realizado

- Inspección comparativa 3×2 y revisión individual de sujeto, encuadre y materiales.
- 6/6 representan el alimento nominal.
- Sin texto, marcas de agua, envases, marcas comerciales ni objetos añadidos.
- Materiales naturales y coherentes con la línea crema, bosque y terracota; sin plástico evidente.
- Conversión local con metadatos eliminados: 1024×1024 WebP calidad 90 y 384×384 WebP calidad 85.
- Dimensiones, formato, peso y SHA-256 comprobados tras conversión.

## Pendiente para Claude

1. Registrar solo estos seis IDs en el mapeo vigente.
2. Ejecutar el importador/validador existente.
3. Comprobar miniatura 384 en listas y detalle 1024 en ficha.
4. Informar cualquier fallo por ID; no sustituir silenciosamente.
