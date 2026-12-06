---
title: Seguimiento Zecheng: números ZCGJ, estados y contacto
description: Sigue un paquete de Zecheng International Logistics (择诚国际物流) desde China: formato ZCGJ…CN, qué significan sus estados, aduana e IVA en España y contacto.
slug: seguimiento-zecheng
published: 2026-12-06
updated: 2026-12-06
---

Zecheng International Logistics (深圳市择诚国际物流有限公司, 择诚国际物流) es una empresa de logística para el comercio electrónico transfronterizo fundada en 2021 en Shenzhen (China). Dice llegar a más de 200 países y regiones con líneas directas de paquetería, vuelos chárter a Estados Unidos, Reino Unido, Canadá, Alemania y Australia, almacén en Shenzhen y carga aérea y marítima. Para seguir tu envío, pega su número `ZCGJ…CN` de 16 caracteres, o un enlace `api.zecwl.com/index/tracknumber/track`, en el recuadro de arriba, o búscalo en [el rastreador de Zecheng](https://api.zecwl.com/index/tracknumber/track), que solo muestra envíos de los últimos dos meses. Peek te enseña el historial en tu zona horaria.

## Número de seguimiento de Zecheng: cómo es

Los números de Zecheng tienen 16 caracteres: `ZCGJ`, diez cifras y `CN`. Con cifras inventadas:

| Número (inventado) | Qué es |
| --- | --- |
| `ZCGJ4829173605CN` | `ZCGJ`, diez cifras y `CN`: el formato de Zecheng. Peek no lo atribuye a Zecheng solo por su forma: al añadirlo, le pregunta a Zecheng si lo tiene. |
| `https://api.zecwl.com/index/tracknumber/track?nos=ZCGJ4829173605CN` | Un enlace del rastreador de Zecheng: Peek elige Zecheng al momento. |
| `ZCGJ482917360CN` | Solo nueve cifras (15 caracteres): le falta una. Revisa el número en el correo de envío. |
| Otra referencia del remitente | De 8 a 40 letras y cifras, con al menos una cifra: puedes elegir Zecheng a mano (más abajo). |

Espacios, guiones y minúsculas dan igual en Peek.

**Dónde encontrarlo.** Mira el correo de envío de la tienda o el detalle del pedido en el marketplace. Según su web, Zecheng es proveedor logístico de plataformas como **Amazon**, **Wish**, **Tophatter**, **VOVA** y **Shopify**. Si solo tienes el número de pedido, mira [cómo encontrar el número de seguimiento](guide:find-tracking-number), [los formatos de número de seguimiento](guide:tracking-number-formats) y [seguimiento de paquetes desde China](guide:tracking-from-china).

## Estados de seguimiento de Zecheng explicados

El rastreador de Zecheng funciona con el mismo sistema que el de [CTTYEX](carrier:cttyex): da líneas en inglés sin códigos y un estado resumen (`运输途中` / `In Transit`, o `查询不到` / `Not Found` cuando no conoce el número). Peek lee cada línea así:

| Zecheng indica | Qué significa para ti | Peek muestra |
| --- | --- | --- |
| `Order information received` | La tienda ha enviado los datos del envío; Zecheng aún no tiene el paquete en sus manos. | «Etiqueta creada» |
| `Arrive at the cross border receiving point`, `Arrive at the receiving point` | Primer escaneo físico: el paquete llega al punto de recepción de Zecheng en China. | «Admitido por el transportista» |
| `Goods leave the operation center` | Sale del centro de operaciones en China. | «En tránsito» |
| `Arrival at domestic internationality airport`, `Departure from the airport of origin domestic` | Llega al aeropuerto de salida en China y despega en el vuelo internacional. | «En tránsito» |
| `Arrive at the destination international airport` | Ha aterrizado en el aeropuerto internacional del país de destino. | «En tránsito» |
| `Import customs clearance` | Despacho de importación en el país de destino. | «En aduanas» |
| `Leave the … processing center`, `Accepted at logistics carrier Regional Destination Facility` | Sale del centro de tramitación de destino y entra en la red de la empresa que hace el reparto final. | «En tránsito» |
| `Arrive at the last mile sorting and distribution center`, `Leaving the sorting center` | Pasa por los centros de clasificación de última milla. | «En tránsito» |
| `Delivered` | Entregado al destinatario. | «Entregado» |

En envíos de Zecheng ya se ha visto `Order information received`; las demás frases son las que ese mismo sistema escribe en las líneas de CTTYEX, y Peek las lee igual cuando aparecen.

**Horas.** El rastreador de Zecheng da todas las horas en hora de Pekín (UTC+8), también las de los escaneos en el país de destino. En invierno son 7 horas más que en Madrid. Peek las pasa a la zona horaria de tu dispositivo y lo indica al pie del historial con «Horas en tu zona horaria:» y tu zona.

## Rutas, reparto en España y aduanas

Según las páginas de empresa de Zecheng (`zecwl.com`):

- **Líneas directas y vuelos chárter:** fundada en 2021, con más de 50 empleados y más de 3 sucursales en China continental, Zecheng dice cubrir más de **200 países y regiones** y desde 2023 ofrece vuelos chárter a **Estados Unidos, Reino Unido, Canadá, Alemania y Australia**.
- **Almacén y carga:** almacén en Shenzhen donde guarda la mercancía de sus clientes, carga aérea internacional y carga marítima. Entre sus empresas colaboradoras nombra a DHL, FedEx, UPS y TNT.
- **DDU o DDP:** en su página de carga aérea, Zecheng explica que con DDU el vendedor paga todos los costes salvo los aranceles y los gastos de despacho, y que con DDP paga también esos dos.

**Quién lo reparte en España.** Ni la web de Zecheng ni su rastreador dicen qué empresa reparte en España, y el rastreador no da ningún número de seguimiento local. Las líneas con `logistics carrier`, como `Accepted at logistics carrier Regional Destination Facility`, son escaneos de la empresa de reparto del país de destino, con su nombre sustituido por esas dos palabras: pregunta a la tienda cuál es y si hay un número local. Los intentos de entrega, los avisos y el tiempo que te guardan el paquete en una oficina o punto de recogida son los de esa empresa ([entrega fallida](guide:missed-delivery)).

**Aduanas e IVA en España.** Según la Agencia Tributaria, desde el 1 de julio de 2026 las compras online de hasta 150 € enviadas desde fuera de la UE, como China, pagan un arancel fijo de 3 € por cada categoría de artículos. Desde el 1 de noviembre de 2026 se añade una tasa de tramitación de 2 € por categoría, que se paga junto con el arancel. Lo normal es que la plataforma te cobre las dos cosas al comprar. El IVA va aparte:

- Si la tienda usa la ventanilla única IOSS, el precio ya incluye el IVA.
- Si no, es muy posible que la empresa de transporte no te entregue el paquete hasta que le pagues el IVA, el 21 % del precio, y quizá ciertos gastos de gestión.
- Si el precio no incluía el arancel y la tasa, es posible que la empresa de transporte te los pida, junto con el IVA, antes de entregarte el paquete.
- La Aduana no te reclamará el arancel, salvo que hagas tú mismo los trámites de aduana: se lo exige al declarante que designa la plataforma o el vendedor.
- Si devuelves la compra, el arancel no se reembolsa, salvo que el producto fuera defectuoso o no cumpliera el contrato. El IVA te lo devuelve la tienda (con IOSS); si no, se lo pides a la empresa de transporte, que en la mayoría de casos es quien lo devuelve.

En **Canarias**, **Ceuta** y **Melilla** las compras por internet están sujetas a trámites aduaneros y hace falta una declaración en aduana, que puedes presentar tú mismo, porque allí no se aplica la ventanilla única del IVA. Según la Agencia Tributaria, el arancel de 3 € también se exige en Canarias cuando la mercancía viene de fuera de la UE, pero no en Ceuta ni en Melilla. Más en [paquete retenido en aduanas](guide:customs).

## Paquete de Zecheng parado, no encontrado o de hace más de dos meses

- **`查询不到` / `Not Found`.** El rastreador no conoce el número. O la tienda acaba de crear la etiqueta y los datos aún no han llegado a Zecheng, o falta o sobra una cifra en el `ZCGJ…CN`, o el envío tiene más de dos meses: el rastreador de Zecheng solo muestra paquetes de los últimos dos meses, con un máximo de 20 números por consulta.
- **Parado en `Order information received`.** Solo existen los datos del envío; Zecheng aún no ha escaneado el paquete. Si no cambia en unos días, pregunta a la tienda si ya lo ha enviado.
- **Sin novedades tras el vuelo o en la aduana.** Los vuelos largos y el despacho de importación (`Import customs clearance`) suelen dejar el seguimiento parado varios días. Mira [por qué no se actualiza el seguimiento](guide:tracking-not-updating).
- **Retenido en la aduana española.** La Agencia Tributaria tiene una consulta en línea que te dice qué información tiene la Aduana sobre tu paquete, con el número de envío que te da el portal donde compraste. Si todavía no hay declaración aduanera, solo la empresa de transporte puede informarte. También atiende por chat, cuando hay operadores disponibles, o con cita telefónica, que puedes pedir en el 91 333 5 333 de lunes a viernes, de 9 a 19 horas (hasta las 15 horas en agosto).
- **Perdido, dañado o devuelto.** El contrato de transporte con Zecheng lo tiene la tienda: reclama a la tienda o al marketplace, y ellos reclaman a Zecheng. Según Tu Europa, el vendedor responde de los daños desde que envía el producto hasta que lo recibes. Si no lo recibes en treinta días, o en el plazo que acordasteis, avísale y dale un plazo adicional razonable; si aun así no lo entrega, puedes rescindir el contrato y pedir el reembolso. Mira [entregado pero no recibido](guide:delivered-not-received), [paquete perdido](guide:lost-parcel), [paquete dañado](guide:damaged-parcel) y [devuelto al remitente](guide:returned-to-sender).

## Teléfono y contacto de Zecheng

En la web de Zecheng (`zecwl.com`) y en su rastreador, consultados el 6 de diciembre de 2026:

- **Teléfonos (Shenzhen, China):** `0755-83253009` y `0755-29846435` (`+86 755 8325 3009` o `+86 755 2984 6435` desde España). Su página de contacto no indica horario.
- **Seguimiento en línea:** [api.zecwl.com/index/tracknumber/track](https://api.zecwl.com/index/tracknumber/track), con los envíos de los últimos dos meses y hasta 20 números por consulta, separados por una coma china (`，`) o un salto de línea.
- **Sede:** Shenzhen, provincia de Cantón (Guangdong), China.

Zecheng es el proveedor logístico de la tienda, no tuyo: con una compra online, habla primero con la tienda o el marketplace, que es quien puede reclamarle.

## Seguir un paquete de Zecheng con Peek

- **Un número `ZCGJ…CN`:** pégalo (por ejemplo `ZCGJ4829173605CN`, inventado) en [Peek](/). Peek no atribuye el número a Zecheng solo por su forma: se lo pregunta a Zecheng, y junto a Zecheng International Logistics la línea dice «tiene este paquete» si lo conoce, o «aún no encontrado · Peek seguirá comprobando» si todavía no.
- **Un enlace de Zecheng:** un enlace `api.zecwl.com/index/tracknumber/track?nos=…` elige Zecheng al momento.
- **Otra referencia:** pégala igualmente, porque Peek sigue más de 5.500 transportistas. Para seguir con Zecheng una referencia de 8 a 40 letras y cifras, pulsa «Cambiar» al añadir el paquete (o «Cambiar transportista» en uno ya añadido) y elige Zecheng International Logistics en «Todos los transportistas»; también lo encuentras buscando `择诚国际物流` o `ZHECHENG`.

Peek lee directamente el rastreador de Zecheng y muestra la etapa («Etiqueta creada», «Admitido por el transportista», «En tránsito», «En aduanas» o «Entregado»), cada línea en el inglés de Zecheng, sin repeticiones y de la más reciente a la más antigua, y el país de destino cuando el rastreador lo da (Zecheng lo escribe en chino y Peek lo convierte en país). Zecheng no da fecha prevista de entrega, peso ni la empresa que reparte en destino, así que Peek tampoco. «Abrir la web de Zecheng International Logistics» abre tu envío en el rastreador de Zecheng.

Si Zecheng aún no conoce un número `ZCGJ…CN` y lo añades igualmente, Peek muestra «Probablemente Zecheng International Logistics» y «Esperando el primer escaneo de Zecheng International Logistics», con la nota «Parece de Zecheng International Logistics, pero aún no figura: los remitentes suelen crearlo antes de entregar el paquete.», y sigue preguntando a Zecheng. Pasada una semana, la nota cambia a «Zecheng International Logistics sigue sin tenerlo después de una semana. Comprueba el número con el remitente o elige otro transportista.» y aparece «Elegir otro transportista». Un paquete que ya tienes con Zecheng como transportista muestra en cambio «Esperando a Zecheng International Logistics»; si tras dos días Zecheng sigue sin reconocer el número y ningún servicio de seguimiento lo encuentra, Peek pone «Revisa el número de seguimiento» y avisa: «Tras dos días, el transportista sigue sin reconocer este número. Revísalo, elige otro transportista o elimina el paquete.»

Peek comprueba el paquete como mucho cada 10 minutos mientras lo tienes abierto y cada hora en los demás casos. Tras dos días sin novedades (12 horas si sigue en «Etiqueta creada» o «Admitido por el transportista») lo mira cada hora, y cada 6 horas tras siete días sin novedades en «Etiqueta creada». Si solo responden servicios de seguimiento, lo mira cada hora, y cada 3 horas tras un día sin cambios. Con las notificaciones del paquete desactivadas y sin que nadie haya abierto Peek ni su enlace en una hora, lo comprueba cada 6 horas.

Si un paquete en «Etiqueta creada», «Admitido por el transportista» o «En tránsito» pasa cuatro días sin escaneo nuevo, Peek indica el día del último («Sin novedades desde el lun 12 oct»). Salvo en «Etiqueta creada», añade la nota «Los paquetes suelen quedarse sin novedades en vuelos largos, en la aduana o el fin de semana.», y pasadas tres semanas, «Nada nuevo desde hace más de tres semanas. Si el paquete aún no ha llegado, contacta con el vendedor.» Zecheng no tiene página de ayuda, así que la nota no lleva enlace para pedirle ayuda. En «Etiqueta creada», desde un día después de la etiqueta, Peek dice en cambio «El remitente aún no lo ha entregado a Zecheng International Logistics.»

Puedes elegir avisos de «Cada escaneo», «Pasos importantes» o «Solo la entrega». Peek solo sigue el estado del envío: no puede pagar la aduana, cambiar la entrega ni reclamar a Zecheng o a la tienda por ti.

## Preguntas frecuentes sobre el seguimiento de Zecheng

### ¿Qué empresa usa números de seguimiento ZCGJ…CN?

Los números de 16 caracteres que empiezan por `ZCGJ`, siguen con diez cifras y acaban en `CN` (por ejemplo `ZCGJ4829173605CN`, inventado) son de **Zecheng International Logistics** (深圳市择诚国际物流有限公司), una empresa de logística para el comercio electrónico transfronterizo con sede en Shenzhen (China).

### ¿Por qué el rastreador de Zecheng dice `查询不到` (`Not Found`)?

Porque no encuentra el número. El rastreador solo muestra paquetes de los últimos dos meses, hasta 20 números por consulta. Un envío recién creado también sale como `Not Found` hasta que los datos de la tienda llegan a Zecheng, y lo mismo pasa si falta o sobra una cifra en el `ZCGJ…CN`.

### ¿Qué significa `Order information received` en Zecheng?

Que Zecheng ha recibido los datos del envío que manda la tienda, pero todavía no el paquete. Peek muestra «Etiqueta creada» hasta que un escaneo de recepción confirma que Zecheng lo tiene.

### ¿Quién reparte los paquetes de Zecheng en España?

Una empresa de reparto local, pero ni la web de Zecheng ni su rastreador la nombran ni dan su número de seguimiento. Pregunta a la tienda qué empresa lo entrega y si hay un número local; con él puedes seguirlo también en Peek.

### ¿Cómo contacto con Zecheng International Logistics?

Con una compra online, contacta primero con la tienda o el marketplace. Para hablar directamente con Zecheng, su oficina de Shenzhen da los teléfonos `0755-83253009` y `0755-29846435` (`+86 755 8325 3009` desde España).

:::sources
- [Zecheng International Logistics: 首页 (portada)](http://www.zecwl.com/) – nombre de la empresa, fundación en 2021, más de 200 países y regiones, proveedor logístico de Amazon, Wish, Tophatter, VOVA y Shopify, almacén en Shenzhen, carga aérea y marítima, empresas colaboradoras, teléfono `0755-83253009`
- [Zecheng International Logistics: 关于我们 (sobre la empresa)](http://www.zecwl.com/aboutus.php) – más de 50 empleados, más de 3 sucursales en China continental, vuelos chárter a Estados Unidos, Reino Unido, Canadá, Alemania y Australia desde 2023
- [Zecheng International Logistics: 联系我们 (contacto)](http://www.zecwl.com/contact.php) – teléfono `0755-29846435`
- [Zecheng International Logistics: 国际空运 (carga aérea)](http://www.zecwl.com/course_content.php?id=3) – qué paga el vendedor con DDU y con DDP
- [Zecheng International Logistics: 快件跟踪 (seguimiento)](https://api.zecwl.com/index/tracknumber/track) – envíos de los últimos dos meses, hasta 20 números por consulta, separadores
- [Agencia Tributaria: Envíos por un valor de hasta 150 euros](https://sede.agenciatributaria.gob.es/Sede/aduanas/comercio-electronico-pipe-envios-particulares/compras-internet-envios-particulares/envios-valor-hasta-150-euros.html) – arancel de 3 € desde el 1 de julio de 2026, tasa de tramitación de 2 € desde el 1 de noviembre de 2026, IOSS, IVA del 21 % cobrado por la empresa de transporte, devoluciones
- [Agencia Tributaria: Preguntas frecuentes. Compras por Internet inferiores a 150 euros. Particulares](https://sede.agenciatributaria.gob.es/static_files/Sede/Tema/Aduanas/Comerc_electron_PIPE/compras_internet/info_pag/hasta150euros/faq_particulares.pdf) – trámites aduaneros, declaración y arancel en Canarias, Ceuta y Melilla
- [Agencia Tributaria: Información sobre ¿dónde está mi paquete?](https://sede.agenciatributaria.gob.es/static_files/Sede/Tema/Aduanas/Comerc_electron_PIPE/ayuda/Medios_Info_Paquete.pdf) – consulta por número de envío, transportista cuando no hay declaración, chat, cita y teléfono 91 333 5 333 con su horario
- [Tu Europa: Envío y entrega](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_es.htm) – entrega en treinta días, responsabilidad del vendedor hasta la recepción, plazo adicional y reembolso
- [Universal Parcel Scraper: Zecheng International Logistics](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/zecheng) – formato `ZCGJ`, diez cifras y `CN` sin detección por la forma, enlace del rastreador, referencias de 8 a 40 caracteres, sistema de CTTYEX y sus frases, hora de Pekín, país de destino, datos que el rastreador no da
:::
