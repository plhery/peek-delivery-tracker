---
title: Seguimiento XLCourier: códigos XLC, paquetes pesados UK
description: Rastrea un paquete voluminoso XLCourier (XL Courier UK): códigos XLC y ZX, estados 100–1600, entrega 30–90 kg, firma POD y soporte en Birmingham.
slug: seguimiento-xlcourier
published: 2026-11-24
updated: 2026-12-25
---

XLCourier (*XL Courier Limited*, con sede en Birmingham) es una mensajería británica especializada en entregas B2B y de comercio electrónico pesadas y voluminosas, en especial paquetes de 30 a 90 kg como muebles, electrodomésticos, bicicletas eléctricas, baterías de gran capacidad, equipamiento de gimnasio y mercancía frágil o industrial. Con flota propia en el noreste, este y sur de Inglaterra junto con distribución nacional en el Reino Unido, XLCourier indica un plazo medio de 1 a 3 días laborables con seguimiento GPS en directo y prueba electrónica de entrega (POD). Puedes consultar un envío en [Track Your Order de XLCourier](https://www.xlcourier.com/trackOrder), o pegar tu número en el cuadro superior.

## Números de seguimiento de XLCourier: formatos XLC y ZX

Busca el número de seguimiento en el correo de expedición de la tienda, el aviso por SMS o la pantalla de pedido. Los números de XLCourier utilizan dos prefijos:

| Formato (inventado) | Qué es |
| --- | --- |
| `XLC48291736405` | Guía estándar de XLCourier UK: `XLC` seguido de 10 a 12 dígitos (13 a 15 caracteres en total). |
| `ZX48291736` | Código alternativo de XLCourier de 10 caracteres (`ZX` + 8 dígitos), admitido en su portal de seguimiento. |

Si tu envío voluminoso en el Reino Unido viaja con otra red británica de gran formato — como [XDP](carrier:xdp), [Parcelforce](carrier:parcelforce) o [APC Overnight](carrier:apc-overnight) — consulta [formatos de números de seguimiento](guide:tracking-number-formats) para identificar su prefijo.

## Qué significan los estados y códigos de XLCourier

El rastreador de XLCourier asigna a cada escaneo un código numérico (`100` a `1600`), un título breve y una línea descriptiva (con el motivo cuando falla un intento):

| Código y título XLCourier | Qué significa para ti | Peek muestra |
| --- | --- | --- |
| `100` (`Created`), `200` (`Scheduled`), `300` (`Out for Pickup`), `400` (`Pickup Failed`) | Datos enviados y recogida reservada o intentada; XLCourier todavía no ha recogido el paquete físico. | «Etiqueta creada» |
| `500` (`Picked Up`) | Recogido correctamente en el vendedor o almacén. | «Admitido por el transportista» |
| `600` (`Received`), `700` (`Pending Transit`), `800` (`In Transit`), `900` (`Scheduled`) | Llegado al depósito local o centro nacional de XLCourier, pendiente de transferencia, salido del hub o programado en una ruta de reparto. | «En tránsito» |
| `1000` (`Out for Delivery`) | Cargado en un vehículo de XLCourier para reparto hoy. | «En reparto» |
| `1100` (`Delivery Failed`) | No se pudo completar el intento de entrega (con el motivo si consta). | «Intento de entrega» |
| `1200` (`Return Scheduled`), `1300` (`Returning`), `1400` (`Return Failed`), `1500` (`Returned`) | Devolución programada, en camino de vuelta al remitente o ya en su poder (`1500`). | En camino de vuelta al remitente; `1500`: «Devuelto al remitente» |
| `1570` (`Destroyed`) | Paquete marcado como destruido en el sistema del transportista; contacta de inmediato con el vendedor. | «Requiere atención» |
| `1600` (`Delivered`) | Entregado al destinatario con firma electrónica POD. | «Entregado» |

XLCourier usa el mismo título `Scheduled` para el código `200` (recogida al remitente programada) y para el `900` (entrega al destinatario programada): la línea debajo del título los diferencia.

## Cómo funciona la entrega voluminosa de XLCourier en el Reino Unido

Según [xlcourier.com](https://www.xlcourier.com/) y [About Us de XLCourier](https://www.xlcourier.com/aboutUs):

- **Artículos pesados y especializados:** preparado para envíos de 30–90 kg y gran tamaño como sofás, armarios, electrodomésticos, bicicletas y patinetes eléctricos, estaciones de energía portátiles / baterías de alta capacidad, máquinas de gimnasio, vidrio/televisores y equipo industrial, manipulados con carretillas y correas acolchadas.
- **Plazo y avisos:** XLCourier señala un plazo medio de **1 a 3 días laborables**, con atención al cliente en el Reino Unido por chat en vivo, WhatsApp, SMS y correo electrónico, y seguimiento GPS del conductor el día de la entrega.
- **Prueba electrónica de entrega (POD):** los conductores recogen firma digital del destinatario y fotos POD desde varios ángulos al entregar.

## Paquete XLCourier retrasado, entrega fallida o daño

Como el vendedor o comercio británico es el cliente contractual de XLCourier, avisa siempre al vendedor además de contactar con XLCourier si una entrega pesada falla o llega dañada.

- **Entrega fallida (`1100`):** revisa el motivo del escaneo (por ejemplo restricciones de acceso, ausencia o dirección incompleta) y contacta enseguida con el soporte de XLCourier y con el vendedor antes de que se programe la devolución (`1200`).
- **Mercancía pesada o frágil dañada:** revisa el embalaje exterior antes de firmar el POD digital; fotografía golpes o cartones rasgados y comunica los daños visibles de inmediato al vendedor y a XLCourier.
- **Paquete bloqueado o desaparecido:** consulta [por qué deja de actualizarse el seguimiento](guide:tracking-not-updating), [entregado pero no recibido](guide:delivered-not-received), [paquete dañado](guide:damaged-parcel), [paquete perdido](guide:lost-parcel) y [devuelto al remitente](guide:returned-to-sender).

## Atención al cliente y contactos de XLCourier

Contactos oficiales publicados en [XLCourier Contact Us](https://www.xlcourier.com/contactUs):

- **Correo atención al cliente UK:** `customerservice@xlcourier.com`.
- **Teléfono UK:** `07476 947927`.
- **Atención al cliente Alemania:** `decustomerservice@xlcourier.com`, `+49 177 5831818`.
- **Dirección:** XL Courier Limited, Unit 40, Holly Park Industrial Estate, Spitfire Road, Birmingham, B24 9PB, Reino Unido.
- **Otros canales:** chat en vivo, WhatsApp, SMS y correo electrónico indicados en [xlcourier.com](https://www.xlcourier.com/).

> Desconfía de SMS no solicitados que exijan pagar con tarjeta online para «reprogramar» una entrega pesada en el Reino Unido. Verifica tu número `XLC` directamente en [xlcourier.com/trackOrder](https://www.xlcourier.com/trackOrder) o escribe a `customerservice@xlcourier.com`. Consulta [estafas por SMS de entrega](guide:delivery-scam-texts).

## Sigue un paquete de XLCourier con Peek

[Peek](/) reconoce automáticamente `XLC` + 10 a 12 dígitos (`XLC48291736405`, dígitos inventados) como XLCourier con alta confianza, y también enlaces pegados `xlcourier.com/trackOrder?number=`. Para códigos `ZX` + 8 dígitos (`ZX48291736`), pulsa «Cambiar» al añadirlo o «Cambiar transportista» en la ficha del paquete y selecciona XL Courier (buscar «XLCourier» o «XLC» también lo encuentra).

Peek lee directamente el seguimiento de XLCourier y muestra la fase («Etiqueta creada», «Admitido por el transportista», «En tránsito», «En reparto», «Intento de entrega», «Requiere atención», «Devuelto al remitente», «Entregado»), la línea de escaneo con el motivo de un intento fallido (sin teléfonos ni correos electrónicos) y el depósito o hub citado en las líneas de llegada. Los códigos de XLCourier (`100` a `1600`) fijan la fase; Peek no los muestra. XLCourier ofrece la hora de cada escaneo sin zona horaria: Peek aplica el huso horario del lugar (hora británica en un depósito del Reino Unido) y la muestra en la hora de tu dispositivo. Mientras el paquete está en camino, tu propio mapa puede terminar la ruta en la localidad de entrega, dato que los enlaces compartidos no muestran. El seguimiento de XLCourier no facilita fecha estimada, peso, nombre del servicio, hora de entrega separada ni socio local.

Mientras tienes el paquete abierto en Peek, o el día de entrega con las notificaciones activadas, Peek comprueba hasta cada 10 minutos; el día en que XLCourier muestra `1000` (`Out for Delivery`), cada 2 minutos desde las 6:00 según la hora local del último escaneo, mientras su propio sistema responda. En el resto de casos comprueba cada hora. El día de entrega, tras unas horas sin novedades, Peek comprueba con menos frecuencia. Tras 12 horas solo en «Etiqueta creada» o «Admitido por el transportista», o tras dos días sin novedades, comprueba cada hora, y cada 6 horas tras siete días en «Etiqueta creada». Cuando el seguimiento de XLCourier no responde y Peek sigue el paquete únicamente mediante servicios de seguimiento, comprueba cada hora, cada 3 horas tras un día sin cambios y hasta cada 15 minutos el día de reparto mientras lo tengas abierto o tengas las notificaciones activadas. Cuando las notificaciones del paquete están desactivadas y nadie ha abierto Peek ni su enlace durante una hora, Peek lo comprueba cada 6 horas, incluso en reparto.

Cuando el último escaneo tiene cuatro días y el paquete sigue en «Etiqueta creada», «Admitido por el transportista» o «En tránsito», Peek lo marca con la fecha de ese escaneo, por ejemplo «Sin novedades desde el lun 12 oct». Una vez superada «Etiqueta creada», la ficha muestra también «Los paquetes suelen quedarse sin novedades en vuelos largos, en la aduana o el fin de semana.», con un enlace «Pide ayuda a XL Courier» a su página de contacto. Tras tres semanas sin ningún escaneo nuevo, dice: «Nada nuevo desde hace más de tres semanas. Si el paquete aún no ha llegado, contacta con el vendedor.»

Puedes elegir los avisos «Cada escaneo», «Pasos importantes» o «Solo la entrega». Peek solo supervisa el seguimiento y no puede reservar franjas horarias, abrir mapas GPS del conductor ni concertar un nuevo reparto con XLCourier por ti.

## Preguntas sobre el seguimiento de XLCourier

### ¿Qué es XLCourier en el Reino Unido?

XLCourier (*XL Courier Limited*, con sede en Birmingham) es una mensajería británica especializada en paquetes pesados y voluminosos (normalmente de 30–90 kg), como muebles, electrodomésticos, bicicletas eléctricas, baterías grandes y equipos de fitness.

### ¿Cómo es un número de seguimiento de XLCourier?

La mayoría de los números de XLCourier empiezan por `XLC` seguido de 10 a 12 dígitos (por ejemplo `XLC48291736405`, dígitos inventados). Su seguimiento también admite códigos `ZX` + 8 dígitos (`ZX48291736`).

### ¿Cuánto tarda una entrega de XLCourier?

En [xlcourier.com](https://www.xlcourier.com/), XLCourier indica un plazo medio en el Reino Unido de **1 a 3 días laborables**, con prueba electrónica de entrega (POD) y firma al recibirlo.

### ¿Cómo contacto con el servicio al cliente de XLCourier en Reino Unido?

Escribe a `customerservice@xlcourier.com` o llama al `07476 947927` con tu código `XLC`. XLCourier también señala chat en vivo, WhatsApp y SMS en [xlcourier.com](https://www.xlcourier.com/).

:::sources
- [XLCourier: Home](https://www.xlcourier.com/) – mensajería británica de paquetes pesados/voluminosos (30–90 kg), 1–3 días laborables de media, GPS en vivo, firma POD y cobertura UK
- [XLCourier: About Us](https://www.xlcourier.com/aboutUs) – flujo TMS/WMS, manejo especializado, POD electrónico e historia de la empresa
- [XLCourier: Track Your Order](https://www.xlcourier.com/trackOrder) – portal público de seguimiento
- [XLCourier: Contact Us](https://www.xlcourier.com/contactUs) – `customerservice@xlcourier.com`, `07476 947927`, contactos en Alemania y sede en Birmingham (`Unit 40, Holly Park Industrial Estate, B24 9PB`) (URL de ayuda enlazada por Peek)
- [Universal Parcel Scraper: xlcourier](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/xlcourier) – formatos `XLC` / `ZX`, regla de enlace `trackOrder?number=`, códigos `100`–`1600`, zona horaria del lugar de escaneo, lectura de depósitos y URL de ayuda
:::
