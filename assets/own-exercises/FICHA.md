# Videos de la biblioteca propia (30 nov 2026)

Generados en Higgsfield (job de cada fila). Recodificados: H.264 yuv420p 1280x720, sin audio, CRF 28 slow, faststart; póster = primer fotograma. Un solo presentador (hombre) para ambas preferencias de personaje, por decisión del dueño. Registro: src/data/ownVideoMedia.ts (node scripts/bundle-exercise-media.js). Fuera de las compilaciones de tienda.

Sin video a propósito (rechazados): press-plano-con-barra, press-cerrado-con-barra. La revisión de técnica por un coach sigue pendiente.

## Selección Higgsfield aprobada (7 dic 2026)

Desde la curación aprobada por el dueño, 9 ejercicios reproducen un video nuevo de `assets/exercises/higgsfield-selection/videos/<id>.mp4` (póster WebP en `posters/`; procedencia, hashes y veredictos en `assets/exercises/higgsfield-selection/manifest.json`; `scripts/migrate-higgsfield-selection.js`). Recodificados: H.264 yuv420p ≤1280 px de ancho, sin audio, CRF 23 slow, faststart. Sustituyen a los retenidos de **toques-de-talon**, **extension-de-cadera-en-maquina** y **caminata-con-mancuernas** (sus archivos de abajo siguen en el repositorio pero ya no entran en la app), al clip del paquete en el detalle de **jumping_jack** y **estiramiento-de-pantorrilla-en-pared**, y cubren **press-plano-con-barra**, **press-cerrado-con-barra**, **cf-sw15-step-ups** y **cf-sw15-banded-lateral-walk**. Provisionales (con reserva, CGI violeta o encuadre): ver `MEDIA_PROVISIONAL` en `src/data/higgsfieldSelection.ts`.

## Notas para el coach

- extension-de-cadera-en-maquina: Coach: revisar posicion del rodillo y recorrido de la pierna
- jalon-al-pecho-en-maquina: Coach: la barra termina a la altura de barbilla/hombros
- levantamiento-en-w: Coach: elevacion pequena y cabeza respecto a la toalla
- pantorrilla-en-maquina-de-pie: Coach: recorrido corto
- pantorrilla-en-maquina-sentado: Coach: apoyo del antepie en la plataforma (a ratos parece flotar)
- prensa-de-piernas: Rodillas casi bloqueadas arriba
- rodar-barra-desde-rodillas: VALIDADOR: pasa. Recorrido moderado, la cintura no se hunde.
- toques-de-talon: VALIDADOR: pasa. Recorrido corto pero correcto (mano al talon del mismo lado), seguro.

## Archivos

| id | bytes video | SHA-256 video | bytes póster | SHA-256 póster | job |
|---|---|---|---|---|---|
| abdominal-en-maquina | 188942 | 189b37a60afda0f30cd5b79612967f9f6dec9d171e11786e5c0e63b2aa236620 | 57050 | aebb1493dca78af36a95243df534cd4468531769eb175bce94f36d21565a8376 | 1610d92f-2be7-41bf-a848-d60357b0b78f |
| abduccion-en-maquina | 231545 | 52754329be2ab41a5d62ce87622a67320f4d475a1b0a3dbe0401625fdcb7b555 | 51850 | 17362792988cfd476cbc0af31904e06e99405ee21706969ca8f4858d90b3fbd4 | 0f2084de-9fa0-495c-aaa3-49471b17021d |
| apertura-en-maquina | 221262 | 7b4de86a8b5ae0e4b7a7380a0af8caedd7c3ff084f85e36bf2423eaac33f53c5 | 51417 | 6830f577aa441422e3168f3bd7f4b1d9fa5a50cdd1eeba9bacb8b525d30f511f | 7d5f0641-97be-413e-8636-74f20a8ba514 |
| apertura-posterior-en-maquina | 217529 | 7dbe7cebb3f4f6b5cc60cb071770f32444354c055b0ac994731c2762b9cb6afe | 53728 | e1ac601bc90866e8b7fd7e17102a4dc3cf494a6a9a6de304701157974c4937b0 | c805dcd1-82f8-4291-9063-bae3a7babae3 |
| bicho-muerto | 273469 | d3d1591da0ab8b372b41e59f1b26ef4c0ed6cc35520e1b142719c3dd2c442b16 | 39024 | 841b65319a63dcb642356dd224a3e13018f5aa6b2c9aabb1c99c7c2d0f44841c | cf2c3a97-3d6f-4287-9269-8d730510ffcd |
| caminata-con-mancuernas | 201938 | 21ded420c5e502a5dd964977ed13160955c18b860cbe6bf9a0070935c0a75a74 | 29018 | 07556d1f55815ad7ec0072e23d7949fe4e1df2ed76340761ff38a5d642fa43ed | 75fae454-80de-40cc-87da-10cfb0e1f546 |
| curl-con-barra | 187464 | f3b2ef2c44c9cbef0877ee12d18897fe95b0d596bf29f4fbb40360f4a5e18471 | 34555 | 03bc29cbe99a44625c7e5ccdd05b6a0c69db25d5b8498080361cfee84da01bb9 | 760c4d2e-45bc-4f63-b61f-99ccb4781415 |
| curl-en-maquina | 226648 | 403153e4345181535d67882240c0883b71c684d5c812b5f9e72eb509ba8524db | 57883 | 7ceb60e37bfe577fab40ac6ad7147a520eca786cba68f51918dbb0a9476108fe | 88ceaeec-91df-47e6-9088-e9f05b76c6f7 |
| curl-femoral-sentado | 212716 | 7db502586b694691e36e5eadfde55a66267b7e42ff0f9173dd6e4ca437a59bee | 56303 | 4a82bcc44ffef1eda0155e1e2fcab54b407ec6153729a01ca9474a599fd6eccf | 6a4dac4e-6a93-4b5b-86f2-e1b2b085e9bd |
| dominada-asistida | 186785 | e87110d6b0fc823135f0acb6139935cd2a2de6cc10e299885ce0eeeb4e4151c2 | 44186 | b73d2161bcb59ef09b90bb2f3d14a75938aa71d01ad02092066ae428809469fc | 12c83565-3ea8-457a-b362-4125e1ff1e58 |
| elevacion-de-rodillas-en-estacion | 135515 | 2b27ff68771d227ef1f5a2ec9541e4bdd2f4ba2d899c5732c0d7dcc93755b2d8 | 36704 | 2e42b793ee23cc5c5a442cabf1e61ab210c74fe1d9da69cda13a3f24838bc16c | b596439d-e63b-4c2c-bb88-25b97ebe8d79 |
| estiramiento-de-cadera-arrodillado | 162963 | 296997e04ea8b7645e8151b70616c542502403ea3c366e9d08682b38217ea3f5 | 35113 | 58fc6c24a2dec862526c908dd02d41e5fa645c81b86a0c0bfc24cde7d60c9d44 | 7d331baf-335f-4712-8efa-831e634f7967 |
| estiramiento-de-pecho-en-marco | 165387 | 00b6fe5a430ca3465f2cb822603ff770f4eebf18dae17b06c22e7435a73e23bc | 39974 | cd25a3d6ec1550dc5279935508401f94eabd04f930bb5d82a8b037097bce2d20 | bdebb6d7-ab6f-49a6-af9d-0244ee76ad5d |
| extension-de-cadera-en-maquina | 182656 | a66b6ac60d938fbad6d28150ed043f80f3c3069e697ad9bf80388ff43c768e77 | 46141 | b9447ff1792a09bbad7d99b72d0968e8f636f3882b486d5d0f9a4d60197fcb98 | 62d13120-e098-4fe6-b359-b9c52ba04cf5 |
| extension-de-rodilla | 204323 | c9845495b56532e486cd8da6542bfaa81417758a757a6bfb4d66944438612d1c | 48564 | d0d1de0ca0fdd01dbb6b106b788ce136603d43cf087b2921a5f42e52d9dc753b | 81aed157-8398-47f0-8cad-edb7ec1916c8 |
| extension-de-triceps-en-maquina | 140249 | f0cb230cf08e7f9045c1339e8b361dd7ff7d8ca7063ab17844923739f26e9732 | 50290 | fc90d8918b85f9b6fe1a5777ca1d91b81c75b830e9d327caf619ddf7538fa28b | 11c9bb9e-4867-4a6e-b30e-9a46ea64479b (recorte a 3.33 s: media 57bca96b-091d-4896-b310-10c1dc9f8cc0) |
| jalon-al-pecho-en-maquina | 172066 | 95621739b702eae21419d54f077d1c70933bef614bfee5c009d9b61c4f697058 | 45644 | d7bef90379dd2afa569bf403457a576f0da049d703b96c4585be3c772ae515cc | 0a127821-1cdc-466e-83a5-d111c116aa37 |
| levantamiento-en-w | 212271 | 95b386d7c992e5a3a1130f596be6312ca136395a744db49de9b72173bfad01b7 | 51451 | 58265635fc4b96976b5a457a583e297ee0633593d19c7d9f0a815ea0cac2deac | 3e9152f5-c006-4df5-9cd4-c0b75c5c1905 |
| levantarse-del-piso-sin-salto | 293484 | 11282e3fb3da092d6b37f80b1cfeb49717f4e1a7b5ee8ea7641c94409cbecd00 | 32254 | c82292c356a5a425387fa83c18de3574e567e370c368531a166cfdf57683f53b | d92b39e6-fd72-4a15-99d7-150df13cacec |
| pantorrilla-en-maquina-de-pie | 138499 | fd760de7ade5d22dae44ff3ae748b83dc2d47fd684a27d2e31a0df926f4b298a | 39622 | d95c10f53044502fb017e5c4484f851f660bae242c5df987079ee71dedf65be5 | e5cc8b19-946c-4054-bd7b-5a932f27ed58 |
| pantorrilla-en-maquina-sentado | 188276 | 98d2dcf141782c1ab71ff2cf526f74bcfbd7390567ed9fe1c4081894cc0adc5b | 42767 | 11fbc5653c35eac47d760099cc5c3890b2864ef6c19caf207233f658e3e95236 | 02ad6210-0d80-4ad4-a39f-614244493a23 |
| peso-muerto-con-barra | 310855 | c39aaf7701bafcf6979333a6cfa04cb28f1fbfe96371c5c644a5e6a736f45217 | 46360 | 4103643f459deed135be50ca945f862f124f073f6f30abf94a2546ae6d79da8a | 12e25ac8-21fd-4d29-bebd-0d6b84d519e8 |
| peso-muerto-rumano-en-smith | 212437 | f9f0b5b4ba579e66bb818b54aa245164ee6dc19ff43ef50280422cd4d6bf3f57 | 51178 | 954f796273f3e1cc2f6f17e9a5f1e3af48e007aae54c16d5d82ae38bb29d13ed | 649b461f-32fe-4209-b1d9-163a09813c0a |
| prensa-de-piernas | 296725 | 782300009ce7f27ad6d6533a980964f81a99dc31659613f99d4cfd0aa88aaf3a | 68255 | 4a91f9625a10baf10deafefe39224fb806e4ffd08e5884e821bb7bde995a5878 | e34ff7d9-b17d-4c1e-9cb5-5ba63101d0cd |
| press-de-hombros-con-mancuernas | 170531 | 6ea49817d1fa946e0fdae49d64b71fe8f10de12bfe339b2b9981e728d2ff505a | 30859 | 6ea81e07e65272fe2cd2dfb382fd6db2711d19dc4273c91e8048aeadfd46d77a | ae564d44-3772-4196-b9b9-3c51d3a041dc |
| press-de-hombros-en-maquina | 216599 | dfd43c3d87e09eec6b175c45323f9c3e8c5eee3414e2af145790caf25de1c84e | 56026 | 8c9ac2806ef1a596b366e4f37ede13f6c688c746750b2263eda8ff435df346c3 | a7f7cdde-3a3c-4821-9048-109adba00ff2 |
| press-de-pecho-en-maquina | 237751 | 3fbd70801744f9f9195707cef62027b047c144de45e2ecac9779c2ab26cf3088 | 55139 | a78ad097fb0fea96cb3db43a4b56ef7f460ca24ab7c64032e20861cf44df37a5 | 354793b3-845a-4912-9cdf-560d9226d9ed |
| press-vertical-con-barra | 209667 | 4ea1e56a277c0818118769e69fc107e23cf641f66a1bcb0ba6f0074cba8f938e | 37054 | e87886f0a6c0e0e6212ad3b6cbfc2fed3e62971d627fe79fe17d2e03058525d1 | 648110d1-d26e-4e60-8a0f-eafa0a9df877 |
| puente-con-mancuerna | 189197 | 4cb9112b31f7ed29502cd7ec6772012fe587786eff519cc6a0386ab50db294cb | 40318 | 3961581b62e3b36829ce58108f47eda92ffbce1b2d9c387ef10c66809bac33a1 | a65eeb46-f20e-4ec1-829f-d52d4cc66ed7 |
| remo-con-barra | 251756 | d09c8e6cc0bd6c74d905e8bd9f80bea96d1b4c3e62499a23eb9f6a704fb1c1df | 46164 | 80703120f47cebae499d4829c0858f7453952d5a8455a755e893a5757c4a2e11 | 6e7c7c6f-dc44-4750-b5ca-c15b3bdccba0 |
| remo-en-maquina-con-apoyo | 221716 | 0eab44cbc6f8ac4a9976caa8e44e0adaf4e134cdbd8868a3a95f1b011e66c857 | 52081 | 1949dd6b5c06cc82e0930a50054e19ef791047c4e6788c89197b30b70188c2b7 | aa987537-81f6-420f-8e56-43070ac19702 |
| remo-en-maquina-de-aire | 247718 | f189ef9010a81400a87844b02abe821255528efb16d6381b1201f644cf88dc19 | 51978 | 0dbb97faba5bbf07e34116399209d7d29e078c12e4b3f6a7f50b85e758bf0be8 | 51842ba0-d6aa-438b-b7cb-d99586b7b014 |
| remo-inclinado-con-mancuernas | 174285 | 9af750646af6bf70c601ebf07b9baf0ee46b4aadf94f6bc5709db83a10c642cb | 39437 | 865b243bcc7324386c000c00e3b46ec1dcac67ed82208223a47c0c5cbdc8ee03 | e9aebe15-8d11-4b1a-ab41-f5f587135c84 |
| rodar-barra-desde-rodillas | 241947 | c5d2004950350672091423af11170c4c78a6830cc05295f554b09d36f4c46567 | 41201 | ef2b9f3ac1111c183fa84ca9dc0b15179f90c50f2925ac671d055749bf1ef28b | 42a1aef9-7a9c-425d-95aa-6712e1ccb5b3 |
| rotacion-de-torso-en-maquina | 192972 | 3afb1f51a2023b7887603a7817d4202c0218baef5864bbf3956167736c54a524 | 44707 | 7322fea7174e2173e6d3592bc141d5777ddc6432f911c701cac68d771981040b | e84b616f-c261-4e43-ae58-55f368b0cb68 |
| sentadilla-con-barra | 228739 | afd51b243cf6943214668b29d374a798b54160e5cd448e38249c97cdd8f9371a | 38456 | 70e6957bcae4f8ebafa3e4e2a30c53dcdf9af01cc113340bf09410ae43d93273 | 439f2059-bfd8-48cb-936d-87e62e67ecad |
| toques-de-talon | 212782 | 79b3a806bff16693cb52cd69a3a64343c9a0e848c534e685854f07db0cfde469 | 45503 | 663b74b3ea8dd83192ef64547677235a6d1c4f03a865f0dcbedb3e8906a7ca95 | 5213f5e0-eeec-4afb-9258-9899709b9264 |
