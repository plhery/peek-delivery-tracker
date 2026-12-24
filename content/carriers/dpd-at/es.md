---
title: Seguimiento DPD Austria: estados, Pickup y contacto
description: Sigue un paquete de DPD en Austria: número de 14 dígitos y PIN, estados de myDPD, plazos en Pickup, aduanas y contacto DPD Austria.
slug: seguimiento-dpd-austria
published: 2026-11-23
updated: 2026-12-25
---

DPD Austria es una empresa privada de paquetería con sede en Leopoldsdorf. Dentro de Austria suele entregar en un día laborable desde que recibe el paquete de la tienda. Sigue un envío en [myDPD](https://www.mydpd.at/), la web y aplicación de seguimiento de DPD Austria, con el número de paquete de 14 dígitos del correo de envío de la tienda, o pégalo en el recuadro superior.

## Número de paquete y PIN de DPD Austria

El número de paquete de DPD tiene 14 dígitos. Lo envía la tienda, o DPD por correo electrónico si la tienda facilitó tu dirección; con cuenta myDPD aparece en «My parcels». El PIN (*Parcel Information Number*) viene en el aviso rojo y blanco que DPD deja cuando no estás. myDPD acepta ambos; Peek necesita el número de paquete. Formatos que Peek reconoce:

| Número (inventado) | Qué es |
| --- | --- |
| `06204819273645` | 14 dígitos que empiezan por 0620 a 0630, 0632 a 0635, 0643 a 0645 o 0649: número de paquete de uno de los depósitos de DPD Austria. |
| `01904819273645` | 14 dígitos que empiezan por 0101 a 0199: Peek lo lee primero como un número de [DPD Germany](carrier:dpd-de). DPD Austria puede entregarlo igualmente (ver más abajo). |

Si tu etiqueta muestra una letra o un dígito más tras los 14 dígitos, omítelo. Si el correo de la tienda nombra a [Austrian Post](carrier:austrian-post), GLS Austria u otro transportista, el número pertenece a ese transportista. ¿No tienes número? Consulta [cómo encontrar tu número de seguimiento](guide:find-tracking-number).

## Qué significan los estados de seguimiento de DPD Austria

myDPD muestra cada escaneo con el depósito correspondiente, en alemán o en inglés. En el orden habitual de un paquete (una *Paketstation* es una taquilla de paquetería):

| myDPD muestra | Qué significa para ti |
| --- | --- |
| `Auftragsdaten übermittelt` | El remitente ha enviado los datos del paquete a DPD, pero aún no el paquete. En la FAQ inglesa de DPD figura como «Order data transmitted to DPD». |
| `Paket unterwegs` | DPD ya tiene el paquete: recogido en el primer depósito o escaneado en un centro intermedio. |
| `Im Paketzustellzentrum` | En el depósito encargado de la entrega. Lo siguiente es el reparto. |
| `Unfortunately, parcel was loaded incorrectly and will be delivered soon.` | Cargado en el vehículo equivocado. Otro depósito lo escaneará antes de entregarlo. |
| `In Zustellung` | En reparto con el conductor hacia tu dirección. |
| `Empfänger leider nicht angetroffen.`, `Unfortunately, consignee not present. Notification was left.` | No había nadie en casa. El repartidor dejó un aviso. |
| `Unfortunately, parcel was not delivered.` | No se entregó en esa ruta. Vuelve al depósito para otro intento. |
| `In Zustellung an Pickup Paketstation`, `In delivery to Pickup parcel shop` | Tras un intento fallido, el conductor lo lleva a una taquilla o tienda Pickup. |
| `Paket wurde in der Pickup Paketstation hinterlegt`, `Parcel was handed over to Pickup parcel shop`, `Takeover by Pickup parcel shop` | Disponible en una taquilla o tienda Pickup. DPD envía un código de recogida por correo o SMS, con la dirección si es una taquilla. |
| `Paket durch Empfänger abgeholt` | Recogido en el punto Pickup. |
| `Paket wurde erfolgreich abgestellt` | Dejado en el lugar autorizado mediante permiso de depósito (*deposit okay*), como tu garaje. |
| `Parcel was not picked up` | No se recogió a tiempo en la tienda Pickup. La devolución al remitente suele iniciarse en ese mismo minuto. |
| `Parcel will be returned to the sender.` | El paquete inicia el regreso al remitente. |
| `Parcel was picked up by driver from Pickup parcel shop` | Un conductor lo recogió en una tienda Pickup: al principio es el envío depositado por el remitente; tras esperarte allí, es el regreso al remitente. |

## Entregas de DPD en Austria: Predict, cambios y puntos Pickup

**Predict.** Si la tienda facilita tu correo o móvil a DPD, DPD avisa con antelación de cuándo llegará el paquete. El día de entrega, Live-Tracking muestra una franja horaria y un mapa actualizado cada 15 minutos. La franja no está garantizada, pues el tráfico y el clima pueden alterarla. En paquetes del extranjero, guíate por la estimación de la tienda.

**Cambiar la entrega.** Regístrate en myDPD para modificar la entrega hasta poco antes de la llegada, con el número de paquete o el PIN: otro día o dirección, un vecino concreto, una tienda o taquilla Pickup, o un permiso de depósito en un lugar elegido (por ejemplo, la terraza). Con cuenta también puedes fijar un punto/taquilla favorito o un permiso general para todos tus envíos.

**Si no hay nadie.** DPD puede entregar el paquete a cualquier persona presente en tu domicilio u oficina que lo acepte, sin pedir identificación. Tras un primer intento fallido, DPD puede dejarlo a un vecino o, si no hay ninguno, en la tienda o taquilla Pickup más cercana, indicándote nombre y dirección. El aviso y myDPD señalan dónde está. Más en [entregas fallidas](guide:missed-delivery).

**Recogida.**
- Tienda Pickup: 7 días naturales, con recordatorios a los 3 y 5 días. Muestra el código de recogida del correo o SMS de DPD, o presenta tu documento de identidad y firma. DPD no puede reenviar el código y myDPD no lo muestra. Cada comercio mantiene su propio horario.
- Taquilla Pickup (*Paketstation*): 5 días naturales, con recordatorio a los 3 días. Necesitas el código del correo o SMS. Las taquillas abren las 24 horas.

Pasado el plazo, el paquete vuelve al remitente: pide a la tienda que lo envíe de nuevo. Consulta [paquetes no recogidos](guide:uncollected-parcel) y [devuelto al remitente](guide:returned-to-sender).

## Paquete DPD retrasado, perdido, dañado o en aduanas

Para un reembolso o nuevo envío, habla con la tienda: ella tiene el contrato con DPD.

**Sin novedades.** `Auftragsdaten übermittelt` durante días indica que la tienda aún no entregó el paquete a DPD: DPD pide contactar con el remitente. Si Live-Tracking no cambia en varias horas el día de entrega, contacta con DPD indicando tu número de paquete. Ver [por qué el seguimiento no se actualiza](guide:tracking-not-updating).

**Entregado pero no recibido.** Como recomienda DPD, revisa primero tu lugar de depósito autorizado y pregunta al vecino indicado en el aviso. ¿Sigue sin aparecer? Usa el formulario de DPD para destinatarios («Where was my parcel delivered/handed over.») y avisa a la tienda. Más en [entregado pero no recibido](guide:delivered-not-received).

**Perdido.** Si nadie localiza el envío, contacta con atención al cliente de DPD y con la tienda. Consulta [paquetes perdidos](guide:lost-parcel).

**Dañado.** DPD investiga daños solo a petición del remitente, así que avisa a la tienda: ella reclama a DPD y, según sus condiciones, te ofrece reembolso o reposición. Las condiciones de DPD exigen notificar daños ocultos por escrito en un máximo de seis días naturales y daños visibles justo tras la entrega. Ver [paquetes dañados](guide:damaged-parcel).

**Aduanas.** Las compras online de fuera de la UE pagan un arancel europeo de 3 € por artículo en paquetes de hasta 150 € desde el 1 de julio de 2026 y una tasa de gestión de la Unión de 2 € por artículo, cualquiera que sea el valor, desde el 1 de noviembre de 2026. Un artículo agrupa bienes con igual clasificación arancelaria, descripción y, cuando corresponda, origen. Las páginas de DPD Austria no detallan cómo repercute estos importes: pregunta a la tienda si ya estaban incluidos. Más en [paquetes retenidos en aduanas](guide:customs).

## Contacto y atención al cliente de DPD Austria

Peek no puede contactar con DPD ni con la tienda por ti. En las páginas de DPD Austria:

- **Teléfono:** 05 03 73 420 (+43 5 03 73 420 desde el extranjero), línea para particulares, de lunes a viernes de 7:00 a 18:00 (hora de Austria).
- **En línea:** [formulario de contacto de DPD Austria para destinatarios](https://www.dpd.com/at/en/support/contact-form-consignee/), con número de paquete o PIN, nombre y correo. DPD pide usar un único canal cada vez para no ralentizar la gestión.
- **Correo postal:** DPD Direct Parcel Distribution Austria GmbH, Arbeitergasse 46, 2333 Leopoldsdorf.

> Circulan correos y SMS falsos en nombre de DPD. DPD aconseja: no pagues, no abras adjuntos, no pulses sus enlaces para iniciar sesión y borra el mensaje. Si has perdido dinero, DPD recomienda acudir a la policía. Ver [mensajes falsos de entrega](guide:delivery-scam-texts).

## Seguir un paquete de DPD Austria con Peek

Pega el número de 14 dígitos en [Peek](/). No hace falta código postal.

Si el número entra en los rangos de depósitos de DPD Austria, Peek consulta a DPD Austria entre los primeros transportistas, estés donde estés, y muestra «DPD Austria tiene este paquete.» cuando myDPD lo reconoce y su último escaneo está en Austria. Si DPD aún no lo registra, verás «aún no encontrado · Peek seguirá comprobando». Añádelo igual: la página del paquete pregunta «¿Sabes quién lo entrega?», con DPD en primer lugar, mientras Peek sigue comprobando.

Otros números de 14 dígitos no apuntan directamente a DPD Austria, ya que sirven para varias filiales DPD y otros transportistas. Si DPD Austria lleva tu envío, pulsa «Cambiar» y elige DPD Austria (también aparece como «DPD Österreich» o «DPD AT»), o usa «Cambiar transportista» si ya lo añadiste. Un enlace de myDPD (`?p=` o `/meine-pakete?ipn=`) o de dpdgroup.com/at/ con `parcelNumber=` asigna DPD Austria de inmediato.

**Desde otra filial de DPD.** Si el envío sale con [DPD Netherlands](carrier:dpd-nl), DPD Belgium o DPD Hungary, cuando DPD lo sitúa en un depósito de entrega en Austria o más adelante, Peek pregunta a DPD Austria con el mismo número y cambia a seguirlo en cuanto myDPD muestra un escaneo igual de reciente. Antes de eso, la ficha ya señala a DPD Austria como quien entrega. Un paquete de [DPD Germany](carrier:dpd-de) permanece bajo DPD Germany: al entrar en Austria, Peek lee también myDPD y muestra sus escaneos cuando son más completos.

**Qué ves.** El estado, el historial con el texto de myDPD y la ciudad y país de cada depósito, y la hora de entrega en hora de Austria (un escaneo en otro huso horario conserva su hora local). Un paquete en punto Pickup figura como «Listo para recoger». Peek omite nombres, direcciones, franja horaria, punto Pickup, quién firmó y opciones de entrega, y no muestra fecha prevista; myDPD tampoco da el peso. Consulta el punto Pickup en myDPD o en el aviso, y el código en el correo o SMS de DPD.

Mientras el paquete está abierto en Peek, o el día de la entrega con las notificaciones activadas, Peek lo comprueba hasta cada 10 minutos, y cada 2 minutos desde las 6:00, hora de Austria, el día que DPD lo escanea en reparto, mientras responda el propio rastreador de DPD Austria (solo a través de servicios de seguimiento, cada hora, cada 3 horas tras un día sin novedades y hasta cada 15 minutos ese día); si no, cada hora. El día de entrega, tras unas horas sin novedades, Peek comprueba con menos frecuencia. Puedes elegir alertas de «Cada escaneo», «Pasos importantes» o «Solo la entrega». Tras dos días sin novedades (12 horas si sigue en «Etiqueta creada» o «Admitido por el transportista»), Peek revisa cada hora, y cada 6 horas tras siete días sin novedades en «Etiqueta creada». Cuando las notificaciones del paquete están desactivadas y nadie ha abierto Peek ni su enlace durante una hora, Peek lo comprueba cada 6 horas, incluso en reparto. Si el paquete pasa cuatro días sin una línea nueva en «Etiqueta creada», «Admitido por el transportista» o «En tránsito», Peek muestra «Sin novedades desde el …» con el día de esa línea y un enlace «Pide ayuda a DPD Austria». Para cambiar la entrega, usa myDPD.

## Preguntas sobre el seguimiento de DPD en Austria

### ¿Cuánto tarda DPD en entregar en Austria?

Normalmente un día laborable dentro de Austria desde que DPD recibe el paquete de la tienda. Antes de eso, myDPD puede mostrar `Auftragsdaten übermittelt`.

### ¿Cuánto tiempo guarda DPD un paquete en tienda o taquilla Pickup?

7 días naturales en una tienda Pickup y 5 en una taquilla Pickup (*Paketstation*). Después vuelve al remitente.

### ¿Qué es el número PIN de DPD?

El *Parcel Information Number* impreso en el aviso que deja DPD si no estás. myDPD lo acepta; en Peek debes usar el número de paquete de 14 dígitos.

### ¿Qué significa Auftragsdaten übermittelt?

La tienda ha enviado a DPD los datos del paquete, pero DPD aún no tiene el envío. Si pasan varios días igual, pregunta a la tienda.

### ¿Cuál es el teléfono de DPD Austria?

El 05 03 73 420 para clientes particulares, de lunes a viernes de 7:00 a 18:00 (hora de Austria).

:::sources
- [DPD Austria: Receiving parcels](https://www.dpd.com/at/en/receiving-parcels/) – Predict, Live-Tracking, cambios, permiso de depósito, taquillas
- [DPD Austria: myDPD](https://www.mydpd.at/) – web y app de seguimiento
- [DPD Austria: FAQ receiving parcels](https://www.dpd.com/at/en/support/faq/faq-receiving-parcels/) – número de paquete, PIN, un día laborable, cambios
- [DPD Austria: FAQ Pickup](https://www.dpd.com/at/en/support/faq/pickup/) – plazos, código de recogida, documento
- [DPD Austria: General terms and conditions](https://www.dpd.com/at/en/gtc/) – conservación, recordatorios, devolución
- [DPD Austria: General terms and conditions, national (PDF)](https://www.dpd.com/wp-content/uploads/sites/224/2022/01/AGB0447_AGBs_DPDA_national_en.pdf) – vecino o Pickup tras primer intento, Predict, franja, notificación de daños
- [DPD Austria: What does the status "Order data transmitted to DPD" mean?](https://www.dpd.com/at/en/faq/was-bedeuter-der-status-auftragsdaten-an-dpd-uebermittelt/) – preguntar al remitente
- [DPD Austria: Status not changing in live tracking](https://www.dpd.com/at/en/faq/der-paketstatus-meines-pakets-hat-sich-schon-lange-nicht-mehr-veraendert-woran-kann-das-liegen/) – varias horas sin cambios
- [DPD Austria: Parcel shown as delivered but not delivered](https://www.dpd.com/at/en/faq/ein-paket-das-mir-als-zugestellt-angezeigt-wird-ist-noch-nicht-geliefert-worden-woran-liegt-das/) – qué comprobar primero
- [DPD Austria: My parcel can't be located](https://www.dpd.com/at/en/faq/mein-paket-ist-unauffindbar-was-soll-ich-tun/) – atención al cliente
- [DPD Austria: Parcel arrives damaged](https://www.dpd.com/at/en/faq/was-ist-zu-tun-wenn-ein-paket-beschadigt-beim-empfanger-ankommt/) – primero al remitente
- [DPD Austria: Contact](https://www.dpd.com/at/en/support/contact/) – teléfono, horarios
- [DPD Austria: Contact form for consignees](https://www.dpd.com/at/en/support/contact-form-consignee/) – un canal cada vez
- [DPD Austria: Security](https://www.dpd.com/at/en/security/) – correos y SMS falsos
- [DPD Austria: Legal notice](https://www.dpd.com/at/en/legal-notice/) – empresa, dirección, teléfono internacional
- [Comisión Europea: reforma aduanera de la UE](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – arancel de 3 € desde el 1 de julio de 2026, tasa de 2 € desde el 1 de noviembre de 2026
- [Comisión Europea: guía sobre el arancel de 3 € y la tasa de gestión de la Unión (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – qué cuenta como artículo
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – qué lee Peek, textos de myDPD, rangos de depósitos, traspasos
:::
