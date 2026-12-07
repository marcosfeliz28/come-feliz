# Página pública (landing) de Come Feliz

**Estado:** estructura, contenido y código listos en `web/landing/` (estático, sin dependencias). El diseño final lo entrega ChatGPT; `web/landing/styles.css` es provisional. **No está publicada** ni tiene dominio: eso lo decide el dueño.

Archivos: `web/landing/index.html` (español), `web/landing/en/index.html` (inglés), `web/landing/styles.css`, `web/landing/img/` (fotos ya aprobadas: `do-mofongo`, `fr-pina`, `do-pollo-horno`, `ensalada`, `avena`, `vaso-agua`; `do-moro-guandules` queda copiada sin usar).

Probar en local: `cd web/landing && python3 -m http.server 8765`.

## 1. Secciones y texto final (ES / EN)

| Sección | Español | English |
|---|---|---|
| Hero | «Registra lo que comes, entrena y sigue tu constancia, todo en tu teléfono.» | «Log what you eat, train and follow your consistency, all on your phone.» |
| Botones | «Próximamente en App Store y Google Play» (no son enlaces) | «Coming soon to the App Store and Google Play» |
| Comida y macros | 13.552 alimentos, funciona sin internet | 13,552 foods, works offline |
| Agua y peso | Registro y evolución a tu ritmo | Log and trend at your own pace |
| Entrenamiento | Ejercicios con video y pasos, rutinas propias, ejercicios propios | Exercise library with video, own routines, own exercises |
| Suplementos | Más de 500 fichas con fuentes oficiales; información, no receta | 500+ sheets with official sources; information, not a prescription |
| Retos de 28 días | Cuatro semanas para crear el hábito | Four weeks to build the habit |
| Foto con IA | Opcional, solo con aceptación previa | Optional, only after consent |
| Con Marcos | Plan personalizado de 4, 8, 12 o 16 semanas y chat (próximamente). «Precio en la app» | Personalized plan 4/8/12/16 weeks and chat (coming soon). «Price in the app» |
| Privacidad | Diario, agua, peso, perfil, rutinas y fotos de progreso se quedan en el teléfono; sale solo lo que la persona usa (foto con IA, compras, anuncios del plan gratis, WhatsApp) | Same, in English |
| FAQ | 7 preguntas: descarga, internet, datos, precio, Marcos, resultados, suplementos | 7 questions, same |
| Pie | Aviso de que no sustituye a un profesional de la salud; contacto | Same |

Reglas de marca cumplidas: Marcos es «coach» (nunca médico ni nutricionista, y la página lo dice); sin clientes ni testimonios; sin «garantizado», sin antes/después ni promesas de peso; sin fertilidad ni posparto; sin marcas comerciales (solo App Store y Google Play, nombres de las tiendas).

## 2. Huecos de imagen para ChatGPT

| Hueco | Dónde | Tamaño | Notas |
|---|---|---|---|
| Entrenamiento | Tarjeta «Entrenamiento» (ahora `.slot`) | 1600×1200 (4:3), WebP | Persona realista, ropa sobria sin marcas, postura correcta |
| Suplementos | Tarjeta «Más de 500 suplementos» (ahora `.slot`) | 1600×1200 (4:3), WebP | Bodegón de materia prima (hojas, raíces, semillas, polvo, cápsulas), nunca empaques |
| Hero | Collage de 3 fotos arriba | 1600×1600 (1:1) | Opcional: una foto de estudio nueva en lugar del mofongo |
| Imagen para compartir (og:image) | `<head>` (falta añadir) | 1200×630, PNG/JPG | Tazón de Come Feliz, sin texto dentro |
| Capturas de la app (opcional) | Franja nueva bajo el hero | 1170×2532 por captura, claro y oscuro | Pantallas reales en alta fidelidad |
| Ícono de página | `<link rel="icon">` (hoy el vaso) | 512×512 PNG | El ícono final de la app |

Entrega en WebP, además de una versión de la mitad de ancho. Sin texto dentro de las imágenes.

## 3. Brief para ChatGPT

Diseña la capa visual de la página pública de Come Feliz con la misma vara de `docs/ESTANDAR_CALIDAD_VISUAL.md`: fotografía de estudio fotorrealista, lujo de detalle y exclusividad, nada de vector plano ni 3D de juguete.

- **Set:** el mismo de las fotos de comida: piedra clara o madera, pared verde bosque, a veces un arco terracota, platos crema o blancos, lino a un lado, luz natural suave desde un lado.
- **Paleta y tipografía:** bosque #183E33, crema #F7F5F1, terracota #B74426; oscuro #10201B y #192C25; Inter. Modo claro y oscuro, contraste AA, texto mínimo 16 px, versión sin movimiento.
- **Qué entregar:** las imágenes de la tabla anterior y, si lo ves útil, una hoja de estilo CSS que reemplace `web/landing/styles.css` sin cambiar el HTML (clases y estructura quedan como están; si necesitas cambiarlas, dilo).
- **Prohibido:** marcas, logos, empaques, personas reales sin permiso, textos dentro de las imágenes, promesas de resultados, antes/después, «garantizado», cuerpos como «meta».
- **Marcos** siempre es «coach», nunca doctor ni nutricionista.
- **Primero una muestra** (hero y una tarjeta) para aprobación del dueño antes del lote completo.

## 4. No verificado / pendiente

- Los precios no se muestran: en el código son solo «precios de referencia» (US$ 150, 285, 330 y 420 para 4, 8, 12 y 16 semanas) y la tienda fija el real. Si el dueño quiere precios fijos en la página, hay que decidirlo.
- El plan personalizado y los retos de 21 días aún no se venden (`plansStore` y `chat` están apagados en `src/config.ts`); la página los presenta sin decir que ya se pueden comprar, el chat va como «próximamente».
- «Más de 500 suplementos»: hay 512 entradas en `src/data/supplements/*.json`, todas sin revisión profesional (`reviewed: false`) y no se confirmó cuántas llegan al catálogo de la app.
- «Ejercicios con video y pasos»: videos hechos para algunos ejercicios; Marcos aún revisa la técnica. La cifra de ejercicios no se publica.
- Descripción de los retos («ruta de comida y entrenamiento día a día») redactada a partir de `docs/FASE_B.md`; revisar con Marcos.
- Retención de datos de proveedores externos y la política de privacidad pública (el servidor no está desplegado): la página solo dice que está dentro de la app.
- El correo de contacto es `BRAND.contactEmail` de `src/config.ts`; confirmar que quiere mostrarlo en público.
- Faltan `og:image`, dominio, analítica (no se añadió ninguna a propósito) y los enlaces reales de las tiendas.
