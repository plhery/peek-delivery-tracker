---
title: Seguimiento HYWL: números TRK de Huiyi Logistics y escaneos
description: Sigue un paquete HYWL (Huiyi Logistics, 汇一物流) desde China: cómo son sus números TRK, qué significan sus escaneos en inglés y chino y a quién preguntar.
slug: seguimiento-hywl
published: 2026-11-29
updated: 2026-11-29
---

Huiyi Logistics (HYWL, 汇一物流) es 深圳市汇一物流有限公司, una empresa de logística en Shenzhen, China, que envía paquetes al extranjero para vendedores en línea. Si una tienda envió tu pedido con HYWL, tu número es TRK y doce caracteres más, o cuatro letras, dos dígitos, D, cuatro dígitos y cuatro letras: pégalo en el cuadro de arriba. El propio rastreador de HYWL está en su sitio web, en chino, y sus pasos aparecen en inglés, en chino o en ambos idiomas. HYWL no indica el nombre de la empresa que entrega en tu país.

## Número de seguimiento de HYWL: cómo es

Los números de HYWL existen en dos formatos, ambos de 15 caracteres. Con caracteres inventados:

| Número | Qué es |
| --- | --- |
| `TRK000000000000` | TRK y doce caracteres, cada uno un dígito o una letra de la A a la F: el formato que la web de HYWL ofrece como ejemplo. |
| `AAAA00D0000AAAA` | Cuatro letras, dos dígitos, D, cuatro dígitos y cuatro letras: el otro formato de HYWL. |
| `TRK00000000000` | Solo once caracteres tras TRK: no es el formato de HYWL. Comprueba si falta un carácter. |

Ningún otro transportista del catálogo de Peek usa ninguno de estos formatos, pero ambos son solo coincidencias débiles, así que Peek consulta el rastreador de HYWL antes de dar un número por suyo (más abajo). Los espacios, guiones y minúsculas no importan en Peek. El propio rastreador de HYWL lee el número exactamente como se escribe, así que introdúcelo allí en mayúsculas.

**Dónde encontrarlo.** El vendedor contrata el paquete con HYWL y te facilita el número en el correo de envío o en la página del pedido. Si no lo encuentras, consulta [cómo encontrar tu número de seguimiento](guide:find-tracking-number).

**Un enlace de seguimiento.** Un enlace al rastreador de HYWL que termine en `?number=` o `?trackingNumber=` seguido de un número abre ese paquete concreto. Pega el enlace entero en Peek: lee el número y asigna de inmediato el paquete a Huiyi Logistics.

## Estados de seguimiento de HYWL explicados

El registro de HYWL asigna a cada paso un estado y una descripción. Su rastreador muestra el estado del paquete arriba y después la hora, la descripción y el lugar de cada paso, del más antiguo al más reciente. Los estados:

| Estado de HYWL | Qué significa para ti | Peek muestra |
| --- | --- | --- |
| `Picked Up` | HYWL tiene el paquete. | "Admitido por el transportista" |
| `In Transit` | Cualquier etapa desde que sale del punto de recogida de HYWL en China hasta el trayecto dentro de tu país. | "En tránsito" |
| `Customs` | Un paso aduanero. Los que figuran en el código de Peek indican que terminó la aduana de exportación en China. | "En tránsito" para esos, "En aduanas" para cualquier otro |
| `Out for Delivery` | En reparto. | "En reparto" |
| `Delivered` | Entregado. | "Entregado" |

Las descripciones aportan más detalle. En el orden en que un paquete las recibe:

| HYWL dice | Qué significa para ti | Peek muestra |
| --- | --- | --- |
| `Shipment accepted, received by SZHYWL`, `SZHYWL已收取邮件` | HYWL (SZHYWL) ha recibido el paquete. Es el primer paso, con una ciudad y un código de oficina. | "Admitido por el transportista" |
| `Departed Pickup Point`, `离开收寄点` | Ha salido del punto donde HYWL lo recibió. | "En tránsito" |
| `Arrival at Origin Processing Center`, `Departure from Origin Processing Center` | En un centro de procesamiento en China y luego saliendo de él. | "En tránsito" |
| `邮件到达处理中心`, `邮件离开处理中心` | Llegó a un centro de procesamiento y luego salió de él. | "En tránsito" |
| `Received by Carrier`, `承运商接收` | El transportista de la línea de HYWL recogió el paquete de HYWL. No es un envío nuevo. | "En tránsito" |
| `Departure from`, `启运` | Salió del lugar indicado entre paréntesis. | "En tránsito" |
| `In Transit`, `快件在该国内转运中, 干线中转` | En camino. El texto en chino indica que circula dentro de China, en el transporte troncal. | "En tránsito" |
| `Customs Clearance Completed`, `出口清关完成` | Aduana de exportación en China completada. No es la aduana de tu país. | "En tránsito" |
| `Departure from International Hub`, `Arrival at Transit Hub` | Salió de un centro internacional y llegó a un centro de tránsito en ruta. | "En tránsito" |
| `Arrival at` | Llegó al país de destino, indicado por su código entre paréntesis. | "En tránsito" |
| `邮件在该国内转运中` | Circulando dentro del país de destino. | "En tránsito" |
| `Arrival at Processing Center`, `Departure from Processing Center` | En un centro de procesamiento de tu país y luego saliendo de él, con tu ciudad entre paréntesis. | "En tránsito" |
| `Dispatching`, `出门投递` | En reparto. | "En reparto" |
| `Delivered`, `已妥投` | Entregado. | "Entregado" |

**Lugares.** Los pasos de HYWL en tu país indican tu localidad y código postal, y su primer paso una ciudad y un código de oficina. Peek da a cada paso solo la localidad como lugar, pero el texto del paso conserva el código postal y cualquier nombre tras "signed by" o 签收人, tal como los escribe HYWL. Un enlace compartido muestra la entrega como "Entregado" y omite los demás pasos que nombran tu localidad y código postal.

**Pasos en dos idiomas.** Cuando HYWL escribe un paso en inglés y luego en chino con el mismo lugar (`Dispatching` y después `出门投递`, por ejemplo), Peek conserva solo la mitad en inglés, con el lugar entre corchetes.

**Horas.** El rastreador de HYWL imprime cada hora sin zona horaria. Los pasos cuyo lugar aparece en chino, o en Shenzhen, Guangzhou, Dongguan, Huizhou o Hong Kong, están en hora de Pekín: en invierno, las 20:00 allí son las 12:00 en Londres y las 7:00 en Nueva York.

**Pasos fechados en el futuro.** La página de seguimiento de HYWL indica que su personal crea los pedidos y mantiene su seguimiento en un sistema interno. Su registro puede incluir pasos fechados más allá del momento en que consultas, y el rastreador de HYWL los muestra igualmente, bajo un estado que también puede ir adelantado. Peek retiene cada uno de esos pasos del rastreador de HYWL hasta que haya pasado su hora: un paso en China según la hora de Pekín, cualquier otro según su hora leída como UTC. Peek se guía por los pasos que conserva, no por el estado de HYWL. Un paso con fecha futura aún no ha ocurrido, ni siquiera `Delivered`.

## Quién entrega los paquetes de HYWL

La web de HYWL dice que ofrece líneas con entrega en el extranjero, pero no nombra ninguna empresa que las entregue, y el rastreador de HYWL no muestra ni la empresa ni su número para el paquete. El código de Peek tampoco nombra ninguna para ningún país. Por tanto, Peek no sabe quién entrega los paquetes de HYWL en Estados Unidos, el Reino Unido, Irlanda, Canadá o Australia, y no puede transferirles el paquete.

Los propios pasos de HYWL llegan hasta la entrega: `Dispatching` y luego `Delivered`. Peek no encontró plazos de entrega de HYWL ni reglas sobre intentos de entrega, avisos, puntos de recogida o tiempo de retención: dependen de la empresa que entrega. Si la entrega falla, pregunta al vendedor qué empresa entrega tu pedido y pide su número de seguimiento, y luego consulta [entrega fallida](guide:missed-delivery).

## Paquete de HYWL que no llega o seguimiento bloqueado

**"暂时无法获取轨迹，请确认单号是否正确或稍后再试。"** El rastreador de HYWL muestra esto cuando no encuentra el número o no puede responder: "no se puede obtener el seguimiento por ahora, comprueba que el número sea correcto o inténtalo más tarde". Revisa el número carácter por carácter, en mayúsculas. Si tras unos días no aparece nada, pregunta al vendedor si el paquete se envió realmente.

**"已查到单号，暂无更多轨迹节点。"** "Número encontrado, sin más pasos de seguimiento por ahora": el pedido existe, pero HYWL aún no ha añadido ningún paso. Pregunta al vendedor cuándo entregó el paquete.

**El rastreador de HYWL muestra más que Peek.** Peek retiene los pasos del rastreador de HYWL fechados después del momento de la consulta, por lo que la página de HYWL puede mostrar pasos que Peek no muestra. Comprueba sus horas: un paso fechado en el futuro aún no ha sucedido. Guíate por el plazo de entrega estimado por la tienda y pregunta al vendedor cuando haya pasado. Más información en [por qué el seguimiento deja de actualizarse](guide:tracking-not-updating) y [seguir un paquete desde China](guide:tracking-from-china).

**Nada después de `Arrival at`.** El paquete ha llegado a tu país. En Irlanda y el resto de la UE, un pedido online de fuera de la UE paga un arancel aduanero de 3 € por tipo de producto cuando vale 150 € o menos (desde el 1 de julio de 2026) y, desde el 1 de noviembre de 2026, una tasa de tramitación de la UE de 2 € por tipo de producto cualquiera que sea su valor. HYWL no indica quién los paga. Si te piden pagar gastos de importación, consulta [paquetes retenidos en aduanas](guide:customs). Si permanece parado varios días, pregunta al vendedor qué empresa lo entrega y con qué número.

**`Delivered`, pero no ha llegado nada.** Primero revisa la hora del paso: si todavía está en el futuro, el paso no ha ocurrido. Si ya pasó, avisa al vendedor y pregunta qué empresa entregó. Consulta [entregado pero no recibido](guide:delivered-not-received).

**Perdido o devuelto.** El vendedor contrató el envío con HYWL, así que es al vendedor o al mercado a quien debes pedir un reembolso o un paquete nuevo. Consulta [paquetes perdidos](guide:lost-parcel) y [devuelto al remitente](guide:returned-to-sender).

## Teléfono de contacto y atención al cliente de HYWL

Según lo consultado el 30 de octubre de 2026, la web de HYWL está en chino y dirigida a vendedores que contratan envíos. Muestra una dirección en el distrito de Yantian en Shenzhen, y 待补充 ("por añadir") donde deberían estar su teléfono y su correo electrónico.

El vendedor contrató el paquete con HYWL y es a quien debes consultar sobre tu pedido, o al mercado si el vendedor no responde.

## Sigue un paquete de HYWL con Peek

[Peek](/) no puede estar seguro de un número de HYWL solo por su formato. Pégalo igualmente: Peek sigue más de 5.500 transportistas. Mientras lo añades, Peek consulta al rastreador de HYWL ("Comprobando servicios de seguimiento…") y muestra "Huiyi Logistics tiene este paquete." cuando el rastreador conoce el número. Si no, pulsa "Cambiar" y elige Huiyi Logistics bajo "Encaja con este número" (escribir HYWL o 汇一物流 también lo encuentra), o usa "Cambiar transportista" en un paquete que ya hayas añadido.

Si añades un número TRK sin elegir transportista y HYWL aún no lo registra, Peek muestra "Probablemente Huiyi Logistics" y "Esperando el primer escaneo de Huiyi Logistics", y sigue preguntando. Tras una semana, te pide que compruebes el número o elijas otro transportista.

Peek muestra el estado, cada paso con su lugar y el país de destino cuando el registro de HYWL lo incluye. Lee los pasos en China en hora de Pekín, deduce el huso horario de los demás según su lugar o el tramo en el que estaba el paquete y muestra cada hora en tu zona horaria, de la más reciente a la más antigua; en peektracker.com y en las apps para iPhone y Android, el historial termina con "Horas en tu zona horaria:" y su nombre. Omite el país de origen. Mientras el paquete está en camino, la ruta de tu propio mapa puede terminar en tu localidad; los enlaces compartidos no la muestran. HYWL no ofrece fecha estimada de entrega, peso, empresa de entrega ni su número, nombre del remitente o destinatario ni prueba de entrega, así que Peek no muestra ninguno de ellos.

Cuando no se puede contactar con el rastreador de HYWL, Peek pregunta en su lugar a servicios de seguimiento y muestra el historial que tienen, con sus propias palabras. Sus copias pueden mostrar pasos fechados en el futuro, pero un paso fechado más de una hora después de la comprobación de Peek nunca pasa a ser el estado del paquete. Así que revisa la hora de cada paso.

Peek se mantiene en el rastreador de HYWL: si el vendedor te da el número de la empresa que entrega, añádelo como un paquete aparte. Mientras tienes el paquete abierto, o el día de entrega con las notificaciones activadas, Peek comprueba hasta cada 10 minutos. Con `Dispatching` o `出门投递`, el paquete muestra "En reparto" y, bajo las mismas condiciones, Peek comprueba hasta cada 2 minutos, pero solo mientras responda el propio rastreador de HYWL, el día de ese paso y desde las 6:00 hora local; mientras respondan los servicios de seguimiento, es cada hora, cada 3 horas tras un día sin cambios, y hasta cada 15 minutos ese día, solo mientras tengas el paquete abierto o las notificaciones activadas. De otro modo, y tras dos días sin novedades (12 horas mientras el paquete siga mostrando "Etiqueta creada" o "Admitido por el transportista"), Peek comprueba cada hora, y cada 6 horas tras siete días sin novedades en "Etiqueta creada". Cuando las notificaciones del paquete están desactivadas y nadie ha abierto Peek ni su enlace durante una hora, Peek lo comprueba cada 6 horas, incluso en reparto. Puede avisarte de cada escaneo, solo pasos importantes o solo la entrega: "Pasos importantes" cubre `Dispatching` y `Delivered`, no la aduana de exportación ni la clasificación de HYWL. Peek no puede contactar con HYWL ni con el vendedor por ti.

## Preguntas sobre el seguimiento de HYWL

### ¿Qué es HYWL (汇一物流)?

深圳市汇一物流有限公司 (Huiyi Logistics), una empresa de logística en Shenzhen, China. Afirma haberse fundado en 2013 y enviar paquetes al extranjero para vendedores online transfronterizos y empresas comerciales. Sus números empiezan por TRK o llevan una D entre dígitos.

### ¿Dónde puedo seguir un paquete de HYWL?

En el cuadro de arriba, o en el rastreador de HYWL en szhywl.it.com, en chino: escribe el número en mayúsculas y pulsa 官网查询. Su otro botón, 17TRACK 查询, abre el mismo número en 17TRACK, un servicio de seguimiento.

### ¿Qué significan 出门投递 y 已妥投 en el seguimiento de HYWL?

出门投递 es en reparto, `Dispatching` en la redacción en inglés de HYWL. 已妥投 es entregado: `Delivered`. Comprueba la hora del paso: el rastreador de HYWL también muestra pasos fechados en el futuro, y esos aún no han ocurrido.

### ¿Quién entrega los paquetes de HYWL en mi país?

HYWL no lo indica, y su rastreador no muestra empresa de entrega ni número; el código de Peek tampoco nombra ninguna. Pregunta al vendedor qué empresa entrega tu pedido.

### ¿Con quién contacto por un paquete de HYWL perdido?

Con el vendedor al que compraste: él contrató el envío con HYWL. La web de HYWL no indica ningún teléfono ni correo electrónico, solo 待补充 ("por añadir").

:::sources
- [Huiyi Logistics: 深圳市汇一物流有限公司 (página principal)](https://www.szhywl.it.com/) – nombre de la empresa, Shenzhen, 2013, clientes y servicios, entrega en el extranjero, los dos botones del rastreador, dirección en Yantian, teléfono y correo "por añadir"
- [Huiyi Logistics: 物流轨迹查询 (seguimiento)](https://www.szhywl.it.com/track.html) – rastreador público, pedidos y seguimiento mantenidos en el sistema interno, sus mensajes, horas impresas tal como se guardan, el enlace que abre un paquete
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – arancel de 3 € por tipo de producto hasta 150 € desde el 1 de julio de 2026, tasa de tramitación de 2 € desde el 1 de noviembre de 2026
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nombres, formatos de número y su coincidencia débil, enlaces, códigos, textos y sus estados, mitad en inglés de pasos bilingües, lugares y códigos postales, hora de Pekín, pasos fechados en el futuro retenidos, sin empresa de entrega, qué muestra y omite Peek
:::
