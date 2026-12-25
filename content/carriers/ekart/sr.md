---
title: Ekart praćenje pošiljke: ID brojevi, statusi i RTO
description: Pratite Ekart Logistics paket u Indiji: format 14-karakternog ID-a, šta znače InscannedAtDH, undelivered_attempted i RTO, i kome se obratiti.
slug: ekart-pracenje-posiljke
published: 2026-12-05
updated: 2026-12-26
---

Pratite Ekart (eKart Logistics) paket u Indiji tako što ćete nalepiti njegov 14-karakterni ID za praćenje (tri slova, `C`, `P` ili `R` i deset cifara — poput `FMPP…`) u polje iznad ili na ekartlogistics.in. Uzmite ID za praćenje (ne broj porudžbine prodavnice) iz poruke prodavca o slanju. Ako praćenje pokazuje `InscannedAtDH`, vaš paket je u dostavnom centru pre izlaska na dostavu; `ShipmentRtoConfirmed` ili `Marked RTO` znači povraćaj prodavcu — najpre kontaktirajte prodavnicu ili platformu, jer Ekart ne navodi broj telefona za primaoce.

## ID za praćenje Ekart: kako izgleda

Kod Peek-a prepoznaje Ekart-ove ID-ove za praćenje kao tri slova, zatim `C`, `P` ili `R`, zatim deset cifara: ukupno 14 karaktera. Sa izmišljenim ciframa:

| ID za praćenje (izmišljen) | Šta je to |
| --- | --- |
| `FMPP4829105736` | Jedna od grupa slova koje Peek vezuje za Ekart (navedene ispod), zatim `C`, `P` ili `R` i deset cifara. Peek navodi Ekart samo po obliku. |
| `ABCP4829105736` | Druga slova na početku, isti raspored. Može biti Ekart-ov, ali Peek to ne može znati samo iz oblika, pa pita Ekart (pogledajte ispod). |

Grupe slova koje Peek vezuje za Ekart su `AMI`, `BAL`, `BGS`, `BSI`, `DEL`, `FLO`, `FMP`, `GLA`, `LUA`, `MYE`, `MYN`, `MYS`, `SDL`, `SHO`, `SPO`, `SRT` i `TEL`. Razmaci i mala slova nisu važni kada nalepite ID u Peek. Dva izuzetka: ID koji počinje sa `PB` u ovom rasporedu čita se kao britanski kurir [Parcelforce](carrier:parcelforce), a onaj koji počinje sa `HRBC` ne nudi se kao Ekart, jer odgovara obliku AliExpress-a. Ako je vaš paket iz indijske prodavnice, pritisnite "Change" i izaberite Ekart.

Koristite ID za praćenje, a ne broj porudžbine prodavnice. Ne možete da ga nađete? Potražite Ekart-ov link za praćenje u poruci prodavnice ili pogledajte [kako da pronađete broj za praćenje](guide:find-tracking-number).

## Objašnjenje statusa praćenja Ekart

Ekart-ovo praćenje navodi svako skeniranje sa datumom, vremenom i gradom. Neki redovi su na običnom engleskom, poput `Shipment Created`. Drugi su kod praćen crticom i imenom čvorišta, poput `InscannedAtDH` i zatim čvorišta. Redovi koje kod Peek-a poznaje iz Ekart-ovog praćenja, približno redosledom kojim ih paket dobija:

| Ekart navodi | Šta to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Pickup Requested`, `Shipment Created` | Prodavac je zakazao Ekart. Ekart još nema paket. | "Label created" |
| `OutForPickupEvent` | Ekart-ova tura za preuzimanje je na putu ka prodavcu. Paket je još kod prodavca. | "Label created" |
| `NotPickedEvent` | Preuzimanje nije uspelo: paket je još kod prodavca. | "Label created" |
| `Pickup From Seller`, `PickupReceived` | Ekart je preuzeo paket od prodavca. | "Received by carrier" |
| `ShipmentGrouped`, `ShipmentInTransit`, `dispatched_to_tc`, `dispatched`, `Dispatched to` i sledeće čvorište | Kreće se kroz Ekart-ovu mrežu, između čvorišta. | "In transit" |
| `Expected` | Čvorište ka kome putuje obavešteno je da paket stiže. | "In transit" |
| `Received`, `Received at` i čvorište | Stigao u Ekart-ovo čvorište. | "In transit" |
| `InscannedAtFacility` | Skeniran na ulazu u Ekart-ov objekat. | "In transit" |
| `InscannedAtDH`, `PrimaryDHInscan` | U dostavnom čvorištu (DH) za vaše područje: sledi dostava. | "In transit" |
| `Out For Delivery` | Danas na ruti dostave. | "Out for delivery" |
| `Delivered` | Isporučen vama. Posle reda RTO: vraćen prodavcu (ispod). | "Delivered" |
| `undelivered_attempted`, `ShipmentUndeliveredAttempted` | Dostava je pokušana i nije uspela. U istom trenutku pored čvorišta može se pojaviti `undelivered_update`. | "Delivery attempted" |
| `undelivered_unattempted` | Ruta dostave završila se bez pokušaja. | "Delivery attempted" |
| `Unsuccessful` i razlog, poput `Unsuccessful Unable to attempt delivery due to operational issues` ili `Unsuccessful Undelivered. (Rescheduled to: …)` | Dnevna ruta dostave završila se bez isporuke, opisano rečima. Datum posle `Rescheduled to:` je dan sledećeg pokušaja. Red `Unsuccessful` o preuzimanju ne čita se na ovaj način. | "Delivery attempted" |
| `PickupCancel` | Preuzimanje je otkazano pre nego što je paket ušao u Ekart-ovu mrežu. | "Needs attention" |
| `ShipmentRtoConfirmed` | Povraćaj prodavcu (RTO) je potvrđen: paket ide nazad. | "Return in progress" |
| `Marked RTO: ORDER_REJECT` | Rečima, posle ruta bez isporuke: paket je označen za povraćaj prodavcu sa razlogom posle dvotačke. Kasniji redovi prate put nazad. | "Return in progress" |
| `RtoExpected`, `RtoReceived`, `ReturnInscanned` | Na putu nazad ka prodavcu. | "Return in progress" |

**RTO.** Peek čita `ShipmentRtoConfirmed`, red `Marked RTO` ili svaki red čiji kod počinje sa `Rto` ili `Return` kao početak povraćaja prodavcu: taj i svaki kasniji red odnose se na put nazad. `InscannedAtDH` tada znači čvorište prodavca, a ne vaše, a kasniji `Delivered` znači da je paket stigao kod prodavca: Peek ga prikazuje kao "Returned to sender", ne "Delivered". Više u [šta znače statusi praćenja](guide:tracking-statuses).

## Kako Ekart dostavlja u Indiji

Kod Peek-a poznaje Ekart samo u Indiji. Redovi iznad prate rutu: preuzimanje od prodavca, Ekart-ova čvorišta, dostavni centar u vašoj blizini i zatim rutu dostave. Peek ne predaje Ekart-ove pakete nijednom drugom prevozniku.

Prema čestim pitanjima za prodavce na sajtu Ekart-a, rok isporuke zavisi od poštanskog broja (pincode) na kom se paket preuzima od prodavca, a posle neuspele isporuke Ekart pokušava još tri puta. Prodavac može na zahtev kupca da zakaže nov termin, sve dok paket nije označen kao RTO. Ako želite drugi dan, pitajte prodavnicu koja je angažovala Ekart. Pogledajte [propuštena dostava](guide:missed-delivery).

## Ekart praćenje se ne ažurira, RTO ili nije isporučeno

**Zaglavljeno na `Shipment Created` ili `Pickup Requested`.** Prodavac je zakazao Ekart, ali još nije predao paket. `NotPickedEvent` znači neuspelo preuzimanje. Pitajte prodavca kada će biti poslat.

**Danima bez novog skeniranja.** Kada zakazani, preuzeti ili paket na putu četiri dana nema novo skeniranje, Peek ga označava danom tog skeniranja: "No tracking update since Mon 12 Oct". Pitajte prodavnicu šta ga zadržava. Pogledajte [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating).

**`undelivered_attempted`, `undelivered_unattempted` ili `Unsuccessful`.** Dostava se nije dogodila; `Rescheduled to:` daje dan kada Ekart planira novi pokušaj. Sledeći redovi praćenja pokazuju da li paket ponovo izlazi ili se vraća. Proverite da li prodavnica ima vašu tačnu adresu i broj telefona.

**`ShipmentRtoConfirmed` ili `Marked RTO: ORDER_REJECT`.** Paket se vraća prodavcu. Kada Ekart-ovo praćenje pokaže `Delivered` tamo, Peek prikazuje "Returned to sender". Tražite od prodavnice povraćaj novca ili ponovno slanje: pogledajte [vraćeno pošiljaocu](guide:returned-to-sender).

**`PickupCancel`.** Preuzimanje od prodavca je otkazano, tako da paket nikada nije ušao u Ekart-ovu mrežu. Pitajte prodavca da li vaša porudžbina i dalje stiže.

**Isporučeno, ali ništa nije stiglo.** Proverite sa ukućanima, komšijama i obezbeđenjem ili recepcijom zgrade, pa javite prodavnici. Pogledajte [isporučeno, ali nije primljeno](guide:delivered-not-received).

**Izgubljeno ili oštećeno.** Pitajte prodavca ili platformu na kojoj ste kupili: oni su angažovali Ekart. Pogledajte [izgubljeni paketi](guide:lost-parcel) i [oštećeni paketi](guide:damaged-parcel).

## Korisnička podrška i kontakt Ekart

Sajt Ekart-a ne navodi broj telefona niti imejl za primaoce; njegova stranica sa čestim pitanjima upućuje prodavce na tiket na portalu na koji se odgovara u roku od 24 sata. Za porudžbinu prvo pitajte prodavnicu ili platformu gde ste kupili: oni su angažovali Ekart, a povraćaj novca ili nov paket dolaze od njih.

Pre nego što platite bilo šta što traži SMS o paketu, pročitajte [lažne SMS poruke o dostavi](guide:delivery-scam-texts).

## Pratite Ekart paket pomoću Peek-a

Nalepite ID za praćenje u [Peek](/). Sa jednom od gornjih grupa slova, nakon kojih sledi `C`, `P` ili `R`, Peek odmah navodi Ekart ("Detected carrier"); "Change" bira drugog prevoznika. Sa drugim slovima na početku Peek prikazuje "Checking tracking services…" i pita Ekart-ovo praćenje da li ima taj ID: čim prikaže skeniranje, Peek javlja "Ekart has this parcel." i prati ga tamo. Ako Ekart-ovo praćenje još nema ništa za njega, Peek umesto toga pita servise za praćenje; da biste ipak dobili Ekart-ove sopstvene redove, pritisnite "Change", gde je Ekart pod "Fits this number", i izaberite ga.

Lepljenje Ekart-ovog linka za praćenje (ekartlogistics.com, zatim shipmenttrack i ID) takođe radi: Peek izvlači ID i navodi Ekart bez obzira na slova. Ako je prodavac umesto toga poslao link shiprocket.co, možete nalepiti njega: Peek tada prati paket na stranici za praćenje [Shiprocket](carrier:shiprocket), ne Ekart-ovoj. Ručni izbor Ekart-a za bilo šta osim četiri slova i deset cifara prikazuje "doesn’t issue numbers like this one".

Svrstan pod Ekart, paket prikazuje "Waiting for Ekart" do prvog Ekart-ovog skeniranja. Dva dana nakon što Ekart prvi put javi da ne poznaje broj, Peek to javlja i dodaje da paket iz inostranstva može da se pojavi tek za nekoliko dana. Paket dodat bez prevoznika prikazuje "No tracking history yet". Peek čita sopstveno praćenje Ekart-a bez naloga ili broja telefona: svaki red Ekart-ovim rečima, uključujući kodove, sa tačnim vremenom i gradom koji Ekart daje, najnovije prvo i bez ponavljanja. Vremena su prikazana u vremenskoj zoni vašeg uređaja; na peektracker.com i u aplikacijama za iPhone i Android istorija se završava natpisom "Times are in your time zone:" i njenim nazivom. Prikazuje Ekart-ov očekivani datum isporuke dok je paket na putu ka vama i uklanja ga kada bude isporučen ili krene nazad.

Dok držite paket otvorenim, ili na dan isporuke sa uključenim obaveštenjima, Peek proverava do svakih 10 minuta, ili svaka 2 minuta od 6:00 po indijskom vremenu na dan kada Ekart skenira paket za dostavu, dok sopstveno praćenje Ekart-a odgovara (samo preko servisa za praćenje svakog sata, na svaka 3 sata posle mirnog dana i do svakih 15 minuta tog dana dok ga držite otvorenim ili su obaveštenja uključena); inače svakog sata. Na dan dostave Peek posle nekoliko sati bez novosti proverava ređe. Posle dva dana bez vesti (12 sati dok paket još prikazuje "Label created" ili "Received by carrier") proverava svakog sata, a na svakih 6 sati posle sedam dana bez vesti na "Label created". Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Obaveštenja: "Every scan", "Important steps" ili "Delivery only". Peek ne može da kontaktira Ekart ili prodavnicu umesto vas.

## Pitanja o Ekart praćenju

### Kako da pratim svoj Ekart Logistics paket?

Nalepite 14-karakterni ID za praćenje iz imejla ili SMS-a o slanju prodavnice u polje iznad u Peek-u ili ga unesite na ekartlogistics.in (ili nalepite link `ekartlogistics.com/shipmenttrack/…` direktno u Peek). Koristite ID za praćenje, ne broj porudžbine prodavnice.

### Kako izgleda Ekart ID za praćenje?

Ekart ID za praćenje ima 14 karaktera: tri slova, zatim `C`, `P` ili `R`, zatim deset cifara — na primer `FMPP4829105736` (izmišljen). Peek automatski prepoznaje 17 uobičajenih prefiksa (uključujući `FMP`, `DEL`, `MYN`, `MYS`, `SHO` i `SRT`) i proverava Ekart-ovo praćenje za druge četvoroslovne prefikse.

### Šta znači InscannedAtDH u Ekart praćenju?

`InscannedAtDH` (i `PrimaryDHInscan`) znači da je paket skeniran u Ekart-ovom dostavnom čvorištu (DH). Na putu ka vama to je lokalno čvorište pre `Out For Delivery`; posle skeniranja RTO to je čvorište prodavca.

### Šta znače undelivered_attempted i RTO u Ekart praćenju?

`undelivered_attempted` ili `Unsuccessful` znači da se ruta dostave završila bez isporuke (datum posle `Rescheduled to:` pokazuje sledeći pokušaj). `ShipmentRtoConfirmed` ili `Marked RTO: ORDER_REJECT` pokreće Return to Origin (RTO): paket se vraća prodavcu, a kasniji sken `Delivered` znači da ga je prodavac primio nazad.

### Koji je broj korisničke podrške Ekart-a za nestali ili zakasneli paket?

Sajt Ekart-a ne objavljuje broj telefona ni imejl korisničke podrške za primaoce (njegova česta pitanja pokrivaju tikete na portalu za prodavce sa odgovorom u roku od 24 sata). Kontaktirajte prodavnicu ili platformu na kojoj ste naručili zbog kašnjenja, povraćaja novca kod RTO-a ili zamene.

:::sources
- [Ekart Logistics: FAQ](https://www.ekartlogistics.in/faq) – tri ponovna pokušaja isporuke, nov termin pre RTO, podrška za prodavce putem tiketa na portalu, odgovor u roku od 24 sata
- [Universal Parcel Scraper: Ekart](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/ekart) – nazivi, oblici ID-ova za praćenje i kako ih Peek prepoznaje, linkovi za praćenje, Ekart-ovo praćenje, formulacije i kodovi skeniranja sa fazama, RTO, očekivani datum isporuke
- [Universal Parcel Scraper: Shiprocket](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/shiprocket) – Shiprocket-ovi linkovi za praćenje
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblici PB za Parcelforce i HRBC za AliExpress, prevoznici koje prepoznavanje pita, predaje
:::
