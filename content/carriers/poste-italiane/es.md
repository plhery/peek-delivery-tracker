---
title: Seguimiento Poste Italiane: códigos 1UW y 3UW y estados
description: Rastrear un paquete de Poste Italiane en España: cómo es el código de envío (1UW, 3UW, 8UW, 5P), qué significan los estados italianos, plazos y contacto.
slug: seguimiento-poste-italiane
published: 2026-11-17
updated: 2026-11-28
---

Poste Italiane es el operador postal público de Italia y reparte también, mediante sus redes Crono y SDA, compras en tiendas online italianas, Vinted o eBay. Puedes seguir tu envío en «Cerca Spedizioni» dentro de poste.it (antiguo Dove Quando), en la app Poste Italiane o pegando el código arriba. En envíos de Italia a España, poste.it muestra los pasos hasta el centro de cambio internacional; en códigos postales terminados en `IT`, el reparto pasa después al operador español.

## Código de seguimiento de Poste Italiane: dónde está y cómo es

Poste lo llama *codice spedizione*. En el resguardo o carta de porte (*lettera di vettura*) aparece bajo el código de barras: escríbelo sin espacios ni guiones. En compras online figura en el correo de la tienda (o en el aviso Scegli Tu de Poste); si estás en Italia, el aviso de llegada (*avviso di giacenza*) indica el número del certificado, la oficina postal y si admite Ritiro Digitale. El «Codice Prenotazione Ritiro» (`CP` más cifras) solo sirve al remitente para una recogida a domicilio, no para el rastreo. ¿No tienes código? Mira [dónde encontrar el número de seguimiento](guide:find-tracking-number).

Todos los ejemplos siguientes son inventados:

| Código (inventado) | Qué identifica |
| --- | --- |
| `RA00000000000` | `RA` y 11 cifras: envío y correo certificado. |
| `3UW0000000000` | `1UW`, `3UW` u `8UW` y 10 letras/cifras: Poste Delivery Business. |
| `5PA0000000000` | `5P` y 11 letras/cifras: paquetería Crono. |
| `JF00000000000` | `EF`, `EG`, `GF`, `JF`, `JG` o `LF` y 11 cifras: Poste Delivery Web y MyPoste. |
| `JJITA0000000000000` | `JJITA` y 13 letras/cifras: matrícula italiana ISO. |
| `2IMA0000000000` | `2IMA` y 10 cifras (o `2IVC`, 4 cifras, letra/cifra, 5 cifras): etiqueta Posta1. |
| `000000A000000` | Cifras y letras intercaladas (6 cifras, letra, 6 cifras, o inicio `1C`, `3C`, `9C`, `F`, `D`): estilo SDA y Crono. |
| `050000201242` | 12 cifras con control válido: ejemplo de poste.it para certificados, asegurados, actos judiciales y paquetes. |
| `RR000000005IT` | Dos letras, nueve cifras e `IT` (`RR…IT`, `CW…IT`, `ZC…IT`): envío internacional desde Italia. |

Algunos formatos se comparten: `5P` con once cifras que cumplen el control de Colissimo puede ser de [La Poste](carrier:la-poste); las 12 cifras existen en BRT o [Sending](carrier:sending), y `000A00000000B`, `9C0000I000000` o `9C0000J000000` en [AliExpress / Cainiao](carrier:cainiao). Consulta [formatos de números de seguimiento](guide:tracking-number-formats).

**Qué tiene seguimiento:** certificados, asegurados, notificaciones judiciales y paquetes (desde el día laborable siguiente en Poste Delivery Express, antiguo Paccocelere, y Standard, antiguo *pacco ordinario*). Poste Delivery International Express ofrece rastreo hasta destino (salvo Túnez, Groenlandia, islas Feroe y ciertos códigos postales suizos); International Standard y Postapriority Internazionale terminan en el centro de cambio italiano en poste.it. Posta Ordinaria (antes Posta4) y Postamail Internazionale no ofrecen seguimiento; Posta1 cesó el 1 de mayo de 2026. Consulta disponible 2 meses en paquetes y 24 meses en correo.

## Estados de Poste Italiane en italiano

Cada lectura muestra una frase en italiano de la *Legenda degli stati di spedizione*, que Peek reproduce tal cual:

| Mensaje de Poste Italiane | Significado |
| --- | --- |
| `Presa in carico` | Envío admitido y encaminado hacia destino. |
| `In attesa di sdoganamento` | En revisión aduanera; pueden pedirte documentación. |
| `completata la fase di verifica per lo svincolo…` | Control aduanero terminado, envío liberado. |
| `In transito` | En ruta entre centros operativos de Poste Italiane. |
| `In transito presso il Centro di lavorazione Internazionale` | Ha salido de Italia hacia un operador extranjero (último evento en Postapriority Internazionale e International Standard). |
| `presso il Centro di lavorazione Internazionale` | Ese mismo paso en un certificado, en línea aparte tras `In transito`. |
| `In consegna` | En reparto. |
| `consegna non andata a buon fine…` | Intento fallido, p. ej. por dirección errónea o incompleta. |
| `disponibile per il ritiro dal giorno lavorativo successivo alla data indicata` | Listo en la oficina postal desde el día laborable siguiente a la fecha indicada. |
| `disponibile per il ritiro entro i termini indicati su SMS/email` | Listo en un Punto Poste o taquilla (*locker*) dentro del plazo del SMS/email. |
| `la spedizione è stata consegnata` | Entregado. |
| `sono in corso delle verifiche sulla spedizione. contatta assistenza` | Incidencia en revisión: contacta con asistencia. |
| `in restituzione al mittente…` | De vuelta al remitente. |
| `Resa al mittente` | No entregado (plazo vencido, dirección incorrecta o rechazo) y devuelto. |
| `Tracciatura non disponibile` | Recién admitido o caducado (más de 2 meses en paquetes o 24 en correo). |

`In consegna` puede seguir visible tras la entrega o cuando ya espera en oficina o Punto Poste, y tras un fallo el envío vuelve a `In transito`. Toda fecha prevista es «meramente orientativa» (*meramente indicativa*). Más en [estados de seguimiento](guide:tracking-statuses).

## Entrega en España y recogida en Italia

**Entre Italia y España.** Un envío postal `…IT` pasa al operador español (como [Correos](carrier:correos-spain)) tras salir del centro internacional italiano; a la inversa, un envío hacia Italia solo aparece en poste.it al entrar en la red italiana. Dentro de la unión aduanera de la UE no hay aranceles entre Italia y España.

**En Italia (*giacenza* y Punto Poste).** Poste hace 2 intentos a pie de calle (*piano strada*): deja aviso tras el primero, repite al día laborable siguiente en Crono y Poste Delivery Business y, si vuelve a fallar, guarda gratis el paquete en *giacenza* en la oficina postal; mira [paquete no recogido](guide:uncollected-parcel):

- **Plazos y autorización:** de 3 días laborables en locker a 10 en oficina postal (Poste Delivery Web: 10 oficina, 7 Punto Poste, 3 locker; Crono: 10 en Punto Poste; certificados: 30 días, Raccomandata 1: 15 días). Cita previa con «Prenota» o en el 06 4526 4526; un tercero retira en oficina con delegación específica, su documento y copia del tuyo, y en Punto Poste/locker con el PIN.
- **Scegli Tu y PostePlus:** con Scegli Tu puedes cambiar una vez día, dirección en Italia, oficina/Punto Poste, vecino, lugar seguro o vacaciones; PostePlus es para residentes en Italia.
- **Aduanas extracomunitarias en Italia:** se abonan al cartero, en oficina o más barato en www.poste.it pulsando «Paga» (despacho Poste comercial: 3 € hasta 22 €, 7 € hasta 150 €, 21 € encima; online: 1 € hasta 150 €, 18 € encima). Según la Comisión Europea, desde el 1 de julio de 2026 se suma un arancel temporal de 3 € por tipo de producto en envíos de hasta 150 € y, desde el 1 de noviembre de 2026, la tasa de gestión de la Unión de 2 € por tipo de producto en compras online, sea cual sea su valor. Poste advierte además de ralentizaciones importantes (*significativi rallentamenti*) por incidencias técnicas en el despacho extracomunitario, sin plazo estimado de normalización; ver [paquete en aduanas](guide:customs).

## Paquete parado, perdido o dañado

En compras online acude primero a la tienda (en la UE debe entregar en 30 días y responde hasta la entrega); ver [seguimiento sin cambios](guide:tracking-not-updating), [paquete perdido](guide:lost-parcel) y [entregado pero no recibido](guide:delivered-not-received). Ante Poste pueden reclamar remitente o destinatario, pero la indemnización va al remitente salvo renuncia formal (si salió del extranjero, a través del correo de origen). Haz constar daños visibles al recibir (*consegna cautelare* o rechazo); ver [paquete dañado](guide:damaged-parcel).

**Plazos:** 20 días naturales desde la recogida en Crono/Business; del 6.º día laborable a 3 meses en Standard. Vías: [Reclami](https://www.poste.it/assistenza/reclami), PEC `reclamiretail@postecert.it`, certificado a Casella Postale 160, 00144 Roma u oficina postal (respuesta en 45 días naturales, luego conciliación y AGCOM).

## Teléfono y contacto de Poste Italiane

Consultado en poste.it el 16 de noviembre de 2026:

- **Desde España, extranjero o móvil:** `+39 06 4526 3160`, lun.–sáb. salvo festivos italianos, de 8:00 a 20:00, según tarifa de tu operador.
- **Fijo en Italia:** `803 160` (gratuito, mismo horario). Solo informan al titular registrado.
- **Escrito y chat:** `assistenza.spedizioni@posteitaliane.it`, [Scrivici](https://www.poste.it/assistenza/scrivici), [Contact us](https://www.poste.it/assistenza/scrivici-en) y *Assistente Digitale* 24/7.

> Hay SMS falsos que entran por *spoofing* en el hilo real de Poste Italiane. No abras enlaces: escribe `www.poste.it`. Poste nunca pide tarjeta, OTP ni claves; reenvía sospechosos a `antiphishing@posteitaliane.it` y revisa [SMS falsos de entregas](guide:delivery-scam-texts).

## Seguir un paquete de Poste Italiane con Peek

[Peek](/) reconoce al instante a Poste Italiane en `RA`, `JF`, `EF`, `EG`, `GF`, `JG` o `LF` y 11 cifras; `1UW`, `3UW` u `8UW` y 10 letras o cifras; `2IMA` y 10 cifras; `2IVC`, 4 cifras, una letra o cifra y 5 cifras; `5P` y 11 letras o cifras; `1P`, 2 cifras, una letra y 8 cifras; `JJITA` y 13 letras o cifras; `F`, 3 cifras, `D` y 8 cifras; y en códigos postales de 13 caracteres acabados en `IT` que empiezan por `C`, `E`, `L` o `R` (con dígito de control válido), o `ZA`/`ZC`. Un código `5P` formado solo por cifras que pasa el dígito de control de [La Poste](carrier:la-poste) se consulta a ambos transportistas a la vez: Peek nombra al que lo conoce y, si ambos lo conocen, eliges tú. Otros números postales válidos terminados en `IT` y los números `IT` con prefijo `X` (fuera de los prefijos `XR`/`XT`/`XU`/`XW`/`XY` de Chronopost) se consultan a Poste Italiane, a la que Peek nombra en cuanto los conoce. Los códigos de 6 cifras, una letra y 6 cifras (estilo SDA, como `482917A365428`) y los de `D` + 5 cifras + una letra + 6 cifras se consultan solo a Poste Italiane; otros códigos estilo SDA se consultan a Poste Italiane junto con AliExpress / Cainiao o [Sengi Express](carrier:sengi-express).

Los códigos de 12 cifras que pasan el dígito de control de Poste Italiane se consultan a Poste Italiane y a los demás transportistas que usan esa forma, entre ellos [BRT](carrier:brt) cuando buscas desde Italia; si solo Poste Italiane lo conoce, Peek la nombra, y si otro transportista también lo conoce, eliges tú. Escribir una forma compartida en el cuadro de esta página consulta también a Poste Italiane al instante, o puedes elegir Poste Italiane con «Cambiar» o «Cambiar transportista». Los enlaces de seguimiento de poste.it y sda.it que llevan el código también funcionan.

Peek consulta Poste Italiane directamente (y recurre a un navegador cuando hace falta), mostrando el estado, los 20 escaneos más recientes con su oficina de correos o localidad en el mapa, el día previsto de entrega cuando Poste lo indica y los cargos de importación cuando Poste los lista. Los textos permanecen en el italiano de Poste, con horas exactas en tu propia zona horaria; el historial termina con «Horas en tu zona horaria: …».

Cuando Poste indica una dirección de entrega, su localidad cierra la ruta en el mapa para quien añadió el paquete (oculta en enlaces compartidos); «Destinatario» aparece solo con sesión iniciada en una cuenta de Peek, nunca en enlaces compartidos ni sin cuenta. Peek omite el remitente, el peso, la oficina de recogida y quién firmó. Un código desconocido y otro demasiado antiguo para seguirlo figuran ambos como no encontrados. Cuando los escaneos de Poste muestran un número postal válido de 13 caracteres terminado en `IT` (como `RR…IT`, `CW…IT` o `ZC…IT`) rumbo al extranjero, Peek también lo consulta en el transportista que entrega allí, como Royal Mail, USPS o DHL, y cambia a ese transportista cuando tiene escaneos más recientes.

Mientras responde el propio rastreador de Poste Italiane, Peek comprueba cada hora, y hasta cada 30 minutos mientras tienes el paquete abierto en Peek o el día de entrega con notificaciones activadas; esas comprobaciones pasan a cada 10 minutos a partir de las 6:00 hora italiana el día en que sale a reparto. Tras una comprobación fallida espera una hora (actualizar a mano espera lo mismo). Solo a través de servicios de seguimiento, Peek comprueba cada hora, cada 3 horas tras un día sin novedades y hasta cada 15 minutos el día de reparto mientras lo tienes abierto o con notificaciones activadas. Cuando un transportista en el extranjero toma el relevo, se aplica su ritmo.

Tras dos días sin novedades (12 horas mientras el paquete sigue en «Etiqueta creada» o «Admitido por el transportista»), Peek comprueba cada hora, y cada 6 horas tras siete días sin novedades en «Etiqueta creada». Si las notificaciones del paquete están desactivadas y nadie ha abierto Peek ni su enlace en una hora, Peek comprueba cada 6 horas, incluso en reparto.

Tras 24 horas en «Etiqueta creada» sin nada posterior, Peek muestra «El remitente aún no lo ha entregado a Poste Italiane.» Tras cuatro días sin un nuevo escaneo mientras el paquete sigue en «Etiqueta creada», «Admitido por el transportista» o «En tránsito», Peek lo señala y, una vez superada «Etiqueta creada», muestra también la nota «Los paquetes suelen quedarse sin novedades en vuelos largos, en la aduana o el fin de semana.» con «Pide ayuda a Poste Italiane» (al centro de ayuda en italiano de Poste Italiane; cuando Peek sigue a un transportista extranjero que realiza la entrega, la etiqueta y el enlace cambian a ese transportista si tiene página de ayuda). Puede avisarte con «Cada escaneo», «Pasos importantes» o «Solo la entrega», y no puede contactar con Poste Italiane por ti.

## Preguntas frecuentes sobre el seguimiento de Poste Italiane

### Código 1UW, 3UW u 8UW: ¿qué transportista es?

Poste Italiane: `1UW`, `3UW` y `8UW` seguidos de diez caracteres son códigos de paquetería Poste Delivery Business, rastreables en «Cerca Spedizioni» o arriba en esta página.

### ¿Cuánto tarda en llegar un paquete de Poste Italiane?

De forma orientativa en Italia: 4 días laborables en Crono, 1–2 en Crono Express y 1–4 tras la admisión en Poste Delivery Express (sin sábados, opción de pago solo en Business Express). Internacional: 2 días a la UE y 2–4 fuera de la UE en International Express; 10–15 días a la UE y 10–25 fuera de la UE en International Standard (sin sábados ni festivos).

### ¿Cuántos días guardan un paquete en Punto Poste o en la oficina postal?

En Poste Delivery Web: 7 días laborables en Punto Poste, 3 en locker y 10 en oficina postal; en Crono: 10 días laborables en Punto Poste; certificados: 30 días en oficina (15 en Raccomandata 1). Manda la fecha del aviso o SMS.

### ¿Cómo llamar a Poste Italiane desde España?

Al `+39 06 4526 3160` de lunes a sábado de 8:00 a 20:00 (salvo festivos italianos, coste según tu operador); el `803 160` solo funciona desde fijos italianos.

:::sources
- [Poste Italiane: FAQ Spedizioni](https://www.poste.it/assistenza/faq-spedizioni-e-consegne/) – código, aviso, autorización, certificados
- [Poste Italiane: FAQ Delivery Web](https://www.poste.it/assistenza/faq-poste-delivery-web) – 2 intentos, plazos (10/7/3), PIN, CP
- [Poste Italiane: Legenda stati](https://www.poste.it/cerca/views/risultati-spedizioni.html) – estados, 12 cifras, 2 y 24 meses
- [TG Poste: Tracking Poste](https://tgposte.poste.it/2022/03/09/tracking-poste-come-seguire-lo-stato-delle-spedizioni-di-poste-italiane/) – Dove Quando y centros
- [Poste Italiane: FAQ Scegli Tu](https://www.poste.it/assistenza/faq-scegli-tu) – cambio único
- [Poste Italiane: FAQ PostePlus](https://www.poste.it/assistenza/faq-posteplus) – residentes en Italia
- [Poste Italiane: FAQ Punto Poste](https://www.poste.it/assistenza/faq-rete-punto-poste) – comercios y lockers
- [Poste Italiane: Chiamaci](https://www.poste.it/assistenza/chiamaci/) – teléfonos, horario y titular
- [Poste Italiane: Scrivici](https://www.poste.it/assistenza/scrivici) – email y 06 4526 4526
- [Poste Italiane: Contact us](https://www.poste.it/assistenza/scrivici-en) – contacto en inglés
- [Poste Italiane: Reclami](https://www.poste.it/assistenza/reclami) – reclamaciones y PEC
- [Poste Italiane: Raccomandata](https://www.poste.it/posta-raccomandata/raccomandata) – código en el aviso
- [Poste Italiane: Ritiro Digitale](https://www.poste.it/ritiro-digitale) – recogida digital
- [Poste Italiane: Difendersi dalle truffe](https://www.poste.it/sicurezza-online/guide-per-operare-in-sicurezza/come-difendersi-dalle-truffe) – spoofing SMS
- [Poste Italiane: Delivery Express](https://www.poste.it/pacchi/poste-delivery-express/) – 1 a 4 días laborables
- [Poste Italiane: International Express](https://www.poste.it/pacchi/poste-delivery-international-express/) – plazos y excepciones
- [Poste Italiane: International Standard](https://www.poste.it/pacchi/poste-delivery-international-standard/) – plazos
- [Poste Italiane: CGC Express](https://www.media.poste.it/d9e41964-551f-4f58-9887-6608322cdf87/web/poste-delivery-express-cgc) – antiguo Paccocelere
- [Poste Italiane: CGC Standard](https://www.media.poste.it/e12354a8-ea52-44ce-a996-e83c184000ca/web/poste-delivery-standard-cgc) – antiguo pacco ordinario
- [Poste Italiane: Carta non universali](https://www.media.poste.it/37381c9f-a87e-4292-8b89-00e88fa53323/web/carta-servizi-non-universali) – Crono, plazos, sábado
- [Poste Italiane: Carta universali](https://www.media.poste.it/c919f7cf-8236-428e-82fc-f8b2be8428b8/web/carta-servizi-universali) – Standard y Posta4
- [Poste Italiane: Posta Ordinaria](https://www.poste.it/lettera/posta-ordinaria) – sin seguimiento
- [Poste Italiane: Servizio Universale](https://www.poste.it/variazione-servizio-postale-universale) – fin de Posta1
- [Poste Italiane: Spedizioni da estero](https://www.poste.it/ricevere-spedizioni-da-estero) – despacho y tasa 2 €
- [Poste Italiane: Aggiornamenti operativi](https://www.poste.it/aggiornamenti-operativi) – retrasos aduaneros
- [Comisión Europea: Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – arancel 3 € y tasa 2 €
- [UE: Unión aduanera](https://european-union.europa.eu/priorities-and-actions/actions-topic/customs_es) – mercado interior
- [Your Europe: Envíos y entregas](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_es.htm) – entrega en 30 días
- [Poste Italiane: Assistenza](https://www.poste.it/assistenza/) – centro de ayuda en italiano
- [Universal Parcel Scraper: Poste Italiane](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/poste-italiane) – reglas de Peek
:::
