---
title: Seguimiento MailAmericas: códigos ML/MMXQP, aduana y ayuda
description: Rastrea un envío internacional de MailAmericas a Latinoamérica, África u Oriente Medio: formatos ML, MMXQP, DOMC y MH, códigos de estado, impuestos y soporte.
slug: mailamericas-seguimiento
published: 2026-11-29
updated: 2026-12-25
---

Haz el seguimiento de un envío internacional de **MailAmericas** pegando su número de seguimiento o un enlace de `mailamericas.com/tracking` en el recuadro superior. MailAmericas transporta pedidos de comercio electrónico desde orígenes en China, Europa y Estados Unidos hacia más de 80 destinos en Latinoamérica, África y Oriente Medio, combinando transporte aéreo, despacho aduanero integrado y reparto local de última milla. Puedes consultar tu envío en [mailamericas.com/tracking](https://mailamericas.com/tracking) o seguirlo en Peek para ver cada escaneo, aviso de aduana y fecha estimada en una sola tarjeta.

## Número de seguimiento de MailAmericas: formato y ejemplos

MailAmericas emite varios formatos según el origen, el país de destino y el servicio contratado. Con ejemplos inventados:

:::anatomy ML AR 482917360 EX
- ML | Prefijo transfronterizo de MailAmericas
- AR | Código de dos letras de destino o ruta
- 482917360 | Serie de nueve dígitos del paquete
- EX | Sufijo (`EX` o `R`)
:::

| Número o enlace | Qué es | Cómo lo reconoce Peek |
| --- | --- | --- |
| `MLAR482917360EX`, `MLBR482917360R` | 14–15 caracteres: `ML`, dos letras, nueve dígitos y `EX` o `R`. | Detectado automáticamente como MailAmericas. |
| `MMXQP482917360E` | 15 caracteres: `MMXQP`, nueve dígitos y `E`, `N` o `R`. | Detectado automáticamente como MailAmericas. |
| `DOMC482917360R` | 14 caracteres: `DOMC`, nueve dígitos y `R`. | Detectado automáticamente como MailAmericas. |
| `MLCO4829173R` | 12 caracteres: `ML`, dos letras, siete dígitos y `R`. | Peek consulta primero a MailAmericas automáticamente. |
| `UN482917367MH` | Formato postal UPU S10 de 13 caracteres terminado en `MH` (con dígito de control válido). | Peek consulta primero a MailAmericas antes que a [Chronopost](carrier:chronopost). |
| `https://mailamericas.com/tracking?number_id=MLAR482917360EX` | Enlace de seguimiento de MailAmericas (`number_id=` o `tracking=`, con o sin `/en/`, `/es/` o `/pt/`). | Detectado automáticamente como MailAmericas; Peek extrae el número. |

Los espacios, guiones y minúsculas no importan al pegar en Peek. Si falta un dígito — como `MLAR48291736EX` (8 dígitos en lugar de 9) — deja de detectarse automáticamente. El rastreador de MailAmericas acepta códigos alfanuméricos de 8 a 40 caracteres con al menos un dígito; si tu vendedor envió otro formato, pulsa «Cambiar» y elige **MailAmericas**, o pega el enlace completo de `mailamericas.com`.

**Dónde encontrarlo.** La tienda o plataforma envía el número de MailAmericas o el enlace de seguimiento en el correo de confirmación de envío o en la página de tu pedido una vez creada la etiqueta. Consulta [cómo encontrar tu número de seguimiento](guide:find-tracking-number) y [formatos de número de seguimiento](guide:tracking-number-formats).

## Qué significan los estados de seguimiento de MailAmericas

MailAmericas identifica cada escaneo con un código de tramo y número (como `WH-1`, `AD-2` o `LM-2`), un encabezado de etapa y una línea descriptiva. Peek traduce esos códigos a sus etapas estándar y conserva el texto en inglés de MailAmericas (eliminando números de teléfono incrustados):

| Código de MailAmericas | Qué ocurre con tu paquete | Peek muestra |
| --- | --- | --- |
| `OC-1` | Etiqueta generada; el vendedor aún no ha entregado el paquete. | «Etiqueta creada» |
| `WH-1` | Recibido en el almacén de origen. | «Admitido por el transportista» |
| `WH-2`, `WH-3`, `HB-1`–`HB-4`, `TD-1`, `TD-3`, `TD-4` | Procesado o despachado desde el almacén de origen o centro de tránsito, en camino al aeropuerto o en vuelo. | «En tránsito» |
| `TD-2`, `AR-2`, `AD-1`, `AD-2` | Despacho de exportación en origen, presentado ante la aduana de destino, recibido por aduanas o retenido para revisión aduanera. | «En aduanas» |
| `AR-1`, `AD-3`, `AD-7`, `WI-2`–`WI-4`, `RC-0`–`RC-4`, `LM-0`, `LM-1`, `LM-12` | Entrega de la aerolínea, liberación aduanera, traslado a almacén intermedio u operador de última milla y clasificación en la oficina de reparto. | «En tránsito» |
| `LM-2` | En reparto con el mensajero o cartero hacia tu dirección. | «En reparto» |
| `LM-4` | Disponible en la oficina local esperando recogida. | «Listo para recoger» |
| `LM-3`, `LM-7`, `LM-9` | Intento de entrega sin éxito — destinatario ausente o problema de dirección. | «Intento de entrega» |
| `PF-1` | Entregado al destinatario o en el punto de entrega. | «Entregado» |
| `LM-5`, `PF-2`, `RT-1`, `RT-3` | Devuelto tras intentos fallidos, recibido de vuelta en el almacén de devoluciones o marcado allí para destrucción en lugar de devolución (`RT-3`, que MailAmericas sigue resumiendo como devuelto). | `LM-5`, `RT-1`: en camino de vuelta al remitente; `PF-2`: «Devuelto al remitente»; `RT-3`: «Requiere atención» |
| `Claim`, `Cancelled`, retención en origen o intervención aduanera | Reclamación abierta por pérdida o daño, cancelado, retenido en origen o con intervención aduanera. | «Requiere atención» |

Los códigos informativos o administrativos — comprobaciones del documento fiscal y de los datos del comprador (`SM-1`, `SM-2`, `SM-4`, `SM-9`), registro de impuestos prepagados (`AD-4`), avisos (`AV-1`) y reparto movido a otra ronda (`LM-11`) — aparecen en el historial sin cambiar la etapa actual del paquete.

**Horas de los escaneos.** MailAmericas devuelve fechas y horas locales sin huso horario. Peek convierte a tu hora local los escaneos en destino cuando el país y la región tienen un huso inequívoco (Argentina, Colombia, Perú y estados o regiones reconocidas de México y Chile), así como los del almacén de origen cuando el origen es distinto al destino. El resto conserva su hora local original.

## Plazos de entrega, impuestos aduaneros e intentos fallidos

Según la [web oficial de MailAmericas](https://mailamericas.com/en) y su [Centro de ayuda](https://mailamericas.com/help-center):

- **Plazos habituales:** Los envíos internacionales suelen tardar entre **7 y 21 días hábiles**, según el país de destino y el servicio contratado.
- **Cobertura y reparto local:** MailAmericas opera desde centros en China, Europa y Estados Unidos hacia 30 países de América (entre ellos Argentina, Brasil, Chile, Colombia, Costa Rica, Ecuador, El Salvador, México, Perú, República Dominicana y Uruguay), 44 de África y 14 de Oriente Medio y Asia, mediante operaciones propias y socios locales. La respuesta de seguimiento de MailAmericas no incluye un número aparte del repartidor local, por lo que Peek sigue el paquete directamente en el seguimiento de MailAmericas durante todo el recorrido.
- **Aduanas e impuestos:** Cada país aplica su propio régimen simplificado de importación, límites de valor e impuestos. Si tu paquete queda retenido en aduana o tiene impuestos pendientes, MailAmericas envía una notificación con un enlace de pago y muestra las instrucciones en la página de seguimiento. Consulta [aduanas y aranceles de importación](guide:customs).
- **Ausencia en la entrega y cambio de dirección:** Si no estás en casa durante la entrega, el transportista volverá a intentarlo o dejará un aviso con instrucciones para reprogramar o recoger el paquete en un punto de recogida. En algunos casos es posible cambiar la dirección contactando con el soporte de MailAmericas con tu número de seguimiento.
- **Paquetes no entregables:** Si no se completa la entrega tras los intentos, el remitente elige de antemano entre devolución a origen, retención en destino para otro intento o destrucción (`RT-3`).

## Paquete de MailAmericas detenido, no encontrado o retrasado

- **No aparece en MailAmericas.** Comprueba cada letra y dígito de tu código `ML`, `MMXQP`, `DOMC` o `MH`. Hasta que los datos del pedido del vendedor lleguen a MailAmericas, su rastreador no tiene registro de ese número; si tras dos días sigue sin aparecer, pide al vendedor que confirme el código.
- **Detenido en `OC-1` (Etiqueta creada).** El vendedor generó la etiqueta electrónica, pero MailAmericas aún no ha registrado la recepción en el almacén de origen (`WH-1`). Pregunta al vendedor si pasan varios días sin novedades.
- **Varios días sin cambios en vuelo o aduana (`TD-4`, `AD-1`, `AD-2`).** Los vuelos intercontinentales y las revisiones aduaneras en Latinoamérica suelen pasar días sin nuevos escaneos. Revisa la página de seguimiento por si hay un enlace de pago de impuestos o solicitud de datos fiscales (`SM-*`). Ver [por qué el seguimiento deja de actualizarse](guide:tracking-not-updating) y [seguir un paquete desde China](guide:tracking-from-china).
- **Entregado (`PF-1`) pero no recibido, perdido, dañado o devuelto.** Comprueba primero con familiares, recepción o vecinos; después contacta con la tienda donde compraste para pedir reembolso o reposición y abre una consulta desde el [Centro de ayuda de MailAmericas](https://mailamericas.com/help-center). Ver [paquete entregado pero no recibido](guide:delivered-not-received), [paquete perdido](guide:lost-parcel), [paquete dañado](guide:damaged-parcel) y [devuelto al remitente](guide:returned-to-sender).

## Cómo contactar con MailAmericas

MailAmericas ofrece atención al destinatario en español, portugués e inglés a través de su [Centro de ayuda](https://mailamericas.com/help-center):

- **Cómo abrir un caso:** Busca primero tu número de seguimiento en el [Centro de ayuda](https://mailamericas.com/help-center) para habilitar la opción de contacto asociada a ese envío.
- **Plazo de respuesta:** El Centro de ayuda de MailAmericas indica un tiempo de respuesta de su equipo de Experiencia del Cliente de **hasta 72 horas**.
- **Compras online:** Para reembolsos, reemplazos, cancelaciones o reclamaciones por artículo faltante, contacta con el vendedor o marketplace donde hiciste la compra.

## Seguir MailAmericas con Peek

Peek consulta el seguimiento de MailAmericas directamente (con respaldo mediante comprobación de navegador cuando el cortafuegos de MailAmericas retiene peticiones simples) y muestra la etapa actual, el historial completo con sus ubicaciones, el país de destino, la fecha estimada de entrega cuando MailAmericas ofrece una (descartando fechas ficticias de 1970) y la hora de entrega. Peek omite el país de origen, nombre del remitente, documento del destinatario, etiqueta del socio repartidor, pruebas fotográficas y datos de pago, y elimina los números de teléfono del texto de los escaneos. Pulsa «Abrir la web de MailAmericas» para ver enlaces de pago o abrir una consulta en `mailamericas.com`.

Mientras MailAmericas aún no muestra escaneos para tu número, Peek indica «Esperando a MailAmericas» y sigue comprobando; tras dos días sin resultados, muestra «Revisa el número de seguimiento». Peek comprueba hasta cada 10 minutos mientras tienes el paquete abierto o el día de entrega con notificaciones activas (cada 2 minutos cuando está en reparto hoy desde las 06:00 en el reloj del transportista, o cada 5 minutos cuando una consulta abre un navegador, mientras responda el propio rastreador de MailAmericas), y cada hora el resto del tiempo. El día de entrega, tras unas horas sin novedades, Peek comprueba con menos frecuencia. Tras dos días sin novedades (12 horas mientras el paquete siga en «Etiqueta creada» o «Admitido por el transportista»), Peek comprueba cada hora, y cada 6 horas tras siete días sin novedades en «Etiqueta creada». Solo a través de servicios de seguimiento, comprueba cada hora, cada 3 horas tras un día sin novedades y hasta cada 15 minutos el día de entrega. Cuando las notificaciones del paquete están desactivadas y nadie ha abierto Peek ni su enlace durante una hora, Peek lo comprueba cada 6 horas, incluso en reparto. Si un paquete en «Etiqueta creada», «Admitido por el transportista» o «En tránsito» pasa cuatro días sin escaneos, Peek marca la fecha del último — por ejemplo «Sin novedades desde el lun 12 oct» — y muestra «Los paquetes suelen quedarse sin novedades en vuelos largos, en la aduana o el fin de semana.» Si pasan más de tres semanas sin novedades, muestra «Nada nuevo desde hace más de tres semanas. Si el paquete aún no ha llegado, contacta con el vendedor.» Un envío que sigue en «Etiqueta creada» no recibe ninguna de las dos notas: Peek dice «El remitente aún no lo ha entregado a MailAmericas.»

Puedes elegir alertas para «Cada escaneo», «Pasos importantes» o «Solo la entrega». Peek solo supervisa el seguimiento y no puede pagar aranceles, cambiar tu dirección de entrega ni contactar con MailAmericas por ti.

## Preguntas frecuentes sobre el seguimiento de MailAmericas

### ¿Cuánto tarda en llegar un envío de MailAmericas?

Según el Centro de ayuda de MailAmericas, los envíos internacionales suelen tardar entre **7 y 21 días hábiles**, dependiendo del país de destino y del tipo de servicio contratado.

### ¿Cómo pago los impuestos de aduana de un paquete de MailAmericas?

Si tu envío tiene impuestos pendientes, MailAmericas te envía una notificación con un enlace para efectuar el pago, y también puedes consultar el estado y las instrucciones en la página de seguimiento de MailAmericas.

### ¿Qué significan códigos como `WH-1`, `AD-2` y `LM-2`?

MailAmericas divide los códigos por tramo: `OC` corresponde a la creación del pedido, `WH` al almacén de origen, `HB` y `TD` a centros de tránsito y vuelos, `AD` a la aduana de destino (`AD-2` retenido para revisión, `AD-3` liberado), `RC` y `LM` al reparto local (`LM-2` en reparto, `LM-4` listo para recoger) y `PF-1` a la entrega.

### ¿Puedo cambiar la dirección de entrega con MailAmericas?

MailAmericas indica que en algunos casos es posible cambiar la dirección de entrega. Busca tu número de seguimiento en el [Centro de ayuda de MailAmericas](https://mailamericas.com/help-center) y contacta con su equipo de soporte para verificar si tu paquete todavía admite el cambio.

### ¿Cómo contacto con el soporte de MailAmericas?

Introduce primero tu número de seguimiento en el [Centro de ayuda de MailAmericas](https://mailamericas.com/help-center) para habilitar el formulario de soporte de ese envío. MailAmericas atiende en español, portugués e inglés con un tiempo de respuesta publicado de hasta 72 horas.

:::sources
- [MailAmericas: Inicio (EN)](https://mailamericas.com/en) – veinte años de experiencia cross-border, más de 80 destinos (30 América, 44 África, 14 Oriente Medio y Asia), orígenes en China, Europa y Estados Unidos, soporte en español, portugués e inglés y opciones ante envíos no entregables
- [MailAmericas: Centro de ayuda](https://mailamericas.com/help-center) – plazo habitual de 7 a 21 días hábiles, retención en aduanas y enlaces de pago de impuestos, verificación de cambio de dirección, nuevo intento o aviso de punto de recogida y respuesta de hasta 72 horas
- [MailAmericas: Seguimiento](https://mailamericas.com/tracking) – portal oficial de rastreo de envíos en tiempo real
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – reglas de detección y reconocimiento HTTP `ML`, `MMXQP`, `DOMC` y S10 `MH`, reglas de enlace `mailamericas.com/tracking`, consulta directa y por navegador, mapa de códigos `OC`/`WH`/`HB`/`TD`/`AR`/`AD`/`WI`/`RC`/`LM`/`PF`/`RT`, avisos sin cambio de etapa (`SM-*`, `AD-4`, `AV-1`, `LM-11`), conversión horaria, eliminación de teléfonos y campos descartados
:::
