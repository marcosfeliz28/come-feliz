# Auditoría independiente de Come Feliz — Gemini (resumen guardado por Cerebro)

- **SHA auditado:** `0d9cdab`. **Fecha:** 29 nov 2026.
- **Cómo se hizo:** solo lectura de un paquete de texto con el código clave. No ejecutó pruebas ni builds.
- **Fuente:** Marcos la pegó en el chat de Cerebro. Este es un resumen fiel.

## Verificación de las correcciones
- **Corregidos:** P01, P03, P04, P05, D01, S03, S04 (en el módulo), L02, L05, L07, L08 y E01–E05.
- **Parciales:**
  - P02: el token push quedaba fuera de la transacción (G02).
  - P06: RepDB seguía acoplado al indicador de vista previa (G06).
  - S01: falta consentimiento por cliente (G05).
  - S02: /delete-account incompleto (G01).
  - S05: el programa de Marcos seguía paginando desde 0 (G03).
  - L03: la atomicidad en pantalla no se pudo verificar.
- **No corregido en legal.ts:** T01 (reembolso «sin que lo pidas») y T05 («al pie de la letra»).
- **No verificable en el paquete:** i18n, suplementos, pantallas de interfaz y E06–E16.

## Hallazgos nuevos
| ID | Gravedad | Qué |
|---|---|---|
| G01 | Importante | `legal.ts`: términos contradictorios de reembolso, «al pie de la letra»; /delete-account no lista chat, PDF, formularios ni reportes de IA; fecha de vigencia vieja. |
| G02 | Importante | `dropOrphanPushToken` corre fuera de la transacción de borrado: puede dar 500 con la cuenta ya borrada. |
| G03 | Bloquea activar el asistente en chats largos | El programa de Marcos lee desde after=0 con tope de 2.000 mensajes: no vería mensajes nuevos, ni crisis, en chats largos. |
| G04 | Menor | La cuota de PDF por cliente subestima el archivo en curso (puede pasarse ~10 MB). |
| G05 | Importante antes de encender el asistente | No hay consentimiento ni exclusión por cliente para enviar su chat al asistente. |
| G06 | Importante | La exclusión de RepDB dependía de `EXPO_PUBLIC_PLANS_PREVIEW`, y `eas.json` producción "0" contradecía la decisión de tener plansPreview siempre encendido. |

## Dictamen de Gemini
- **Pruebas privadas:** sí, con `plansStore` y `ASSISTANT_ENABLED` apagados.
- **Tienda:** bloqueada por G01 y G06, por la verificación del paquete firmado y por los archivos no incluidos (T07, i18n, E06–E16, accesibilidad e imágenes).

## Estado
G01–G06 en corrección: ayudante wt4/fixgemini.

## Segunda pasada de Gemini (otro chat, mismo SHA `0d9cdab`; su copia del paquete llegó cortada)
- **Corregidos con salvedad:** P01 y P03. **Corregido:** D01. **Parcial:** P06 (= G06) y T03. El resto, no verificable.
- **GB1 · Importante:** `planRepo.upsertServerService` acepta un epoch más viejo que el local: baja el epoch y puede borrar marcas. Arreglo: tratar el epoch como monotónico.
- **GB2 · Bloquea la build de tienda:** es lo mismo que G06 (desacoplar RepDB de la vista previa y verificar el AAB/IPA).
- **GB4 · Menor:** `plan-eligibility` queda en «confirmando» sin cuenta vinculada y sin botón para ir a Ajustes.
- **Estado:** GB1 y GB4 añadidos al ayudante wt4/fixgemini.

## Tercera pasada de Gemini (paquete grande, SHA `cdc0c8cd`, partes 1-3)
- **Corregidos con evidencia:** P06/G06 (matriz de 18 combinaciones), G03/S05 (asistente), G05/S01, T01–T05 (en la app), D02, S04, S06, L01, L04, L05, V01, V02, E01–E03, E12 y las fotos ilustrativas.
- **Parcial V05:** `my-foods.tsx` repite `add.emptyMine` en los dos vacíos.
- **Nuevo G07 · Importante:** la ventana de chat de la Central de Marcos (`renderer/app.ts`, `main.ts`) sigue pidiendo `after=0` y solo vería los primeros 100 mensajes.
- **Pendiente** porque a Gemini se le cortaron las partes: el servidor (G01, G02 y G04, más la seguridad), GB1, GB4, L03, L06, L09, V03, V04, T06–T10 y E06–E16. Se le subieron los archivos 03, 04, 06, 07, 08, 11 y 12 sueltos a Drive.
- **Estado:** G07 y V05 en corrección (wt4/fixg07).
