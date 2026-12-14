# E77 · preflight visual de poses canónicas (C44)

Inspeccioné las 20 imágenes de los diez IDs directamente en el árbol de C44 `2bcc7d076c5500d9821397c7c596dbdb2c72afaa`, leyendo geometría y SHA-256. Todas abren. Son claves estáticas, no prueban continuidad dinámica, estabilidad de la técnica ni la identidad para el video. No se corrigió el catálogo ni se generó o cargó nada a un servicio de medios.

| ID | Resultado para el próximo intento |
|---|---|
| #17 | Posición y variante unilateral identificables. La toma vertical no se usa como cuadro exacto de 16:9; mantener ambas piernas, rodillo y giro de máquina visibles. |
| #16 | Referencia de curl boca abajo y eje/rodillo identificables. Verificar banco, apoyo pélvico y ambos extremos en la toma dinámica. |
| #18 | Referencia de polea baja y brazo único reconocible. Revisar antebrazo y recorrido del cable; comprobar que el bloque se mueva. |
| #15 | Posición colgada y elevación de piernas reconocibles. La toma es vertical. No recortar barra ni pies para 16:9. |
| #2 | Banco y barra libre identificables, pero sigue haciendo falta toma lateral oblicua que separe cuello y pecho alto en fase baja. |
| #7 | Banco inclinado y mancuernas correctos. Prioridad: dictamen sobre el recorte gratuito, no una retoma. |
| #10 | **No usar `dot-2026-12`:** es unilateral con asa individual. Encontré el par alterno `assets/exercises/sw15-approved/cf-sw15-cable-curl-{start,end}.webp`: barra recta con ambas manos en supinación y polea baja, visualmente exacto como guía de postura/equipo, no de identidad (modelo mujer). Todavía necesita verificar desplazamiento real del bloque antes de aprobar el video. No se cambian archivos de producto. |
| #12 | El par muestra la variante de asa individual, no prueba aislamiento ni movimiento de placas. |
| #14 | La pose frontal muestra inicio y extensión; pedir toma fija verificable para torso, manos alineadas y cadera. |
| #19 | El par estático muestra cuerpo completo y elevación sobre antepiés. Usarlo para validar encuadre, no copiar identidad/ropa/gimnasio. |

## Inventario de los 20 cuadros

| # | Fase | Ruta en C44 | Dimensión | SHA-256 |
|---|---|---|---|---|
| 2 | start | assets/exercises/dot-2026-12/press-inclinado-barra-start.webp | 1170x1280 | 20ae9ec7a12e4c345772c71e896d28b4cd4e35d2b0633acb74e048b892ae158f |
| 2 | end | assets/exercises/dot-2026-12/press-inclinado-barra-end.webp | 1170x1280 | 37dfc1843d822afb16a98ec8b53c965c83a7c1089822830871beb3133594ef3f |
| 7 | start | assets/exercises/sw15-approved/cf-sw15-chest-supported-db-row-start.webp | 1596x1064 | 7580e188f3b862efc057793eeaba501c6e52bbbee49e10ddbd238e4a833faa4e |
| 7 | end | assets/exercises/sw15-approved/cf-sw15-chest-supported-db-row-end.webp | 1596x1064 | bd5a532ad2b9c80b1f92aebe39790f9484b05bcc2e37c5848bbde02033f43218 |
| 10 | start | assets/exercises/dot-2026-12/cf-sw15-cable-curl-start.webp | 1024x1280 | 10d1f80a9e073f863505486a70c29b067cefafb23e3a2977bad74f781b016533 |
| 10 | end | assets/exercises/dot-2026-12/cf-sw15-cable-curl-end.webp | 1024x1280 | 286e5bd832ace11b38f2ad7c8af4f4794b0c75e37e313096b5eef6b7266f2f8f |
| 12 | start | assets/exercises/sw15-approved/cf-sw15-cable-tricep-kickback-start.webp | 1596x1064 | c0a9664667eb108234a914db8e8562db464d346345d63d9eb77eafd57ba7ec12 |
| 12 | end | assets/exercises/sw15-approved/cf-sw15-cable-tricep-kickback-end.webp | 1596x1064 | deff7a62d084d091601598f333ae6e3806f0869b7cabd305f68f8de62d0e17ec |
| 14 | start | assets/exercises/sw15-approved/cf-sw15-cable-pallof-press-start.webp | 1596x1064 | a764247b7ce0712f6c6cd0719919c268e8e82ad923b7c1e17d404e9bdd071848 |
| 14 | end | assets/exercises/sw15-approved/cf-sw15-cable-pallof-press-end.webp | 1596x1064 | 18f5521aa874c2888d26bd4e0ea5505431ee5170c46f61ab2ec03efc3f8354c0 |
| 15 | start | assets/exercises/dot-2026-12/elevacion-piernas-colgado-start.webp | 853x1280 | 096a277c930d81df13de7ec1bdf33860159eba338d4cbbd538c7135375606f10 |
| 15 | end | assets/exercises/dot-2026-12/elevacion-piernas-colgado-end.webp | 853x1280 | fd5c62cea547ac3a11879907c103ee87398c1f9960ceda3b4455010b397e206a |
| 16 | start | assets/exercises/sw15-approved/cf-sw15-leg-curl-start.webp | 1596x1064 | 52020ad99355e59f538247293030d7079972ed7a56dd89bd6e490bd04303f420 |
| 16 | end | assets/exercises/sw15-approved/cf-sw15-leg-curl-end.webp | 1596x1064 | 966f7b9d2c2151f64b686767dc43c371a8b3e12627faf5ec8e645cd33c49319c |
| 17 | start | assets/exercises/dot-2026-12/extension-unilateral-rodilla-start.webp | 1024x1280 | bb1f0e4d8d828b51477ca393f59b892c0593c42a8d41b9548db496d8df5867c9 |
| 17 | end | assets/exercises/dot-2026-12/extension-unilateral-rodilla-end.webp | 1024x1280 | 2b8168957485a9daaf28384591e24133c499a7a03d259bbffb5bd5c1e06cac3e |
| 18 | start | assets/exercises/sw15-approved/cf-sw15-cable-lateral-raise-start.webp | 1596x1064 | e28774a7c21e04caabc7486ee4615c59ea592bcbc4ff5716c7c1d54becba5899 |
| 18 | end | assets/exercises/sw15-approved/cf-sw15-cable-lateral-raise-end.webp | 1596x1064 | bb12213d374057d593c721ae5c1edbcc73b88593ffd8f0d4db72476f5556117c |
| 19 | start | assets/exercises/sw15-approved/cf-sw15-dumbbell-calf-raise-start.webp | 1596x1064 | 54cedcfd6d661e2226b3d4d967ce466c99774a6e6f2b17f5e264d386318c3ee2 |
| 19 | end | assets/exercises/sw15-approved/cf-sw15-dumbbell-calf-raise-end.webp | 1596x1064 | e67b5627744b4045cb395cbaed3471ebb030d632dc6d452bfaadbe53d139104c |
