# Ficha por imagen · privacidad · candado tridimensional · 01

- **ID/uso:** icono de privacidad/seguridad en la fila «Privacy»; suplanta visualmente la línea genérica solo en prototipo, no en la app. Icono separado del texto accesible.
- **Referencia exacta:** captura web existente `../qa/sesion2-texto-200-2026-11-28/capturas/ajustes-320-muy-grande-web.png` y referencia aprobada `../revision-editorial-2026-11-26/aprobados/10-ajustes-objetos.png`.
- **Objetivo:** un candado reconocible, realista y costoso, no un escudo. 2–2,5D con arco metálico real y cuerpo sólido verde bosque en esmalte mate; bisel fino; rebote de luz y sombra de contacto contenida; frente a tres cuartos, completo, aislado y sin texto.
- **Destino:** tile de 64 × 64 CSS con 6–8 px de aire; el componente conserva área táctil ≥48 px y etiqueta semántica «Privacy». A 32–40 px debe leerse como candado.
- **Estética:** adulta, de revista profesional, precisa, material; bosque/crema/terracota con metal champagne pálido o titanio cálido. Nada de oro espejo.
- **Exclusiones:** escudo/check, candado abierto, cerradura con llave visible, marca, letra, interfaz, halo, glitter, plástico, juguete/mascota, azul/cian neón, ruido, contorno indistinto, foto de mano/persona.
- **Inspección:** composición y transparencia; geometría de arco/cuerpo; material/sombra/relieve; lectura a 32, 40 y 64 CSS; contraste en fondo claro y oscuro.
- **Estado:** candidato, solo PNG aislado, aún sin auditoría o aprobación.

## Lecturas previas a la generación

- Skill `.agents/skills/come-feliz-editorial/SKILL.md` SHA-256 `7b6b94e93618bb39418f50075d05e41ec3722463bedd81669ae7e7b57e985cab`.
- Recordatorio `assets/ui/RECORDATORIO-DIRECCION-Y-CHEQUEO.md` SHA-256 `ccf4a454e292ed2177bbf38dd8a30273f422d09b14a4a6912936a1790af31ebc`.
- Prompt maestro `assets/ui/PROMPT_EDITORIAL_MAESTRO.md` SHA-256 `0177681ba61bceca6afe52c8de836078e2d34f12dad2a450df2cfd98cd665658`.
- Audit `assets/ui/COME-FELIZ-IMAGE-AUDIT.md` SHA-256 `5fa85dd3a706d97685b9899e52c647a6c670c61965d11debb2972454796c9702`.
- Ficha de esta pieza leída antes de generar; SHA-256 `0f1feec316940c46b9fac0a99222f3f834cfbdaa6dc2c8d8f0c5309fda2a63f3`.

## Candidata v1 · ciclo revisado

- PNG `iconos/privacidad-candado-premium-v1.png`, RGBA 1312 × 1199, SHA-256 `c83a41b9d1fd7f8d76192c5fdfcb1b5257bbc17a36f95fd299312138476588d6`.
- **Autor:** geometría inequívoca de candado real, arco continuo, cuerpo sólido y boca de llave; titanio cepillado + esmalte verde mate con volumen y sombra física. A 64 px la silueta y los dos materiales se entienden. No usar como estado único ni achicarlo en la propuesta.
- **Editorial independiente (auditoria_imagenes_b):** REVISAR a 32 oscuro; PASS visual a 64 claro/oscuro. A 32 el arco domina y el cuerpo/bocallave se pierden; ancho útil opaco solo ~19 px en caja de 32. Alpha tiene motas finas sin halo perceptible a 32–64.
- **Producto independiente (auditoria_paridad):** PASS como elemento decorativo de 64 junto a texto «Privacy», ambos temas; REVISAR a 32 oscuro. En una fila como la existente (56 px, icono 28), 64 px exige aumentar la altura y rehacer la composición. Mantener etiqueta/texto, chevron y foco en la fila completa; no es botón independiente.
- **Decisión de uso para la propuesta:** PASS solo como icono ornamental de 64 px, colocado en una placa/tile claro con sombra sutil también en oscuro y acompañado por la etiqueta «Privacy»; fila completa con texto, chevron y estado accesible. No tratarlo como una señal de contraste sola ni escalarlo a 32 px. Sin app o teléfono.
