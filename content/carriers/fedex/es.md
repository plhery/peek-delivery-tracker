---
title: FedEx seguimiento: número, estados del envío y aduanas
description: Seguimiento de FedEx en España: número de 12, 15 o 20 cifras, qué significan «Delivery exception» y los escaneos en inglés, aduanas y cómo reclamar al vendedor.
slug: fedex-seguimiento
published: 2026-10-13
updated: 2026-11-27
---

Sigue un paquete de FedEx pegando tu número de seguimiento o un enlace de fedex.com en la casilla de arriba, o consúltalo directamente en fedex.com. Aquí puedes ver qué significa cada estado en inglés, qué hacer ante una entrega fallida o retención en aduanas y qué derechos tienes si el pedido se retrasa o se pierde.

## Número de seguimiento de FedEx: dónde está y cuántas cifras tiene

Míralo en el correo de envío de la tienda o en la página de tu pedido. Un enlace de seguimiento de fedex.com también lo lleva, detrás de `trknbr=` o `tracknumbers=`. ¿Sigues sin él? Lee [cómo localizar un paquete sin número de seguimiento](guide:find-tracking-number).

| Número (inventado) | Qué es |
| --- | --- |
| `123456789012` | 12 cifras: un número de seguimiento de FedEx. La última cifra es un dígito de control calculado con las 11 anteriores. |
| `123456789012343` | 15 cifras: otra forma de número de FedEx. Si empieza por 8880, Peek lo reconoce como un número de J&T Express Brazil, y si empieza por 30000, 31000 o 36000, propone Andreani. |
| `61290000000000000014` | 20 cifras que empiezan por `6129` o `7489`: FedEx Ground Economy (antes SmartPost), en Estados Unidos. |

Las 12 cifras también las usan [MRW](carrier:mrw), [Mondial Relay](carrier:mondial-relay) y varias empresas europeas y asiáticas; las 15, DPD France, BRT y Yunda Express. Si fedex.com no encuentra el número, comprueba qué empresa nombra el correo de la tienda. Un número que empieza por `1Z` es de [UPS](carrier:ups), y los números de 10 cifras de [DHL Express](carrier:dhl-express) tampoco son de FedEx.

## Estados del seguimiento de FedEx: qué significa «Delivery exception»

Peek lee los escaneos de FedEx en inglés, tal como los escribe FedEx, y encima muestra el estado en español. Estos son los principales, más o menos en el orden en que los encuentra un paquete:

| FedEx escribe | Peek muestra | Qué significa para ti |
| --- | --- | --- |
| `Shipment information sent to FedEx` | Etiqueta creada | El remitente ha enviado a FedEx los datos del envío. |
| `Picked up`, `Tendered at FedEx location` | Admitido por el transportista | FedEx ya lo tiene: lo recogió un mensajero o el remitente lo entregó en un centro de FedEx. |
| `Arrived at FedEx location`, `Departed FedEx location`, `At local FedEx facility`, `On the way` | En tránsito | Avanza por la red de FedEx. |
| `Clearance in progress`, `Clearance delay` | En aduanas | Está pasando la aduana (más abajo). |
| `International shipment release - Import` | En tránsito | La aduana lo ha liberado en el país de destino. |
| `On FedEx vehicle for delivery` | En reparto | Está en la furgoneta de reparto. |
| `Delivery exception`, `Customer not available or business closed` | Intento de entrega | La entrega no se pudo hacer. |
| `Ready for pickup` | Listo para recoger | Te espera en un punto de recogida. |
| `Delivered` | Entregado | Está entregado. |
| `Shipment exception` | Requiere atención | FedEx informa de un problema con el envío. |
| `Returning to shipper` | Devuelto al remitente | Vuelve al remitente. |

Cuando FedEx marca un paquete como retrasado, Peek muestra «Requiere atención», salvo si el último escaneo es `Package received after FedEx cutoff`: FedEx lo recibió después de la hora de corte del día y sale el siguiente día hábil.

## Entrega fallida de FedEx y puntos de recogida

Si la entrega no se hace, un escaneo puede decir por qué: `Customer not available or business closed` si no había nadie, o `Local delivery restriction - Delivery not attempted` si una restricción local impidió intentarlo.

Si pides a FedEx que guarde el paquete en un punto de recogida, el escaneo puede decir `Delivery option requested` mientras va de camino, y `Ready for pickup` cuando ya ha llegado. Peek muestra entonces el punto en «Punto de recogida»: su nombre y, si FedEx la da, su dirección. Esos cambios los haces con FedEx, no en Peek. Más en [entrega fallida](guide:missed-delivery) y [paquete no recogido](guide:uncollected-parcel).

## Aduanas: qué se paga por un paquete de FedEx

Un paquete que llega de fuera de la UE puede tener gastos de importación. Mientras está en la aduana, el seguimiento muestra `Clearance in progress` o `Clearance delay`, y `International shipment release - Import` cuando la aduana lo libera.

Según la Agencia Tributaria, desde el 1 de julio de 2026 las compras por internet de hasta 150 euros enviadas desde fuera de la UE pagan, además del IVA, un arancel fijo de 3 euros por cada categoría de artículos. Si las condiciones de compra de la tienda dicen que el precio incluye el arancel, el transportista no te cobrará nada por él. Si no, puede pedirte el arancel y el IVA, y quizá unos gastos de gestión, antes de entregarte el paquete. Y desde el 1 de noviembre de 2026, según la Comisión Europea, las compras por internet a tiendas de fuera de la UE pagan además una tasa de tramitación de la UE (Union handling fee) de 2 euros por cada categoría de artículos, sea cual sea su valor. Más en [paquete retenido en aduanas](guide:customs).

## Paquete de FedEx retrasado, perdido o entregado sin recibirlo

Si el seguimiento no se mueve, lee [qué hacer si el seguimiento no se actualiza](guide:tracking-not-updating).

Si compraste en una tienda, es ella quien responde de que el paquete te llegue, aunque lo lleve FedEx. Según Your Europe, el portal de la UE, el vendedor responde de los daños desde que envía el pedido hasta que lo recibes. Si no habéis acordado otro plazo, debe entregarlo en 30 días; si no llega, avísale y dale un plazo adicional razonable. Si tampoco lo cumple, tienes derecho a rescindir el contrato y a que te devuelva el dinero lo antes posible.

**¿Pone entregado y no lo tienes?** El escaneo de entrega de FedEx nombra a quien firmó, y Peek no lo guarda. Míralo en fedex.com y después habla con la tienda. Más en [paquete entregado pero no recibido](guide:delivered-not-received) y [paquete perdido](guide:lost-parcel).

## Seguimiento de FedEx con Peek

[Peek](/) reconoce los números de 12 y 15 cifras de FedEx cuando su dígito de control es correcto. Otras empresas comparten esas formas, así que a menudo es un servicio de seguimiento el que identifica a FedEx, o Peek lo hace tras una breve espera. Un número que falla el control, o uno de 15 cifras que empieza por 8880, 30000, 31000 o 36000, no se ofrece a FedEx: elige la empresa con «Cambiar». Los números Ground Economy de 20 cifras se asignan a FedEx al momento, los códigos de barras escaneados de la etiqueta se leen por el número que llevan y también valen los enlaces de fedex.com con `trknbr=` o `tracknumbers=`. Peek sigue como FedEx Poland los números de 13 cifras de los envíos nacionales de FedEx en Polonia.

Para leer los datos, el servidor de Peek abre la página de seguimiento de fedex.com en un navegador. Cuando FedEx la rechaza, o pide verificar al destinatario, los servicios de seguimiento completan el historial.

Ves el estado, cada escaneo con su lugar y la hora que da FedEx (en la zona horaria de tu dispositivo), el recorrido por esos lugares en un mapa, el día de entrega previsto, la hora de entrega y, mientras el paquete espera, el nombre y la dirección del centro de FedEx, si FedEx los da. Con el paquete abierto o el día de entrega con notificaciones activas, se consulta hasta una vez cada 10 minutos, o hasta una vez cada 5 minutos cuando está en reparto; si no, cada hora. Puedes recibir notificaciones de cada escaneo, de los pasos importantes o solo el día de entrega. Estas consultas más seguidas solo se hacen el día del reparto, desde las 6:00, hora local, y mientras responda el propio seguimiento de FedEx; solo a través de servicios de seguimiento, Peek consulta cada hora, cada 3 horas tras un día sin novedades y hasta cada 15 minutos ese día. Tras dos días sin novedades, o tras 12 horas si el paquete sigue en «Etiqueta creada» o «Admitido por el transportista», Peek pasa a consultar una vez por hora, y cada 6 horas tras siete días sin novedades en «Etiqueta creada». Cuando las notificaciones del paquete están desactivadas y nadie ha abierto Peek ni su enlace durante una hora, Peek lo comprueba cada 6 horas, incluso en reparto. No muestra tu nombre ni tu dirección, el remitente, la firma, el peso ni las medidas. Los escaneos salen en el inglés de FedEx, salvo seis, que Peek muestra en español: la entrega, que nombra a quien firmó, como «Entregado», `Departed FedEx location` como «Ha salido de una instalación del transportista», `On the way` como «En camino», `On FedEx vehicle for delivery` como «En reparto», `Ready for pickup` como «Listo para recoger» y `Shipment exception` como «Incidencia en el envío».

## Preguntas sobre el seguimiento de FedEx

### ¿Qué significa «Delivery exception» en el seguimiento de FedEx?

Significa que la entrega no pudo realizarse y Peek lo muestra como «Intento de entrega». El motivo puede aparecer en otro escaneo, como `Customer not available or business closed` (ausente o negocio cerrado) o `Local delivery restriction - Delivery not attempted`.

### ¿Por qué mi seguimiento de FedEx solo muestra «Shipment information sent to FedEx»?

Ese primer aviso indica que el remitente ha transmitido los datos del envío a FedEx, pero el transportista aún no tiene el paquete. El historial avanza en cuanto aparece `Picked up` o `Tendered at FedEx location`.

### ¿Cuánto se paga de aduanas en un paquete de FedEx desde fuera de la UE?

Según la Agencia Tributaria, desde el 1 de julio de 2026 las compras online de hasta 150 euros enviadas desde fuera de la UE pagan, además del IVA, un arancel fijo de 3 euros por categoría de artículos. Si el precio de la tienda no incluía el arancel, el transportista puede pedirte el arancel y el IVA, y quizá unos gastos de gestión, antes de la entrega. Y desde el 1 de noviembre de 2026, según la Comisión Europea, todas las compras online a tiendas de fuera de la UE pagan además una tasa de tramitación de la UE de 2 euros por categoría.

### ¿Qué hago si mi paquete de FedEx llega tarde o aparece entregado y no lo tengo?

Si compraste en una tienda, el vendedor responde del envío hasta que lo recibes y, salvo otro plazo pactado, debe entregar en 30 días según Your Europe. Si el estado pone `Delivered` y no lo tienes, comprueba en fedex.com quién firmó la entrega (Peek no guarda el nombre de la firma) y contacta después con la tienda.

### ¿Es de FedEx un SMS que pide pagar para desbloquear la entrega?

Desconfía. INCIBE ha alertado de campañas de SMS falsos que suplantan a empresas de paquetería para pedir datos personales o de tarjeta, y la Aduana nunca contacta directamente al consumidor para cobrar el arancel. No abras el enlace, revisa el envío en fedex.com o en Peek y, ante dudas, llama al 017 de INCIBE. Más en [estafa del paquete por SMS](guide:delivery-scam-texts).

:::sources
- [Agencia Tributaria: Envíos por un valor de hasta 150 euros](https://sede.agenciatributaria.gob.es/Sede/aduanas/comercio-electronico-pipe-envios-particulares/compras-internet-envios-particulares/envios-valor-hasta-150-euros.html) – arancel de 3 euros desde el 1 de julio de 2026, IVA y gastos de gestión al transportista, la Aduana no cobra al consumidor
- [Your Europe: Envío y entrega](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_es.htm) – 30 días, plazo adicional, rescisión y reembolso, el vendedor responde de los daños
- [Comisión Europea: EU customs reform (en inglés)](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 euros por artículo hasta 150 euros desde el 1 de julio de 2026, tasa de 2 euros desde el 1 de noviembre de 2026
- [Comisión Europea: guía sobre el arancel de 3 euros y la Union handling fee (PDF, en inglés)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 euros por artículo, sea cual sea su valor
- [INCIBE: Campaña de smishing que suplanta a empresas de paquetería](https://www.incibe.es/ciudadania/avisos/campana-de-smishing-que-suplanta-empresas-de-paqueteria-con-la-excusa-de-que) – SMS falsos de entrega, 017
- [Universal Parcel Scraper: FedEx](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/fedex) – formas del número, dígitos de control, escaneos de FedEx, qué lee Peek de FedEx
:::
