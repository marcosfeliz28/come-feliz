# Autoevaluación de Claude y todo lo que falta (1 dic 2026)

Para Marcos y para ChatGPT. Cada pendiente tiene un dueño: **ChatGPT**, **Marcos**, **PC** o **Claude** (este último solo revisa y junta).

## 1. Qué es la app (estado actual)
**Come Feliz** (Expo / React Native, Android, iOS y web) es una app de calorías y hábitos en español para los clientes de Marcos, «Coach de fitness y de transformación».

| Parte | Estado |
|---|---|
| Barra: Macros, Ejercicios, Registrar, Planes, Coach. Ajustes en el engranaje | Hecho, probado en Android de desarrollo |
| Registrar: búsqueda, código de barras, voz, manual, foto con IA (con consentimiento), recetas, comidas guardadas | Hecho |
| Progreso: peso, medidas, fotos, constancia, insignias, hábitos, suplementos (en revisión) | Hecho |
| Ejercicios: biblioteca propia (60 ejercicios), 37 vídeos propios, rutinas, récords | Hecho (vídeos fuera de la tienda hasta revisar) |
| Planes y retos: vista previa, sin compras | Hecho; compras apagadas |
| Chat cifrado con PDF para planes pagados | Hecho; apagado en la tienda |
| Central de Marcos (programa de PC): chat, PDF, asistente Claude apagado | Hecho; Electron 45, pendiente de probar en Windows |
| Servidor Cloudflare: cuentas, chat, IA de fotos, webhooks | Hecho en código; despliegue sin claves |
| Marca: logo C, icono, splash, favicon | Hecho; arranque oscuro sobre crema (provisional) |
| Imágenes fotorrealistas (tandas, paquete único, contraste V2) | Hecho y probado en Android |
| Pruebas automáticas | 1825 pasan; tsc y eslint limpios; la build de tienda sin RepDB |

## 2. Autoevaluación de Claude (honesta)
- **Bien:**
  - integración con bytes exactos y SHA;
  - pruebas en cada cambio;
  - la tienda siempre sin RepDB;
  - arreglos rápidos de lo que la PC encontró en el teléfono.
- **Mejorable:**
  - Algunos arreglos necesitaron 2 o 3 vueltas (la «g» del título y la curva del logo), porque no se pueden probar en Android desde aquí.
  - Gasté muchos tokens en las revisiones cada 30 minutos sin novedades.
  - Varias pantallas solo se probaron en la web.
- **Sin probar todavía:**
  - iPhone;
  - build firmada de tienda;
  - TalkBack y VoiceOver;
  - servidor real en producción;
  - compras reales;
  - Central en Windows con Electron 45.

## 3. Lo que falta, por dueño

### ChatGPT (ya pedido en `docs/PEDIDO_CHATGPT_SOFTWARE_RESTANTE.md`, SW-1 a SW-6)
1. **SW-1:** mapas musculares sin short, conectados en Ejercicios.
2. **SW-2:** archivos del relieve de Servicios V3.
3. **SW-3:** lista de pruebas para iPhone y la build de tienda.
4. **SW-4:** confirmar las 37 marcas [VERIFICAR] de la ficha de tienda.
5. **SW-5:** revisión de código general y arreglos con pruebas.
6. **SW-6:** prueba del arranque con movimiento reducido.

### ChatGPT (nuevo, además)
7. **SW-7 Capturas de tienda:** 6 por plataforma, con el marco E2, a partir de capturas reales que saque la PC. Sin promesas.
8. **SW-8 Splash oscuro:** una variante del símbolo C que se lea sobre `#10201B`, sin redibujar. Lámina para Marcos.
9. **SW-9 Textos legales:** repasar la política de privacidad y los términos (`docs/PRIVACIDAD.md` y las pantallas legales) contra lo que la app hace de verdad. Borrador para el abogado.
10. **SW-10 Inglés:** revisar que `src/i18n/en.ts` tenga todas las claves de `es.ts` y que los textos nuevos (barra, Planes, paquete único) estén traducidos.
11. **SW-11 Rendimiento:** medir el peso de la app de tienda (MB) y proponer qué imágenes reducir sin perder calidad.
12. **SW-12 Onboarding completo:** recorrer de principio a fin el primer uso (bienvenida, objetivo, modo, metas) y listar los saltos o textos confusos.

### PC
- **Encargo 23:** probar la Central con Electron 45 en Windows (sobre todo, que lea la llave guardada).
- Después de cada entrega de ChatGPT: probarla en el teléfono.
- Probar la build `preview` sin tocar la app con datos reales.
- Si hay un iPhone disponible, probar en él.

### Marcos (solo él puede)
1. Cuenta de Apple Developer (99 dólares al año).
2. Cuenta de Google Play terminada y 12 probadores durante 14 días.
3. Cuentas de RevenueCat, AdMob y Anthropic. Sus claves van en la configuración segura, nunca por el chat.
4. ~~Precio del plan Coach de 1 mes~~: el escalón Coach se retira (7 dic 2026); el catálogo nuevo está en `src/lib/serviceCatalog.ts`.
5. Nombre del vendedor: decidido el 7 dic 2026, las cuentas de desarrollador van a nombre personal de **Marcos Feliz**.
6. Aprobar los textos de la tienda y las capturas.
7. Abogado: devoluciones y datos de salud, antes de encender el chat y los planes de pago.
8. Nutricionista: revisar los 6 suplementos marcados «en revisión».
9. Fotos reales de Marcos, para cuando quiera.
10. Aprobar las láminas que mande ChatGPT (mapas, splash oscuro, capturas).

### Claude (mínimo, para ahorrar)
- Terminar lo que ya está en curso: foto D1 de bienvenida y comparación de Hoy G1.
- Revisar y juntar las ramas de ChatGPT y de la PC.
- Nada más, salvo que Marcos lo pida.

## 4. Camino para publicar (orden)
1. Marcos: cuentas de Apple y Google.
2. ChatGPT y la PC: SW-1 a SW-12 y las pruebas en el teléfono.
3. Build `preview` en el teléfono y build firmada probada.
4. Capturas y textos aprobados por Marcos.
5. Probadores cerrados en Google Play durante 14 días.
6. Revisión del abogado y encender compras (RevenueCat), si Marcos quiere cobrar desde el inicio.
7. Publicar, solo con la orden expresa de Marcos.
