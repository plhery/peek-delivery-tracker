---
title: TopYou seguimiento: número TYZR, estados y entrega en España
description: Seguimiento TopYou (通邮) desde China: número TYZR…YQ de 17 caracteres, escaneos en inglés, quién reparte en España, aduanas UE (3 € y 2 €) y reclamaciones.
slug: topyou-seguimiento
published: 2026-11-03
updated: 2026-11-27
---

Para hacer el seguimiento de un paquete de TopYou (通邮, Tongyou, SZTY56 — 深圳市通邮物流科技（集团）股份有限公司, Shenzhen), pega tu número de 17 caracteres (`TYZR`, una letra, diez cifras y `YQ`, o con otra letra en lugar de la `R`) en la casilla de arriba. TopYou cubre el trayecto desde China hasta el vuelo y la aduana de destino y luego entrega el paquete a un transportista local en España (su web puede mostrar ese segundo número, y si es un número postal internacional Peek comprueba Correos). En la web de TopYou escríbelo siempre en mayúsculas.

## Número de seguimiento de TopYou: cómo es

Los números de envío de TopYou llevan TYZR, una letra, diez cifras y YQ: 17 caracteres en total. Algunos llevan otra letra en lugar de la R. Con cifras inventadas:

| Número | Qué es |
| --- | --- |
| `TYZRA0000000017YQ` | TYZR, una letra, diez cifras y YQ: un número de envío de TopYou. |
| `TYZRA000000017YQ` | Solo nueve cifras: no es el formato de TopYou. Mira si falta una cifra. |
| `JXCAB0000000017YQ` | También acaba en YQ, como los de otras empresas chinas de transporte, pero empieza por JXC: es un número de Juxi Express, no de TopYou. |

En Peek da igual que lo pegues con espacios o en minúsculas. La web de seguimiento de TopYou, en cambio, distingue mayúsculas y minúsculas, así que allí escríbelo en mayúsculas. ¿No encuentras el número en los datos de tu pedido? Mira [cómo localizar un paquete sin número de seguimiento](guide:find-tracking-number).

**Un segundo número.** Los datos de TopYou también pueden traer el número propio de la empresa que entrega el paquete, y la web de seguimiento de TopYou lo muestra.

**Copia el número, no un enlace.** Peek no lee ningún enlace de la web de seguimiento de TopYou: pega el número tal cual.

## Estados del seguimiento de TopYou: qué significa cada uno

TopYou escribe sus escaneos en inglés, y Peek los muestra tal cual, salvo cinco que muestra en español: `Carrier received the shipment` como «Admitido por el transportista», `Shipment arrived at a carrier facility` como «Llegada a una instalación del transportista», `Shipment started the customs clearance process at origin` como «Despacho de aduana de exportación iniciado», `The driver is out for delivery` como «En reparto» y `Ready For Pickup` como «Listo para recoger». En el orden en que aparecen:

| TopYou escribe | Qué significa para ti | Peek muestra |
| --- | --- | --- |
| `Arrived at the first mile sorting center` | Ya está en el almacén de TopYou en China: es el primer escaneo con el paquete en sus manos. | «Admitido por el transportista» |
| `Departed from the first mile sorting center` | Ha salido de ese almacén. | «En tránsito» |
| `Arrived at airport of the original country` | Está en el aeropuerto de salida, en China, antes del vuelo. | «En tránsito» |
| `Departed from Airport to destination country` | Ha salido el vuelo hacia el país de destino. | «En tránsito» |
| `Arrived at destination airport` | Ha aterrizado en el país de destino. | «En tránsito» |
| `Departed from customs` | La aduana del país de destino lo ha despachado. La web de TopYou añade detrás la palabra *of* y deja el país en blanco; Peek quita esa palabra. | «En tránsito» |

**Números más recientes.** En ellos, TopYou describe algunos de esos pasos con otras palabras:

| TopYou escribe | Qué significa para ti | Peek muestra |
| --- | --- | --- |
| `Carrier received the shipment` | TopYou tiene el paquete en China: su primer escaneo. | «Admitido por el transportista» |
| `Shipment arrived at a carrier facility` | Ha salido del primer almacén de TopYou y sigue su camino; no significa que lo hayan vuelto a recibir. | «En tránsito» |
| `Shipment started the customs clearance process at origin` | El despacho de exportación en China, un trámite rutinario antes del vuelo: la aduana no retiene el paquete, y todavía no es la de importación. | «En tránsito» |
| `Shipment arrived in the destination country` | Ha llegado al país de destino. | «En tránsito» |
| `Shipment started the customs clearance process at destination` | Lo tiene la aduana de importación del país de destino. | «En aduanas» |
| `Shipment completed the customs clearance process at destination` | Ya ha pasado la aduana y va camino de la empresa que lo entrega. | «En tránsito» |
| `Shipment is out for delivery` | Pese a lo que dice, todavía no está en reparto: en Francia y en Italia marca el traspaso a GOFO, con su primer escaneo en un centro de clasificación, días antes de que el repartidor de GOFO salga con el paquete. | «En tránsito» |

**Líneas que entrega el correo del país de destino.** En ellas, TopYou describe sus escaneos con otras palabras más, hasta la aduana de ese país:

| TopYou escribe | Qué significa para ti | Peek muestra |
| --- | --- | --- |
| `Accepted by carrier` | TopYou tiene el paquete en China: su primer escaneo. | «Admitido por el transportista» |
| `Inbound in sorting center` | Registrado en el primer almacén de TopYou, minutos después. Todavía no se mueve. | «Admitido por el transportista» |
| `Outbound in sorting center` | Ha salido de ese almacén. TopYou añade `, Lastmile Number:` y el número con el que lo entrega el correo; Peek quita ese añadido del escaneo. | «En tránsito» |
| `Received by line-haul`, `Hand over to airline` | Recogido para el transporte y luego entregado a la aerolínea. | «En tránsito» |
| `Airline arrived at transit country or district.`, `Airline departed from transit or district country.` | Una escala camino del país de destino. | «En tránsito» |
| `Airline arrived at destination country`, `Arrive at destination country` | Ha llegado al país de destino. | «En tránsito» |
| `Export clearance success` | La aduana china lo ha dejado salir: no está retenido. | «En tránsito» |
| `Import clearance success` | La aduana del país de destino lo ha despachado para el correo. El correo todavía puede mostrar escaneos de aduana propios. | «En tránsito» |
| `Customs Clearance Completed Successfully` | La aduana del país de destino lo ha despachado, minutos después del traspaso a la empresa que lo entrega, que ya lo tiene. | «En tránsito» |

**Los escaneos de la empresa que entrega.** Después del traspaso, la web de TopYou puede seguir con los escaneos de la empresa que hace la entrega. En Francia y en Italia son los de GOFO ([GOFO France](carrier:gofo-fr) o GOFO Italy): `Arrived at sorting center`, `The package left sorting center` y `Package departed from sorting center`, la llegada a uno de sus centros de clasificación o la salida de él («En tránsito»), `Arrived at GOFO Regional Destination Facility`, la llegada a su centro regional («En tránsito»), y `The driver is out for delivery`, el repartidor ya ha salido con el paquete («En reparto»). Cuando pasan dos días sin un escaneo nuevo, TopYou escribe por su cuenta `Parcel in transit` («En tránsito»): es un aviso de TopYou, no un escaneo nuevo, y aún no significa que el paquete ya esté en reparto hacia ti.

## Quién reparte los paquetes de TopYou en España

Los datos de TopYou pueden traer el número de la empresa que entrega el paquete, pero no su nombre, y el nombre de la línea de TopYou en la que viaja tu paquete tampoco te lo dice: una línea puede llevar el nombre de otra empresa de transporte. En una línea que entrega el correo, el número del correo aparece también al final del escaneo `Outbound in sorting center`, después de `Lastmile Number:`. Por eso, pregunta a la tienda qué empresa te entrega el pedido y con qué número: los intentos de entrega, los puntos de recogida y los plazos para recoger son cosa de esa empresa.

Si se trata de un número postal internacional válido (dos letras, nueve cifras y dos letras) y el paquete va a España, Peek lo consulta en [Correos](carrier:correos-spain). Que Peek lo consulte no demuestra que Correos reparta tu paquete: solo es una comprobación, y Peek sigue el paquete allí únicamente si Correos muestra escaneos recientes (más abajo).

**Aduana e impuestos en España.** Según la Comisión Europea y la Agencia Tributaria, desde el 1 de julio de 2026 las compras por internet de hasta 150 € que llegan de fuera de la UE pagan un arancel fijo de 3 € por cada categoría de artículos. Desde el 1 de noviembre de 2026 se paga además una tasa de tramitación de 2 € por categoría de artículos en las ventas a distancia, también por encima de 150 €. La Agencia Tributaria explica que lo normal es que la plataforma te los cobre al comprar, igual que el IVA: si el precio ya los incluye, el transportista no te cobra nada más por esos conceptos para entregarte el paquete. Si no, es posible que el transportista te pida pagarlos, junto con el IVA, antes de entregarte el paquete. La Aduana no te reclama el arancel ni la tasa a ti, sino a quien presenta la declaración en aduana: la tasa se debe en cuanto la Aduana admite la declaración de importación. ¿Te piden pagar algo para recibir el paquete? Mira [paquete retenido en aduanas](guide:customs).

## Paquete de TopYou que no llega o seguimiento parado

**Parado en `Shipment started the customs clearance process at destination`.** La aduana de importación tiene el paquete. Si te piden pagar algo para recibirlo, mira [paquete retenido en aduanas](guide:customs); si pasan días sin novedades, avisa a la tienda. Más en [el seguimiento de mi paquete no se actualiza](guide:tracking-not-updating).

**Nada después de `Departed from customs`, de `Shipment completed the customs clearance process at destination`, de `Customs Clearance Completed Successfully` o de `Import clearance success`.** El paquete debería estar ya en manos de la empresa que lo entrega. Busca su número en la web de seguimiento de TopYou, o pregunta a la tienda qué empresa lo reparte y con qué número. Más información en [seguimiento de paquetes de China](guide:tracking-from-china).

**No sale nada o todavía no hay escaneos.** Si no conoce el número, la web de TopYou responde 查询不到 (no encontrado), y antes del primer escaneo puede responder 暂无轨迹信息 (todavía no hay información de seguimiento). Peek muestra entonces «Esperando a TopYou» y sigue comprobando; si dos días después TopYou sigue sin conocer el número y ninguna otra fuente responde por él, Peek muestra «Tras dos días, el transportista sigue sin reconocer este número. Revísalo, elige otro transportista o elimina el paquete.» Peek sabe por la respuesta de TopYou si el envío ya está registrado pero aún sin escanear. En ese caso, TopYou conoce el número: Peek sigue preguntando y muestra «Esperando a TopYou», sin pedirte que revises el número. Compara el número con el mensaje de la tienda, carácter por carácter; si en unos días no aparece nada, pregunta a la tienda si de verdad envió el paquete.

**Entregado, pero no ha llegado nada.** La entrega la hace la empresa que reparte, no TopYou: pregunta primero a esa empresa y después avisa a la tienda. Más en [paquete entregado pero no recibido](guide:delivered-not-received).

**Perdido o devuelto.** Fue la tienda quien contrató el envío con TopYou, así que pídele a ella, o al marketplace, el reembolso o un nuevo envío. Mira [paquete perdido](guide:lost-parcel) y [paquete devuelto al remitente](guide:returned-to-sender).

## TopYou: teléfono y atención al cliente

A 16 de noviembre de 2026, la web de TopYou, [szty56.com](https://www.szty56.com/), da un teléfono en Shenzhen, el +86 755 8181 9898, y un horario de 9:00 a 18:00 en días hábiles, sin indicar la zona horaria, pero no ofrece atención a los destinatarios. Fue la tienda quien contrató el envío con TopYou: pregúntale a ella por tu pedido, y al marketplace si no responde. Si tu paquete ya lo tiene Correos, en la página de [Correos](carrier:correos-spain) encontrarás su teléfono y qué significan sus estados.

## Seguir un paquete de TopYou con Peek

[Peek](/) reconoce un número de TopYou por su forma: TYZR, una letra, diez cifras y YQ, que no usa ningún otro transportista de su catálogo. Si el número lleva otra letra en lugar de la R, la forma es solo un indicio: Peek muestra «Comprobando servicios de seguimiento…» y le pregunta a TopYou si conoce el número. Peek solo consulta a TopYou con números de estas dos formas. Si lo único que tienes es el número de la empresa que entrega el paquete, pega ese: Peek sigue más de 4500 transportistas.

Peek lee la web de seguimiento de TopYou y muestra el estado, cada escaneo con las palabras de TopYou o de la empresa cuyos escaneos copia, el país de destino y, en «Peso», el peso que figura en los datos de TopYou. En los escaneos de TopYou, Peek quita el lugar cuando es solo un país: así, el escaneo del aeropuerto chino no parece hecho en España. Cuando los datos de TopYou marcan el paquete como entregado o devuelto, Peek muestra «Entregado» o «Devuelto al remitente», aunque el último escaneo no lo diga. Los escaneos de TopYou van en hora de Pekín (UTC+8). En los escaneos que copia de la empresa que entrega, la web de TopYou no siempre da bien la zona horaria, así que Peek calcula la hora por su cuenta. Todas las horas te las muestra en la zona horaria de tu dispositivo. No hay fecha prevista de entrega: TopYou no da ninguna.

Cuando los datos de TopYou traen el número de la empresa que entrega, Peek lo prueba con el correo del país de destino (Correos, si va a España) si es un número postal internacional válido, o, si no lo es, con la única empresa a la que ese formato pertenece con seguridad, siempre que Peek lea el seguimiento propio de esa empresa. En cuanto esa empresa muestra un escaneo igual de reciente o más que el último de TopYou, Peek sigue el paquete allí y muestra los dos números, sin perder los escaneos de TopYou. Un número que Peek no puede atribuir a una sola empresa, como uno de solo 20 cifras, que usan varias, no se prueba: Peek se queda con la web de TopYou, que también puede mostrar los escaneos de la empresa que entrega.

Peek consulta hasta una vez cada 10 minutos mientras tengas el paquete abierto, o el día de su entrega con las notificaciones activadas (si no, cada hora), y cada hora cuando TopYou deja de dar noticias: tras 12 horas sin un escaneo nuevo si el paquete sigue en «Etiqueta creada» o «Admitido por el transportista», o tras dos días en las demás fases, y cada 6 horas tras siete días sin novedades en «Etiqueta creada». El día del reparto, con el paquete «En reparto», consulta hasta una vez cada 2 minutos desde las 6:00, hora local, mientras responda el propio seguimiento de TopYou; a través de servicios de seguimiento, cada hora, cada 3 horas tras un día sin novedades y hasta cada 15 minutos ese día, mientras lo tengas abierto o con las notificaciones activadas. Si otra empresa toma el relevo para la entrega, Peek sigue el ritmo de la que reparte el paquete. Cuando las notificaciones del paquete están desactivadas y nadie ha abierto Peek ni su enlace durante una hora, Peek lo comprueba cada 6 horas, incluso en reparto. Puede avisarte con «Cada escaneo», «Pasos importantes» o «Solo la entrega». Con «Pasos importantes», te avisa de la aduana de importación, como `Shipment started the customs clearance process at destination`, del reparto, como `The driver is out for delivery` de GOFO, y de la entrega, pero no del despacho de exportación en China, del vuelo, de `Departed from customs`, de `Shipment completed the customs clearance process at destination` ni de `Shipment is out for delivery`. Peek no puede contactar con TopYou ni con la tienda por ti.

## Preguntas sobre el seguimiento de TopYou

### ¿Qué es TopYou (通邮) y cómo es el número TYZR…YQ?

TopYou (深圳市通邮物流科技（集团）股份有限公司, también SZTY56 o Tongyou) es un transportista internacional de Shenzhen, China. Sus códigos de seguimiento tienen 17 caracteres: `TYZR`, una letra, diez cifras y `YQ` (algunos llevan otra letra en lugar de la `R`).

### ¿Por qué TopYou pone España si mi paquete sigue en China?

Porque la web de TopYou añade el país de destino junto a sus propios escaneos incluso en el aeropuerto de origen: fíjate en el texto en inglés (`Arrived at airport of the original country` significa que aún está esperando vuelo en China). Peek quita ese país suelto para evitar la confusión.

### ¿Quién reparte los paquetes de TopYou en España?

Los datos de TopYou pueden incluir el número del transportista local (`Lastmile Number:` en las líneas postales), pero no su nombre: pregúntale a la tienda qué empresa entrega en España. Si ese segundo código es un número postal internacional válido, Peek lo comprueba automáticamente en [Correos](carrier:correos-spain), aunque eso no demuestra que sea Correos quien lo entrega.

### ¿Cuánto se paga de aduanas en España por un paquete de TopYou?

Desde el 1 de julio de 2026, los envíos online de hasta 150 € desde fuera de la UE llevan un arancel fijo de 3 € por categoría de artículos, y desde el 1 de noviembre de 2026 se añade una tasa de tramitación UE de 2 € por categoría (también por encima de 150 €), además del IVA. Si la tienda ya los cobró al pagar, el repartidor no debería volver a cobrarlos.

### ¿A quién reclamo si mi paquete de TopYou no llega o está parado?

Contacta con la tienda o el marketplace donde compraste: es quien contrató el envío con TopYou. La web de TopYou (`szty56.com`) solo publica un teléfono en Shenzhen (`+86 755 8181 9898`, 9:00–18:00 en días hábiles) sin atención al destinatario.

:::sources
- [TopYou: 通邮集团 (portada, en chino)](https://www.szty56.com/) – teléfono, horario
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nombre de la empresa y otros nombres, formato TYZR…YQ, mayúsculas en la web de TopYou, ningún enlace que Peek lea, textos de los escaneos y sus estados, el país de destino junto a los escaneos de TopYou, hora de Pekín y la hora de los escaneos copiados, el traspaso a GOFO en Francia y en Italia y sus escaneos copiados, el segundo número, el número Lastmile en una línea del correo y el nombre de la línea, números desconocidos y sin escaneos, lo que Peek muestra y cómo traspasa un paquete
- [Comisión Europea: EU Customs Reform (en inglés)](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – arancel de 3 € desde el 1 de julio de 2026 en envíos de hasta 150 €, tasa de 2 € desde el 1 de noviembre de 2026
- [Comisión Europea: Guidance on the 3 EUR customs duty and Union handling fee (en inglés)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – tasa fija de 2 € por tipo de producto en las ventas a distancia, cualquiera que sea su valor, que debe el declarante desde que se admite la declaración
- [Agencia Tributaria: Envíos por un valor de hasta 150 euros](https://sede.agenciatributaria.gob.es/Sede/aduanas/comercio-electronico-pipe-envios-particulares/compras-internet-envios-particulares/envios-valor-hasta-150-euros.html) – arancel de 3 € y tasa de tramitación de 2 € por categoría de artículos, quién los cobra y cuándo puede pedirlos el transportista, la Aduana reclama el arancel al declarante, no al consumidor
:::
