---
title: Seguimiento JCEX: números JCZ, estados y quién entrega
description: Sigue un paquete de JCEX desde China: cómo es un número de guía JCZ, qué significa cada estado, quién entrega en tu país y a quién preguntar si se detiene.
slug: seguimiento-jcex
published: 2026-11-29
updated: 2026-11-29
---

JCEX (佳成国际, Jiacheng International Logistics) es una empresa de logística en Hangzhou, China, que envía paquetes al extranjero para vendedores en línea y los entrega a un transportista de tu país para el último tramo, como [USPS](carrier:usps) en Estados Unidos o Colissimo en Francia. Sigue el número en el rastreador de JCEX, [track.jcex.com](https://track.jcex.com/), o en el cuadro de arriba. La tienda te lo facilita con los datos de envío de tu pedido.

## Número de seguimiento de JCEX: cómo es

JCEX no publica un formato de número. Sus números de guía empiezan por JCZ y terminan en DH o IN. Con dígitos inventados:

| Número | Qué es |
| --- | --- |
| `JCZ1234567890DH` | JCZ, 10 dígitos y DH (o IN, como en `JCZ1234567890IN`): una guía de JCEX. |
| `JCZ123456789DH` | Solo 9 dígitos: un número mal escrito, no tiene el formato de JCEX. |

Las minúsculas y los espacios no importan en Peek. El rastreador de JCEX acepta hasta 100 números a la vez, separados por comas.

**Dónde encontrarlo.** Ninguna página de JCEX explica cómo te llega el número. El vendedor contrata el envío y te da el número en el correo de envío o en la página del pedido. Si no lo encuentras, consulta [cómo encontrar tu número de seguimiento](guide:find-tracking-number).

**Un segundo número.** El rastreador de JCEX puede mostrar un segundo número, `跟踪单号` (número de seguimiento), junto a la guía cuando JCEX lo rellena. Peek no lo lee: cuando USPS o Colissimo realizan la entrega, sus escaneos aparecen en el historial de JCEX.

## Estados de seguimiento de JCEX explicados

El rastreador de JCEX está solo en chino, pero el texto de cada línea puede aparecer en inglés, en chino o en ambos idiomas, tras un desplazamiento UTC, una hora y un lugar. Las líneas habituales, en el orden en que suele pasar un paquete, junto con lo que muestra Peek mientras cada una es la más reciente:

| JCEX dice | Qué significa para ti | Peek muestra |
| --- | --- | --- |
| `Shipment order info received` | El vendedor envió el pedido a JCEX. JCEX todavía no tiene el paquete. | "Etiqueta creada" |
| `Arrive at the delivery point` | El almacén de JCEX en China recibió el paquete. No es tu punto de entrega local. | "En tránsito" |
| `Item outbound in sorting center` | Salió del centro de clasificación de JCEX. | "En tránsito" |
| `Departed from origin facility to airport` | En camino hacia el aeropuerto. | "En tránsito" |
| `Flight dispatched（航班已飞）` | El vuelo ha despegado. | "En tránsito" |
| `Flight arrived（航班已落地）` | Ha aterrizado en el país de destino. | "En tránsito" |
| `Customs held（清关中）` | Aduana de importación. La parte en chino dice "en despacho aduanero": no implica necesariamente un problema. | "En aduanas" |
| `Clearance processing complete（清关完成）` | Despacho aduanero completado. | "En tránsito" |
| `Handed over to the trucking company, waiting for transport（已交卡车公司 待运输）` | A la espera del camión hacia el transportista que entrega. | "En tránsito" |
| `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` | Entregado en el depósito del transportista final, no a ti. | "En tránsito" |
| `CONSIGNMENT RECEIVED BY OVERSEAS FORWARDER` | El transportista final ya tiene el paquete. | "En tránsito" |
| `out for delivery` | En reparto. | "En reparto" |
| `Delivered` | Entregado a ti. | "Entregado" |

`The order information has been sent` y `货物电子信息已经收到` significan lo mismo que la primera fila, y `到达收货点(包裹已入库)` indica que un punto de recepción de JCEX registró el paquete. `under clearance` es aduana de importación y `CUSTOMS CLEARANCE COMPLETE` su finalización. `InTransit_Arrival` e `InTransit_Departure` señalan un centro en Hong Kong, y `turck transferring（卡车运输中）` (ortografía de JCEX) un paquete en camión. Tras el traspaso llegan las líneas propias del transportista final: las de USPS en inglés, como `Departed USPS Regional Facility`, `In Transit to Next Facility` y `ARRIVAL AT POST OFFICE` (todas "En tránsito"), o las de Colissimo en francés. La línea de Colissimo `Votre colis est sur son site de distribution. Nous le préparons pour le mettre en livraison.` (en la oficina local de distribución, preparándolo para el reparto) aparece como "En reparto", y `Votre colis n'a pas pu vous être remis. Il sera mis en livraison demain (hors dimanche et jours fériés).` como "Intento de entrega". `Package has been created and is ready for pickup at the shippers location. This is a pre-transit status event code.` corresponde solo a la etiqueta del transportista final, antes de recibir el paquete: "Etiqueta creada".

Sobre las líneas, el rastreador de JCEX agrupa cada paquete bajo una etiqueta resumen, explicada en una nota: `收到信息` (pendiente de recogida), `运输中` (en tránsito), `到达待取` (esperando en un punto de entrega), `派送途中` (en reparto), `投递失败` (intento de entrega fallido), `可能异常` (posible incidencia), `运输过久` (mucho tiempo en tránsito sin entrega) o `查询不到` (sin seguimiento encontrado).

Hay dos detalles que suelen confundir. JCEX marca como entregado el traspaso al depósito del transportista final, por lo que su página puede etiquetar un paquete como `已签收` (firmado) mientras ese transportista aún lo tiene: revisa las líneas más recientes. Además, `Arrive at the delivery point` aparece al principio, en China, no cerca de ti.

## Quién entrega los paquetes de JCEX

JCEX no realiza la entrega final en tu país. Sus páginas indican que los paquetes pequeños (hasta 2 kg, por vía aérea) los entrega el servicio postal, y los envíos exprés más pesados el correo postal o un mensajero comercial. En los historiales leídos en el rastreador de JCEX, USPS entregó en Estados Unidos y Colissimo, el servicio de paquetería de [La Poste](carrier:la-poste), en Francia.

JCEX no publica normas sobre intentos de entrega, avisos de paso, puntos de recogida ni plazos de retención: esas reglas pertenecen al transportista final, y sus líneas en el historial de JCEX explican qué ocurrió. En un historial en Francia, Colissimo indicó que no pudo entregar el paquete y volvería a sacarlo a reparto al día siguiente (salvo domingos y festivos). Peek no muestra el número propio de ese transportista, así que pídeselo al vendedor si necesitas reprogramar una entrega.

## Paquete de JCEX que no llega o seguimiento bloqueado

**Quién gestiona el problema.** Los clientes de JCEX son los vendedores que envían con la empresa. JCEX no publica ninguna vía de reclamación para destinatarios, así que en caso de retraso, pérdida, daño o devolución, contacta con el vendedor o el mercado donde compraste.

**Aún sin seguimiento.** El rastreador de JCEX muestra `查询不到` sin líneas tanto para una guía nueva aún no escaneada como para un número que no reconoce; mientras tanto, Peek muestra "Esperando a JCEX". Si la respuesta de JCEX incluye la guía, ese estado se mantiene hasta el primer escaneo, sin pedirte que revises el número. Si dos días después JCEX sigue sin reconocer el número y ningún otro servicio ha respondido por él, Peek lo indica y añade que un paquete del extranjero puede tardar días en aparecer. En una cuenta de Peek, el número solo se vuelve a comprobar 3 y 7 días después de añadirlo, y deja de comprobarse a los 14 días, salvo que se actualice el paquete manualmente o se abra su enlace. En cualquier caso, si nada cambia, verifica el número con el vendedor. Si `Shipment order info received` sigue siendo la única línea un día después, Peek indica que el vendedor aún no ha entregado el paquete a JCEX: pregunta al vendedor cuándo lo hará.

**Sin novedades.** JCEX no aclara tras cuánto tiempo un paquete pasa a `运输过久`. Si no hay movimiento, pregunta al vendedor, que contrató el envío y puede consultar a JCEX. Más información en [por qué el seguimiento deja de actualizarse](guide:tracking-not-updating) y [seguir paquetes desde China](guide:tracking-from-china); para retenciones aduaneras o gastos de importación, que en la UE incluyen ahora una tasa de tramitación de 2 € por tipo de producto (vigente desde el 1 de noviembre de 2026), consulta [paquetes retenidos en aduanas](guide:customs).

**Entregado pero no está contigo.** Comprueba que la línea de entrega proceda del transportista final y no del traspaso de JCEX. Si procede de él, consulta [entregado pero no recibido](guide:delivered-not-received).

## Teléfono de contacto y atención al cliente de JCEX

Según lo consultado el 21 de octubre de 2026, JCEX ofrece un único conjunto de canales, todos en China:

- **Línea directa**: 400-887-1083, un número de servicio en China, de 9:00 a 18:00 hora de China, de lunes a viernes. Cerrado fines de semana y festivos.
- **Correo electrónico**: cs@jcex.com.cn, que el pie de su web señala como dirección de reclamaciones.
- **WeChat**: una cuenta de atención al cliente, indicada en el pie de su web con el mismo horario.
- **Sede central**: Jiacheng International, 8th floor, Building T4, Tiehui Development Centre, 520 Jiuhe Road, Shangcheng District, Hangzhou, Zhejiang, China.

Su página de contacto también enumera sucursales por toda China, orientadas a vendedores, sin contacto para destinatarios en el extranjero. Para el pedido, pregunta al vendedor; para la entrega final, al transportista que reparte.

## Sigue un paquete de JCEX con Peek

[Peek](/) identifica JCEX de inmediato a partir de un número `JCZ…DH` o `JCZ…IN`, un formato que ningún otro transportista de su catálogo comparte. También puedes pegar un enlace de track.jcex.com con `?nums=` y el número. Peek sigue únicamente números de guía JCZ de JCEX: si tienes un número de pedido, pide la guía al vendedor.

Peek consulta el propio seguimiento de JCEX y muestra el estado, el historial con el lugar de cada escaneo en un mapa, la hora de entrega y el país de destino. Muestra el texto en inglés de cada línea cuando JCEX lo incluye y las líneas del transportista final tal como las escribió, salvo coincidencias exactas como `Delivered`, que aparecen en las palabras de Peek. `Arrive at the delivery point` y el traspaso al depósito cuentan como en tránsito, no como listo para recoger ni entregado. La hora de cada escaneo se interpreta según el huso horario que JCEX asigna, el de China o el de tu país, y se muestra en tu propia zona horaria. Las filas fechadas después de la consulta y el calendario que JCEX escribe a veces por adelantado hasta el traspaso no son escaneos: Peek los excluye de los escaneos y muestra solo una vez una fila que JCEX repita. Una fila escrita por adelantado por JCEX nunca cuenta como escaneo: no cambia ningún estado ni fecha estimada y no envía alertas. El historial se abre entonces con "La web de JCEX muestra todo el recorrido por adelantado, entrega incluida. Esos pasos no son escaneos reales." hasta que el paquete se entregue o devuelva, y "Verlos" enumera esas filas, en gris, cada una con "Previsto para" y su día mientras ese día aún no ha llegado, "Escrito por adelantado para" cuando ya ha pasado. Si una de ellas es una entrega cuya hora ya ha llegado y ningún escaneo dice que el paquete se entregó o se devolvió, Peek añade bajo el estado: "JCEX muestra estimaciones, no escaneos reales. Si tienes alguna pregunta, contacta con el vendedor o con JCEX."

Como JCEX no indica el transportista final y Peek no lee el segundo número, Peek sigue el número de JCEX hasta el final en lugar de cambiar a USPS o Colissimo, cuyos escaneos llegan dentro del historial de JCEX. No muestra fecha estimada de entrega, servicio ni prueba de entrega para JCEX.

Mientras tienes el paquete abierto, o el día de entrega con las notificaciones activadas, comprueba hasta cada 10 minutos, o cada 2 minutos a partir de las 6:00 hora local el día en que el paquete sale a reparto, mientras responda el propio rastreador de JCEX (solo a través de servicios de seguimiento, cada hora, cada 3 horas tras un día sin novedades y hasta cada 15 minutos ese día); si no, cada hora. Puede avisarte con cada escaneo, solo pasos importantes o "Solo la entrega". Tras dos días sin novedades (12 horas mientras el paquete sigue mostrando "Etiqueta creada" o "Admitido por el transportista"), Peek comprueba cada hora, y cada 6 horas tras siete días sin novedades en "Etiqueta creada". Cuando las notificaciones del paquete están desactivadas y nadie ha abierto Peek ni su enlace durante una hora, Peek lo comprueba cada 6 horas, incluso en reparto. No puede contactar con JCEX ni con el vendedor por ti.

## Preguntas sobre el seguimiento de JCEX

### ¿Es fiable JCEX?

Sí. JCEX es la marca de Jiacheng International Logistics, fundada en el año 2000 en Hangzhou, China, en la que Huamao Logistics, una empresa cotizada en Shanghái, tiene participación desde 2021. Afirma ser proveedor logístico designado para plataformas como Alibaba.com, Cainiao y DHgate.

### ¿Qué significa "Arrive at the delivery point" en JCEX?

Significa que el almacén de JCEX en China ha recibido el paquete. Aparece cerca del inicio del historial, antes del vuelo, y no tiene nada que ver con un punto de entrega cercano a ti.

### ¿Por qué JCEX dice entregado si no tengo mi paquete?

JCEX registra como entregado el traspaso al depósito del transportista final: la línea `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` significa que el transportista local ya lo tiene. Espera a las líneas propias de ese transportista, que terminan con `Delivered`.

### ¿Quién entrega los paquetes de JCEX en Estados Unidos?

En los historiales hacia Estados Unidos leídos en el rastreador de JCEX, entregó USPS. Sus líneas, como `ARRIVAL AT POST OFFICE` y `out for delivery`, aparecen en el historial de JCEX.

### ¿Cuánto tarda JCEX en entregar?

En su línea de paquetes pequeños, JCEX indica a los vendedores de 13 a 16 días laborables a Estados Unidos, de 8 a 11 al Reino Unido y de 9 a 13 a Europa. La referencia a seguir es la estimación de la tienda para tu pedido.

:::sources
- [JCEX: 全球轨迹查询平台 (seguimiento)](https://track.jcex.com/) – rastreador solo en chino, hasta 100 números, etiquetas resumen y notas, textos de escaneo, transportistas finales observados, segundo número vacío, traspaso registrado como entregado
- [JCEX: 联系我们 (contacto)](https://www.jcex.com/bangzhuzhongxin/lianxiwomen/index.html) – línea directa, correo electrónico, horario, sede central, sucursales
- [JCEX: 佳成国际物流 (página principal)](https://www.jcex.com/) – correo de reclamaciones, atención al cliente en WeChat, horario, participación de Huamao
- [JCEX: 佳成介绍 (acerca de)](https://www.jcex.com/guanyujiacheng/jiachengjieshao/index.html) – fundada en 2000, vendedores de comercio electrónico transfronterizo, Huamao 2021
- [JCEX: sitio en inglés](https://enjc.jcex.com/) – Jiacheng International Logistics Co., Ltd, plataformas a las que presta servicio, correo de reclamaciones
- [JCEX: 国际小包 (paquetes pequeños)](https://www.jcex.com/chanpinyufuwu/guojixiaobaoyukuaidi/index.html) – hasta 2 kg, por vía aérea, entregado por el correo postal, plazos de entrega
- [JCEX: 国际快递与快运 (exprés y carga)](https://www.jcex.com/chanpinyufuwu/guojikuaiyun/1438101270410715138.html) – entregado por el correo postal o mensajeros comerciales
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – tasa de tramitación de la Unión de 2 € desde el 1 de noviembre de 2026
- [European Commission: Guidance on the 3 EUR customs duty and Union handling fee](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € por tipo de producto vendido a distancia, sea cual sea su valor
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – qué muestra Peek, formato de número, líneas de almacén y traspaso, textos de escaneo, líneas retransmitidas de USPS y Colissimo, filas escritas por adelantado
:::
