---
title: SEUR praćenje pošiljke: brojevi, statusi i Pickup lokacije
description: Pratite SEUR paket u Španjolskoj: kako izgleda broj, što znače španjolski statusi SEUR-a, Pickup točke, propuštene dostave i kako kontaktirati SEUR.
slug: seur-pracenje-posiljke
published: 2026-11-29
updated: 2026-12-25
---

SEUR je španjolski paketni i ekspresni prijevoznik, dio grupe Geopost koja također upravlja DPD-om. Pratite ga bez računa na SEUR-ovoj stranici za praćenje miSEUR na seur.com, putem SEUR-ove poveznice za praćenje ili lijepljenjem broja u gornje polje.

## Broj za praćenje SEUR: kako izgleda i gdje ga pronaći

SEUR-ovi brojevi obično imaju 14 ili 21 znamenku, a radi i 7-znamenkasti kod:

| Oblik (izmišljen) | Što je |
| --- | --- |
| `19999999999980` | 14 znamenki |
| `739204815620374815264` | 21 znamenka |
| `7392048` | 7 znamenki |

Pogledajte e-poruku trgovine o otpremi ili svoju stranicu narudžbe. Uopće nemate broj? Pogledajte [kako pronaći svoj broj za praćenje](guide:find-tracking-number).

Četrnaest znamenki odgovara i DPD-u, BRT-u i drugima, pa provjerite kojeg prijevoznika navodi e-poruka trgovine.

## Što znače SEUR-ovi statusi praćenja

SEUR-ova stranica za praćenje dostupna je na španjolskom i engleskom jeziku. Statusi u nastavku su španjolski, velikim slovima, kako ih SEUR piše.

| Status SEUR-a | Što znači za vas |
| --- | --- |
| `EL ENVÍO HA SIDO REGISTRADO.` | Pošiljatelj je kreirao pošiljku. SEUR još nema paket. |
| `LA RECOGIDA HA SIDO REGISTRADA.` | Prikup je rezerviran: SEUR još nema paket. |
| `LA RECOGIDA HA SIDO MODIFICADA.` | Rezervirani prikup je izmijenjen. |
| `LA RECOGIDA HA SIDO CONFIRMADA POR EL REPATIDOR.` | Kurir ima prikup u dnevnoj ruti (*REPATIDOR* je SEUR-ov pravopis). |
| `RECOGIDA NO REALIZADA: CLIENTE CERRADO O AUSENTE. SE PUEDE REPROGRAMAR UNA NUEVA FECHA DE RECOGIDA.` | Kurir ga nije mogao preuzeti: pošiljatelj je bio zatvoren ili odsutan. To nije neuspjela dostava vama: Peek i dalje prikazuje „Label created“. |
| `LA RECOGIDA HA SIDO REALIZADA.` | Kurir je preuzeo paket: SEUR ga ima. |
| `EL ENVÍO HA SIDO DEPOSITADO EN UN PUNTO SEUR PICKUP.` | Pošiljatelj ga je predao na SEUR Pickup točki, gdje ga SEUR preuzima. |
| `EL ENVÍO HA SIDO RECEPCIONADO EN LAS INSTALACIONES DE ORIGEN DE SEUR. COMIENZA EL TRÁNSITO A DESTINO` | SEUR ga je zaprimio u svom polaznom skladištu i na putu je. |
| `EL ENVÍO ESTÁ EN TRÁNSITO. PRÓXIMAMENTE LLEGARÁ A LAS INSTALACIONES DE DESTINO.` | U tranzitu prema skladištu koje dostavlja na vašem području. |
| `EN ENVÍO HA SIDO RECEPCIONADO EN LAS INSTALACIONES DE DESTINO. PRONTO SALDRÁ A REPARTO.` | U skladištu koje dostavlja na vašem području, s dostavnom rutom koja tek slijedi: još nije na dostavi, pa Peek prikazuje „In transit“ (*EN ENVÍO* je SEUR-ov pravopis). |
| `EL ENVÍO SERÁ ENTREGADO EN LA FECHA CONCERTADA. ACTUALIZAREMOS LA SITUACIÓN.` | Dogovoren je dan dostave. |
| `EL ENVÍO HA SUFRIDO UN RETRASO Y ES POSIBLE QUE SE DEMORE LA ENTREGA. DISCULPA LAS MOLESTIAS.` | Kasni: dostava bi mogla stići kasnije nego što je planirano. |
| `EL ENVÍO ESTÁ EN REPARTO.` | Danas na dostavi. |
| `EL ENVÍO ESTÁ EN REPARTO INTERNACIONAL.` | Na dostavi, za paket iz druge zemlje ili u drugu zemlju. |
| `EL ENVÍO NO SE HA ENTREGADO POR AUSENCIA O CIERRE. SE PUEDE REPROGRAMAR UNA NUEVA ENTREGA.` | Propušteno: nitko nije bio prisutan ili je mjesto bilo zatvoreno. Možete ponovno dogovoriti dostavu. |
| `EL ENVÍO NO SE HA ENTREGADO PORQUE LA DIRECCIÓN DE ENTREGA ES INCORRECTA.` | Nije dostavljeno: adresa dostave je netočna. Peek prikazuje „Delivery attempted“. |
| `EL ENVÍO NO SE HA ENTREGADO PORQUE NO ES LA DIRECCIÓN ACTUAL DEL DESTINATARIO.` | Nije dostavljeno: adresa je netočna ili zastarjela. |
| `NO SE HA PODIDO DEPOSITAR EL ENVÍO EN EL PUNTO SOLICITADO` | Nije dostavljeno: zatražena SEUR Pickup točka nije ga mogla zaprimiti. |
| `EL ENVÍO ESTÁ DISPONIBLE PARA RECOGER EN EL PUNTO SEUR PICKUP.` | Spremno za preuzimanje na SEUR Pickup točki. |
| `EL ENVÍO ESTÁ ENTREGADO.` | Dostavljeno. |
| `EL ENVÍO HA SIDO ENTREGADO A UN VECINO.` | Dostavljeno susjedu. |

Poruka o kašnjenju ne navodi razlog ni trajanje. Paketi koji prolaze kroz carinu također prikazuju carinske korake, poput dolaska na carinu i carinjenja, prije dostave.

## SEUR dostava, Pickup točke i propuštene dostave

**Propuštena dostava.** Praćenje prikazuje `EL ENVÍO NO SE HA ENTREGADO POR AUSENCIA O CIERRE. SE PUEDE REPROGRAMAR UNA NUEVA ENTREGA.`, i možete ponovno dogovoriti dostavu. Ako se dostava premjesti na SEUR Pickup točku, vidjet ćete `LOS DATOS DEL ENVÍO HAN SIDO MODIFICADOS Y SE ENTREGARÁ EN UN PUNTO SEUR PICKUP.`

**SEUR Pickup točke i paketomati.** SEUR ima tisuće Pickup trgovina i paketomata; pronađite jedan na seur.com. Kada vaš paket stigne tamo, praćenje prikazuje `EL ENVÍO ESTÁ DISPONIBLE PARA RECOGER EN EL PUNTO SEUR PICKUP.`, a nakon što ga preuzmete u trgovini, `EL DESTINATARIO HA RETIRADO EL ENVÍO DE LA TIENDA SEUR PICKUP SELECCIONADA.` Kada zatražena Pickup točka nije mogla zaprimiti paket, praćenje kaže `NO SE HA PODIDO DEPOSITAR EL ENVÍO EN EL PUNTO SOLICITADO`. Ako ga paketomat nije mogao zaprimiti, `EL ENVÍO NO HA SIDO DEPOSITADO EN EL LOCKER SELECCIONADO. SE DEBE ELEGIR OTRO PUNTO SEUR PICKUP.` znači da morate odabrati drugu točku.

## SEUR paket kasni, izgubljen je ili oštećen

SEUR daje isti odgovor „nije pronađeno“ za pošiljku koja je previše nova da bi se prikazala kao i za broj koji ne poznaje, stoga dajte novoj pošiljci malo vremena. Ako broj i dalje nije pronađen, pitajte pošiljatelja je li paket predan. Prošao je očekivani dan? Pogledajte [praćenje koje se ne ažurira](guide:tracking-not-updating).

Tko postupa: ako ste kupili na internetu, počnite od trgovine. Prema pravilima EU-a, prodavatelj je odgovoran za oštećenje vaše robe dok je ne primite.

Označeno kao dostavljeno, ali nije kod vas? Ako praćenje kaže `EL ENVÍO HA SIDO ENTREGADO A UN VECINO.`, najprije pitajte susjede; pogledajte [dostavljeno ali nije primljeno](guide:delivered-not-received).

## SEUR korisnička služba

Za SEUR-ovu korisničku službu idite u odjeljak za podršku na miSEUR-u, na seur.com.

> U veljači 2021. INCIBE, španjolski nacionalni institut za kibernetičku sigurnost, upozorio je na lažne SMS-ove koji koriste ime SEUR-a: poveznica je vodila na kopiju SEUR-ove stranice koja je tražila malu uplatu radi krađe podataka o kartici. Njegov savjet: ne slijedite poveznicu, upišite SEUR-ovu adresu u preglednik kako biste provjerili paket, a ako ste unijeli podatke o kartici, što prije kontaktirajte svoju banku. SEUR je 11. prosinca 2026. potvrdio neovlašteni pristup osobnim podacima: to može obuhvaćati imena, poštanske adrese, telefonske brojeve i adrese e-pošte ([obavijest SEUR-a, na španjolskom](https://www.seur.com/es/informacion-servicios/)). Lažna poruka koja traži novac ili podatke zato može izgledati uvjerljivije nego inače.

## Praćenje SEUR paketa putem Peeka

[Peek](/) izravno pita SEUR za 21-znamenkaste brojeve. Za 14 znamenki istodobno pita vjerojatne prijevoznike, a za čitatelje u Španjolskoj i Portugalu i SEUR. Vidjet ćete „Checking tracking services…“, a zatim „SEUR has this parcel.“ kada ga poznaje samo SEUR; u suprotnom pritisnite „Change“ i odaberite SEUR. Učinite isto za 7-znamenkasti broj: SEUR ih ponovno koristi, pa Peek sam ne pita SEUR za takav broj. Poveznica miSEUR ili praćenja uživo s `tracking=` također radi, a poštanski broj nije potreban. 21-znamenkasti broj s `000` kao 13. do 15. znamenkom, čija posljednja znamenka vrijedi i kao kontrolna znamenka Australia Posta, smatra se brojem [Australia Posta](carrier:australia-post): odaberite SEUR pomoću „Change“.

Peek prikazuje status, povijest i težinu. SEUR ne navodi lokaciju za svoja skeniranja, pa se ništa ne pojavljuje na karti. SEUR-ova vremena skeniranja nemaju pouzdanu vremensku zonu, pa ih Peek čita po madridskom vremenu i navodi SEUR-ovu vlastitu povijest. Višepaketne pošiljke prate se samo putem drugih servisa za praćenje. Možete primati obavijesti kada se status promijeni.

## Pitanja o SEUR praćenju

### Zašto SEUR praćenje ne radi?

Pošiljka je možda previše nova: SEUR daje isti odgovor „nije pronađeno“ za nedavnu pošiljku kao i za broj koji ne poznaje. Ako to potraje, pitajte pošiljatelja je li paket predan.

### Što znači SEUR-ova poruka o kašnjenju?

SEUR je označio kašnjenje i dostava bi mogla stići kasnije od planiranog; ne navodi razlog ni trajanje. Peek zadržava paket u fazi koju je imao prije poruke. Pričekajte sljedeće skeniranje i, ako prođe očekivani dan, kontaktirajte SEUR ili trgovinu.

### Je li SEUR isto što i DPD?

Ne sasvim: SEUR je jedan od dostavnih brendova grupe Geopost, uz DPD.

:::sources
- [Geopost: Who we are](https://www.geopost.com/en/about-us/who-we-are/) – SEUR među dostavnim brendovima grupe, uz DPD
- [Geopost: SEUR](https://www.geopost.com/en/about-us/our-companies-and-partners/seur/) – ekspresni prijevoz u Španjolskoj, Pickup trgovine i paketomati
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – prodavatelj odgovara za štetu dok ne primite robu
- [INCIBE: Circulan SMS fraudulentos que suplantan a SEUR (na španjolskom)](https://www.incibe.es/ciudadania/avisos/circulan-sms-fraudulentos-que-suplantan-seur-que-no-te-enganen) – upozorenje iz veljače 2021.: lažni SMS, mala uplata, podaci o kartici, upišite adresu, kontaktirajte banku
- [Universal Parcel Scraper: SEUR](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/seur) – provjera bez računa, praćenje na španjolskom i engleskom, oblici brojeva, statusi i faze, odgovor „nije pronađeno“, stranica podrške, što Peek čita
:::
