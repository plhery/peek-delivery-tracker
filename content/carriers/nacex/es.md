---
title: NACEX seguimiento: número de envío, estados y teléfono
description: Pega tu número de NACEX (0000/00000000) y mira dónde está tu paquete: qué significa cada estado, qué hacer si no llega y el teléfono gratuito.
slug: seguimiento-nacex
published: 2026-10-10
updated: 2026-12-25
---

Pega tu número de NACEX en la casilla de arriba para ver dónde está tu paquete, o escríbelo en «Seguimiento de envío», en la [web de NACEX](https://www.nacex.es/). Suele tener la forma `4829/10573649`: la agencia, una barra y el albarán. Búscalo en el correo de envío de la tienda o en la página de tu pedido; si no lo tienes, pídeselo a la tienda, porque NACEX no busca por número de pedido ni por código postal. NACEX es una empresa de mensajería urgente del Grupo Logista que reparte en España, Portugal, Andorra y los Países Bajos con más de 300 franquicias.

## Número de envío NACEX: cómo es y dónde encontrarlo

La casilla de la portada de NACEX muestra el ejemplo `0000/00000000`, cuatro cifras y ocho, y la página [Seguimiento de envíos](https://www.nacex.es/irSeguimiento.do) de su menú «Envíos» pide las dos partes por separado, en el bloque «Expedición». NACEX no publica una longitud fija: ese formulario admite hasta 5 caracteres en la agencia y hasta 10 cifras en el albarán. Con cifras inventadas, en la forma de la casilla:

:::anatomy 4829 / 10573649
- 4829 | Agencia: la franquicia NACEX de la que salió el envío
- / | La barra entre las dos partes
- 10573649 | Albarán: el número de la expedición
:::

NACEX no dice dónde aparece el número ni con qué nombre firma sus SMS. Busca en el correo de envío de la tienda o en la página de tu pedido, o mira [otros sitios donde puede estar](guide:find-tracking-number). Las demás búsquedas del formulario piden datos del remitente: la «Referencia» solo vale con su agencia y su código de «Cliente», y el «Nº solicitud» es el de una petición de recogida.

| Lo que tienes | Qué es |
| --- | --- |
| `4829/10573649` | Un número de NACEX: síguelo tal cual. |
| `482910573649` | Sin la barra, Peek no lo reconoce como NACEX: no sabe de quién es y solo propone [transportistas posibles](guide:tracking-number-formats). Si es de NACEX, falta la barra entre agencia y albarán, que en el ejemplo de la casilla va tras la cuarta cifra. |
| `4829105736` | Hasta 10 cifras: quizá la «referencia alternativa» que NACEX imprime en la etiqueta. |
| 16 o 23 cifras | Puede ser de [Correos Express](carrier:correos-express). |

## Estados del seguimiento NACEX: qué significa cada uno

NACEX no publica una lista de sus estados ni los explica. Su historial agrupa los pasos por días, sin hora. Estas son las palabras que muestra, en el [orden en que suele verlas un paquete](guide:tracking-statuses):

| Estado | Qué significa para ti |
| --- | --- |
| `Notificado` | Una nota en torno a la recogida, no un escaneo. |
| `Aceptada` | NACEX ya tiene el paquete en su red. Si detrás aparece «WEB», el envío solo se ha registrado por internet y NACEX aún no lo tiene: Peek muestra «Etiqueta creada». |
| `En tránsito` | Viaja entre agencias y plataformas de NACEX. Ya no se puede anular. |
| `En reparto` | Lo lleva el mensajero. |
| `Ausente` | El mensajero no encontró a nadie. |
| `Gestión de servicio, posible demora` | La agencia está resolviendo una incidencia, por ejemplo un reparto que no se pudo hacer, y avisa de que el paquete puede retrasarse. |
| `Solución de entrega concertada` | Tras una incidencia, se ha acordado otra entrega, por ejemplo otro día. |
| `Solución de entrega en punto` | El envío se desvía a un punto NACEX para que lo recojas allí. |
| `Cambio de dirección` | La dirección ha cambiado y el paquete va hacia la nueva. |
| `Disponible en punto NACEX` | Listo para recoger en el punto NACEX. |
| `Contacta con agencia` | La agencia de reparto quiere que la contactes antes de entregarlo. |
| `Solucionado sin OK` | Una incidencia se cerró sin entrega, por ejemplo con una devolución. |
| `Entregado` | Entregado. |

Los `Solución de entrega…` son acuerdos, no finales: el paquete vuelve a moverse. `Solucionado sin OK` suena a buena noticia, pero se cerró sin entregarte nada: es el estado que pide actuar, así que pregunta a NACEX o a la tienda qué ha pasado. `Notificado` (en torno a la recogida) y `Sin estado` (por ejemplo, un mensaje que te han enviado o el aviso de que se ha llegado al límite de intentos) son notas, no movimientos: la línea de antes sigue diciendo dónde está el paquete.

No confundas `Solución de entrega concertada` con la «Entrega concertada», un servicio de pago que contrata el remitente para recibir el paquete en una franja de al menos dos horas entre las 9:00 y las 19:00.

## Entrega NACEX: ausencia, puntos de recogida y Mi Entrega Preferida

**Si no estás en casa.** Las condiciones de 2026 de NACEX dicen que, en domicilios particulares, se dejará aviso para concertar «una segunda y definitiva entrega». Su FAQ añade que se deja una «Nota de aviso» siempre que sea posible y que, si tiene tu teléfono, la agencia se pondrá en contacto contigo para acordar una nueva entrega. Si sabes que no vas a estar, NACEX dice que puedes avisar a atención al cliente o a la franquicia más cercana.

**Prealerta y Mi Entrega Preferida.** Si el remitente la ha contratado, la Prealerta te avisa por SMS o correo electrónico de la fecha y el horario estimado de entrega. Su enlace abre Mi Entrega Preferida, donde puedes elegir otra fecha o franja horaria, o recogerlo en un Punto NACEX (una franquicia o un punto NACEX.shop). Sin Prealerta no hay enlace: habla con NACEX o con tu agencia.

**Cambiar la dirección.** Se puede si lo autoriza el cliente que paga el servicio, normalmente la tienda. Es gratis dentro de la zona de la misma franquicia; si afecta a otras, ese cliente tiene que aceptar gastos adicionales.

**Puntos NACEX.shop y lockers.** La red NACEX.shop reúne más de 4000 comercios y lockers en España y Portugal, muchos abiertos sábados y domingos. Un envío dirigido a un punto está disponible al día siguiente a partir de las 9:00, o como máximo a las 12:00 si el punto abre más tarde, y NACEX te avisa cuando puedes recogerlo. El [localizador de puntos](https://www.nacex.es/irCerca.do) muestra puntos y franquicias en España, Portugal y Andorra. NACEX no publica cuánto tiempo guardan el paquete los puntos ni los lockers.

**En una agencia NACEX.** El envío se queda allí un máximo de 15 días; si nadie lo retira, vuelve al remitente. Avisa a la agencia y recógelo de lunes a viernes, en su horario, que cambia de una agencia a otra. Otra persona puede recogerlo con una autorización firmada por ti y una fotocopia de tu DNI, o con el PIN de seguridad que NACEX te envía por SMS o correo electrónico.

Puedes rehusar el paquete en el momento de la entrega, diciéndoselo al mensajero, o avisar antes a tu franquicia NACEX. NACEX no entrega en apartados de correos.

## Paquete NACEX no entregado, con retraso o dañado: reclamaciones

La página de Reclamaciones de NACEX se dirige a su cliente, quien contrató el envío (normalmente la tienda), y cualquier abono se trata con la franquicia de ese cliente. NACEX revisa cada reclamación en 48 horas laborables y prevé cerrarla en un plazo de 7 días naturales. La mercancía viaja «a riesgo y cuenta del remitente», así que, para un reembolso o un nuevo envío, habla con la tienda.

- **No llega o no se mueve:** la FAQ de NACEX dice que escribas a atencion.cliente@nacex.com o llames al 900 100 000, sin dar un plazo de espera. Sus condiciones avisan de que en [Black Friday y Navidad](guide:christmas-posting-dates) la entrega a particulares puede verse afectada. Más en [el seguimiento de mi paquete no se actualiza](guide:tracking-not-updating).
- **Con retraso:** el cliente de NACEX puede reclamar en un máximo de 31 días naturales si la entrega quedó fuera del servicio contratado sin causa justificada.
- **Perdido o robado:** plazo máximo de 7 días naturales, con la factura del contenido.
- **Dañado o con falta de contenido:** NACEX aconseja avisar al recibirlo; se puede reclamar en 7 días naturales desde la entrega, y NACEX pide fotos. La Ley 15/2009 (art. 60) pide al destinatario reservas por escrito en la entrega, o en los siete días naturales siguientes si el daño no se veía.
- **Devuelto:** NACEX no explica qué hace el destinatario tras una devolución, así que pregunta a la tienda.

¿El seguimiento dice `Entregado` y no tienes nada? Mira [paquete entregado pero no recibido](guide:delivered-not-received).

## NACEX teléfono, atención al cliente y recogidas

Ningún canal publica horario, así que NACEX no anuncia un teléfono 24 horas:

- **Teléfono:** +34 919 34 10 05 o 900 100 000 (gratuito).
- **Correo electrónico:** atencion.cliente@nacex.com.
- **Chat:** en la [página de contacto](https://www.nacex.es/irContactenosContacto.do), con sus agentes.
- **Tu agencia:** el [localizador de puntos](https://www.nacex.es/irCerca.do), con pestañas para España, Portugal y Andorra, te muestra la «Franquicia NACEX de tu zona».
- **Reclamaciones:** la [página de Reclamaciones](https://www.nacex.es/irReclamaciones.do).

Para Andorra, NACEX no da canales propios: usa los de España. En Portugal, su número gratuito es el 800 200 077 y su correo, atencao.cliente@nacex.com.

**Pedir una recogida.** Si eres tú quien envía, la FAQ de NACEX da tres vías: el formulario [Solicitar Recogida](https://www.nacex.es/irRecogida.do) de su web; el 900 100 000 o atencion.cliente@nacex.com, que te ponen en contacto con la franquicia de tu zona; o la franquicia más cercana al punto de recogida. El formulario pide tus datos (NIF incluido), la fecha y tu horario de mañana o de tarde, las direcciones de recogida y de entrega, el servicio, los bultos, el peso y las medidas. Sin cuenta en una franquicia, se paga en efectivo; con el formulario web, en el momento de la recogida. NACEX lleva hasta 40 kg por bulto y menos de 200 cm sumando largo, alto y ancho; si te pasas, consulta antes con la agencia de tu zona. O llévalo a un punto NACEX.shop, donde también se hacen envíos. Para seguir tu petición, usa el bloque «Solicitud de envío» de la página de seguimiento, con la agencia y el «Nº solicitud».

## Seguir un envío NACEX con Peek

[Peek](/) reconoce un número de NACEX por su forma: exactamente cuatro cifras, una barra y ocho cifras, con o sin espacios alrededor de la barra. También puedes pegar un enlace de seguimiento de nacex.es que lleve `intcli=`, o el correo de envío entero. Con otras longitudes, usa el formulario de NACEX.

Mientras tengas el paquete abierto, o el día de su entrega con las notificaciones activadas, Peek consulta el seguimiento de NACEX hasta una vez cada 10 minutos, o hasta una vez cada 2 minutos cuando el paquete está en reparto (ese día, desde las 6:00 UTC, y mientras responda el propio seguimiento de NACEX; solo a través de servicios de seguimiento, cada hora, cada 3 horas tras un día sin novedades y hasta cada 15 minutos ese día); si no, cada hora. El día de entrega, tras unas horas sin novedades, Peek consulta con menos frecuencia. Puede enviarte una notificación en cada escaneo, solo en los pasos importantes o solo el día de entrega. Tras dos días sin novedades, o tras 12 horas si el paquete sigue en «Etiqueta creada» o «Admitido por el transportista», Peek pasa a consultar una vez por hora, y cada 6 horas tras siete días sin novedades en «Etiqueta creada». Cuando las notificaciones del paquete están desactivadas y nadie ha abierto Peek ni su enlace durante una hora, Peek lo comprueba cada 6 horas, incluso en reparto. Muestra el historial con las palabras de NACEX, los lugares donde se escaneó el paquete en un mapa, el día de cada paso (NACEX solo da la hora de la entrega) y la fecha estimada de entrega si NACEX la da. Arriba, el estado va en palabras de Peek, como «Requiere atención» para `Contacta con agencia` o `Solucionado sin OK`. Peek no puede acelerar el paquete ni hablar con NACEX por ti.

## Preguntas sobre el seguimiento de NACEX

### ¿Cuánto tarda NACEX en entregar un paquete?

Depende del servicio que contrató el remitente: con NACEX 19:00 H, antes de las 19:00 del siguiente día laborable en la Península (España, Andorra y Portugal) y Baleares, o antes de las 13:00 del segundo día laborable a más de 50 km de la franquicia de reparto. A Canarias, Ceuta y Melilla hay un servicio aéreo de 24 a 48 horas, y a Azores y Madeira tarda de 2 a 5 días. Sábados, domingos y festivos no cuentan como laborables. Los envíos de mercancía a Canarias, Ceuta, Melilla, Andorra y Gibraltar pasan por aduana; para los tres primeros destinos, mira la [guía de aduanas](guide:customs).

### ¿NACEX entrega los sábados?

Solo si el remitente contrata la «Entrega en sábado», con coste adicional: se reparte de 9:00 a 13:00 en la Península (España, Portugal y Andorra), Baleares y Canarias (en Canarias, solo documentación), en poblaciones con franquicia NACEX y hasta 15 km de ella. Ninguna página de NACEX ofrece entregas en domingo.

### ¿Se puede seguir un envío NACEX con el código postal?

No. El formulario de NACEX necesita la agencia y el albarán, no un código postal ni un número de pedido. La casilla «Buscar puntos cercanos» de su portada sí pide un código postal, pero encuentra puntos NACEX, no paquetes.

### ¿Por qué no funciona el seguimiento de NACEX?

Si NACEX responde «No existe ningún albarán introducido en el sistema cumpliendo los criterios especificados», revisa las cifras de la agencia, la barra y las del albarán. Si sigue sin aparecer, el mismo mensaje te pide consultar con tu agencia NACEX más cercana.

### ¿Cómo devuelvo un paquete NACEX?

Según lo que diga la tienda: NACEX pide consultar las condiciones de devolución en la tienda online donde compraste. Si la tienda lo ofrece, la red NACEX.shop sirve también para devolver compras online. Para un cambio de producto, la tienda puede pedir NACEX cambio, que recoge tu producto y entrega el nuevo a la vez.

:::sources
- [NACEX: Inicio](https://www.nacex.es/) – Logista, franquicias, Países Bajos, casilla de seguimiento
- [NACEX: Seguimiento de envíos](https://www.nacex.es/irSeguimiento.do) – agencia y albarán, referencia alternativa, referencia con agencia y cliente, nº de solicitud
- [NACEX: Formulario de Seguimiento](https://www.nacex.es/seguimientoFormularioExterno.do?intcli=0000/00000000) – envío no encontrado
- [NACEX: FAQS](https://www.nacex.es/irFaqs.do) – contacto, ausencia, 15 días, dirección, rehúse, recogidas, pago, 40 kg, destinos
- [NACEX: FAQ sobre entregas](https://www.nacex.es/visualizarfaq.do?category=900) – nota de aviso, recogida en la agencia
- [NACEX: FAQ sobre servicios](https://www.nacex.es/visualizarfaq.do?category=901) – prealerta, sábados
- [NACEX: Contacto](https://www.nacex.es/irContactenosContacto.do) – teléfono, correo, chat
- [NACEX: Solicitar Recogida](https://www.nacex.es/irRecogida.do) – formulario, franjas, pago en la recogida
- [NACEX: Reclamaciones](https://www.nacex.es/irReclamaciones.do) – quién reclama, plazos, fotos, 48 horas
- [NACEX: Tramitaciones aduaneras](https://www.nacex.es/irTramitacionesAduaneras.do?seccion=tramaduan) – aduana a Canarias, Ceuta, Melilla, Andorra y Gibraltar
- [NACEX: NACEX.shop](https://www.nacex.es/irEnvioSostenible.do) – al día siguiente desde las 9:00, envíos desde un punto
- [NACEX: Localizador de Puntos NACEX](https://www.nacex.es/irCerca.do) – puntos y franquicias
- [NACEX: Mi Entrega Preferida](https://www.nacex.es/irServicioNacional.do?seccion=mep) – cambios con la prealerta
- [NACEX: Alertas de información](https://www.nacex.es/pages/img/servicios/valor/Alertas_informacion_ES.pdf) – Prealerta
- [NACEX: Urgentes](https://www.nacex.es/irServicioNacional.do?seccion=urgentes) – 19:00 H, sábados, Canarias
- [NACEX: Portugal](https://www.nacex.es/irServicioNacional.do?seccion=portugal) – Azores y Madeira
- [NACEX: e-COMMERCE](https://www.nacex.es/irServicioNacional.do?seccion=ecommerce) – devoluciones, NACEX cambio
- [NACEX: Complementarios](https://www.nacex.es/irServicioNacional.do?seccion=complementarios) – Entrega concertada
- [NACEX: Servicios y condiciones de transporte 2026](https://www.nacex.es/pages/img/servicios/condiciones_tramitaciones/condiciones-generales-2026-ES.pdf) – segunda entrega, 50 km, sábados, Navidad
- [NACEX: ¿Quiénes somos?](https://www.nacex.es/irEmpresaQuienes.do) – NACEX.shop, comercios y lockers
- [BOE: Ley 15/2009](https://www.boe.es/buscar/act.php?id=BOE-A-2009-18004) – reservas, 7 días
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – lo que lee Peek
:::
