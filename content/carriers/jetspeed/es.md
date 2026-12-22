---
title: Seguimiento JETSPEED: números JSD, estados y entrega
description: Sigue un paquete de JETSPEED (捷速达) desde China: formato JSD, qué significan sus estados en inglés, aduana e IVA en España, entregas previstas y contacto.
slug: seguimiento-jetspeed
published: 2026-12-05
updated: 2026-12-05
---

JETSPEED (捷速达国际快运有限公司, Jetspeed Express) es una empresa china de transporte internacional fundada en 2012. Mueve paquetes de comercio electrónico transfronterizo, mensajería internacional, carga aérea y marítima y envíos entre China continental y Hong Kong, con centros en Shenzhen y Shanghái. Para seguir tu envío, pega su número `JSD` de 15 caracteres en el recuadro de arriba o búscalo en [la página de seguimiento de JETSPEED](https://www.jetspeed-express.com/cms/c/orders), que está en chino, aunque su menú de idioma ofrece el español. Peek te enseña el historial en tu zona horaria y separa los escaneos reales de los pasos que JETSPEED escribe por adelantado.

## Número de seguimiento de JETSPEED: cómo es

Los números que Peek reconoce como de JETSPEED empiezan por `JSD` y siguen con doce cifras: 15 caracteres en total. Con cifras inventadas:

| Número (inventado) | Qué es |
| --- | --- |
| `JSD482917360514` | `JSD` y doce cifras: el formato habitual de JETSPEED. Peek reconoce JETSPEED al momento. |
| `JSD48291736051` | Solo once cifras después de `JSD`: le falta una. Revisa el número. |
| Otra referencia del remitente | De 6 a 40 letras y cifras: Peek no la asocia a JETSPEED por su forma, pero puedes elegir JETSPEED a mano (más abajo). |

Espacios, guiones y minúsculas dan igual en Peek. En la web de JETSPEED puedes consultar varios números a la vez separándolos con punto y coma (`;`).

**Dónde encontrarlo.** Según [la página de seguimiento de JETSPEED](https://www.jetspeed-express.com/cms/c/orders), el número de envío suele aparecer en el justificante de envío, en el aviso de expedición o en el detalle del pedido de la tienda online. Si la tienda aún no te lo ha dado, mira [cómo encontrar el número de seguimiento](guide:find-tracking-number) y [los formatos de número de seguimiento](guide:tracking-number-formats).

## Estados de seguimiento de JETSPEED explicados

El rastreador de JETSPEED muestra líneas en inglés, de la más reciente a la más antigua. Según la ruta, usa uno de dos estilos: frases completas con el código del país de destino, o frases cortas con el centro de origen o el país entre corchetes. Peek lee los dos:

| JETSPEED indica | Qué significa para ti | Peek muestra |
| --- | --- | --- |
| `Order information received by the carrier.` | El remitente ha enviado los datos del pedido; JETSPEED aún no ha escaneado el paquete. | «Etiqueta creada» |
| `[Example Hub] The order information has been sent` | El mismo aviso previo en las rutas con corchetes. | «Etiqueta creada» |
| `Consignment received at the local warehouse in …` | Primer escaneo físico: el paquete entra en un almacén de la red de JETSPEED. | «Admitido por el transportista» |
| `[Example Hub] Consignment received at transit point` | Primer escaneo físico en el centro de origen que nombran los corchetes. | «Admitido por el transportista» |
| `Export customs/release [Example]` | Despacho de exportación en origen, antes de salir de China. No es la aduana española. | «En tránsito» |
| `Shipment is ready for transfer to the departure airport.`, `Shipment arrived at the departure airport cargo facility.`, `Shipment handed over to the air carrier at the departure airport.` | Preparado para ir al aeropuerto de salida, en su terminal de carga y entregado a la aerolínea. | «En tránsito» |
| `Shipment departed the origin airport; international line-haul transit is in progress.` | Ha salido el vuelo internacional (`Departure international airport` o `In air transportation` en las rutas con corchetes). | «En tránsito» |
| `Shipment arrived at FR Airport`, `Shipment arrived at UNITED KINGDOM Airport` | Ha aterrizado en el país de destino, que la línea nombra por su código o por su nombre (`Arrive at airport [Example]` en las rutas con corchetes). | «En tránsito» |
| `During the panel removal process` | En el aeropuerto de destino están bajando la carga aérea de su palé. | «En tránsito» |
| `The panel has been removed and is awaiting customs inspection.` | Ya fuera del palé, espera la inspección de la aduana de importación. | «En aduanas» |
| `Customs clearance is in progress`, `Inspection documents are being submitted`, `The customs clearance is in good condition` | El despacho de importación está en marcha en el país de destino. | «En aduanas» |
| `Customs clearance pending: required paperwork not received.`, `Import clearance failed: insufficient documentation submitted.`, `Customs clearance failed: incomplete documentation provided.`, `Customs clearance delayed: incomplete shipping documents.` | La aduana espera documentos que no ha recibido, o ha parado el despacho por falta de ellos. El paquete sigue retenido en aduana, no devuelto. | «En aduanas» |
| `Clearance in the destination country has been completed` | Despacho de importación terminado. | «En tránsito» |
| `Shipment arrived at the FR destination processing facility.`, `Arrival processing is in progress.`, `Destination processing completed.` | Recibido y tramitado en el centro de destino (algunas líneas nombran también a un socio antes del país). | «En tránsito» |
| `Shipment transferred to the carrier.` | Entregado a la empresa que lo reparte en el país de destino. | «En tránsito» |
| `Shipment arrived at the local warehouse; inbound processing is in progress.`, `Shipment entered the local delivery network.` | En el almacén y la red de esa empresa de reparto. | «En tránsito» |
| `Arrived at [France] warehouse, sorting in progress`, `Arrived at the delivery station …` | Clasificado en el almacén del país de destino o en la delegación de reparto. | «En tránsito» |
| `Delivery has been scheduled with the carrier.` | El reparto está programado con la empresa local; el repartidor aún no ha salido. | «En tránsito» |
| `… Out for Delivery` | La ronda de reparto que figura en la ruta de JETSPEED. | paso escrito por adelantado, no escaneo |
| `…,Delivered …` | La entrega que figura en la ruta de JETSPEED. | paso escrito por adelantado, no escaneo |

**Horas.** JETSPEED escribe todas las horas sin huso horario, en hora de China (Shenzhen, UTC+8), también las de los escaneos en destino. En invierno son 7 horas más que en Madrid. Peek las lee en hora de China y te las muestra en la zona horaria de tu dispositivo.

**Pasos escritos por adelantado.** El rastreador de JETSPEED puede listar pasos con una fecha posterior al momento en que lo consultas. Además, Peek no cuenta como escaneos las líneas de reparto (`Out for Delivery`) ni de entrega (`Delivered`) de JETSPEED: las trata como pasos escritos según la ruta prevista, aunque su fecha ya haya pasado. Tu paquete conserva el estado de su último escaneo real, y esos pasos quedan plegados al principio del historial (más abajo).

## Plazos, reparto en España y aduanas

La [página de servicios de JETSPEED](https://www.jetspeed-express.com/cms/c/services) da plazos orientativos de **2 a 7 días laborables** para la mensajería internacional, **3 a 8 días** para la carga aérea, **el mismo día o el siguiente** entre el delta del río de las Perlas y Hong Kong, y según el calendario de cada ruta para el transporte marítimo. Por lo general cuentan desde que el paquete entra en el almacén y queda registrada su recogida, y no incluyen festivos del país de destino, inspecciones en frontera ni esperas que dependan del destinatario.

**Quién lo reparte en España.** JETSPEED trabaja con una red de agentes en el Sudeste Asiático, Oriente Medio, Europa y América, que se encargan del despacho en destino, la recogida en puerto o aeropuerto y la coordinación del reparto final. Su página de empresa sitúa en Europa los puntos RTM y HAM (Róterdam y Hamburgo) para despacho y reparto, pero ni su web ni su rastreador dicen qué empresa reparte en España ni dan un número de seguimiento local. Desde `Shipment transferred to the carrier.`, el paquete está en manos de esa empresa: pregunta a la tienda cuál es y si hay un número local. Los intentos de entrega, los avisos y el tiempo que te guardan el paquete en una oficina o punto de recogida son los de esa empresa ([entrega fallida](guide:missed-delivery)).

**Aduanas e IVA en España.** Según la Agencia Tributaria, desde el 1 de julio de 2026 las compras online de hasta 150 € enviadas desde fuera de la UE, como China, pagan un arancel fijo de 3 € por cada categoría de artículos. Desde el 1 de noviembre de 2026 se suma una tasa de tramitación de 2 € por categoría, que se paga junto con el arancel. Lo normal es que la plataforma te cobre los dos al comprar. Aparte va el IVA:

- Si la tienda usa la ventanilla única IOSS, el IVA ya va en el precio.
- Si no, es muy posible que la empresa de transporte no te entregue el paquete hasta que le pagues el IVA, el 21 % del precio, y quizá ciertos gastos de gestión. Si la tienda no cobró el arancel y la tasa, puede pedírtelos también.
- La Aduana no te reclamará el arancel: se lo exige al declarante que designa la tienda o la plataforma.
- Si devuelves la compra, el arancel no se reembolsa, salvo que el producto fuera defectuoso o no cumpliera el contrato. El IVA te lo devuelve la tienda (con IOSS) o, si no, normalmente la empresa de transporte.

Según la Comisión Europea, en **Canarias** se aplican las normas aduaneras de la UE pero no las de IVA, y **Ceuta** y **Melilla** quedan fuera de ambas. Más en [paquete retenido en aduanas](guide:customs).

## Paquete de JETSPEED parado, no encontrado o sin llegar

- **No aparece en el rastreador.** Si JETSPEED no tiene el número, su web muestra `未查询到对应订单，请确认您输入的单号无误。` («No se ha encontrado el pedido; comprueba el número que has escrito»). Revisa las doce cifras después de `JSD`. Si acabas de comprar, espera uno o dos días a que la tienda entregue el paquete a JETSPEED; si tras dos días sigue sin aparecer, pide a la tienda que confirme el número.
- **Parado en `Order information received by the carrier.` o `[…] The order information has been sent`.** Solo existen los datos del pedido: nadie ha escaneado todavía el paquete en un almacén de JETSPEED. Si no cambia en unos días, pregunta a la tienda si ya lo ha enviado.
- **Varios días sin novedades.** Es normal durante el vuelo internacional, al bajar la carga del palé (`During the panel removal process`) o durante el despacho de importación. JETSPEED avisa de que las inspecciones en frontera y los festivos pueden retrasar un poco sus actualizaciones. Mira [por qué no se actualiza el seguimiento](guide:tracking-not-updating) y [seguimiento de paquetes desde China](guide:tracking-from-china).
- **Retenido por falta de documentos.** `Customs clearance pending: required paperwork not received.` e `Import clearance failed: insufficient documentation submitted.` significan que la aduana espera papeles. Según JETSPEED, quien envía suele tener que aportar la factura comercial, la lista de bultos y la autorización para el despacho: avisa a la tienda para que los envíe.
- **JETSPEED pone `Delivered`, pero no tienes el paquete.** Peek no cuenta esa línea como escaneo. Revisa el buzón, pregunta a los vecinos y en la conserjería, y pide a la tienda el nombre de la empresa de reparto y su número de seguimiento.
- **Perdido, dañado o devuelto.** La tienda es cliente de JETSPEED, así que reclama a la tienda o al marketplace, y ellos reclaman al transportista. Según Tu Europa, el vendedor responde de los daños desde que envía el producto hasta que lo recibes, y debe entregarlo en 30 días salvo que acordarais otro plazo; si no llega, avísale y dale un plazo adicional razonable, y si sigue sin entregarlo puedes anular la compra y pedir el reembolso. Mira [entregado pero no recibido](guide:delivered-not-received), [paquete perdido](guide:lost-parcel), [paquete dañado](guide:damaged-parcel) y [devuelto al remitente](guide:returned-to-sender).

## Teléfono y atención al cliente de JETSPEED

En la [página de contacto de JETSPEED](https://www.jetspeed-express.com/cms/c/contactus), consultada el 5 de diciembre de 2026:

- **Teléfono:** `（852）26681868` (`+852 2668 1868` desde España), de lunes a sábado de 09:00 a 18:00. La página no indica el huso horario.
- **Correo:** `jetspeed-express@126.com`, para consultas sobre servicios y documentación. El formulario de la web solo abre tu programa de correo con un mensaje para esa dirección. JETSPEED dice que lo que recibe en días laborables de 09:00 a 18:00 suele contestarlo ese mismo día o el siguiente día laborable.
- **Centros:** Shenzhen (consolidación, clasificación y exportación; de lunes a sábado de 09:00 a 18:00) y Shanghái (de lunes a viernes de 09:00 a 18:00), más agentes en el extranjero que atienden en días laborables locales.
- **Seguimiento en línea:** [jetspeed-express.com/cms/c/orders](https://www.jetspeed-express.com/cms/c/orders), las 24 horas.

La propia JETSPEED dice que para ver el seguimiento no hace falta llamar ni escribir. Su web está pensada para las empresas que envían, no para quien recibe el paquete: con una compra online, habla primero con la tienda o el marketplace. JETSPEED explica que un responsable revisa cada envío con incidencias y da noticias en un día laborable.

## Seguir un paquete de JETSPEED con Peek

- **Un número `JSD`:** pega tus 15 caracteres (por ejemplo `JSD482917360514`, inventado) en [Peek](/), que reconoce JETSPEED al momento con «Transportista detectado».
- **Un enlace de JETSPEED:** un enlace `jetspeed-express.com/search_kuai_di/search/orderid/…` también elige JETSPEED, sea cual sea el formato de la referencia.
- **Otra referencia:** pégala igualmente, porque Peek sigue más de 5.500 transportistas. Para seguir con JETSPEED una referencia de 6 a 40 letras y cifras, pulsa «Cambiar» al añadir el paquete (o «Cambiar transportista» en uno ya añadido) y elige JETSPEED en «Todos los transportistas»; también lo encuentras buscando `Jetspeed Express` o `捷速达`.

Peek lee directamente el rastreador de JETSPEED y muestra la etapa («Etiqueta creada», «Admitido por el transportista», «En tránsito» o «En aduanas»), cada línea en el inglés de JETSPEED, el lugar que nombra la línea o sus corchetes y el país de destino cuando lo indica la línea del centro de destino. Lee las horas en hora de China y te las muestra en tu zona horaria. JETSPEED no da fecha prevista de entrega, así que Peek tampoco. Peek no pasa el paquete a la empresa de reparto local por su cuenta, porque el rastreador no da su número: si la tienda te lo da, añádelo como otro paquete.

Cuando JETSPEED lista pasos con fecha futura en su reloj, Peek los retiene hasta su hora. Al principio del historial aparece «Otras webs pueden mostrar más pasos, pero solo son previsiones.» y, al pulsar «Verlos», cada paso en gris con su día («Previsto para lun 12 oct»), sin cambiar la etapa ni enviar avisos. En cuanto JETSPEED lista una línea de reparto o de entrega, la nota pasa a «La web de JETSPEED muestra todo el recorrido por adelantado, entrega incluida. Esos pasos no son escaneos reales.» y las que ya pasaron su hora salen como «Escrito por adelantado para …». Si es un `Delivered` y ningún escaneo dice que el paquete ha llegado, Peek pone bajo el estado: «JETSPEED muestra estimaciones, no escaneos reales. Si tienes alguna pregunta, contacta con el vendedor o con JETSPEED.»

Mientras JETSPEED no tenga tu número, Peek muestra «Esperando a JETSPEED» y sigue mirando. Si tras dos días JETSPEED sigue sin conocerlo y ningún servicio de seguimiento lo encuentra, Peek lo indica y añade que un paquete del extranjero puede tardar días en aparecer.

Peek comprueba el paquete como mucho cada 10 minutos mientras lo tienes abierto y cada hora en los demás casos. Tras dos días sin novedades (12 horas si sigue en «Etiqueta creada» o «Admitido por el transportista») lo mira cada hora, y cada 6 horas tras siete días sin novedades en «Etiqueta creada». Si solo responden servicios de seguimiento, lo mira cada hora, y cada 3 horas tras un día sin cambios. Con las notificaciones del paquete desactivadas y sin que nadie haya abierto Peek ni su enlace en una hora, lo comprueba cada 6 horas.

Si un paquete en «Etiqueta creada», «Admitido por el transportista» o «En tránsito» pasa cuatro días sin escaneo nuevo, Peek indica el día del último («Sin novedades desde el lun 12 oct»). Salvo en «Etiqueta creada», añade la nota «Los paquetes suelen quedarse sin novedades en vuelos largos, en la aduana o el fin de semana.» y el enlace «Pide ayuda a JETSPEED», que abre su página de contacto. Pasadas tres semanas, la nota dice «Nada nuevo desde hace más de tres semanas. Si el paquete aún no ha llegado, contacta con el vendedor.» En «Etiqueta creada», desde un día después de la etiqueta, Peek dice en cambio «El remitente aún no lo ha entregado a JETSPEED.» «Abrir la web de JETSPEED» abre tu envío en el rastreador de JETSPEED.

Puedes elegir avisos de «Cada escaneo», «Pasos importantes» o «Solo la entrega». Peek solo sigue el estado del envío: no puede contactar con JETSPEED ni con la tienda por ti.

## Preguntas frecuentes sobre el seguimiento de JETSPEED

### ¿Qué es JETSPEED (捷速达国际快运)?

JETSPEED (捷速达国际快运有限公司, Jetspeed Express) es una empresa china de transporte internacional fundada en 2012. Empezó con envíos urgentes entre el sur de China y Hong Kong y hoy ofrece mensajería internacional, carga aérea y marítima, transporte China–Hong Kong y logística para vendedores de comercio electrónico transfronterizo. Sus números habituales tienen 15 caracteres: `JSD` y doce cifras.

### ¿Por qué JETSPEED no encuentra mi número JSD?

La web de JETSPEED responde `未查询到对应订单，请确认您输入的单号无误。` cuando el número aún no está en su sistema o tiene una errata. Comprueba que hay exactamente doce cifras después de `JSD` y, si tras dos días sigue sin aparecer, pregunta a la tienda.

### ¿Quién reparte los paquetes de JETSPEED en España?

Una empresa de reparto local con la que trabaja la red de agentes de JETSPEED en Europa, pero ni su web ni su rastreador la nombran ni dan su número de seguimiento. Pregunta a la tienda qué empresa lo entrega y si hay un número local; con él puedes seguirlo también en Peek.

### ¿Qué hago si JETSPEED pone `Delivered` y no tengo el paquete?

Peek trata las líneas de reparto y de entrega de JETSPEED como pasos escritos por adelantado, no como escaneos, así que esas líneas no bastan para saber si se ha entregado. Si no ha llegado nada, pide a la tienda el nombre de la empresa de reparto y su número de seguimiento, y reclama a la tienda si el paquete no aparece.

### ¿Cómo contacto con JETSPEED?

Con una compra online, contacta primero con la tienda o el marketplace. La página de contacto de JETSPEED da el teléfono `（852）26681868` (`+852 2668 1868`, de lunes a sábado de 09:00 a 18:00) y el correo `jetspeed-express@126.com`.

:::sources
- [JETSPEED: 首页 (portada)](https://www.jetspeed-express.com/) – nombre de la empresa, fundación en 2012, mensajería, carga aérea y marítima, transporte China–Hong Kong, consulta de varios números con `;`
- [JETSPEED: 关于捷速达 (sobre la empresa)](https://www.jetspeed-express.com/cms/c/aboutus) – historia desde 2012, clientes vendedores de comercio electrónico, red de agentes en Europa (RTM/HAM), incidencias revisadas en un día laborable
- [JETSPEED: 运营项目 (servicios)](https://www.jetspeed-express.com/cms/c/services) – plazos orientativos (2 a 7 días laborables, 3 a 8 días, mismo día o siguiente), desde cuándo cuentan y qué excluyen, documentos de despacho, consulta con `;`
- [JETSPEED: 订单查询 (seguimiento)](https://www.jetspeed-express.com/cms/c/orders) – página de seguimiento, formato `JSD` y doce cifras, dónde está el número, retrasos por inspecciones o festivos
- [JETSPEED: 联系我们 (contacto)](https://www.jetspeed-express.com/cms/c/contactus) – teléfono `（852）26681868`, horario, correo, formulario, plazo de respuesta, centros de Shenzhen y Shanghái, agentes en el extranjero, seguimiento sin contactar
- [Agencia Tributaria: Envíos por un valor de hasta 150 euros](https://sede.agenciatributaria.gob.es/Sede/aduanas/comercio-electronico-pipe-envios-particulares/compras-internet-envios-particulares/envios-valor-hasta-150-euros.html) – arancel de 3 € desde el 1 de julio de 2026, tasa de tramitación de 2 € desde el 1 de noviembre de 2026, IOSS, IVA del 21 % cobrado por la empresa de transporte, devoluciones
- [Comisión Europea: Territorial scope](https://taxation-customs.ec.europa.eu/taxation/vat/vat-directive/how-does-vat-work/territorial-scope_en) – normas aduaneras y de IVA en Canarias, Ceuta y Melilla
- [Tu Europa: Envío y entrega](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_es.htm) – entrega en 30 días, responsabilidad del vendedor hasta la recepción, anulación por retraso
- [Universal Parcel Scraper: JETSPEED](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/jetspeed) – detección `JSD` y doce cifras, enlaces, frases en inglés y sus etapas, hora de China, reparto y entrega escritos por adelantado, pasos con fecha futura, aviso de número no encontrado y lugares
:::
