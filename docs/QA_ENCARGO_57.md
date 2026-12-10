# QA encargo 57: galería y videos (C57 S, candidata-22)

**Dónde está:** teléfono OUKITEL C57 S, candidata-22.

**Lo más grave primero:**
1. **Capturas vacías en tres pantallas, por diseño:** Fotos de progreso, Chequeo y Exportar salen en blanco porque la app bloquea las capturas en esas pantallas. Es el comportamiento correcto, no un fallo.
2. **Pantallas «inicio» en Muy grande con «No disponible»:** es una ruta equivocada del agente de pruebas, no un fallo de la app.
3. **Sin pantallas de error en la muestra revisada** (5 de 330). El resto no se ha revisado a mano.

## Contenido

| Carpeta | Archivos | Tamaño aprox. |
|---|---|---|
| `galeria/` | 330 capturas JPG | 15,7 MB |
| `videos/` | 3 MP4 (`1_registrar_comida`, `2_anotar_serie`, `3_ficha_suplemento`) | 6,0 MB |

Formato de nombre: `pantalla_tema_tamaño_idioma.jpg`, con tema claro u oscuro, letra Normal o Muy grande (`muygrande`), y español o inglés.

Copia en: [galeria](../assets/ui/qa/encargo-57/galeria/) y [videos](../assets/ui/qa/encargo-57/videos/).

## Revisión de la muestra

Se revisaron 5 capturas al azar (`cambiar-telefono`, `formulario`, `mi-plan`, `rutinas`, `copiar-comida`). Todas son pantallas de la app. No aparecen navegador, WhatsApp, Gmail, persiana ni Recientes.

## Notas

- Las capturas vacías («Fotos de progreso», «Chequeo» y «Exportar») no son fallos: bloquean la captura.
- Las capturas «inicio» en Muy grande con «No disponible» vienen de una ruta mal escrita por el agente. La app no falló.
