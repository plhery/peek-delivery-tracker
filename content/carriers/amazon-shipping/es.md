---
title: Amazon Shipping seguimiento: número y qué hacer si no llega
description: Sigue un paquete de Amazon Shipping enviado por otra tienda: cómo es el número de seguimiento, qué hacer si no llega o llega dañado y con quién hablar.
slug: amazon-shipping-seguimiento
published: 2026-10-12
updated: 2026-12-26
---

Amazon Shipping es Amazon repartiendo paquetes para otras empresas: un vendedor que no es Amazon puede enviarte el pedido por la red de Amazon. Lo sigues con su número en el seguimiento público de Amazon Shipping (track.amazon.es para los números españoles). Según ese seguimiento, es el vendedor quien comunica el envío a Amazon Shipping, tanto si pediste en Amazon.es como «en cualquier otra web». Los demás pedidos de Amazon.es se siguen en Mis pedidos.

## Número de seguimiento de Amazon Shipping

Estas son las formas que Peek reconoce (todos los números son inventados):

| Forma | Qué es |
| --- | --- |
| `ES0000000000` | `ES` y 10 cifras. |
| `FR0000000000` | Otros códigos de país europeos funcionan igual (`FR`, `PT`, `IT`, `DE` y otros). |
| `TBA123456789012` | `TBA`, `TBC` o `TBM` y 12 cifras. |

Aquí está la trampa: Amazon Logistics, que reparte los pedidos de la propia Amazon, usa exactamente las mismas formas. Solo el seguimiento de Amazon Shipping las distingue: con un pedido de la propia Amazon dice que no encuentra el número. Si no aparece y compraste en Amazon.es, mira el [seguimiento de Amazon Logistics](carrier:amazon-logistics). Un número como `000-0000000-0000000` es un número de pedido, no de seguimiento. ¿No tienes el número? Lo tiene la tienda: mira [cómo localizar un paquete sin número de seguimiento](guide:find-tracking-number).

## Qué significan los estados de seguimiento de Amazon Shipping

Estos son los escaneos que Peek muestra en un paquete de Amazon Shipping, en el orden habitual:

| Escaneo | Qué significa para ti |
| --- | --- |
| `Información del envío recibida` | La tienda ha creado la etiqueta. Amazon aún no tiene el paquete. |
| `Recogido por el transportista` | Amazon lo ha recogido en la tienda. |
| `Llegada al centro de clasificación`, `Ha salido de una instalación del transportista` | Ha llegado a un centro de clasificación o ha salido de él. |
| `Llegada al centro de reparto` | Está en la estación que reparte en tu zona. |
| `En reparto` | Va de camino a tu casa. Si justo después aparece `Ha salido de una instalación del transportista`, es la furgoneta que sale de la estación. |
| `Entregado` | Ha llegado. A veces indica dónde, por ejemplo `Entregado en el buzón`. |

Cuando algo va mal:

| Escaneo | Qué significa para ti |
| --- | --- |
| `Entrega retrasada` | Va con retraso. |
| `Problema de entrega` | Amazon intentó entregarlo y no pudo. Dice que volverá a intentarlo. |
| `Incidencia en el envío` | Hay un problema con la dirección, o el paquete se dañó, se rechazó, se canceló o se perdió. Pregunta a la tienda qué pasa ahora. |
| `Undeliverable` (en inglés) | Amazon renuncia a esta entrega. Pide a la tienda otro envío o el reembolso. |
| `De vuelta al remitente` | Vuelve a la tienda o ya está allí, normalmente después de `Undeliverable`. |

## Paquete de Amazon Shipping no entregado o perdido: reclamación

Tu interlocutor es la tienda donde compraste. En la UE, según Your Europe, el vendedor es responsable de la entrega y de los posibles daños causados a los productos desde su expedición hasta que los recibas.

**Entregado pero no lo encuentras.** Le corresponde al vendedor ponerse en contacto con el servicio de envío para demostrar que el producto se ha entregado. Si no puede demostrarlo, tiene que enviarte un producto idéntico o reembolsarte el dinero. Más en [paquete entregado pero no recibido](guide:delivered-not-received).

**Dañado.** El vendedor responde de los daños durante el transporte: tienes derecho a la reparación o la sustitución o, si no es posible, a una reducción del precio o un reembolso.

**Perdido o con retraso.** Si no acordaste otra fecha, el pedido debe llegar en un plazo de treinta días. Si no llega, comunícaselo al vendedor y concédele un plazo adicional razonable. Si tampoco lo cumple, puedes cancelar el pedido y te tiene que reembolsar lo antes posible. Si lo que no se mueve es el seguimiento, mira [qué hacer cuando el seguimiento no se actualiza](guide:tracking-not-updating).

## Amazon Shipping: contacto y atención al cliente

Si el paquete no llega o llega dañado, tu interlocutor es la tienda, como se explica arriba.

> Amazon nunca te pedirá por teléfono datos de tu forma de pago ni que compres tarjetas regalo. Desconfía de las prisas: los estafadores quieren que actúes de inmediato. Revisa los enlaces por si tienen errores ortográficos o caracteres repetidos; los sitios web legítimos de Amazon terminan en «amazon.es». Si recibes una llamada, un SMS o un correo sospechoso, avisa a Amazon con el enlace «Denunciar algo sospechoso». Más en [estafa del paquete por SMS](guide:delivery-scam-texts).

## Seguimiento de Amazon Shipping en Peek

Pega el número o un enlace de track.amazon (`/tracking/` y el número) en [Peek](/). Peek pregunta al seguimiento público de Amazon si conoce el número. Si Amazon responde, verás «Amazon Shipping ofrece seguimiento público para este paquete. Peek mantendrá esta entrega al día.» Si no, lo trata como una entrega de Amazon Logistics, que se sigue en Mis pedidos. Si la consulta falla, pulsa «Volver a comprobar». Amazon Shipping no está en la lista de «Cambiar transportista»: esta consulta es la única forma de llegar a él. No hace falta código postal.

Peek muestra el estado, el historial con la ciudad, la región y el país de cada escaneo, el día de entrega previsto y la hora de entrega, pone cada escaneo en un mapa y puede enviarte notificaciones cuando cambia. Con el paquete abierto o el día de entrega con las notificaciones activadas, Peek lo consulta hasta una vez cada 10 minutos, o hasta una vez cada 2 desde las 6:00, hora local, el día en que Amazon escanea el paquete en reparto; si no, cada hora. El día de entrega, tras unas horas sin novedades, Peek consulta con menos frecuencia. Tras dos días sin novedades, o tras 12 horas si el paquete sigue en «Etiqueta creada» o «Admitido por el transportista», Peek pasa a consultar una vez por hora, y cada 6 horas tras siete días sin novedades en «Etiqueta creada». Cuando las notificaciones del paquete están desactivadas y nadie ha abierto Peek ni su enlace durante una hora, Peek lo comprueba cada 6 horas, incluso en reparto. Usa sus propias etiquetas cortas en español en vez de las frases de Amazon. Amazon es la única fuente: cuando deja de dar el historial, Peek lo avisa y deja de consultarlo. No sigue el paquete si pasa a otro transportista.

## Preguntas sobre el seguimiento de Amazon Shipping

### ¿Amazon Shipping es lo mismo que Amazon?

No del todo: es la red de Amazon repartiendo para otras empresas, tanto si les compraste en Amazon.es como en otra web. Lo sigues en track.amazon.es y los problemas los hablas con el vendedor. Los demás pedidos de Amazon.es se siguen en Mis pedidos.

### ¿Qué hago si mi paquete de Amazon Shipping no llega?

Habla con la tienda: en la UE, según Your Europe, el vendedor es responsable de la entrega y, si no puede demostrar que se entregó, tiene que enviarte un producto idéntico o reembolsarte el dinero.

### ¿Cuánto tarda Amazon Shipping?

Si el seguimiento de Amazon da un día de entrega previsto, Peek lo muestra, salvo en los números `TBR`. Si no acordaste otra fecha con la tienda, en la UE el pedido debe llegar como máximo en 30 días, según Your Europe.

:::sources
- [Amazon Shipping: Seguimiento de un paquete](https://track.amazon.es/) – pedido en Amazon.es o en cualquier otra web, el vendedor comunica el envío, servicios de entrega para empresas
- [About Amazon España: Carta anual a los accionistas de nuestro CEO, Andy Jassy](https://www.aboutamazon.es/noticias/noticias-de-la-compania/carta-anual-a-los-accionistas-2023-de-nuestro-ceo-andy-jassy) – qué es Amazon Shipping: la red de entrega de última milla de Amazon para los envíos de otras empresas a sus clientes
- [Your Europe: Envío y entrega](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_es.htm) – el vendedor responde de los daños hasta que recibes el pedido, treinta días, plazo adicional, rescisión y reembolso
- [Your Europe: Preguntas frecuentes sobre envío y entrega](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_es.htm) – el vendedor responde de la entrega, prueba de la entrega, producto idéntico o reembolso, cancelar el pedido
- [About Amazon España: 6 consejos para comprar online de forma segura](https://www.aboutamazon.es/noticias/politicas-publicas/6-consejos-para-comprar-online-de-forma-segura) – pagos, tarjetas regalo, prisas, enlaces, «Denunciar algo sospechoso»
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – qué reconoce y consulta Peek, qué seguimiento conoce qué números, pedidos de Amazon solo en la cuenta
:::
