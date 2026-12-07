# Propuesta de puntos 67–90: Macros y registro de comida (pendiente de aprobación de Marcos)

Fuentes:
- `docs/AUDITORIA-MACROS-CALCULOS.md` (Fable);
- `docs/AUDITORIA-MACROS-DISENO.md`;
- `docs/LEVANTAMIENTO-TIPOGRAFIA.md`.

| # | Punto | Tipo | Prioridad |
|---|---|---|---|
| 67 | El mínimo de calorías no puede hacer que «Bajar» dé más que «Mantener»; avisar cuando se aplica el mínimo | Corregir | Crítica |
| 68 | Freno por bajo peso (IMC), avisos de embarazo y lactancia en todos los flujos, y ritmo máximo seguro en Simple | Corregir | Crítica |
| 69 | Filtro de plausibilidad para Open Food Facts (kJ/kcal, vacíos ≠ 0, nombres y marcas largos o numéricos, imagen https) | Corregir | Crítica |
| 70 | Después de «Agregar», seguir en la misma comida para añadir otro alimento (hoy cuesta 15 toques un desayuno de 3) | Mejorar | Crítica |
| 71 | Quitar los textos técnicos visibles en Macros («este parche», «identidad», «candidata»…) | Corregir | Crítica |
| 72 | Proteína según el peso objetivo o la masa magra (no 450 g para 150 kg) y que la grasa no pase del 35–40 % | Corregir | Alta |
| 73 | Simple: mostrar las notas de proteína alta, del tope y de embarazo | Corregir | Alta |
| 74 | «Usar como mi meta diaria» desde el resultado de Macros | Agregar | Alta |
| 75 | Macros Avanzado: no mostrarlo bloqueado si no se puede comprar | Corregir | Alta |
| 76 | Redondeo de unidades (sin «4.0157 in» ni «164.99396 lb») y «Carbohidratos» sin partir | Corregir | Alta |
| 77 | Elegir o cambiar la comida (desayuno, almuerzo…) en el buscador y en «Arma tu plato» | Agregar | Alta |
| 78 | Porciones por defecto sensatas (no pizza entera de 4000 kcal; nada de «1 oz» de cerveza ni «1 pulgada» de guineo) | Corregir | Alta |
| 79 | Buscador: priorizar la comida dominicana local («habichuela» guisada antes que con dulce; Presidente local); añadir bandera, chenchén, domplines y arepitas | Mejorar | Alta |
| 80 | Combos de un toque (bandera dominicana, mangú con los tres golpes…) y «repetir ayer» | Agregar | Media |
| 81 | «¿Qué como ahora?» según la hora (nada de chivo a las 7:30) | Corregir | Media |
| 82 | Semáforo: tope de sodio y grasa saturada (16-b), fuera los textos técnicos, por debajo de la porción y con «sin color» explicado | Corregir | Media |
| 83 | Alimentos propios: validar macros contra kcal; metas a mano con aviso por debajo del mínimo | Corregir | Media |
| 84 | Protección contra doble toque en foto, voz, copiar y comidas guardadas | Corregir | Media |
| 85 | Hoy: no repetir las comidas tres veces; Meriendas dentro de «Nutrición»; cuadrar consumido + restante = meta | Corregir | Media |
| 86 | Fotos de comida: corregir las equivocadas (mangú, queso frito), un solo estilo y las de USDA de su categoría | Mejorar | Media |
| 87 | Accesibilidad: «Terminé de anotar» y el corazón a 48 dp, barra con texto además del color, contraste de carbos y grasa, pestañas de Macros con rol de pestaña | Corregir | Media |
| 88 | Registrar claro y oscuro con la misma estructura (la foto decorativa no empuja el buscador) | Mejorar | Baja |
| 89 | Tipografía fases 0–2 (tokens, los 42 tamaños sueltos, el chat obedece el tamaño de letra, mínimo 12) **sin cambio visual de escala** | Mejorar | Media |
| 90 | Tipografía fase 3–4 (escala nueva, negritas, ancho de lectura en laptop) **solo con capturas y el «sí» de Marcos** | Mejorar | Baja |

**Beneficios a largo plazo** (ideas de la auditoría, sin promesas médicas): racha de días anotados, resumen semanal sencillo, aprender porciones con fotos caseras y recordatorio de la comida que se olvida.
