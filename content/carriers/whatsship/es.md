---
title: Seguimiento WhatsShip: números WS…DL, estados y contacto
description: Sigue un paquete de WhatsShip con su referencia WS…DL de 21 caracteres: qué significan sus estados, quién reparte, aduana e IVA en España y contacto.
slug: seguimiento-whatsship
published: 2026-12-06
updated: 2026-12-06
---

**WhatsShip** (WhatsShip Logistics Inc.) es una plataforma de logística para el comercio electrónico transfronterizo: envíos exprés internacionales, carga aérea prioritaria y almacenes en el extranjero, para tiendas online y los almacenes logísticos que preparan sus pedidos. Dice trabajar en más de 200 países y muestra el seguimiento en [whatsship.com](https://www.whatsship.com/), con el detalle completo en `57track.com`. Para seguir tu envío, pega su referencia `WS…DL` de 21 caracteres en el recuadro de arriba. Peek consulta directamente el seguimiento de WhatsShip y te avisa de las novedades.

## Número de seguimiento de WhatsShip: cómo es

Las referencias de WhatsShip tienen 21 caracteres: `WS`, 17 cifras y `DL`. Tienes que copiarlos todos: sin el `DL` final o con una cifra de menos, Peek no puede consultar el envío en WhatsShip. Con cifras inventadas:

| Número (inventado) | Qué es |
| --- | --- |
| `WS48291736051428391DL` | `WS`, 17 cifras y `DL`: el formato de WhatsShip. Peek no lo atribuye a WhatsShip solo por su forma: al añadirlo, le pregunta a WhatsShip si lo tiene. |
| `WS4829173605142839DL` | Solo 16 cifras (20 caracteres): le falta una. Revisa el número en el correo de envío. |
| Otra referencia de la tienda | No es una referencia de WhatsShip: Peek solo consulta a WhatsShip con un `WS…DL`. Pégala igualmente (Peek sigue más de 5.500 transportistas) o pide a la tienda la referencia `WS…DL`. |

Espacios y guiones dan igual en Peek.

**Dónde encontrarlo.** Mira el correo de confirmación de envío de la tienda o la página de seguimiento de tu pedido. WhatsShip trabaja para tiendas y almacenes, y en su web nombra como socios e integraciones a Shopify, [YunExpress](carrier:yunexpress), [GOFO](carrier:gofo) y [UniUni](carrier:uniuni). Pega el código `WS…DL`, no un enlace. Si solo tienes el número de pedido, mira [cómo encontrar el número de seguimiento](guide:find-tracking-number) y [los formatos de número de seguimiento](guide:tracking-number-formats).

## Estados de seguimiento de WhatsShip explicados

El seguimiento de WhatsShip mezcla sus propios códigos de etapa (`ORDER_CREATION`, `MAIN_LINE_DEPART`, `CUSTOMS_PROCESSING`…) con líneas en inglés de las empresas que llevan el paquete, a veces sin código. Peek lee las dos cosas así:

| WhatsShip indica | Qué significa para ti | Peek muestra |
| --- | --- | --- |
| `Shipment information received`, `Order information has been received.` | La tienda o su almacén ha registrado el envío; WhatsShip aún no tiene el paquete. | «Etiqueta creada» |
| `Arrived at origin facility`, `Quick Pick-up`, `scanned in Warehouse` | Primer escaneo físico: recogida en origen o llegada al almacén de salida. | «Admitido por el transportista» |
| `Departed from sort facility`, `Shipment is in transit to next facility`, `Operation Center Check-in` | Sale del centro de clasificación o pasa por el centro de operaciones en origen. | «En tránsito» |
| `The country of origin commences customs declaration.`, `Clearence processing completed - Export` | Aduana de exportación en el país de origen, antes del vuelo. No es la aduana de tu país. | «En tránsito» |
| `Arrived at the origin international airport`, `International flight has departed`, `International flight has arrived` | Aeropuerto de salida, vuelo internacional y llegada al país de destino. | «En tránsito» |
| `In clearance processing - Import`, `Start import Customs clearance`, `Customs clearance in progress` | Despacho de importación en el país de destino. | «En aduanas» |
| `Clearance processing completed - Import`, `Customs clearance completed` | Aduana de destino terminada. | «En tránsito» |
| `Delivered to local carrier` | Entregado a la empresa de reparto local del país de destino, **no a ti**. | «En tránsito» |
| `Arrived at sort facility`, `Departed from facility`, `Arrived at GOFO Delivery Station` | Pasa por los centros de la red de destino. | «En tránsito» |
| `Out for Delivery`, `Your shipment is out for delivery` | Sale a reparto. | «En reparto» |
| `Delivery attempt failed`, `Delivery failed` | El repartidor lo intentó y no pudo entregarlo. | «Intento de entrega» |
| `Delivered, Door/Yard.`, `Your shipment has been delivered successfully` | Entregado. | «Entregado» |

Si `Arrived at origin facility` llega después de un escaneo que ya movía el paquete, Peek lo lee como «En tránsito», no como un paso atrás. La línea `Due to the Difference between the Weighing Weight and the Customer's Reporting Weight, Further Processing is Required.` es la comprobación, en el almacén, del peso que declaró el remitente: Peek la muestra en el historial, pero no cambia la etapa.

**Horas.** Algunas líneas de WhatsShip llevan su zona horaria y otras solo la hora local del lugar. Peek pasa las primeras a la zona horaria de tu dispositivo, y lo indica al pie del historial con «Horas en tu zona horaria:» y tu zona; las demás las deja tal cual las escribe WhatsShip.

## Servicios de WhatsShip, reparto en España y aduanas

Según [whatsship.com](https://www.whatsship.com/):

- **Cross-border Express:** líneas directas para vendedores online hacia los mercados de todo el mundo, con despacho rápido y plazos estables.
- **Priority Air Freight:** carga aérea prioritaria con entrega en 3 a 5 días hábiles en todo el mundo, según WhatsShip.
- **Almacenes:** almacenes en el extranjero y preparación de pedidos.
- **Corrección de dirección:** si la tienda la ha activado, WhatsShip coordina contigo por correo electrónico la corrección de la dirección mientras el paquete va de camino.
- **Prueba de entrega:** WhatsShip obtiene de forma automática la prueba de entrega (POD) para las disputas de las tiendas; lo configura el almacén que trabaja con la tienda.

**Quién lo reparte en España.** Las páginas de WhatsShip no dicen qué empresa reparte en España. La línea `Delivered to local carrier` marca el momento en que WhatsShip entrega el paquete a esa empresa local. El seguimiento de whatsship.com puede indicar qué empresa es y su propio número de seguimiento; Peek no los muestra. Si los ves, o si la tienda te los da, añade también ese número en Peek para seguir el último tramo. Los intentos de entrega, los avisos y el tiempo que te guardan el paquete en una oficina o punto de recogida son los de esa empresa ([entrega fallida](guide:missed-delivery)). Fuera de España, el reparto y la aduana son los de tu país.

**Aduanas e IVA en España.** Según la Agencia Tributaria, desde el 1 de julio de 2026 las compras online de hasta 150 € enviadas desde fuera de la UE pagan un **arancel** fijo de 3 € por cada categoría de artículos. Desde el 1 de noviembre de 2026 se suma una **tasa de tramitación** de 2 € por categoría, que se paga junto con el arancel. Lo normal es que la plataforma te los cobre al comprar. El **IVA** va aparte:

- Si la tienda usa la ventanilla única IOSS, el precio que pagaste ya incluye el IVA.
- Si no, es muy posible que la empresa de transporte no te entregue el paquete hasta que le pagues el 21 % del precio de lo que compraste, y quizá ciertos **gastos de gestión** suyos.
- Si el precio no incluía el arancel y la tasa, es posible que la empresa de transporte te los pida junto con el IVA.
- La Aduana no se dirige a ti para cobrar el arancel, salvo que hagas tú mismo los trámites de aduana.
- Si devuelves la compra, el arancel no se reembolsa, salvo que el producto fuera defectuoso o no se ajustara al contrato. El IVA te lo devuelve la tienda si usó IOSS; si no, pídeselo a la empresa de transporte, que en la mayoría de los casos es quien lo devuelve.

En **Canarias**, **Ceuta** y **Melilla** no se aplica la ventanilla única IOSS: las compras por internet pasan trámites aduaneros y hace falta una declaración en aduana, que puedes presentar tú mismo. El arancel de 3 € se exige también en Canarias para mercancía de fuera de la UE, pero no en Ceuta ni en Melilla. Más en [paquete retenido en aduanas](guide:customs).

## Paquete de WhatsShip parado, no encontrado o con la dirección mal

- **No encontrado.** Si WhatsShip no conoce el número (su servicio responde `Tracking number not exist!`), revisa los 21 caracteres: `WS`, 17 cifras y `DL`. Si la tienda acaba de crear la etiqueta, puede que los datos aún no hayan llegado a WhatsShip.
- **Parado en `Shipment information received`.** Solo existen los datos del envío. Si no cambia en unos días, pregunta a la tienda si ya lo ha enviado.
- **Sin novedades tras el vuelo o en la aduana.** Los vuelos largos, el despacho de importación y la entrega a la empresa local suelen dejar el seguimiento parado varios días. Mira [por qué no se actualiza el seguimiento](guide:tracking-not-updating).
- **Retenido en la aduana española.** En la web de la Agencia Tributaria puedes consultar qué sabe la Aduana de tu paquete con el número de envío que te dio el portal donde compraste. Si todavía no hay declaración aduanera, la Agencia Tributaria no tiene información y solo la empresa de transporte puede darte noticias. Para comercio electrónico atiende también por chat o llamada inmediata, siempre que haya operadores disponibles en ese momento, o con una cita telefónica en la que te llama un experto. La cita se pide en su web o en el 91 333 5 333, de lunes a viernes de 9 a 19 horas (hasta las 15 horas en agosto).
- **Dirección mal.** Mira tu correo, también la carpeta de spam, por si la tienda activó la corrección de dirección de WhatsShip. Si no te llega nada, escribe enseguida a la tienda para que ella o su almacén pidan el cambio.
- **Entregado pero no lo tienes, perdido, dañado o devuelto.** Habla con la tienda: según Tu Europa, el vendedor responde de los daños desde que envía el producto hasta que lo recibes. Si no lo recibes en treinta días, o en el plazo que acordasteis, pídele que lo entregue en un plazo adicional razonable; si aun así no llega, puedes rescindir el contrato y pedir el reembolso. Mira [entregado pero no recibido](guide:delivered-not-received), [paquete perdido](guide:lost-parcel), [paquete dañado](guide:damaged-parcel) y [devuelto al remitente](guide:returned-to-sender).
- **SMS que piden pagar.** Desconfía de mensajes que no esperabas y que piden dinero o datos para liberar un paquete: mira [mensajes falsos de entrega](guide:delivery-scam-texts).

## Contacto de WhatsShip

En [whatsship.com](https://www.whatsship.com/), consultado el 6 de diciembre de 2026:

- **Correo:** el pie de la página enlaza `tracking@57track.com`. La web ofrece también «Contact Sales», para empresas. No da teléfono ni página de contacto para destinatarios.
- **Seguimiento:** el buscador de whatsship.com, con el detalle completo en `57track.com`.

WhatsShip trabaja con tiendas, no con destinatarios: con una compra online, habla primero con la tienda o el marketplace donde compraste.

## Seguir un paquete de WhatsShip con Peek

- **Un número `WS…DL`:** pégalo (por ejemplo `WS48291736051428391DL`, inventado) en [Peek](/). Peek no atribuye el número a WhatsShip solo por su forma: muestra «Comprobando servicios de seguimiento…» mientras se lo pregunta. Si WhatsShip lo conoce, la línea muestra WhatsShip con «tiene este paquete»; si todavía no, indica «aún no encontrado · Peek seguirá comprobando». Para dejarlo ya con WhatsShip, pulsa «Cambiar» al añadirlo (o «Cambiar transportista» en uno ya añadido) y elige WhatsShip en «Encaja con este número»; también lo encuentras buscando `Whats Ship`.
- **Otra referencia:** pégala igualmente, porque Peek sigue más de 5.500 transportistas, pero WhatsShip solo responde a referencias `WS…DL`.

Peek lee directamente el seguimiento de WhatsShip y muestra la etapa («Etiqueta creada», «Admitido por el transportista», «En tránsito», «En aduanas», «En reparto», «Intento de entrega» o «Entregado»), hasta 100 escaneos sin repeticiones, del más reciente al más antiguo, con ciudad, provincia y país cuando WhatsShip los da, y el país de destino. Quita de las líneas el texto de atención al cliente que añade GOFO. WhatsShip no da fecha prevista de entrega, así que Peek tampoco. «Abrir la web de WhatsShip» abre el seguimiento de whatsship.com.

Si WhatsShip aún no conoce un número `WS…DL` y lo añades igualmente, Peek muestra «Probablemente WhatsShip» y «Esperando el primer escaneo de WhatsShip», con la nota «Parece de WhatsShip, pero aún no figura: los remitentes suelen crearlo antes de entregar el paquete.», y sigue preguntando a WhatsShip. Pasada una semana, la nota cambia a «WhatsShip sigue sin tenerlo después de una semana. Comprueba el número con el remitente o elige otro transportista.» y aparece «Elegir otro transportista». Un paquete que ya tienes con WhatsShip como transportista muestra en cambio «Esperando a WhatsShip»; si tras dos días WhatsShip sigue sin reconocer el número, Peek pone «Revisa el número de seguimiento» y avisa: «Tras dos días, el transportista sigue sin reconocer este número. Revísalo, elige otro transportista o elimina el paquete.»

Peek comprueba el paquete como mucho cada 10 minutos mientras lo tienes abierto, y cada hora en los demás casos. El día que sale a reparto, si lo tienes abierto o con un aviso activado, lo mira cada 2 minutos desde las 6:00, hora local del transportista. Tras dos días sin novedades (12 horas si sigue en «Etiqueta creada» o «Admitido por el transportista») lo mira cada hora, y cada 6 horas tras siete días sin novedades en «Etiqueta creada». Si solo responden servicios de seguimiento, lo mira cada hora, cada 3 horas tras un día sin cambios y cada 15 minutos el día del reparto. Con las notificaciones del paquete desactivadas y sin que nadie haya abierto Peek ni su enlace en una hora, lo comprueba cada 6 horas, también en reparto.

Si un paquete en «Etiqueta creada», «Admitido por el transportista» o «En tránsito» pasa cuatro días sin escaneo nuevo, Peek indica el día del último («Sin novedades desde el lun 12 oct»). Salvo en «Etiqueta creada», añade la nota «Los paquetes suelen quedarse sin novedades en vuelos largos, en la aduana o el fin de semana.», y pasadas tres semanas, «Nada nuevo desde hace más de tres semanas. Si el paquete aún no ha llegado, contacta con el vendedor.» Peek no tiene página de ayuda de WhatsShip, así que la nota no lleva enlace para pedirle ayuda. En «Etiqueta creada», desde un día después de la etiqueta, Peek dice en cambio «El remitente aún no lo ha entregado a WhatsShip.»

Puedes elegir avisos de «Cada escaneo», «Pasos importantes» o «Solo la entrega». Peek solo sigue el estado del envío: no puede corregir la dirección, descargar la prueba de entrega ni escribir a la tienda o a WhatsShip por ti.

## Preguntas frecuentes sobre el seguimiento de WhatsShip

### ¿Cómo es un número de seguimiento de WhatsShip?

Tiene 21 caracteres: `WS`, 17 cifras y `DL` (por ejemplo `WS48291736051428391DL`, inventado). Copia los 21, también el `DL` final.

### ¿Por qué el seguimiento de WhatsShip menciona 57track.com, YunExpress, GOFO o UniUni?

WhatsShip remite a `57track.com` para ver el detalle completo del seguimiento, y en su web nombra a Shopify, YunExpress, GOFO y UniUni entre sus socios e integraciones. Algunas líneas del historial son de esas empresas, como `Arrived at GOFO Delivery Station`.

### ¿`Delivered to local carrier` quiere decir que me han entregado el paquete?

No. Quiere decir que WhatsShip ha entregado el paquete a la empresa que reparte en tu país. Peek lo deja en «En tránsito» hasta que llega un `Delivered`.

### ¿Cómo corrijo la dirección de un envío de WhatsShip?

Si la tienda activó la corrección de dirección de WhatsShip, te llega un correo para hacerlo: mira también la carpeta de spam. Si no, escribe enseguida a la tienda para que ella o su almacén pidan el cambio.

### ¿Cuánto tarda un envío de WhatsShip?

WhatsShip anuncia de 3 a 5 días hábiles en todo el mundo para su carga aérea prioritaria (Priority Air Freight). Con sus otras líneas, el plazo depende del método de envío que eligió la tienda, del país de destino y de la aduana.

:::sources
- [WhatsShip: Global Logistics Solutions](https://www.whatsship.com/) – WhatsShip Logistics Inc., más de 200 países, Cross-border Express, Priority Air Freight en 3 a 5 días hábiles, almacenes, corrección de dirección por correo si la tienda la activa, prueba de entrega para disputas, detalle en `57track.com`, socios Shopify, YunExpress, GOFO y UniUni, correo del pie de página
- [Agencia Tributaria: Envíos por un valor de hasta 150 euros](https://sede.agenciatributaria.gob.es/Sede/aduanas/comercio-electronico-pipe-envios-particulares/compras-internet-envios-particulares/envios-valor-hasta-150-euros.html) – arancel de 3 € desde el 1 de julio de 2026, tasa de tramitación de 2 € desde el 1 de noviembre de 2026, IOSS, IVA del 21 % y gastos de gestión de la empresa de transporte, devoluciones
- [Agencia Tributaria: Preguntas frecuentes. Compras por Internet inferiores a 150 euros. Particulares](https://sede.agenciatributaria.gob.es/static_files/Sede/Tema/Aduanas/Comerc_electron_PIPE/compras_internet/info_pag/hasta150euros/faq_particulares.pdf) – trámites aduaneros, declaración y arancel en Canarias, Ceuta y Melilla
- [Agencia Tributaria: Información sobre ¿dónde está mi paquete?](https://sede.agenciatributaria.gob.es/static_files/Sede/Tema/Aduanas/Comerc_electron_PIPE/ayuda/Medios_Info_Paquete.pdf) – consulta por número de envío, empresa de transporte sin declaración, chat, cita y teléfono 91 333 5 333 con su horario
- [Tu Europa: Envío y entrega](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_es.htm) – entrega en treinta días, responsabilidad del vendedor hasta la recepción, plazo adicional y reembolso
- [Universal Parcel Scraper: WhatsShip](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/whatsship) – formato `WS`, 17 cifras y `DL` sin detección por la forma, seguimiento de `57track.com`, códigos y frases con sus etapas, regla de `FIRST_MILE_ARRIVE`, comprobación de peso, horas con y sin zona, hasta 100 escaneos, texto de GOFO, empresa local y su número sin guardar
:::
