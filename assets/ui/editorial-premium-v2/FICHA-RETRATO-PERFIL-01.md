# Ficha por imagen · Perfil · retrato humano ilustrativo · 01

- **ID/uso:** avatar visible en una muestra estática del renglón «Profile», para sustituir el glifo genérico plano. Nunca dentro del código ni en un perfil real.
- **Referencia:** iconografía actual de Perfil en `../qa/sesion2-texto-200-2026-11-28/capturas/ajustes-320-muy-grande-web.png`, retrato genérico ya rotulado como ilustrativo en Coach (la ficha mantiene separados esos usos) y paleta aprobada de Come Feliz.
- **Objetivo:** responder a «Profile debe tener una cara real»: retrato fotográfico, verosímil, humano y sobrio, claramente genérico e ilustrativo. No crear un avatar 3D de muñeco. Adulto, cara natural con textura, proporciones, asimetrías y expresión humana realistas; sin filtro de belleza.
- **Representación:** persona ficticia adulta, no basada en persona real; mujer dominicana/latinoamericana de unos 35–45, rasgos naturales y diversos, cabello oscuro rizado; cabeza y hombros, iluminación editorial suave sobre fondo crema cálido. Sin logos, texto o uniforme.
- **Composición:** cuadrado 1:1, ojo/cara centrados con margen seguro para máscara circular de 56–64 px. El área útil de rostro será suficiente para reconocerse a tamaño móvil; fondo secundario y de bajo contraste.
- **Tratamiento:** foto real; los metales/bordes del tile pueden tener 2,5D en el componente, pero no grabado, relieve artificial o filtro que convierta la piel en plástico.
- **Rótulo visible dentro del mockup:** “Sample portrait” (en español: «Retrato de muestra») junto a la foto a ≥16 px. La página conserva el encabezado «Design study». La leyenda indica que se trata de un ejemplo; el README aclara que la mujer es ficticia y no representa a Marcos ni a un cliente. El texto es HTML editable, fuera de la foto. Ningún nombre, testimonio o dato de salud.
- **Criterio:** a 64 px se distinguen rostro y expresión con naturalidad, no parece icono ni se confunde con coach. A 320/390 la cara no queda cortada por mask. Clear/dark usan contorno de contraste suficiente.
- **Inspección:** identidad declarada (ficticia); cara/rasgos; iluminación y textura de piel/cabello; crops circular y tamaño; legibilidad/no semejanza con Marcos. Revisores independientes comprueban que se lee como fotografía natural sin atribución falsa.
- **Estado:** imagen fotográfica aprobada por auditoría editorial y de producto únicamente como muestra estática con rótulo “Sample portrait”. Nunca usar como avatar real ni asumir consentimiento de cliente. Marcos no ha aprobado esta pieza para integración.

## Lecturas previas a la generación

- `.agents/skills/come-feliz-editorial/SKILL.md` SHA-256 `7b6b94e93618bb39418f50075d05e41ec3722463bedd81669ae7e7b57e985cab`.
- `assets/ui/RECORDATORIO-DIRECCION-Y-CHEQUEO.md` SHA-256 `ccf4a454e292ed2177bbf38dd8a30273f422d09b14a4a6912936a1790af31ebc`.
- `assets/ui/PROMPT_EDITORIAL_MAESTRO.md` SHA-256 `0177681ba61bceca6afe52c8de836078e2d34f12dad2a450df2cfd98cd665658`.
- `assets/ui/COME-FELIZ-IMAGE-AUDIT.md` SHA-256 `5fa85dd3a706d97685b9899e52c647a6c670c61965d11debb2972454796c9702`.
- Releí esta ficha completa justo antes de generar.


## Ciclo y dictámenes

- Retrato PNG `fotos/perfil-01-retrato-ilustrativo.png`, 1254 × 1254 RGB, SHA-256 `be42c07437d339740dc1e5061c5ae5d6dbe8051c7ff3e863e3bde845c64c9dcb`.
- Muestra final `fotos/perfil-muestras.html`, SHA-256 `29e53738443748a5b3fbc51a924b2873f775b87db8ad27f35e5ab4bce135a813`.
- **Autor:** PASS; apariencia humana natural, márgenes seguros para máscara circular 64, nombre/identidad ficticios.
- **Editorial (auditoria_imagenes_b):** PASS en PNG y muestra final. Revisó archivos exactos, recorte 320/390, tema claro/oscuro, texto 16px y saltos.
- **Producto (auditoria_paridad):** PASS para muestra estática EN. “Sample portrait” a 16px dentro de la tarjeta, una línea, sin overflow y cara/aro completos a 320/390, claro/oscuro. La muestra no autoriza avatar de cuenta ni prueba de app.
- **Reverificación de autor:** el PNG no cambió tras las correcciones editoriales; HTML final verificado con ambos revisores sobre su SHA. Revisión de la muestra concluye; queda como candidata para que Marcos la evalúe, nunca como cuenta real.
