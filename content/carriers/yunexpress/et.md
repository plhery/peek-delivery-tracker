---
title: YunExpress paki jälgimine: YT numbrid, staatused ja tarne
description: Jälgi YunExpressi (YT / YT2) pakki lehel yuntrack.com: milline vedaja kasutab YT numbreid, staatuste tähendus, kes toimetab kohale ja tarneajad.
slug: yunexpress-paki-jalgimine
published: 2026-10-10
updated: 2026-11-27
---

YunExpress (kirjutatakse ka Yun Express) on Shenzheni logistikavedaja jälgimisnumbrite taga, mis algavad tähtedega `YT` — sealhulgas `YT2` ja `YT22` — ning millele järgneb 16 numbrit (kokku 18 märki); seda kasutavad müüjad Amazonis, Temus, SHEIN-is ja AliExpressis. Jälgi `YT`-saadetist aadressil [yuntrack.com](https://www.yuntrack.com/), YunExpressi enda jälgimisplatvormil, või kleebi number ülalolevasse kasti. YunExpress ei maini saajatele saadetavaid SMS-e ega e-kirju, seega vaata poe saadetise e-kirja või oma tellimuse lehte.

## YunExpressi jälgimisnumber: YT ja 16 numbrit

Yuntrack küsib „your YunExpress tracking number (starting with YT)“ ega anna pikkust. Väljamõeldud näited koos [teiste vedajate sarnaste vormingutega](guide:tracking-number-formats):

| Number | Kuidas Peek seda loeb |
| --- | --- |
| `YT1234567890123456` | YunExpress (YT ja 16 numbrit). |
| `YT1234567890123` | [YTO Express](carrier:yto), teine vedaja (YT ja 13 numbrit). |
| `YT123456789012345` | Mitte YunExpress (YT ja 15 numbrit): kontrolli, kas üks number on puudu. |
| `LP12345678901234` | AliExpressi logistikaviide (LP ja 14 numbrit), vaata [Cainiao](carrier:cainiao). |

Algab YT2 või YT22-ga? See on ikkagi YunExpressi number: YT ja seejärel 16 numbrit, millega iganes need algavad. YunExpress ei ütle, mida numbrid tähendavad, nii et loe need kokku, selle asemel et neist midagi välja lugeda.

Ei leia seda poe sõnumitest? Vaata, [kuidas oma jälgimisnumbrit leida](guide:find-tracking-number).

Yuntrack võtab ühe otsingu kohta kuni 100 numbrit, eraldatuna komade, tühikute või reavahetustega. Kui kohalik vedaja paki üle võtab, võib paki üksikasjade leht näidata selle vedaja enda numbrit jaotises „Additional Notes“. YunExpress ei ütle, kui kaua uue numbri ilmumine aega võtab; kui yuntrack vastab `Not Found`, kontrolli YT-d ja kõiki 16 numbrit ning palu seejärel poel number kinnitada.

## Mida YunExpressi jälgimisstaatused tähendavad

Yuntrack on ainult inglise keeles. See paigutab iga paki vahekaardile (`Processing`, `Transit`, `Delivered`, `Not Found`, `Alert` või `Returned`) ja loetleb selle skaneeringud. Tavapärased umbkaudses järjekorras:

| YunExpress ütleb | Mida see sulle tähendab |
| --- | --- |
| `Shipment information received` | Müüja saatis andmed; pakk ei pruugi veel YunExpressi käes olla. |
| `Shipment picked up` | YunExpress korjas selle müüjalt peale. |
| `The country of origin commences customs declaration.` | Eksporditollideklaratsioon lähteriigis, mitte sinu riigis. |
| `International flight has departed`, `Departed from AIRPORT` | Rahvusvahelisel lennul. |
| `Start Customs Clearence` | Imporditollivormistus on alanud (YunExpressi kirjapilt). |
| `Customs inspection - Import` | Valitud tollikontrolli. |
| `Clearance processing completed - Import` | Tollivormistus lõpetatud. |
| `Delivered to local carrier` | Üle antud vedajale, kes paki kohale toimetab, mitte sulle. |
| `Item accepted` | Edastatud sellelt vedajalt: see võttis paki YunExpressilt vastu. Üleandmine, mitte kohaletoimetamine sulle. |
| `Arrived at GOFO Regional Destination Facility` | Jõudis GOFO-sse, skaneeringus nimetatud viimase miili vedajani. |
| `The driver is out for delivery` | Kulleriga kohaletoimetamisel. |
| `Your parcel is out for delivery.` | Edastatud J&T Express Australialt Austraaliasse mineva paki puhul: kulleriga kohaletoimetamisel. Võib lõppeda J&T klienditeeninduse numbriga. |
| `Item is out for delivery` | Edastatud `Item accepted` vedajalt: kulleriga kohaletoimetamisel. |
| `Delivered by Mailbox` | Sinu postkastis. |

`Transit` tähendab teel; viimane skaneering annab sammu. YunExpress ei selgita vahekaarti `Alert`, mis on mõeldud probleemiga pakkidele: loe selle all olevat rida ja küsi poest, kui midagi ei muutu.

Pärast rida `Delivered to local carrier` järgnevad kohaliku vedaja enda read, samuti inglise keeles ([mida need tähendavad](guide:tracking-statuses)). DPD rida `Sender goods issue` on andmekirje, mis esitati siis, kui pakk oli veel Hiinas, mitte probleem sinu kaubaga. Kui Saksamaal võtab üle DHL, edastab YunExpress selle read: `The instruction data for this shipment have been provided by the sender to DHL electronically` on DHL-i andmekirje, Peekis „Label created“; `Pick-up was successful.` on DHL-i pealekorje pärast üleandmist, mitte esimene pealekorje. Seejärel tulevad `The shipment has been processed in the parcel center of origin`, `Loaded to movement / tour vehicle` (pakikeskuste vahel, mitte kohaletoimetamisring) ja `The shipment has been processed in the destination parcel center`, sulle lähimas keskuses, ning `Movement / tour vehicle arrived`, kohaletoimetavas depoos enne ringile laadimist: kõik Peekis „In transit“. `Not delivered-Consignee could not be reached` on kohaletoimetamisring, mis ei leidnud kedagi: „Delivery attempted“. Yuntracki lehe koodis on ka edenemisrida (`Pickup`, `Departed from origin`, `Arrived at destination`, `Local carrier on the way`, `Delivered successfully`); selle `Pickup` tähendab müüjalt pealekorjet, mitte väljastuspunkti. Mõne paki puhul näitab yuntrack ka rida `Estimated delivery time`.

## Kes toimetab YunExpressi pakke kohale Ühendkuningriigis ja USA-s

YunExpress lennutab pakid Hiinast välja, laseb need tollist läbi ja annab seejärel üle kohalikule vedajale — see on [Hiinast tulevate pakkide tavapärane teekond](guide:tracking-from-china). Read pärast `Delivered to local carrier` nimetavad mõnikord vedaja, kelle käes sinu pakk on.

**Ühendkuningriik ja Iirimaa.** YunExpress avas 2016. aastal eraldi Ühendkuningriigi liini, kuid selle lehed ei nimeta ühtegi tarnepartnerit Ühendkuningriigis ega Iirimaal ega ühtegi kontorit või telefoniliini sealsetele saajatele: tarne osas küsi jälgimises nimetatud vedajalt. Üks selle liinidest toimetab kogu Ühendkuningriiki, sealhulgas selle koosseisu kuuluvatele saartele, kuid mitte välissaartele nagu Jersey ja Guernsey. Selle lehed ei ütle Ühendkuningriigi ostjatele midagi käibemaksu ega tollimaksu kohta; vaata, [mida võid pidada maksma](guide:customs).

**USA.** YunExpressi hiinakeelne sait pakub müüjatele viimase miili teenust CIRRO-E-COMMERCE, ütlemata, milliseid pakke see veab. 2020. aastal avas YunExpress ka liini „US Standard Postal Service“, kuid ei ütle, milline kohalik vedaja konkreetse USA paki kohale toimetab. Mõned USA ajalood näitavad kohaletoimetajana [GOFO-t](carrier:gofo): nende skaneeringud on edastatud GOFO-lt, neis nimetatud viimase miili vedajalt, ja GOFO enda jälgimine tunneb neid pakke sama YT-numbri järgi.

YunExpress ei ütle saajatele midagi tarnekatsete, teadete, hoiuaegade ega ümberplaneerimise kohta; nende jaoks vaata jälgimises nimetatud kohalikku vedajat.

Üks kuupäevata hiinakeelne YunExpressi artikkel kirjeldab Euroopa väljastuspunktide liine: YunExpress valib sulle lähima punkti või pakiautomaadi 3 km raadiuses või valid ise. See annab keskmiselt 6 kuni 10 kalendripäeva registreerimisest punktini ja ütleb, et jälgimine näitab punkti aadressi.

## YunExpressi jälgimine ei uuene, hilineb või pakk on kadunud

YunExpress ei anna saajatele samme, nõudevormi ega tähtaega peatunud, hilinenud, kadunud või kahjustatud paki jaoks. Selle klient on konto omanik, kes allkirjastab lepingu, seega kuulub igasugune nõue müüjale või poele: võta ühendust poe või turuplatsiga, lisades oma tellimuse ja YT-numbri. Pikkade pauside kohta skaneeringute vahel vaata, [miks jälgimine enam ei uuene](guide:tracking-not-updating).

Kinni olekus `Customs inspection - Import`? YunExpressi müüjatele mõeldud blogi ütleb, et kontrolli valimine iseenesest ei tähenda pikka kinnipidamist; otsustab kontrolli tase. Dokumendikontroll lisab tavaliselt paar tööpäeva kuni umbes nädala; skaneerimine või füüsiline kontroll sageli ühe kuni kaks nädalat, mõnikord hoiu- või kontrollitasudega; ametiasutuste ülevaatus nädalaid kuni üle kuu. Mida võid pidada maksma, on kirjas juhendis [pakk kinni tollis](guide:customs).

Märgitud kohaletoimetatuks, aga pakki pole? Jälgimisleht võib pakkuda tarnetõendit; seejärel küsi kohalikult vedajalt ja poest ning vaata, [mida veel kontrollida](guide:delivered-not-received). `Returned` tähendab, et pakk läheb tagasi; YunExpress ei avalda saajatele tagastamisreegleid, seega küsi poest.

## YunExpressi kontaktid ja klienditeenindus

Oktoobris 2026 ei olnud YunExpressil loetletud telefoninumbrit, vormi ega kontorit saajatele Ühendkuningriigis, Iirimaal ega USA-s. Küll aga oli kirjas:

- **E-post** info@yunexpress.com, märkega „Customer Service“ lehe yunexpress.com jaluses, kell 8:00–23:00 ilma ajavööndita. See ei ütle, kas saajaid teenindatakse; avaleht pakub „Human experts with rapid responses (EN/CN)“.
- **Telefon** 400-8575-500 lehel yunexpress.cn, Mandri-Hiina number; ei täpsusta, kas töötab välismaalt.
- **Piirkondlikud kontaktid** ainult Aasia ja Austraalia jaoks.

Yuntracki Feedback-kast puudutab veebisaiti ennast. Alusta poest, kellel on leping, seejärel pöördu jälgimises nimetatud kohaliku vedaja poole. Kui USA-s on selleks GOFO, asub selle klienditeenindus USA saidil gofo.com.

## YunExpressi paki jälgimine Peekiga

[Peek](/) tunneb YT ja 16 numbrit ära YunExpressina ning võtab vastu yuntrack.com-i linke. Kui sul on pakk avatud, või selle tarnepäeval sisselülitatud teavitustega, kontrollib see kuni iga 10 minuti järel (iga 5 minuti järel alates kell 6.00 kohaliku aja järgi päeval, mil pakk skaneeritakse kohaletoimetamisele, niikaua kui YunExpressi enda jälgija vastab); muul ajal kord tunnis. Jälgimisteenuste kaudu kord tunnis, iga 3 tunni järel pärast vaikset päeva ja samadel tingimustel kuni iga 15 minuti järel tarnepäeval. See paigutab iga skaneeringu kaardile ja saab sulle staatuse muutumisest teada anda. Pärast kaht uudisteta päeva (12 tunni pärast, kui pakk näitab veel „Label created“ või „Received by carrier“) kontrollib Peek kord tunnis ja pärast seitset uudisteta päeva staatuses „Label created“ iga 6 tunni järel. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. See näitab staatust, ajalugu, iga skaneeringu kohta ja tarneaega. Hiinas tehtud skaneeringuid loeb see Hiina kella järgi; lennu maandumist ja ridu lõpuga `- Import`, kui need ei nimeta linna, YunExpressi antud saabumislennujaama kella järgi; J&T Express Australia skaneeringuid Austraaliasse mineva paki puhul Sydney aja järgi, ükskõik millises osariigis depoo asub; ja enamikku teisi nende koha kella järgi või, kui kohta pole nimetatud, eelnevate või järgnevate skaneeringute järgi. Iga aeg kuvatakse sinu seadme ajavööndis.

Kui YunExpress nimetab kohaliku vedaja ja selle numbri, saab Peek pakki selle vedajani jälgida, kuigi mitte iga paki puhul. YunExpressi pakkide puhul ei näita see eeldatavat tarnekuupäeva ega väljastuspunkti, jätab tellimuse viited välja ega saa sinu eest YunExpressiga ühendust võtta ega nõuet esitada.

## Küsimused YunExpressi jälgimise kohta

### Milline vedaja kasutab YT ja YT2 jälgimisnumbreid?

YunExpress, kui tähtedele `YT` järgneb 16 numbrit (kokku 18 märki), sealhulgas numbrid, mis algavad tähtede ja numbritega `YT2` või `YT22`. Nii YunExpressi sait kui ka yuntrack küsivad numbrit „starting with YT“. `YT` ja 13 numbrit on [YTO Express](carrier:yto), teine Hiina vedaja. Jälgi YunExpressi numbrit aadressil yuntrack.com või kleebi see ülalolevasse kasti; kui kohalik vedaja paki üle võtab, võib jälgimine näidata ka selle vedaja numbrit.

### Mis on yuntrack.com ja mis valdkonnas see tegutseb?

`yuntrack.com` on YunExpressi enda Track & Trace platvorm. YunExpress on piiriülene pakilogistika ja veovedaja, mis asutati Shenzhenis 2014. aastal. YunExpress viitab sellele saidilt yunexpress.com lingiga „Tracking“ ning yunexpress.com-i jälgimiskast avab sinu tulemused seal. See on inglise keeles, võtab ühe otsingu kohta kuni 100 YT-numbrit ega vaja kontot.

### Kas YunExpress on usaldusväärne?

Jah, see on päris logistikaettevõte: Shenzhen Qianhai YunExpress Logistics Co., Ltd., asutatud Shenzhenis 2014. aastal. Oma sõnul sai see 2017. aastal Amazoni soovitatud logistikapartneriks ja aprillis 2025 AliExpressi ametlikuks partneriks.

### Kus YunExpress asub?

Longgangi linnaosas Shenzhenis Hiinas. See ei loetle saajatele mõeldud kontorit Ühendkuningriigis, Iirimaal ega USA-s; selle 2024. aasta privaatsuspoliitika nimetab väljaspool Mandri-Hiinat vastutavaks andmetöötlejaks Hongkong YunExpress Logistics Limitedi.

### Kui kaua YunExpressi tarne aega võtab?

YunExpressi enda hinnangutel müüjatele kestab Standard Express 3 kuni 5 tööpäeva Ühendkuningriiki, 5 kuni 8 USA-sse, 8 kuni 10 Kanadasse ja 4 kuni 7 Austraaliasse. 2024. aastal käivitatud Priority Express, mis hõlmab Ühendkuningriiki ja USA-d, annab samad 3 kuni 5 päeva Ühendkuningriiki, välja arvatud kõrvalised postiindeksid, ja 5 kuni 8 USA-sse. Teise liini hiinakeelne tooteleht annab 5 kuni 8 tööpäeva Ühendkuningriiki, 6 kuni 10 Iirimaale ja 8 kuni 15 USA-sse. Tavaliselt ei saa öelda, millise liini müüja valis, ja tollikontrollid lisavad aega.

:::sources
- [YunExpress: Track & Trace Platform, Yuntrack](https://www.yuntrack.com/) – YunExpressi jälgimissait, YT-numbrid, ainult inglise keeles, Feedback
- [YunExpress: Yuntrack page code](https://www.yuntrack.com/static/js/0.38a2ccebfb56bd50819e.js) – „starting with YT“, eraldajad, vahekaardid, Alert, edenemisrida, Additional Notes, tarnetõend, eeldatav tarneaeg
- [YunExpress: Yuntrack results page code](https://www.yuntrack.com/static/js/6.9b7c1a51737b2bcaa67c.js) – vahekaardid, Not Found, Last Mile Tracking, 100 numbrit otsingu kohta, kontot pole vaja
- [YunExpress: the Best Logistics Service Provider](https://www.yunexpress.com/) – ettevõte, aadress, e-post, tööajad, „starting with YT“, jälgimiskast ja „Tracking“ link yuntrackile
- [YunExpress: About Us](https://www.yunexpress.com/about-us) – 2014, UK liin 2016, USA postiliin 2020, Priority Express 2024, Amazon
- [YunExpress: Privacy Policy](https://www.yunexpress.com/privacy-policy) – lepingu omanik kui klient, Hongkongi ettevõte
- [YunExpress: Partners](https://www.yunexpress.com/yun-ecosystem/partners) – turuplatsid
- [YunExpress: Standard Express](https://www.yunexpress.com/our-solutions/b2c/33) – tavapärased ajad
- [YunExpress: Priority Express](https://www.yunexpress.com/our-solutions/b2c/priority-express) – UK ja USA liinid, ajad, kõrvalised postiindeksid
- [YunExpress: 全球专线挂号（特惠带电）](https://www.yunexpress.com/our-solutions/b2c/7) – teise liini ajad, UK katvus ilma Jersey ja Guernseyta
- [YunExpress: 最高省21%！云途自提服务上线](https://www.yunexpress.com/newsroom/detail/3) – väljastuspunktide liinid
- [YunExpress: 云途物流成为速卖通官方物流合作伙伴](https://www.yunexpress.com/newsroom/detail/1) – AliExpressi partner
- [YunExpress: 為什麼你的包裹會被海關抽查？](https://hk.yunexpress.com/blog/2179/) – tollikontrollid
- [YunExpress: 云途物流YunExpress](https://www.yunexpress.cn/) – väikepakid, Hiina number, CIRRO-E-COMMERCE
- [YunExpress: Contact Us](https://sg.yunexpress.com/contact/) – piirkondlikud kontaktid
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mida Peek loeb ja näitab, GOFO skaneeringud YunExpressi ajalugudes, skaneeringute kellad
:::
