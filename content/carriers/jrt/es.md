---
title: JRT seguimiento: número JRT…MM, vuelos, DHL y UPS
description: Seguimiento JRT (今日通, Jinritong) en español: formato JRT…MM, qué significan sus pasos en chino e inglés, entrega con DHL, UPS o CTT Express y aduanas UE.
slug: jrt-seguimiento
published: 2026-11-03
updated: 2026-11-27
---

JRT (今日通, Jinritong, 厦门今日通商贸有限公司) es una empresa de logística de Xiamen, China, cuyos envíos llevan un número de 15 caracteres (`JRT`, diez cifras y `MM`). Pega tu número `JRT…MM` en la casilla de arriba para seguir el paquete desde China hasta la entrega final: la web de JRT registra el vuelo, la aduana y el relevo al transportista local — DHL en Europa (CTT Express en su línea a España e InPost en Polonia), UPS en Estados Unidos, FedEx en su línea a Irlanda y J&T Express en México.

## Número de seguimiento de JRT: cómo es

Los números de envío de JRT llevan JRT, diez cifras y MM: 15 caracteres en total (JRT son las iniciales de 今日通). Con cifras inventadas:

| Número | Qué es |
| --- | --- |
| `JRT0000000000MM` | JRT, diez cifras y MM: un número de envío de JRT. |
| `JRT000000000MM` | Solo nueve cifras: no es el formato de JRT. Mira si falta una cifra. |
| `JRTO0000000000MM` | Una letra O detrás de JRT: Peek lo lee como `JRT0000000000MM`, la única forma que conoce la web de seguimiento de JRT. |
| `UP0000000000000000` | UP y dieciséis cifras: una referencia del remitente con la que se puede encontrar un pedido de JRT. Nada indica que ese formato solo lo usen los clientes de JRT. |
| `RR000000005CN` | Dos letras, nueve cifras y CN: un número de [China Post](carrier:china-post), no de JRT. |

En Peek da igual que lo pegues con espacios o en minúsculas. ¿No encuentras el número? Mira [cómo localizar un paquete sin número de seguimiento](guide:find-tracking-number). La web de seguimiento de JRT también encuentra un pedido por la referencia que le puso la tienda, si la escribes tal cual, con sus guiones.

**Un enlace con cifras en vez de un nombre.** La web de seguimiento de JRT no tiene dominio: está en la dirección numérica de un servidor, por HTTP sin cifrar, y Peek no conoce ninguna otra web de JRT. Un enlace a ella lleva esas cifras donde iría el nombre de la web, además de `trackIndex.htm`, `documentCode=` y un número o una referencia: puedes pegarlo en Peek tal cual. Peek, en cambio, no pone enlaces a esa web: sin HTTPS, tu número viajaría sin cifrar.

## Estados del seguimiento de JRT: qué significa cada uno

Muchos pasos de JRT van en chino, seguidos de la traducción al inglés de la propia JRT, y Peek los muestra enteros. En el orden en que aparecen:

| JRT escribe | Qué significa para ti | Peek muestra |
| --- | --- | --- |
| `货物电子信息已经收到` | Se han recibido los datos electrónicos del envío: la tienda ha creado el pedido. Lo escribe Hualei (华磊), la plataforma en la que funciona la web de JRT; no es un escaneo. | «Etiqueta creada» |
| `Shipment information received` | Los datos del envío han llegado a JRT; nadie ha escaneado todavía el paquete. | «Etiqueta creada» |
| `到达收货点` | Ha llegado al punto de recepción de JRT: el primer escaneo con el paquete en sus manos. | «Admitido por el transportista» |
| `货物离开操作中心` | El paquete ha salido del centro de operaciones de JRT. | «En tránsito» |
| `深圳集散中心 已收货` | El centro de distribución de JRT en Shenzhen ha recibido el paquete, después de que saliera del centro de operaciones y antes de su vuelo. Peek lo muestra en inglés: «Received at the Shenzhen distribution center». | «En tránsito» |
| `货物打包完成，已发往航司` | Embalado y camino de la aerolínea, antes del vuelo. Peek lo muestra en inglés: «Goods packed and sent to the airline». | «En tránsito» |
| `抵达航司已起飞` | En manos de la aerolínea, y el vuelo ha salido del aeropuerto que indica el paso. Peek muestra «Arrived at the airline, flight departed». | «En tránsito» |
| `货物已交机场,等待航班安排中 Cargo delivered to airport, pending flight arrangement` | Entregado en el aeropuerto, a la espera de un vuelo. Ese `delivered` es al aeropuerto, no a ti. | «En tránsito» |
| `报关已放行等待…号航班起飞 Customs released,Awaiting departure on flight of the …` | Despachado en la aduana de exportación: espera el vuelo del día que aparece en lugar de los puntos. | «En tránsito» |
| `航班起飞，以实际抵达为准 Flight departure subject to actual arrival time` | El vuelo ha despegado. | «En tránsito» |
| `航班落地，拆板中 Flight landing, dismantling board in progress` | Ha aterrizado: se desmontan los palés antes de la aduana. | «En tránsito» |
| `机场内等待提货，等待清关 Waiting for cargo pickup and customs clearance at the airport.` | En el aeropuerto de destino, a la espera de la recogida y de la aduana de importación. | «En aduanas» |
| `理货较慢，导致提货缓慢，已催促尽快处理 Slow cargo sorting has resulted in delayed pickup. We have followed up for prompt handling.` | En ese aeropuerto clasifican despacio y la recogida se retrasa; JRT ha pedido que la agilicen. Es un retraso, no un paquete perdido. | el estado no cambia |
| `已提货，清关中 The goods have been picked up and are currently undergoing customs clearance` | El despacho de importación está en curso. | «En aduanas» |
| `清关完成，卡车发运 Customs clearance completed; truck dispatched.` | Ha pasado la aduana y va en camión. | «En tránsito» |
| `已交服务商 Delivered to service provider` | Entregado a la empresa que hace el último tramo. No es la entrega a ti. | «En tránsito» |

Algunos pasos que JRT escribe solo en chino aparecen en Peek con el inglés que les dan otras empresas de logística: `货物电子信息已经收到` como «The electronic cargo information has been received», `到达收货点` como «Arrived at the receiving point», `货物离开操作中心` como «Goods leave the operation center» y `快件操作完成` como «Shipment departed from facility». El paso del aeropuerto con el vuelo ya reservado, `货物已交机场,预计…号的航班 Goods delivered to airport, scheduled on flight of the …`, da el día del vuelo en chino y en inglés; Peek lo muestra como «Goods delivered to airport», porque el vuelo todavía no ha salido. Antes del vuelo llegan otros tres pasos solo en chino, todos «En tránsito»: `分拣包裹已出库` como «Sorted parcel has left the warehouse» (después del centro de operaciones), `货物到达口岸，预计…号航班起飞` como «Arrived at the port, booked on a flight» (en el punto de salida, con la fecha del vuelo, año incluido, en lugar de los puntos) y `预计…号航班飞` como «Booked on a flight» (con el mes.día del vuelo en lugar de los puntos).

Ya al final del trayecto a Europa, JRT escribe solo en chino otros tres pasos, que Peek muestra en inglés, todos «En tránsito»:

| JRT escribe | Peek muestra | Qué significa para ti |
| --- | --- | --- |
| `航班已抵达` | «Flight has arrived» | El vuelo ha aterrizado en el aeropuerto europeo que indica el paso. |
| `清关完成，中转德国中` | «Customs cleared, in transit to Germany» | Ha pasado la aduana en el aeropuerto de llegada y va camino de Alemania, donde se entrega a la empresa que reparte. |
| `抵达德国，已交服务商` | «Arrived in Germany, handed to the delivering carrier» | Ha llegado a Alemania y se ha entregado a la empresa que reparte, como DHL. No es la entrega a ti. |

**Por carretera, a través de Kazajistán.** En la línea de JRT a Europa por carretera, el paquete sale de China por tierra y no en avión, con cinco pasos solo en chino que Peek muestra en inglés, todos «En tránsito»: `已装柜发车，待抵达新疆` como «Loaded into a container and on its way to Xinjiang» (después del centro de Shenzhen), `已抵达新疆，换装/报关，待出境` como «Arrived in Xinjiang for transloading and export declaration, waiting to leave China», `因哈萨克斯坦拥堵，外车入境新疆拥堵缓慢，在等待外车倒装后报关出境。` como «Congestion in Kazakhstan is slowing foreign trucks into Xinjiang; the parcel will be declared for export once it is reloaded onto one» (una espera en la frontera, no un paquete perdido), `已出境，哈萨克斯坦阿拉木图` como «Left China, Almaty, Kazakhstan» (ha cruzado la frontera y está en Almaty) y `哈俄边境，待办理手续进入俄罗斯` como «At the Kazakhstan–Russia border, awaiting the formalities to enter Russia» (la frontera de un país de paso, no la aduana de tu país).

**Pasos solo en inglés.** Otros pasos de JRT van solo en inglés. En Peek todos son «En tránsito», salvo que se indique otra cosa:

- `Shipment arrived at facility`, `Sending to the airport`, `The goods have been packed and sent to the airline`, `Package has been packed and delivered to airport`, `Cargo handed over to the airline`: camino del vuelo. `Domestic customs clearance completed` es el despacho de exportación en China, no la aduana de tu país.
- `Arriving at the airport - arranging flights`, `Arriving at the airline, in the process of booking a flight`: se está reservando un vuelo.
- `Flight is expected to take off on …`, `The flight is expected to depart on … and land on …`, `Estimated departure is …` o `Estimated arrival date is …`, con fechas en lugar de los puntos: el vuelo está reservado.
- `Flight has flown`, `The flight has departed and is expected to … land`, `The flight has taken off`: en el aire.
- `Sorry, the second flight has been delayed and is expected to … land`: el vuelo de conexión va con retraso, después de que saliera el primero; en lugar de los puntos va el nuevo día de aterrizaje.
- `During transportation to …`, con el país de destino en lugar de los puntos: va camino de ese país.
- `Flight has arrived`, `The flight has arrived and is awaiting dismantling`, `Arrived at Destinated Airport`, `The NOA has been received` (el aviso de llegada de la aerolínea), `Dismantling and picking up goods in progress`: ha aterrizado y aún no ha pasado la aduana.
- `Customs clearance of the cargo is in progress` y `Arrived at customs clearance warehouse` (en el almacén aduanero del país de destino), los dos «En aduanas»; luego, `Customs clearance completed` o `Customs clearance in destination country completed`: ya despachado.
- `In transit to final service provider`, `Delivery to final service provider` y `The goods have been handed over to the carrier`: camino de la empresa que reparte, o ya entregado a ella. No es la entrega a ti.
- `The cargo has been picked up and arrived at the warehouse，awaiting outbound shipment` (en el almacén de JRT en el país de destino) y luego `It has been handed over to the service provider.` (entregado a la empresa que reparte, como FedEx): después de la aduana, no es un primer escaneo.
- `returned shipment has been received by processing center`: el paquete devuelto ya está otra vez en el centro de JRT («Devuelto al remitente»).

En `The flight is expected to depart on … and land on …`, `The flight has departed and is expected to … land` y `Sorry, the second flight has been delayed and is expected to … land`, las fechas llevan primero el mes: 11.12 es el 12 de noviembre, no el 11 de diciembre.

**Pasos con barra.** En algunos envíos, JRT une el chino y el inglés con una barra, y en Peek todos son «En tránsito»: `预计…航班/Flight scheduled for …` (el vuelo está reservado, con su día en las dos partes en lugar de los puntos), `航班已启运/Package in transit to destination country` (en el aire), `航班已落地，拆板中/Package arrived at destination country` (ha aterrizado y aún no ha pasado la aduana) y `货物已清关完成/Import customs clearance complete` (ya ha pasado la aduana de importación, antes del primer escaneo de la empresa que reparte). Antes llega `国内清关完成`: es el despacho de exportación en China, no la aduana de tu país («En tránsito»). `预计配载航班…月…日,Expected flight on …`, con una coma en lugar de la barra, indica el vuelo en el que se cargará el paquete, con su día en las dos partes en lugar de los puntos (`11月11日` y `November 11th` para el 11 de noviembre): el vuelo aún no ha salido («En tránsito»), y Peek no toma ese día como fecha de entrega. `航班已起飞,The flight has taken off from the origin`, también con coma: el vuelo ha despegado («En tránsito»).

**Pasos de la línea a México.** En su línea a México, JRT anuncia el vuelo en español: `Se espera que el vuelo salga hacia … el …`, con el destino y el día en lugar de los puntos (el vuelo está reservado), y después `The flight is en route to the airport in …`, que vuelve a nombrar el destino (en el aire). El primero es un aviso que no cambia el estado; el segundo es «En tránsito». Tras la aduana, la web de JRT copia los pasos de J&T Express México: frases en español con la localidad y el centro de J&T entre 【】 (aquí, 【…】), todas «En tránsito» en Peek hasta que el mensajero sale a repartirlo. `【…】【…】¡Recolección exitosa!. El mensajero de J&T asignado … recolectó tu envío.` quiere decir que el mensajero de J&T, cuyo nombre va en lugar de los puntos, ha recogido el paquete ya despachado: es un paso del trayecto, no el primer escaneo de tu paquete ni una recogida tuya (en la web de JRT, el signo ¡ puede salir como ?, y detrás puede ir el teléfono de J&T). Luego vienen `【…】Tu envío ha llegado a【…】` (ha llegado a un centro de J&T) y `【…】Tu envío ha salido de【…】con destino a【…】` (ha salido de un centro de J&T hacia el siguiente). Cuando el paquete llega al centro de J&T que lo reparte, `【…】【…】El mensajero de J&T Express … está en camino a tu domicilio.` quiere decir que el mensajero de J&T, cuyo nombre va en lugar de los puntos, va de camino a tu domicilio: «En reparto» (detrás de la frase puede ir más texto).

**Pasos de DHL y de FedEx.** En los envíos a Europa, la web de JRT sigue con los escaneos de DHL, casi siempre en minúsculas:

| DHL escribe | Qué significa para ti | Peek muestra |
| --- | --- | --- |
| `the instruction data for this shipment have been provided by the sender to dhl electronically` | DHL tiene los datos de la etiqueta. | «Etiqueta creada» |
| `shipment in transit to dhl` | El paquete va camino de DHL, antes del vuelo. | «En tránsito» |
| `A preferred location was designated as a reception option for this shipment.` | El lugar que elegiste para la entrega, registrado mientras el paquete aún va camino de DHL. | el estado no cambia |
| `The shipment has been posted by the sender at the retail outlet` | JRT ha entregado el paquete en una oficina de Deutsche Post. | «En tránsito» |
| `pick-up was successful.` | DHL ha recogido el paquete que dejó JRT. No es una recogida tuya. | «En tránsito» |
| `the shipment has been processed in the parcel center of origin`, `loaded to movement / tour vehicle` | Clasificado en el centro de paquetes de origen de DHL y cargado en un vehículo. | «En tránsito» |
| `The shipment has arrived in the destination country/destination area.`, `The shipment has left the import parcel center in the destination country/destination area.` | Ha llegado al país de destino y ha salido del centro de paquetes de importación de DHL. | «En tránsito» |
| `the shipment has been processed in the destination parcel center` | Clasificado en el centro de paquetes de DHL de destino, cerca de ti. | «En tránsito» |
| `loaded to movement / tour vehicle`, justo después de `the shipment has been processed in the destination parcel center` (sin los pasos de exportación de DHL) | Ha salido en la furgoneta de reparto desde el centro de destino. | «En reparto» |
| `The shipment is being prepared for delivery in the delivery depot` | La delegación de reparto prepara la ruta, que aún no ha salido. | «En tránsito» |
| `The shipment has been loaded onto the delivery vehicle` | Cargado en el vehículo de reparto: va en la ruta de entrega. | «En reparto» |
| `not delivered-consignee could not be reached` | No se pudo entregar: no había nadie. | «Intento de entrega» |
| `The recipient was not present. Please find more information here.`, `The shipment could not be delivered. Please find more information here.` | No se pudo entregar; con el primero, porque no estabas. «Please find more information here» es el texto del enlace de ayuda de DHL. | «Intento de entrega» |
| `not delivered-bad address` | No se pudo entregar: el repartidor no encontró la dirección. | «Intento de entrega» |
| `held for consignee collection` | Te espera en un punto de recogida. | «Listo para recoger» |
| `The shipment is ready for collection from a ParcelShop/retail outlet. Please find more information here.` | Te espera en una tienda de paquetería o una oficina para que lo recojas. | «Listo para recoger» |
| `shipment will be returned to origin-not ordered` | El destinatario lo rechazó porque no lo había pedido, y vuelve al origen. | «Devuelto al remitente» |
| `shipment will be returned to origin-bad address` | No se encontró la dirección, y vuelve al origen. | «Devuelto al remitente» |
| `the shipment has been successfully delivered` | Entregado. Si antes hubo un paso de devolución, es la entrega al remitente. | «Entregado», o «Devuelto al remitente» tras una devolución |

Algunos paquetes empiezan, en cambio, con `Shipment information sent to FedEx`: los datos de la etiqueta han pasado a FedEx, que hace el último tramo («Etiqueta creada»). Después, la web de JRT copia los escaneos de FedEx en inglés, como `Arrived at FedEx hub`, `Departed FedEx hub` y `On the way`, todos «En tránsito». `Delivery option requested, hold request received - check back later for shipment status`, también de FedEx: el destinatario ha pedido que FedEx retenga el paquete, y FedEx ha recibido la solicitud («En tránsito»).

**Pasos de JRT y de UPS en los envíos a Estados Unidos.** En los envíos a Estados Unidos, JRT escribe solo en chino, y Peek muestra sus pasos en inglés, todos «En tránsito»:

| JRT escribe | Peek muestra | Qué significa para ti |
| --- | --- | --- |
| `…号航班` | «Booked on a flight» | Tiene plaza en un vuelo. En lugar de los puntos van el mes y el día, primero el mes: `10/22号航班` es el 22 de octubre. |
| `航班已飞` | «Flight has flown» | El vuelo ha despegado. |
| `航班抵达` | «Flight has arrived» | El vuelo ha llegado. |
| `提货中` | «Picking up the goods» | Lo están recogiendo en el aeropuerto, tras el aterrizaje y antes de la aduana. |
| `清关完成，已提货，待交仓` | «Customs clearance completed, goods picked up, awaiting hand-over to the warehouse» | Ha pasado la aduana y está recogido, a la espera de entrar en el almacén. |
| `已交仓` | «Handed over to the warehouse» | Entregado en el almacén de la empresa que reparte, antes del primer escaneo de UPS en uno de sus centros. |

Después, la web de JRT copia los escaneos de UPS en chino, y Peek los muestra con el inglés de la propia UPS:

| JRT copia de UPS | Peek muestra | Estado en Peek |
| --- | --- | --- |
| `发件人已创建标签，但是 UPS 尚未收到包裹。` | «Shipper created a label, UPS has not received the package yet.» | «Etiqueta creada» |
| `等待递送至 UPS Access Point? 地点。` | «Awaiting delivery to a UPS Access Point location.»: aviso de UPS de que el paquete irá a un UPS Access Point. Puede llegar antes del primer escaneo de JRT, y la web de JRT escribe el signo ® de UPS como interrogación. | el estado no cambia |
| `抵达设施`, `离开设施`, `UPS 设施处理` | «Arrived at Facility», «Departed from Facility», «Processing at UPS Facility»: llegada, salida y clasificación en centros de UPS. | «En tránsito» |
| `已提取` | «Picked Up», entre escaneos de centros de UPS. No es una recogida tuya. | «En tránsito» |
| `已装上递送车辆`, `准备今天递送` | «Loaded on Delivery Vehicle», «Out For Delivery Today»: en el vehículo de reparto. | «En reparto» |
| `已递送` | «Delivered» | «Entregado» |

En los envíos a Europa, las horas de los pasos de JRT van en hora de Pekín (UTC+8): las 17:00 allí son las 10:00 en la España peninsular con el horario de invierno (desde el 25 de octubre de 2026) y las 11:00 con el de verano; en Canarias, una hora menos. Los pasos copiados de DHL van, en cambio, en la hora local de DHL: los que empiezan por `The shipment …`, `The international shipment …`, `the instruction data …` o `A preferred location …`, `loaded to movement / tour vehicle` y los demás pasos del vehículo, `pick-up was successful.`, `not delivered-consignee …`, `not delivered-bad address`, `held for consignee collection` y `shipment will be returned to origin …`. Si uno de ellos nombra una ciudad de Alemania o del país de destino, Peek lo lee en la hora de esa ciudad. Si no nombra ninguna (un código de país a su lado no basta), lee los datos de la etiqueta y los pasos del centro de paquetería de origen, del centro de exportación y del transporte al país de destino en hora de Alemania, y los demás en la hora del país de destino (en la de Alemania si los datos de JRT no lo traen). Los escaneos copiados de UPS, y cualquier paso con lugar en Estados Unidos, Peek los lee en la hora local de ese lugar (el aviso de UPS sobre el Access Point, solo si nombra un lugar de Estados Unidos). Los pasos copiados de J&T Express México van en la hora de J&T en Ciudad de México, 14 horas menos que en Pekín, y así los lee Peek; los pasos propios de JRT en esa línea siguen en hora de Pekín.

## Quién reparte los paquetes de JRT en Europa y en Estados Unidos

**En los envíos a Europa**, el historial de JRT acaba con DHL, salvo en su línea a Irlanda con FedEx (más abajo), en su línea a España, que acaba con CTT Express, y en la de Polonia, que acaba con InPost. En las líneas de DHL, JRT entrega el paquete en una oficina de Deutsche Post, y su web copia los escaneos de DHL. Cuando JRT ya ha entregado el paquete, sus datos traen el número de DHL en lugar del de JRT, aunque siguen sin el nombre de la línea. Si Peek reconoce ese número como de DHL, muestra «Entrega con DHL» con el número (o «Anunciado a DHL, aún no recibido» mientras DHL solo lo tenga anunciado, sin ningún escaneo suyo) y pasa al seguimiento de DHL en cuanto DHL escanea el paquete (más abajo). Si no, pide a la tienda el número de DHL: con él, el seguimiento de DHL te lleva hasta la entrega (en [DHL Paket](carrier:dhl) tienes cómo son sus números, qué significan sus estados y quién entrega sus paquetes en España).

**En la línea a España**, `En tránsito internacional. Pendiente de recepción en CTT Express` quiere decir que CTT Express ya tiene el aviso del paquete, pero aún no lo ha recibido («En tránsito»). En la línea aérea a España, `It has been transferred to the provider` quiere decir que, tras el transporte desde los Países Bajos, el paquete ha pasado a la empresa que lo reparte: no es la entrega a ti ni un primer escaneo («En tránsito»). Ya en manos de CTT Express, la web de JRT copia sus pasos: `Enviado, Tu envío está en camino` («En tránsito») y `En reparto, Tu envío se entregará hoy` («En reparto»). Cuando los datos de JRT traen un número que Peek reconoce como de CTT Express, Peek hace lo mismo que con DHL: muestra «Entrega con CTT Express» con el número y pasa al seguimiento de CTT Express. Si no, pide a la tienda ese número y síguelo en [CTT Express](carrier:ctt-express).

**En los envíos a Estados Unidos**, el historial de JRT acaba con UPS: JRT deja el paquete en el almacén de la empresa que reparte (`已交仓`), y su web copia los escaneos de UPS hasta la entrega.

**En la línea a México**, el historial de JRT acaba con J&T Express México, cuyos pasos en español copia su web (más arriba).

**En la línea de JRT a Irlanda con FedEx en el nombre del producto**, el paquete pasa a FedEx, y desde entonces los datos de JRT traen el número de FedEx en lugar del suyo. Si ese número tiene uno de los formatos de FedEx, Peek muestra «Entrega con FedEx» con el número (o «Anunciado a FedEx, aún no recibido» mientras FedEx solo lo tenga anunciado) y pasa al seguimiento de FedEx en cuanto FedEx escanea el paquete, como con DHL (más abajo). Si FedEx reparte tu paquete y Peek no muestra su número, pídeselo a la tienda y síguelo en [FedEx](carrier:fedex).

**En otros casos**, Peek no sabe quién reparte los paquetes de JRT. Pregunta a la tienda qué empresa te entrega el pedido y con qué número: los intentos de entrega, los puntos de recogida y los plazos para recoger son cosa de esa empresa.

**Impuestos al importar en la UE.** Según la Comisión Europea, desde el 1 de julio de 2026 las compras en línea de hasta 150 € que llegan de fuera de la UE pagan un arancel de 3 € por tipo de producto, y desde el 1 de noviembre de 2026 pagan además una tasa de tramitación de 2 € por tipo de producto, también por encima de 150 €. ¿Te piden pagar algo para recibir el paquete? Mira [paquete retenido en aduanas](guide:customs).

## Paquete de JRT que no llega o seguimiento parado

**Solo los primeros pasos.** Si solo ves `货物电子信息已经收到`, `Shipment information received` o un paso de etiqueta de DHL o de FedEx, la tienda ha registrado el envío, pero nadie ha escaneado el paquete. Si en unos días no aparece nada más, pregunta a la tienda si lo envió de verdad.

**Esperando un vuelo.** Un paso de vuelo da el día para el que está reservado, y `航班延误，预计…号飞出 Flight delayed, estimated departure on …`, el nuevo día si se retrasa. Si pasa ese día sin un paso de salida, avisa a la tienda.

**Nada después de `已交服务商`, `Delivery to final service provider` o `已交仓`.** JRT ya ha hecho su parte. Si su web no copia los escaneos de DHL, de UPS, de FedEx o de J&T Express México y Peek no muestra el número de DHL o de FedEx, los siguientes pasos están en el seguimiento de la empresa que reparte: pide ese número a la tienda. Más en [el seguimiento de mi paquete no se actualiza](guide:tracking-not-updating) y [seguimiento de paquetes de China](guide:tracking-from-china).

**No sale nada.** Con un número que no conoce, la web de JRT muestra un solo resultado, con el número como referencia y todas las demás columnas vacías. Peek toma esa respuesta como un número no encontrado: muestra «Esperando a JRT» y, dos días después, «Revisa el número de seguimiento». Compara el número con el mensaje de la tienda, carácter por carácter.

**Dirección no encontrada.** Después de `not delivered-bad address`, revisa la dirección de tu pedido y avisa enseguida a la tienda. Si luego aparece `shipment will be returned to origin-bad address`, el paquete vuelve al origen: pide a la tienda el reembolso o un nuevo envío.

**Entregado, pero no ha llegado nada.** El escaneo de entrega es de la empresa que reparte, no de JRT: pregunta a esa empresa y después avisa a la tienda. Más en [paquete entregado pero no recibido](guide:delivered-not-received).

**Perdido o devuelto.** Fue la tienda quien contrató el envío con JRT, así que pídele a ella, o al marketplace, el reembolso o un nuevo envío. Mira [paquete perdido](guide:lost-parcel) y [paquete devuelto al remitente](guide:returned-to-sender).

## JRT: teléfono y atención al cliente

Peek no ha encontrado datos de contacto de JRT: no conoce ninguna web de la empresa aparte de su web de seguimiento, ni teléfono, ni correo electrónico, ni dirección para destinatarios. Fue la tienda quien contrató el envío con JRT: pregúntale a ella por tu pedido, y al marketplace si no responde.

## Seguir un paquete de JRT con Peek

[Peek](/) reconoce un número de JRT por su forma: JRT, diez cifras y MM, que no usa ningún otro transportista de su catálogo. También reconoce un enlace a la web de seguimiento de JRT (más arriba). Con una referencia UP de dieciséis cifras, Peek pregunta a la web de JRT si la conoce y, si es así, elige JRT. Las demás referencias no tienen una forma que Peek pueda reconocer: pégalas igualmente, porque Peek sigue más de 4500 transportistas, y luego pulsa «Cambiar» y elige JRT (también lo encuentras escribiendo 今日通 o Jinritong), o usa «Cambiar transportista» en un paquete que ya hayas añadido. Si usaste una referencia, Peek muestra después el número JRT bajo «JRT lo sigue con el número», hasta que JRT entrega el paquete y sus datos pasan a traer el número de DHL o de FedEx. Eso sí, Peek quita los guiones, así que una referencia con guiones no se encuentra a través de Peek: pide a la tienda el número JRT…MM.

Peek muestra el estado, cada paso con su lugar y, cuando los datos de JRT lo traen, el país de destino; el estado lo saca de los pasos, no del resumen que da JRT. Lee las horas en hora de Pekín, salvo en los casos que se explican más arriba, y te las muestra en la zona horaria de tu dispositivo. Aparta los pasos escritos más de doce horas antes de la hora que llevan, los escritos más de seis horas antes de la suya en el mismo segundo que uno de esos y los que tienen una fecha posterior a la consulta. Entonces, hasta que el paquete se entrega o vuelve al remitente, el historial empieza con «La web de JRT muestra todo el recorrido por adelantado, entrega incluida. Esos pasos no son escaneos reales.», y «Verlos» lista esos pasos en gris, cada uno con «Previsto para» y su día mientras ese día aún no ha llegado, «Escrito por adelantado para» cuando ya ha pasado. Un paso así nunca cuenta como escaneo: no cambia el estado ni genera avisos. Si uno de ellos es una entrega cuya hora ya ha llegado y ningún escaneo dice que el paquete se entregó o se devolvió, Peek añade bajo el estado: «La web de JRT muestra una entrega escrita por adelantado, no un escaneo real. Si no ha llegado nada, contacta con el vendedor.» Deja fuera los nombres, la dirección, los códigos postales, el peso, los importes, la firma y la prueba de entrega, y no muestra fecha prevista de entrega: JRT no da ninguna.

Peek sigue los paquetes a Estados Unidos en la web de JRT, con los escaneos de UPS que copia, salvo que los datos de JRT traigan el número de la empresa que reparte, como el 1Z… de UPS: entonces Peek pasa a esa empresa, como con los demás números que se explican abajo. En los envíos a Europa, cuando los datos de JRT traen un número que Peek reconoce como de DHL, Peek consulta también a DHL y pasa a su seguimiento en cuanto DHL muestra un escaneo igual de reciente o más que el último de JRT, sin perder los de JRT; hasta entonces sigue en la web de JRT, con los escaneos de DHL que copia. En la línea a Irlanda con FedEx en el nombre del producto, hace lo mismo con FedEx cuando los datos de JRT traen un número con uno de los formatos de FedEx. Peek también traspasa el paquete a Swiss Post, el correo suizo, cuando esos datos nombran a Swiss Post como línea de envío y dan su número, en un paquete que va a Suiza o Liechtenstein. Si los datos de JRT traen otro número en lugar del de JRT, Peek consulta al correo del país de destino cuando es un número postal internacional (dos letras, nueve cifras y dos letras) y, si no, a la única empresa cuyo formato de número encaja sin duda con él, y pasa a su seguimiento del mismo modo. Si la tienda te da otro número de la empresa que reparte, añádelo como un paquete aparte.

Mientras tengas el paquete abierto en Peek, o el día de su entrega con las notificaciones activadas, Peek consulta hasta una vez cada 10 minutos; si no, cada hora, como cuando JRT deja de dar noticias (12 horas en los primeros pasos, o dos días sin nada nuevo), y cada 6 horas tras siete días sin novedades en «Etiqueta creada». Cuando el paquete está «En reparto», el día del reparto consulta hasta una vez cada 2 minutos desde las 6:00, hora local, mientras responda la propia JRT o la empresa a la que pasó el paquete (cada 5 minutos mientras la consulta a esa empresa necesite un navegador, como puede pasar con DHL, FedEx y UPS). A través de servicios de seguimiento, consulta cada hora, cada 3 horas tras un día sin novedades y hasta cada 15 minutos el día del reparto, con la misma condición. Si esa empresa marca su propio ritmo, Peek lo respeta, también en reparto. Cuando las notificaciones del paquete están desactivadas y nadie ha abierto Peek ni su enlace durante una hora, Peek lo comprueba cada 6 horas, incluso en reparto. Ese estado lo marcan los pasos copiados de DHL, UPS, J&T Express México y CTT Express que arriba aparecen como «En reparto» y, tras un traspaso, el seguimiento de la nueva empresa. Puede avisarte con «Cada escaneo», «Pasos importantes» o «Solo la entrega». Con «Pasos importantes» te avisa de los pasos de JRT con el estado «En aduanas» y de su `returned shipment has been received by processing center`, de los escaneos copiados de DHL de reparto, intento de entrega, punto de recogida, entrega y devolución, de los de UPS de reparto y entrega, del paso copiado de J&T Express México `…está en camino a tu domicilio.` y del de CTT Express `En reparto, Tu envío se entregará hoy`, pero no de los vuelos de JRT, de `已交服务商` ni de `已交仓`. Peek no puede contactar con JRT ni con la tienda por ti.

## Preguntas sobre el seguimiento de JRT

### ¿Qué es JRT (今日通 / Jinritong) y cómo es su número de seguimiento?

JRT es 厦门今日通商贸有限公司 (Xiamen Jinritong), una empresa de logística de Xiamen, China. Sus números de envío tienen 15 caracteres (`JRT`, diez cifras y `MM`; nueve cifras indica que falta una) y su web de seguimiento funciona sobre la plataforma Hualei (华磊).

### ¿Por qué JRT pone «delivered» si mi paquete no ha llegado?

Por cómo traduce sus pasos al inglés: `Cargo delivered to airport` quiere decir que JRT entregó el paquete en el aeropuerto para el vuelo, y `Delivered to service provider` o `Delivery to final service provider`, que se lo pasó a la empresa que reparte. Ninguno es una entrega a ti.

### ¿Quién reparte los paquetes de JRT en España, Europa, EE. UU. y México?

En los envíos a Europa, JRT suele entregar a DHL (en su línea a España, a CTT Express; en Polonia, a InPost; en su línea con FedEx a Irlanda, a FedEx). En Estados Unidos el relevo es con UPS y en México con J&T Express México; en el resto de casos, pregunta a la tienda qué empresa reparte y con qué número.

### ¿Tengo que pagar aduanas o la tasa de 2 € de la UE por un envío de JRT?

Según la Comisión Europea, las compras en línea de fuera de la UE de hasta 150 € pagan un arancel de 3 € por tipo de producto (desde el 1 de julio de 2026) y las compras a distancia pagan además la tasa de tramitación de 2 € por tipo de producto (desde el 1 de noviembre de 2026), cualquiera que sea su valor.

### ¿Cómo contactar con JRT si mi paquete no llega o se pierde?

Contacta con la tienda o el marketplace donde compraste, porque fue la tienda quien contrató el envío con JRT. Aparte de su web de seguimiento, Peek no conoce ningún sitio web, teléfono ni correo de atención al destinatario de JRT.

:::sources
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nombre de la empresa y sus iniciales, plataforma Hualei, la web de seguimiento en una dirección numérica por HTTP sin cifrar, sus enlaces y ningún enlace publicado, formatos JRT…MM y UP, una O detrás de JRT leída como JRT, búsqueda por número o por referencia con sus guiones, textos de los pasos y sus estados, el inglés de los pasos solo en chino, los pasos solo en chino del final del trayecto a Europa, fechas mes.día, pasos copiados de DHL y la oficina de Deutsche Post, la ruta a Estados Unidos y los pasos copiados de UPS en hora local, el paso de FedEx y sus escaneos copiados, el número de DHL o de FedEx en los datos tras la entrega, el traspaso a DHL y, en la línea a Irlanda, a FedEx, traspaso a Swiss Post, hora de Pekín y hora local de DHL en sus pasos copiados, según la ciudad que nombran, la respuesta a un número desconocido, lo que Peek muestra, aparta y deja fuera, los pasos de DHL con dirección no encontrada, la línea por carretera de Xinjiang a Kazajistán, el vuelo retrasado, los pasos en español de la línea a México, el aviso de CTT Express, los pasos copiados de J&T Express México en hora de Ciudad de México, el despacho terminado en destino y los pasos de DHL de llegada al país de destino, centro de importación y vehículo de reparto (9 de noviembre), los pasos de DHL de destinatario ausente y de recogida en ParcelShop, con el texto de su enlace de ayuda (10 de noviembre), el paso del vuelo en el que se cargará el paquete (13 de noviembre), la frontera entre Kazajistán y Rusia en la línea por carretera, el paso a la empresa que reparte en la línea aérea a España y el aviso de UPS sobre el Access Point (14 de noviembre)
- [BOE: Orden PCM/186/2022, calendario de la hora de verano de 2022 a 2026](https://www.boe.es/buscar/doc.php?id=BOE-A-2022-4026) – fin del horario de verano el 25 de octubre de 2026; en Canarias, una hora menos
- [Comisión Europea: EU Customs Reform (en inglés)](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – arancel de 3 € desde el 1 de julio de 2026 en envíos de hasta 150 €, tasa de 2 € desde el 1 de noviembre de 2026
- [Comisión Europea: Guidance on the 3 EUR customs duty and Union handling fee (en inglés)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – tasa fija de 2 € por tipo de producto en ventas a distancia, también por encima de 150 €; qué es un tipo de producto
:::
