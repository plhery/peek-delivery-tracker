---
title: SEUR praćenje pošiljke: brojevi, statusi i Pickup lokacije
description: Pratite SEUR paket u Španiji: kako izgleda broj, šta znače španski statusi SEUR-a, Pickup tačke, propuštene dostave i kako kontaktirati SEUR.
slug: seur-pracenje-posiljke
published: 2026-11-29
updated: 2026-12-25
---

SEUR je španski paketni i ekspresni prevoznik, deo grupe Geopost koja takođe upravlja DPD-om. Pratite ga bez naloga na SEUR-ovoj stranici za praćenje miSEUR na seur.com, putem SEUR-ovog linka za praćenje ili nalepljivanjem broja u gornje polje.

## Broj za praćenje SEUR: kako izgleda i gde ga pronaći

SEUR-ovi brojevi obično imaju 14 ili 21 cifru, a radi i 7-cifreni kod:

| Oblik (izmišljen) | Šta je |
| --- | --- |
| `19999999999980` | 14 cifara |
| `739204815620374815264` | 21 cifra |
| `7392048` | 7 cifara |

Pogledajte imejl prodavnice o slanju ili svoju stranicu porudžbine. Uopšte nemate broj? Pogledajte [kako da pronađete broj za praćenje](guide:find-tracking-number).

Četrnaest cifara odgovara i DPD-u, BRT-u i drugima, pa proverite kog prevoznika navodi imejl prodavnice.

## Šta znače SEUR-ovi statusi praćenja

SEUR-ov sajt za praćenje je na španskom i engleskom jeziku. Statusi u nastavku su španski, velikim slovima, kako ih SEUR piše.

| Status SEUR-a | Šta znači za vas |
| --- | --- |
| `EL ENVÍO HA SIDO REGISTRADO.` | Pošiljalac je kreirao pošiljku. SEUR još nema paket. |
| `LA RECOGIDA HA SIDO REGISTRADA.` | Preuzimanje je zakazano: SEUR još nema paket. |
| `LA RECOGIDA HA SIDO MODIFICADA.` | Zakazano preuzimanje je izmenjeno. |
| `LA RECOGIDA HA SIDO CONFIRMADA POR EL REPATIDOR.` | Kurir ima preuzimanje na dnevnoj ruti (*REPATIDOR* je SEUR-ov pravopis). |
| `RECOGIDA NO REALIZADA: CLIENTE CERRADO O AUSENTE. SE PUEDE REPROGRAMAR UNA NUEVA FECHA DE RECOGIDA.` | Kurir nije mogao da ga preuzme: pošiljalac je bio zatvoren ili odsutan. To nije neuspela dostava vama: Peek i dalje prikazuje „Label created”. |
| `LA RECOGIDA HA SIDO REALIZADA.` | Kurir je preuzeo paket: sada je kod SEUR-a. |
| `EL ENVÍO HA SIDO DEPOSITADO EN UN PUNTO SEUR PICKUP.` | Pošiljalac ga je ostavio na SEUR Pickup tački, gde ga SEUR preuzima. |
| `EL ENVÍO HA SIDO RECEPCIONADO EN LAS INSTALACIONES DE ORIGEN DE SEUR. COMIENZA EL TRÁNSITO A DESTINO` | SEUR ga je primio u svom polaznom depou i na putu je. |
| `EL ENVÍO ESTÁ EN TRÁNSITO. PRÓXIMAMENTE LLEGARÁ A LAS INSTALACIONES DE DESTINO.` | U tranzitu ka depou koji dostavlja na vašem području. |
| `EN ENVÍO HA SIDO RECEPCIONADO EN LAS INSTALACIONES DE DESTINO. PRONTO SALDRÁ A REPARTO.` | U depou koji dostavlja na vašem području, sa rutom dostave koja tek sledi: još nije na dostavi, pa Peek prikazuje „In transit” (*EN ENVÍO* je SEUR-ov pravopis). |
| `EL ENVÍO SERÁ ENTREGADO EN LA FECHA CONCERTADA. ACTUALIZAREMOS LA SITUACIÓN.` | Dogovoren je dan dostave. |
| `EL ENVÍO HA SUFRIDO UN RETRASO Y ES POSIBLE QUE SE DEMORE LA ENTREGA. DISCULPA LAS MOLESTIAS.` | Kašnjenje: dostava može stići kasnije nego što je planirano. |
| `EL ENVÍO ESTÁ EN REPARTO.` | Danas na dostavi. |
| `EL ENVÍO ESTÁ EN REPARTO INTERNACIONAL.` | Na dostavi, za paket iz druge zemlje ili u drugu zemlju. |
| `EL ENVÍO NO SE HA ENTREGADO POR AUSENCIA O CIERRE. SE PUEDE REPROGRAMAR UNA NUEVA ENTREGA.` | Propuštena dostava: niko nije bio tu ili je mesto bilo zatvoreno. Možete ponovo zakazati dostavu. |
| `EL ENVÍO NO SE HA ENTREGADO PORQUE LA DIRECCIÓN DE ENTREGA ES INCORRECTA.` | Nije dostavljeno: adresa dostave je netačna. Peek prikazuje „Delivery attempted”. |
| `EL ENVÍO NO SE HA ENTREGADO PORQUE NO ES LA DIRECCIÓN ACTUAL DEL DESTINATARIO.` | Nije dostavljeno: adresa je netačna ili zastarela. |
| `NO SE HA PODIDO DEPOSITAR EL ENVÍO EN EL PUNTO SOLICITADO` | Nije dostavljeno: tražena SEUR Pickup tačka nije mogla da ga primi. |
| `EL ENVÍO ESTÁ DISPONIBLE PARA RECOGER EN EL PUNTO SEUR PICKUP.` | Spremno za preuzimanje na SEUR Pickup tački. |
| `EL ENVÍO ESTÁ ENTREGADO.` | Dostavljeno. |
| `EL ENVÍO HA SIDO ENTREGADO A UN VECINO.` | Dostavljeno komšiji. |

Poruka o kašnjenju ne navodi razlog ni trajanje. Paketi koji prolaze kroz carinu takođe prikazuju carinske korake, kao što su dolazak na carinu i carinjenje, pre dostave.

## SEUR dostava, Pickup tačke i propuštene dostave

**Propuštena dostava.** Praćenje prikazuje `EL ENVÍO NO SE HA ENTREGADO POR AUSENCIA O CIERRE. SE PUEDE REPROGRAMAR UNA NUEVA ENTREGA.`, i možete ponovo zakazati dostavu. Ako se dostava premesti na SEUR Pickup tačku, videćete `LOS DATOS DEL ENVÍO HAN SIDO MODIFICADOS Y SE ENTREGARÁ EN UN PUNTO SEUR PICKUP.`

**SEUR Pickup tačke i paketomati.** SEUR ima hiljade Pickup prodavnica i paketomata; pronađite jedan na seur.com. Kada vaš paket stigne tamo, praćenje prikazuje `EL ENVÍO ESTÁ DISPONIBLE PARA RECOGER EN EL PUNTO SEUR PICKUP.`, a nakon što ga preuzmete u prodavnici, `EL DESTINATARIO HA RETIRADO EL ENVÍO DE LA TIENDA SEUR PICKUP SELECCIONADA.` Kada tražena Pickup tačka nije mogla da primi paket, praćenje kaže `NO SE HA PODIDO DEPOSITAR EL ENVÍO EN EL PUNTO SOLICITADO`. Ako paketomat nije mogao da ga primi, `EL ENVÍO NO HA SIDO DEPOSITADO EN EL LOCKER SELECCIONADO. SE DEBE ELEGIR OTRO PUNTO SEUR PICKUP.` znači da morate izabrati drugu tačku.

## SEUR paket kasni, izgubljen je ili oštećen

SEUR daje isti odgovor „nije pronađeno” za pošiljku koja je previše nova da bi se prikazala kao i za broj koji ne poznaje, zato dajte novoj pošiljci malo vremena. Ako broj i dalje nije pronađen, pitajte pošiljaoca da li je paket predat. Prošao je očekivani dan? Pogledajte [praćenje koje se ne ažurira](guide:tracking-not-updating).

Ko reaguje: ako ste kupili na internetu, počnite od prodavnice. Prema pravilima EU, prodavac je odgovoran za oštećenje vaše robe dok je ne primite.

Označeno kao dostavljeno, ali nije kod vas? Ako praćenje kaže `EL ENVÍO HA SIDO ENTREGADO A UN VECINO.`, najpre pitajte komšije; pogledajte [dostavljeno ali nije primljeno](guide:delivered-not-received).

## SEUR korisnička podrška

Za SEUR-ovu korisničku podršku idite u odeljak za podršku na miSEUR-u, na seur.com.

> U februaru 2021. INCIBE, španski nacionalni institut za sajber bezbednost, upozorio je na lažne SMS poruke koje koriste ime SEUR-a: link je vodio na kopiju SEUR-ovog sajta koja je tražila malu uplatu radi krađe podataka sa kartice. Njegov savet: ne pratite link, ukucajte SEUR-ovu adresu u pregledač da biste proverili paket, a ako ste uneli podatke sa kartice, što pre kontaktirajte svoju banku. SEUR je 11. decembra 2026. potvrdio neovlašćen pristup ličnim podacima: to može obuhvatiti imena, poštanske adrese, brojeve telefona i imejl adrese ([obaveštenje SEUR-a, na španskom](https://www.seur.com/es/informacion-servicios/)). Lažna poruka koja traži novac ili podatke zato može da izgleda uverljivije nego inače.

## Praćenje SEUR paketa putem Peeka

[Peek](/) direktno pita SEUR za 21-cifrene brojeve. Za 14 cifara istovremeno pita verovatne prevoznike, za čitaoce u Španiji i Portugalu i SEUR. Videćete „Checking tracking services…”, a zatim „SEUR has this parcel.” kada ga poznaje samo SEUR; u suprotnom pritisnite „Change” i izaberite SEUR. Uradite isto za 7-cifreni broj: SEUR ih ponovo koristi, pa Peek sam ne pita SEUR za takav broj. Link miSEUR ili praćenja uživo sa `tracking=` takođe radi, a poštanski broj nije potreban. 21-cifreni broj sa `000` kao 13. do 15. cifrom, čija poslednja cifra važi i kao kontrolna cifra Australia Posta, smatra se brojem [Australia Posta](carrier:australia-post): izaberite SEUR pomoću „Change”.

Peek prikazuje status, istoriju i težinu. SEUR ne navodi lokaciju za svoja skeniranja, pa se ništa ne pojavljuje na mapi. SEUR-ova vremena skeniranja nemaju pouzdanu vremensku zonu, pa ih Peek čita po madridskom vremenu i navodi SEUR-ovu sopstvenu istoriju. Višepaketne pošiljke prate se samo putem drugih servisa za praćenje. Možete dobijati obaveštenja kada se status promeni.

## Pitanja o SEUR praćenju

### Zašto SEUR praćenje ne radi?

Pošiljka je možda previše nova: SEUR daje isti odgovor „nije pronađeno” za nedavnu pošiljku kao i za broj koji ne poznaje. Ako to potraje, pitajte pošiljaoca da li je paket predat.

### Šta znači SEUR-ova poruka o kašnjenju?

SEUR je označio kašnjenje i dostava bi mogla stići kasnije od planiranog; ne navodi razlog ni trajanje. Peek zadržava paket u fazi koju je imao pre poruke. Sačekajte sledeće skeniranje i, ako prođe očekivani dan, kontaktirajte SEUR ili prodavnicu.

### Da li je SEUR isto što i DPD?

Ne sasvim: SEUR je jedan od dostavnih brendova grupe Geopost, uz DPD.

:::sources
- [Geopost: Who we are](https://www.geopost.com/en/about-us/who-we-are/) – SEUR među dostavnim brendovima grupe, uz DPD
- [Geopost: SEUR](https://www.geopost.com/en/about-us/our-companies-and-partners/seur/) – ekspresni prevoz u Španiji, Pickup prodavnice i paketomati
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – prodavac odgovara za štetu dok ne primite robu
- [INCIBE: Circulan SMS fraudulentos que suplantan a SEUR (na španskom)](https://www.incibe.es/ciudadania/avisos/circulan-sms-fraudulentos-que-suplantan-seur-que-no-te-enganen) – upozorenje iz februara 2021: lažni SMS, mala uplata, podaci sa kartice, ukucajte adresu, kontaktirajte banku
- [Universal Parcel Scraper: SEUR](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/seur) – provera bez naloga, praćenje na španskom i engleskom, oblici brojeva, statusi i faze, odgovor „nije pronađeno”, stranica podrške, šta Peek čita
:::
