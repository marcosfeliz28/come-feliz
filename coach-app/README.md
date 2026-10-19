# Central de Marcos

Programa para la PC de Marcos: el chat cifrado con los clientes de Come Feliz. El diseño está en
[`docs/CENTRAL_COACH.md`](../docs/CENTRAL_COACH.md).

**Hecho (tanda C4, primera parte):**
- Lista de clientes con mensajes sin leer.
- Chat de texto y de audio: escuchar, responder escribiendo o grabando, y el botón «Sigamos por WhatsApp».
- Un nombre para reconocer a cada cliente; se guarda solo en la PC.
- Aviso de Windows cuando llega un mensaje. El aviso no dice quién escribió ni el texto.

**Falta:** formulario de salud, planes y dietas, y rutinas (tandas C5 a C7).

## Instalar (Windows)

1. Descomprime `Central-de-Marcos-win64.zip` en una carpeta tuya, por ejemplo `Documentos\Central de Marcos`.
2. Abre `Central de Marcos.exe`.
3. Windows puede avisar «Windows protegió su PC», porque el programa todavía no tiene firma de código. Pulsa
   **Más información** → **Ejecutar de todas formas**.

## La primera vez

1. **Crear la llave de este programa.** Se guarda protegida por Windows, con tu cuenta de usuario. Solo existe en esta PC.
2. **Guardar una copia de la llave** con una frase de al menos 12 caracteres. La copia va a un USB o a tu nube, y la
   frase a un lugar distinto. **Sin copia, si se pierde la PC no hay forma de leer los mensajes.**
3. Pasa a Claude las dos líneas que salen en pantalla (`COACH_APP_PUBLIC_KEY` y `COACH_BOX_KEY`). No son secretas: con
   ellas se enciende el chat en el servidor.

Para usarlo en otra PC: «Ya tengo una copia de la llave», con el archivo de la copia y su frase.

## Seguridad

- **La llave nunca llega a la ventana.** La usa solo el proceso principal (`src/main.ts`) y está cifrada en disco
  con la protección de Windows (DPAPI).
- **Peticiones firmadas.** Cada petición al servidor va firmada y no se puede repetir.
- **Mensajes cifrados de extremo a extremo** (`src/lib/e2e.ts`): el servidor no puede leerlos.
- **La ventana** no carga nada de internet, no abre otras páginas (solo enlaces `https://wa.me/…` en el navegador) y solo
  pide el micrófono.

## Para el desarrollador

```bash
cd coach-app
npm install
npm run typecheck
npm start              # abre el programa (necesita pantalla)
npm run package:win    # fabrica out/Central de Marcos-win32-x64
```

La prueba de punta a punta (app, servidor y programa) está en `server/test/chat-e2e.test.ts`.
