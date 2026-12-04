---
title: YWE (YanwenExpress) paki jälgimine: numbrid ja staatused
description: Jälgi YWE (YanwenExpress) pakki USA-s: milline näeb välja YWE number, mida tähendab iga skannimine keskusest ukseni ja kellelt küsida.
slug: ywe-paki-jalgimine
published: 2026-12-04
updated: 2026-12-04
---

YWE (YanwenExpress, haldaja Yanwen Express LLC) on viimase miili kullerettevõte Ameerika Ühendriikides: see toimetab veebipoodide, jaemüüjate ja müügiplatvormide pakid oma keskustest teie ukseni. Selle numbrid koosnevad tähtedest YWE ja 14 numbrist: kleepige enda oma ülalolevasse kasti või YWE enda jälgimislehele aadressil [yanwenexpress.com](https://www.yanwenexpress.com/tracking.html).

## Milline näeb välja YWE jälgimisnumber

YWE numbrid koosnevad tähtedest YWE ja 14 numbrist, kokku 17 märgist. Väljamõeldud numbritega:

| Number | Mis see on |
| --- | --- |
| `YWE48291057364911` | YWE ja 14 numbrit: YWE number. |
| `YWE4829105736491` | Ainult 13 numbrit: mitte YWE vorming. Kontrollige, kas mõni number on puudu; kui ükski vedaja sellele ei vasta, näitab selle leht saidil peektracker.com „This starts like a YWE tracking number but is one character short, so it may be mistyped.“ |
| `YWLAX482910573649` | YW, kolm tähte ja 12 numbrit: [Yanwen](carrier:yanwen) number, mitte YWE oma. |

Numbri kleepimisel Peeki ei loe tühikud ega väiketähed.

**Kust seda leida.** Poe saatmiskirjast või teie tellimuse lehelt. Kui te seda ei leia, vaadake [kuidas leida jälgimisnumbrit](guide:find-tracking-number).

**Jälgimislink.** Link YWE jälgimislehele, mis lõpeb osaga `?label=` ja numbriga, avab selle paki. Võite kleepida Peeki kogu lingi. YWE jälgimisleht võtab korraga vastu kuni 30 numbrit.

## YWE jälgimisstaatuste selgitus

YWE jälgimisleht loetleb iga skannimise koos selle kuupäeva ja kellaaja, GMT-nihke ning linna ja osariigiga, alustades uusimast. Skannimised on inglise keeles. Järjekorras, milles pakk neid saab:

| Mida YWE ütleb | Mida see teile tähendab | Mida Peek näitab |
| --- | --- | --- |
| `Shipping Order Created.` | Saatja on YWE juures kohaletoimetamise broneerinud. Pakki ei ole veel YWE käes. | „Label created“ |
| `Container picked up by YWE,LAX01 Awaiting Item.` | YWE on kätte saanud konteineri, millega teie pakk saabus. Pakki ennast ei ole veel skannitud. | „In transit“ |
| `Container received` | Keskus on konteineri vastu võtnud. | „In transit“ |
| `Parcel received by in LAX01.` | Paki enda esimene skannimine YWE keskuses. `Parcel received by NJC01.`, ilma sõnata „in“, on sama skannimine teises keskuses. | „In transit“ |
| `Parcel departed from Facility.` | Pakk on keskusest lahkunud. | „In transit“ |
| `Parcel received by transit facility.`, `In processing at transit facility.`, `Parcel departed from Transit Facility.`, `In transit to next facility.` | Teel olevas keskuses, enne jaama, mis teenindab teie piirkonda. | „In transit“ |
| `Parcel received by local  Facility.` | Jaotusjaamas ehk depoos, mis teenindab teie piirkonda. | „In transit“ |
| `Parcel is out for delivery.` | Kohaletoimetamise ringil. | „Out for delivery“ |
| `Parcel has been delivered.(Front door)` | Kohale toimetatud. Sulgudes on märgitud, kuhu pakk jäeti. | „Delivered“ |
| `Parcel delivery abnormal [Restricted Address].Parcel will be returned to the warehouse.` | Kohaletoimetamine ebaõnnestus nurksulgudes toodud põhjusel. Pakk läheb tagasi YWE lattu, mitte saatjale. | „Delivery attempted“ |
| `Parcel delivery failed [Wrong Address]. Parcel will be returned to the warehouse.` | Sama asi, sõnastatud ebaõnnestumisena: tagasi YWE lattu, kust pakk saab uuesti kohaletoimetamisele minna. | „Delivery attempted“ |
| `Return to sender` | Pakki saadetakse tagasi. See ei ole veel saatjani jõudnud. | „Needs attention“ |
| `Returned to sender, shipment has been received in sender warehouse.` | Tagasi saatja juures. | „Returned to sender“ |

**Koodid, põhjused ja kohad.** `LAX01` ja `NJC01` on keskuste koodid: teiste keskuste skannimistes on nende asemel vastava keskuse kood. Samamoodi on `[Restricted Address]` üks ebaõnnestunud kohaletoimetamise põhjus ja `(Front door)` üks koht, kuhu pakk jäetakse: teistes skannimistes on muud põhjused ja kohad.

**Alert ei tähenda alati probleemi.** YWE jälgimisleht liigitab pakid viimase skannimise põhjal kategooriatesse Awaiting, Transit, Delivered, Alert ja Returned. See paigutab `Parcel received by local  Facility.`, st jaotusjaama vastuvõtu, kategooriasse Alert, kuigi tegu on tavapärase sammuga. Peek näitab seda kui „In transit“.

**Muud sõnastused.** Skannimine, mida tabelis pole, kuvatakse Peekis nii, nagu YWE selle kirjutas, ja Peek määrab võimalusel selle etapi sõnade järgi.

**Kellaajad.** Iga skannimisega kaasneb keskuse nihe GMT suhtes. Peek loeb ajad selle põhjal ja näitab neid kõiki teie seadme ajavööndis; saidil peektracker.com ning iPhone'i ja Androidi äppides lõpeb ajalugu reaga „Times are in your time zone:“ ja selle nimega.

## Kes toimetab YWE pakke kohale

**Ameerika Ühendriigid.** YWE teeb viimase miili ise läbi selle, mida selle sait nimetab „Delivery Service Partner networks nationwide“: kohalikud kullerimeeskonnad, kes üle kogu USA liituvad võrgustikuga, et selle jaoks pakke kohale toimetada või peale võtta. Peeki koodis kulgeb YWE ajalugu YWE keskusest või saatjalt pealevõtmisest teie ukseni ega nimeta ühtegi teist vedajat.

YWE ütleb, et alustas 2024. aastal Los Angeleses ja kavatseb 2026. aasta lõpuks katta suurema osa Ameerika Ühendriikidest.

**Kohaletoimetamiskatsed ja kättesaamine.** YWE ei avalda reegleid katsete arvu, teatekaartide ega väljastuspunktide kohta. Pärast ebaõnnestunud katset ütleb selle skannimine, et pakk läheb tagasi YWE lattu. Uue kohaletoimetamise kohta küsimiseks saatke YWE-le e-kiri (allpool) koos jälgimisnumbri, täieliku aadressi ja kohaletoimetamisjuhistega. Vaadake [ebaõnnestunud kohaletoimetamine](guide:missed-delivery).

**Ühendkuningriik, Iirimaa, Kanada ja Austraalia.** YWE ei nimeta ühtegi teenust väljaspool Ameerika Ühendriike. Kui teile anti YWE number mõnda teise riiki saadetud paki jaoks, küsige müüjalt, milline vedaja selle seal kohale toimetab.

**YWE ja Yanwen.** [Yanwen](carrier:yanwen) on Peekis eraldi vedaja oma numbrite ja jälgimislehega ning YWE sait ei ütle, kas need kaks on seotud. Kui Yanweni jälgimisleht nimetab YanwenExpressi paki levitajaks ja annab sellele YWE numbri, näitab Peek „Delivery with YWE“ ja küsib ka YWE jälgimislehelt. Kuni YWE-l on ainult teade paki kohta ilma enda skannimiseta, näitab see selle asemel „Announced to YWE, not received yet“. Niipea kui YWE näitab skannimist, mis on vähemalt sama värske kui Yanweni viimane, jälgib Peek pakki YWE jälgimislehel ja säilitab Yanweni skannimised.

## YWE pakk ei saabu või jälgimine on kinni jäänud

**`NOT_FOUND`.** YWE jälgimisleht näitab seda numbri puhul, mille kohta tal skannimisi pole, ja loetleb võimalikud põhjused: pakki pole veel vastu võetud ega skannitud, number on vale või see postitati nii ammu, et jälgimisandmed on kadunud. Peek näitab „Waiting for YWE“ ja jätkab kontrollimist. Kontrollige numbrit müüja sõnumist: YWE ja 14 numbrit. Kui mõne päeva järel midagi ei ilmu, küsige müüjalt, kas pakk pandi teele.

**Kinni olekus `Shipping Order Created.`** YWE-l on kohaletoimetamise andmed, mitte pakk ise. YWE skannib pakki esimest korda siis, kui võtab selle saatjalt peale või saab selle oma USA keskusesse, seega küsige müüjalt, kus pakk praegu on ja millal see saadeti. Kui see saadeti Hiinast, vaadake [Hiinast saadetud paki jälgimine](guide:tracking-from-china).

**Kinni olekus `Container picked up by YWE,LAX01 Awaiting Item.`** YWE-l on konteiner käes, kuid see ei ole teie pakki veel sellest välja skanninud.

**`Parcel delivery abnormal` või `Parcel delivery failed`.** Kohaletoimetamine ebaõnnestus nurksulgudes toodud põhjusel ja pakk läheb tagasi YWE lattu. Saatke YWE-le e-kiri numbri, täieliku aadressi ja kohaletoimetamisjuhistega ning teavitage müüjat.

**`Return to sender`.** Pakk on teel tagasi. Kui ilmub `Returned to sender, shipment has been received in sender warehouse.`, on see tagasi saatja käes. Küsige müüjalt raha tagastamist või uut pakki. Vaadake [saatjale tagastatud](guide:returned-to-sender).

**Kohale toimetatud, aga midagi pole saabunud.** Sulud kohaletoimetamise skannimises, näiteks `(Front door)`, näitavad, kuhu see jäeti. Kohale toimetatud paki puhul on YWE jälgimislehel link „view receipt“: sisestage oma ZIP-kood väljale „Recipient's postal code“, et näha kohaletoimetamise fotosid, kui neid on. Seejärel saatke YWE-le e-kiri ja teavitage müüjat. Vaadake [kohale toimetatud, kuid kätte saamata](guide:delivered-not-received).

**Kadunud.** YWE kontod on mõeldud ainult ettevõtetele, seega on YWE klient kohaletoimetamise broneerinud ettevõte, mitte teie. Küsige müüjalt või müügiplatvormilt raha tagastamist või uut pakki. YWE sait ei paku saajatele kahjunõude esitamise korda. Vaadake [kadunud pakid](guide:lost-parcel) ja lisateavet lehelt [miks jälgimine enam ei uuene](guide:tracking-not-updating).

## YWE kontaktnumber ja klienditeenindus

10. novembri 2026 seisuga loetleb YWE ingliskeelne sait:

- **E-post**: aadress iga lehe jaluses. Sellel klõpsamine näitab, mida saata: teie küsimus, jälgimisnumber ning kirja sisus teie täielik aadress, kohaletoimetamisjuhised, telefoninumber ja e-posti aadress ning see, mida palute.
- **Telefon**: puudub. Lehel Customer support on kirjas „Calling us for further enquiries“, kuid ei näidata ühtegi numbrit ega lahtiolekuaegu.
- **KKK**: lehel Customer support, kirjutatud kullerpartneritele, mitte pakki ootavatele inimestele.

Tellimuse kohta küsige müüjalt. Kohaletoimetamise enda kohta saatke YWE-le e-kiri.

## Jälgi YWE pakki Peekiga

[Peek](/) tunneb YWE numbri ära selle kuju järgi – YWE ja 14 numbrit, mida ei kasuta ükski teine vedaja tema kataloogis – ja küsib selle alusel YWE jälgimislehelt. Sobib ka link YWE jälgimislehele. Kontot, postiindeksit ega telefoninumbrit pole vaja.

Peek näitab staatust, iga skannimist koos selle linna, osariigi ja riigiga ning kohaletoimetamise aega. Korduvad skannimised jäetakse välja. Kui kohaletoimetamise skannimises on nimetatud paki vastuvõtja, jääb see nimi teie jaoks sellesse skannimisse alles; jagatud lingil näidatakse kohaletoimetamist ilma selleta.

YWE jälgimisleht võib paki teeloleku ajal näidata ka eeldatavat kohaletoimetamise kuupäeva, kaarti kulleri asukohaga ja kohaletoimetamise fotosid. Peek jätab need välja, samuti skannimiskoha tänavaread. Eeldatavat kohaletoimetamise kuupäeva see ei näita.

YWE jälgimisleht ei nimeta ühtegi teist vedajat, seega YWE numbriga lisatud paki puhul ei näita Peek rida „Delivery with“ ja jääb kuni kohaletoimetamiseni YWE jälgimislehe juurde. Kui YWE jälgimisleht ei ole kättesaadav, küsib Peek seni jälgimisteenustelt.

Seni kuni teil on pakk avatud või selle kohaletoimetamise päeval sisselülitatud teavitustega kontrollib Peek kuni iga 10 minuti järel ja paki kulleri kätte jõudmise päeval alates kella 6.00-st kohaliku aja järgi kuni iga 2 minuti järel, kuni YWE enda jälgimisleht vastab (ainult jälgimisteenuste kaudu kord tunnis, pärast vaikset päeva iga 3 tunni järel ja sel päeval kuni iga 15 minuti järel); muul ajal kord tunnis. Pärast kaht päeva ilma uudisteta (12 tundi, kui pakk näitab endiselt „Label created“ või „Received by carrier“) kontrollib Peek kord tunnis ning pärast seitset päeva ilma uudisteta olekus „Label created“ iga 6 tunni järel. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. See võib teavitada igast skannimisest, ainult olulistest sammudest (kohaletoimetamine, kättesaamine, toll, ebaõnnestunud katsed ja tagastamised) või valikust „Delivery only“. See ei saa teie eest YWE ega müüjaga ühendust võtta.

## Küsimused YWE jälgimise kohta

### Mis on YWE (YanwenExpress)?

Viimase miili kullerettevõte Ameerika Ühendriikides, mida haldab Yanwen Express LLC. See toimetab veebipoodide, jaemüüjate ja müügiplatvormide pakke kohale kohalike kullerimeeskondade võrgustiku kaudu ning ütleb, et alustas 2024. aastal Los Angeleses.

### Kas YWE on sama mis Yanwen?

Peek käsitleb neid kahe eraldi vedajana: Yanwenil on oma numbrid ja jälgimisleht ning YWE sait ei ütle, kas need kaks on seotud. Kui Yanweni jälgimisleht nimetab YanwenExpressi paki levitajaks ja annab sellele YWE numbri, jälgib Peek seda numbrit ka YWE jälgimislehel.

### Kus ma saan YWE pakki jälgida?

Ülalolevas kastis või YWE jälgimislehel aadressil yanwenexpress.com, mis võtab korraga vastu kuni 30 numbrit. Kasutage tervet numbrit: YWE ja 14 numbrit.

### Mida tähendab „Container picked up by YWE“?

YWE on võtnud peale konteineri, millega teie pakk saabus. Koma järel olev kood, näiteks LAX01, tähistab keskust. Teie paki enda skannimine, `Parcel received by in LAX01.`, tuleb hiljem. Mõlema puhul näitab Peek „In transit“.

### Kellega võtta ühendust kadunud YWE paki puhul?

Kõigepealt müüjaga: tema broneeris kohaletoimetamise YWE juures. YWE võtab küsimusi vastu e-posti teel oma saidi jaluses oleval aadressil koos jälgimisnumbriga. Telefoninumbrit see ei näita.

:::sources
- [YanwenExpress: home page](https://www.yanwenexpress.com/) – viimase miili kohaletoimetamine Ameerika Ühendriikides Delivery Service Partner võrgustike kaudu, 30 numbrit korraga, e-post jaluses ja mida saata
- [YanwenExpress: About us](https://www.yanwenexpress.com/about.html) – Los Angeles 2024. aastal, suurem osa Ameerika Ühendriikidest 2026. aasta lõpuks
- [YanwenExpress: Tracking](https://www.yanwenexpress.com/tracking.html) – skannimised koos nende GMT-nihke, linna ja osariigiga, Awaiting, Transit, Delivered, Alert ja Returned kategooriad, NOT_FOUND ja selle võimalikud põhjused, tarneaken, kulleri kaart, „view receipt“ saaja postiindeksiga, 30 numbrit
- [YanwenExpress: Customer support](https://www.yanwenexpress.com/contactus.html) – telefoninumbrit ega lahtiolekuaegu pole näidatud, KKK kullerpartneritele
- [YanwenExpress: Join us](https://www.yanwenexpress.com/joinus.html) – kullerimeeskonnad üle Ameerika Ühendriikide, kes liituvad võrgustikuga
- [YanwenExpress: Privacy Policy](https://customer-portal.yanwenexpress.com/agreement/Yanwen_privacy_policy) – Yanwen Express LLC, kontod ainult ettevõtetele
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nimed, YWE numbri kuju, jälgimisleht ja selle link, skannimiste sõnastused ja nende etapid, keskuste koodid, põhjused ja kohad, liigitamine kategooriasse Alert, nihked GMT suhtes, kohad ja nimed, mida Peek säilitab või välja jätab, mida Peek välja jätab, teise vedaja puudumine YWE ajaloos, üleandmine Yanwenilt, kui see nimetab YanwenExpressi
:::
