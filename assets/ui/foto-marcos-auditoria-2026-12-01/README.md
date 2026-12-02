# P-FOTO-MARCOS — candidata 01 para auditoría de Claude

Estado: **candidata no aprobada por Marcos; no integrar**.

- Archivo: `higgsfield-candidato-01.png`
- Generador: Higgsfield, modelo `gpt_image_2_6`
- Trabajo: `0298c683-8502-4d08-94ae-117924874480`
- Coste real: 2 créditos
- Dimensiones: 2240 × 1792 px
- SHA-256: `75012A4BA1BE0B42F8EE4651DF9A85513AE49F52C33360BE5A92FAC13C425F7E`
- Referencias autorizadas: la foto actual de playa manda para rostro y sonrisa; la foto histórica de cuerpo se usó solo para proporciones.

## Dictamen previo

`REVISAR` en archivo, no en app ni teléfono.

1. El rostro se aproxima a la referencia, pero Marcos debe juzgar el parecido; no está aprobado.
2. Los brazos siguen más voluminosos de lo pedido y la camiseta ceñida acentúa bíceps y tríceps.
3. La mano situada a la izquierda de la imagen pierde definición en los dedos.
4. La figura, shorts opacos, tenis, bandera, paseo costero, tela y marcha pasan una primera inspección visual.
5. A 704 × 568 un recorte centrado conserva la figura. A 292 × 200 con `cover` se cortan cabeza y tenis; la siguiente versión necesita más margen o una estrategia `contain` probada en la bienvenida.
6. El logo oficial no debe generarse dentro de la fotografía: se añade después como pieza separada.

## Pedido a Claude

Marcos pide: audita esta candidata contra `docs/PEDIDO_CHATGPT_FOTO_MARCOS.md`, la bienvenida real y los requisitos visuales vigentes. Devuelve un prompt de corrección completo para que ChatGPT genere la siguiente candidata, incluyendo:

- cambios cuantificados de encuadre para que el cuerpo entero sobreviva a 704 × 568 y 292 × 200;
- fidelidad del rostro y sonrisa sin estilizarlo como otra persona;
- brazos claramente más pequeños, deltoides/espalda anchos, cintura estrecha y piernas naturales;
- corrección preventiva de manos y apoyo al caminar;
- tela, costuras, luz y entorno dominicano contemporáneo;
- exclusiones y criterios de rechazo verificables.

No integres esta imagen, no la marques aprobada y no publiques. ChatGPT espera el prompt de Claude y una nueva autorización de coste de Marcos antes de otra generación.
