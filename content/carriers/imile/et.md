---
title: iMile paki jälgimine: numbrid, staatused ja kohaletoimetaja
description: Jälgi iMile pakki: millised on iMile numbrid, mida tähendavad ingliskeelsed skannid, kes toimetab kohale sinu riigis ja kuidas iMile'iga ühendust võtta.
slug: imile-paki-jalgimine
published: 2026-11-29
updated: 2026-11-29
---

iMile on 2017. aastal Dubais asutatud e-kaubanduse tarneettevõte. See veab pakke üle piiride, sealhulgas Hiinast, korraldab tollivormistuse ning toimetab mõnes riigis viimase miili kohale oma kulleritega. Jälgi numbrit iMile'i enda lehel, [imile.com/track](https://www.imile.com/en/track), või ülalolevas kastis. Numbri annab pood sinu tellimuse tarneandmetes.

## iMile jälgimisnumber: kuidas see välja näeb

iMile ei avalda näidisnumbrit. Kujud, mida iMile'i pakid kannavad, väljamõeldud numbritega:

| Number | Kellele see kuulub |
| --- | --- |
| `IM06010000000000` | IM, 0601 ja kümme numbrit: iMile. |
| `IM00000000000000` | IM ja 14 numbrit: samuti iMile. |
| `6010125000000` | 13 numbrit, mis algavad 6-ga, järgmised kuus kuupäeva kujul (kuu, päev, aasta): iMile'i enda saatelehe number. |
| `49000000000000` | 14 numbrit, mis algavad 49-ga: nähtud iMile'i pakkidel Itaalias. Ka DPD, BRT ja Chronopost kasutavad 14 numbrit, nii et kujust üksi ei piisa, kuid Peek küsib iMile'ilt esimeste seas. |
| `3000000000000` | 13 numbrit, mis algavad 3-ga: sageli iMile'i oma, aga ka FAN Courier ja teised vedajad alustavad 13-kohalisi numbreid 3-ga. Kujust üksi ei piisa: Peek küsib iMile'ilt koos nendega. |
| `2000000000000` | Muud 13-kohalised numbrid: mitte üks iMile'i kujudest. Delhivery, Yunda ja Korea Post kasutavad 13 numbrit. |
| `LP00000000000000` | Mitte iMile, vaid [Cainiao](carrier:cainiao), AliExpressi logistikaviide. |

iMile'i jälgimislehel sisesta see välja „TYPE YOUR ORDER NUMBER“ alla; ajalugu kuvatakse „ORDER STATUS“ all. Number, mida iMile ei tunne, jätab selle kasti tühjaks ilma veateateta. Kui sa ei leia ühtegi numbrit, vaata [kust leida jälgimisnumber](guide:find-tracking-number) ja küsi seejärel poest.

## iMile jälgimisstaatuste selgitus

Allolevad iMile'i skannid on ettevõtte ingliskeelses sõnastuses, nii nagu Peek neid loeb. Nimed sulgudes 【】 on selle keskused või lennujaamakoodid, seega näitab sinu pakk teisi kohti. Read, mida inimesed näevad, selles järjekorras, kuidas pakk neist läbi käib:

| iMile ütleb | Mida see sinu jaoks tähendab |
| --- | --- |
| `Order submitted, pending to receive.` | Müüja on tarne tellinud. Pakk ei ole veel iMile'i käes. |
| `Your order has been picked up.` | iMile on selle saatjalt peale korjanud. |
| `【IST】The flight has taken off.` | Lend on väljunud; kood tähistab lähtelennujaama. |
| `【RUH】Flight Arrived - Waiting for customs clearance.` | Maandunud sinu riigis või selle lähedal, ootab tollivormistust. |
| `Clearance Processing` | Toll kontrollib pakki. |
| `【Milan center】Your order has been received.` | Esimeses iMile'i keskuses sihtriigis. |
| `Your order has been shipped from 【Milan center】.` | Teel järgmisesse keskusesse või tarnejaama. |
| `Parcel is currently being processed.` | Jaamas, mis teenindab sinu piirkonda. |
| `Our delivery associate is out for delivery.` | Täna kulleri kaubikus. |
| `User not at home` | Katse ebaõnnestus: see on juhi märgitud põhjus. |
| `Delivery attempt finished,return to Local logistics company warehouse.` | Pärast ebaõnnestunud katset on pakk tagasi jaamas. |
| `The delivery method has been confirmed with the recipient as Self-Pickup.` | Pärast ebaõnnestunud katset oled leppinud kokku, et tuled pakile ise järele. See pole veel liikunud. |
| `The parcel has been delivered to …. Please collect your parcel promptly at … using your pickup code.` | Ootab real nimetatud väljastuspunktis, antud aadressil: võta see välja oma väljastuskoodiga. „Delivered“ tähendab kohaletoimetamist sinna punkti, mitte sinule; Peek näitab „Ready for pickup“. |
| `【Contact Error】need to return.` | Juht ei saanud sinuga ühendust ja algab tagastamine. |
| `Your order has been delivered successfully.` | Kohale toimetatud. |
| `Order delivery failed, returning to sender.` | Läheb saatjale tagasi. |
| `【Milan Transit Center】Shipment returned to origin.` | Saatjale tagasi antud. |

`Order Submited.` tähendab Euroopa paki puhul sama mis esimene rida; kirjaviga pärineb iMile'ilt endalt, nagu ka `Your order has assigned delivery drvier.`, mis nimetab juhi enne kaubiku väljasõitu. `Shipment is scheduled to`, millele järgneb kuupäev nurksulgudes, broneerib tarnepäeva. `Scheduled Delivery`, mis ilmub tarneringi ja katse lõpu või järgmise ringi vahel, broneerib tarne uuesti ilma kuupäevata: midagi ei liigu, seega jätab Peek kehtima eelmise staatuse.

Juhi põhjused ebaõnnestunud katseks lisaks reale `User not at home`: `wrong address` (või koos iMile'i täpsustusega sulgudes `Wrong Address(Insufficient address details)`: aadressis puuduvad andmed), `switch off`, `Customer Wants to Change Location`, `Route not completed`, `Traffic, Strike, Bad weather`, rida algusega „failed to schedule due to“ koos põhjusega nurksulgudes, näiteks „noanswer“ (juht ei saanud sinuga tarnet kokku leppida), ning `The driver failed to deliver due to shop(building) closure, we will try to deliver again.` Tarneringil võib juhi põhjusena ilmuda ka `Lost order`. Üksi see ei tähenda, et pakk oleks kadunud: jälgi järgmisi skanne. Tolliseisakute kohta vaata [toll ja imporditasud](guide:customs).

## iMile kohaletoimetamine Ühendkuningriigis, USA-s, Iirimaal, Kanadas ja Austraalias

iMile'i teenus International Dropship Delivery loetleb „Self-owned last-mile delivery team“. Selle marsruudid Hiinast lähevad Araabia Ühendemiraatidesse, Saudi Araabiasse, Mehhikosse, Omaani, Kuveiti, Katari, Bahreini, Liibanoni, Austraaliasse, Jordaaniasse, Lõuna-Aafrikasse ja Malaisiasse. Sellel lehel käsitletavatest riikidest on selles nimekirjas ainult Austraalia.

**Austraalia.** iMile'il on Austraalia veebisait ja ettevõte iMile Delivery & Logistic Pty Ltd asukohaga South Granville, Uus-Lõuna-Wales. Ettevõte ütleb, et toimetab Austraalia veebipoe The Nile tellimusi kohale suuremates Austraalia linnades. Kontaktid on allpool.

**Ühendkuningriik.** iMile'il on Ühendkuningriigi veebisait ja Londonis registreeritud aadressiga ettevõte iMile Logistics Co., Ltd. See ei avalda Ühendkuningriigi telefoninumbrit, e-posti, tarnereegleid ega partnervedajat.

**USA, Kanada ja Iirimaa.** Ükski kolmest ei ole iMile'i kontorite nimekirjas ning iMile'i lehed ei ütle, kes seal pakke kohale toimetab. Küsi poest, milline vedaja toimetab kohale, ja jälgi edasi iMile'i jälgimislehte.

**Ebaõnnestunud katsed ja kättesaamine.** iMile ei avalda nende riikide kohta reegleid katsete arvu, teatiste ega paki hoiustamisaja kohta. Ettevõtte enda skannid ütlevad, mis juhtus: juhi põhjus, siis pakk tagasi jaamas, siis uus ring, `【Contact Error】need to return.` või, kui leppisid kokku, et tuled ise järele, rida väljastuspunkti nimega, kus pakk ootab (vt ülal). iMile mainib oma teenuste hulgas PUDO-sid (väljastus- ja äraandmispunkte), kuid ei nimeta neis riikides ühtegi. Ettevõtte üldine KKK, mis on kirjutatud peamiselt AÜE jaoks, ütleb:

- selle kliendiliin võtab vastu „rescheduling requests“;
- aadressi muutmiseks võta ühendust klienditoega „before the shipment reaches the final delivery stage“ või kasuta iMile Online Bot'i;
- tarnetõendiks on „A photo of the delivered parcel at the drop-off location“ ja „A digital signature from the recipient (If applicable)“.

iMile'i jälgimislehel on tarnetõendi vaade, mis palub kinnitada, et oled volitatud kasutaja. iMile'i enda lehel lisavad mõned kohaletoimetamise skannid juhi telefoninumbri või iMile'i klienditeeninduse infoliini. Rohkem juhendis [ebaõnnestunud kohaletoimetamine](guide:missed-delivery).

## iMile pakk ei uuene, on kadunud või tagastatud

**Jälgimist pole veel.** Kui ainus rida on `Order submitted, pending to receive.`, on müüja tarne tellinud, kuid pole pakki pruukinud veel üle anda. Küsi poest, millal see teele pandi.

**Päevadeks seisma jäänud.** Hiinast tulevad pakid jäävad lennu, tolli ja sihtriigi esimese keskuse vahel sageli vaikseks. Rohkem juhendites [Hiinast tellitud paki jälgimine](guide:tracking-from-china) ja [miks jälgimine ei uuene](guide:tracking-not-updating).

**Toll ja tasud.** Iirimaal, nagu kogu EL-is, maksab väljastpoolt EL-i, näiteks Hiinast saadetud veebitellimus 3 € tollimaksu iga tooteliigi kohta, kui väärtus on 150 € või vähem (alates 1. juulist 2026), ning alates 1. novembrist 2026 EL-i käitlustasu 2 € iga tooteliigi kohta olenemata väärtusest. iMile ei ütle, kuidas tema pakkidel tollimaks, käibemaks ja see tasu makstakse: pood teab, kas need olid hinna sees. Mida ja millal maksad: [toll ja imporditasud](guide:customs).

**Jälgimislink ei tööta.** iMile'i KKK soovitab lehte värskendada või avada see teises brauseris, kustutada küpsised ning seejärel küsida klienditoelt oma tellimusnumbriga uus link.

**Kohale toimetatud, aga pakki pole.** Otsi iMile'i lehelt tarnetõendi fotot, vaata ukse ümbrusest ja naabrite juurest, seejärel võta ühendust iMile'i ja poega. Vaata [kohale toimetatud, kuid kätte saamata](guide:delivered-not-received).

**Kadunud, kahjustatud või tagastatud.** iMile ei avalda nende riikide saajatele kahjunõude menetlust. Leping iMile'iga on poel, nii et küsi sealt raha tagasi või uut pakki. Vaata [kadunud pakk](guide:lost-parcel) ja pärast rida `Order delivery failed, returning to sender.` ka [saatjale tagastatud](guide:returned-to-sender).

## iMile kontaktnumber ja klienditeenindus

Seisuga 22. oktoober 2026 loetleb iMile järgmised kanalid:

- **iMile Chat**: imile.com lehe paremas alanurgas olev vestlusnupp avab virtuaalse assistendi, kes vastab inglise, araabia, hispaania, itaalia, portugali, ungari või saksa keeles.
- **Austraalia**: infoliin +61 272 557 988, e-post customerservice-aus@imile.me ja +61 423796724 ainult WhatsAppi sõnumiteks.
- **Ühendkuningriik**: telefon ja e-post puuduvad. Ühendkuningriigi õigusteatis nimetab ainult ettevõtte ja selle registreeritud aadressi.
- **USA, Kanada, Iirimaa**: kontakte pole avaldatud.
- **Klienditoe vorm**: lehel imile.com päringuks „a query or need assistance regarding your shipment“, kuigi see nõuab ka ettevõtte nime ja päevaste tellimuste arvu.

Tellimuse enda puhul on pood kiirem. Tema tellis iMile'i ja saab seal juhtumi avada.

## Jälgi iMile pakki Peekiga

[Peek](/) tunneb `IM0601…` numbrid kohe iMile'ina ära. Teiste 14-kohaliste IM-numbrite, 49-ga algavate 14-kohaliste numbrite ning 6- või 3-ga algavate 13-kohaliste numbrite puhul, mida kasutavad ka teised vedajad, ei piisa kujust üksi: kleebi number sellegipoolest, Peek jälgib üle 5 500 vedaja. Kui lisad numbri, küsib Peek vedajatelt, kelle numbrid sellised välja näevad — iMile'ilt esimeste seas 49-ga algavate ja 6-ga algavate kuupäevakujuliste numbrite puhul — ning näitab „iMile has this parcel.“, kui iMile seda tunneb. Kui keegi veel ei vasta või tuleb ette vale vedaja, vali iMile nupuga „Change“. Lingid imile.com jälgimislehelt (`/track?waybillNo=`) loetakse iMile'ina.

Peek loeb iMile'i jälgijat inglise keeles. See näitab staatust, ajalugu koos iga skanni keskuse või linnaga kaardil ning sihtriiki, kusjuures skannide ajad loetakse selle riigi kella järgi ja kuvatakse sinu seadme ajavööndis. Paki puhul, mille Cainiao toob Hiinast välja iMile'i jaoks, lisab Peek Cainiao varasemad skannid (pealekorje, sorteerimine, eksport, lend, import) iMile'i ajaloo ette.

Peek näitab eeldatava kohaletoimetamisena päeva, mille on broneerinud uusim rida `Shipment is scheduled to`, kuni ebaõnnestunud katse, probleemi, väljastuspunkti saabumise, kohaletoimetamise, tagastamise või sellest päevast hilisema skannini. See jätab välja iMile'i plaanitud lennu, tarnetõendi, allkirjastaja, kontaktid ja makseandmed ning eemaldab skannidest juhi telefoni ja iMile'i infoliini. Sildid nagu „Out for delivery“ ja „Delivery attempted“ on Peeki enda omad; skanniread ilmuvad nii, nagu iMile need kirjutas. Kuni hoiad pakki lahti või selle tarnepäeval sisselülitatud teavitustega, kontrollib Peek kuni iga 10 minuti järel ning alates kella 6.00 kohaliku aja järgi päeval, mil iMile skannib paki kohaletoimetamisel olevaks, kuni iga 2 minuti järel, kui iMile'i enda jälgija vastab (ainult jälgimisteenuste kaudu kord tunnis, pärast vaikset päeva iga 3 tunni järel ja sel päeval kuni iga 15 minuti järel); muul ajal kord tunnis. Pärast kaht päeva uudisteta (12 tundi, kui pakk näitab endiselt „Label created“ või „Received by carrier“) kontrollib Peek kord tunnis ja pärast seitset uudisteta päeva staatuses „Label created“ iga 6 tunni järel. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. See saab sind teavitada valikuga „Every scan“, „Important steps“ või „Delivery only“. Sinu eest iMile'i ega poega see ühendust võtta ei saa.

## Küsimused iMile jälgimise kohta

### Kus mu iMile pakk on?

Viimane skann näitab selle etappi ning keskus või lennujaam sulgudes 【】 ütleb, kus see asub. `Our delivery associate is out for delivery.` tähendab, et see peaks jõudma täna; juhi põhjus selle järel tähendab, et katse ebaõnnestus.

### Kes toimetab iMile pakid kohale USA-s või Ühendkuningriigis?

iMile'i lehed seda ei ütle. USA-s ei loetle ettevõte kontorit ega kontakti ning tema Ühendkuningriigi sait annab ainult ettevõtte aadressi. Küsi poest, milline vedaja kohale toimetab, ja jälgi iMile'i jälgimisest tarneskanne.

### Mida tähendab iMile'is Order Submited?

Müüja on tarnetellimuse loonud, aga pakk ei ole veel iMile'i käes. Kirjaviga on iMile'i enda oma. Kui iMile selle peale korjab, järgneb `Your order has been picked up.`.

### Kas iMile on usaldusväärne?

Jah. iMile on 2017. aastal Dubais asutatud tarneettevõte, millel on oma jälgimisleht ning ettevõtted muu hulgas Austraalias, Ühendkuningriigis, Saksamaal ja Itaalias. Austraalias ütleb see, et toimetab kohale veebipoe The Nile tellimusi.

:::sources
- [iMile: Avaleht](https://www.imile.com/en) – asutatud Dubais 2017. aastal, piiriülene tarne ja toll, PUDO-d, The Nile Austraalias
- [iMile: Jälgi saadetist](https://www.imile.com/en/track) – jälgimisleht, „ORDER STATUS“, tühi tulemus, tarnetõendi vaade
- [iMile: KKK](https://www.imile.com/en/CustomerService/FAQ) – jälgimine, infoliin aja muutmiseks, aadressi muutmine, Online Bot, tarnetõend, mittetöötav link
- [iMile: International Dropshipping](https://www.imile.com/en/logistics-solutions/international-dropship-delivery) – oma viimase miili meeskond, marsruudid Hiinast
- [iMile: Kontorite asukohad](https://www.imile.com/en/CustomerService/OfficeLocations) – loetletud riigid, ettevõtted Saksamaal ja Itaalias, Austraalia infoliin, e-post ja WhatsApp, Ühendkuningriigi kontakt puudub
- [iMile: Õigusteatis (Austraalia)](https://www.imile.com/AU-en/LegalNotice) – iMile Delivery & Logistic Pty Ltd, telefon, e-post
- [iMile: Õigusteatis (Ühendkuningriik)](https://www.imile.com/GB-en/LegalNotice) – iMile Logistics Co., Ltd., ainult registreeritud aadress
- [iMile: Klienditugi](https://www.imile.com/en/CustomerService/CustomerSupport) – kontaktivorm ja selle väljad
- [iMile: iMile Chat](https://help.imile.com/) – virtuaalne assistent ja selle keeled
- [Euroopa Komisjon: EL-i tollireform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € tollimaks tooteliigi kohta kuni 150 € alates 1. juulist 2026, 2 € EL-i käitlustasu alates 1. novembrist 2026
- [Euroopa Komisjon: Juhend 3 € tollimaksu ja liidu käitlustasu kohta (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € tooteliigi kohta nagu 3 €, olenemata väärtusest
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numbrikujud, staatuste sõnastus, mida Peek näitab
:::
