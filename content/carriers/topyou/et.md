---
title: TopYou jälgimine: TYZR numbrid, skännid ja kohaletoimetaja
description: Jälgi TopYou (通邮 / SZTY56) pakki Hiinast: TYZR…YQ numbrid, skännide tähendus, kohaletoimetajad (USPS, GOFO, iMile, DPD) ja kontaktandmed Shenzhenis.
slug: topyou-paki-jalgimine
published: 2026-11-29
updated: 2026-12-24
---

TopYou (通邮, Tongyou, 通邮集团 või SZTY56 — 深圳市通邮物流科技（集团）股份有限公司, mis ütleb end olevat asutatud Shenzhenis 2016. aastal) on piiriülene ekspedeerija, kes haldab Hiinast rahvusvahelisi liine. Kleebi oma 17-märgiline `TYZR…YQ` saateleht ülaltoodud kasti (või suurtähtedega lehel `track.szty56.com`), et jälgida seda Shenzhenist läbi ekspordi, lennu, tolli ja viimase miili üleandmise — näiteks USPS USA-s, GOFO Prantsusmaal ja Itaalias, iMile Saksamaal või DPD Austrias.

## TopYou jälgimisnumber: kuidas see välja näeb

TopYou saatelehed on TYZR, üks täht, kümme numbrit ja YQ — kokku 17 märki; osal on R asemel mõni muu täht. Väljamõeldud numbritega:

| Number | Mis see on |
| --- | --- |
| `TYZRA0000000017YQ` | TYZR, täht, kümme numbrit ja YQ: TopYou saateleht. |
| `TYZRA000000017YQ` | Ainult üheksa numbrit: ei ole TopYou kuju. Kontrolli, kas mõni number puudub. |
| `JXCAB0000000017YQ` | Lõpeb samuti tähtedega YQ, nagu teistegi Hiina ekspedeerijate saatelehed, kuid algab JXC: [Juxi Expressi](carrier:juxi-express) number. |

Tühikud ja väiketähed ei loe, kui kleebid numbri Peeki. TopYou enda jälgija, [track.szty56.com](https://track.szty56.com/), eristab suur- ja väiketähti, nii et kirjuta number sinna suurtähtedega. Kui sa ei leia seda oma tellimuse andmetest, vaata [kuidas leida oma jälgimisnumber](guide:find-tracking-number).

**Teine number.** TopYou kirjes võib olla ka kohaletoimetava vedaja enda number, mida TopYou jälgija näitab.

**Kopeeri number, mitte link.** Peek ei loe ühtegi linki TopYou jälgijast: kleebi number ise.

## TopYou jälgimisstaatuste selgitus

TopYou kirjutab oma skännid inglise keeles. Järjekorras, milles pakk need saab:

| TopYou ütleb | Mida see sinu jaoks tähendab | Peek näitab |
| --- | --- | --- |
| `Parcel Data Received` | Pood on saatnud TopYoule paki andmed, kuid pakki pole veel TopYou käes. | „Label created“ |
| `Arrived at the first mile sorting center` | TopYou laol Hiinas on pakk olemas: esimene skänn TopYou käes. | „Received by carrier“ |
| `Departed from the first mile sorting center` | Lahkus sellest laost. | „In transit“ |
| `Arrived at airport of the original country` | Lähtelennujaamas enne lendu. | „In transit“ |
| `Departed from Airport to destination country` | Lend sinu riiki on väljunud. | „In transit“ |
| `Arrived at destination airport` | Maandus sinu riigis. | „In transit“ |
| `Departed from customs of` | Sinu riigi toll vabastas selle. TopYou jätab riigi sõna „of“ järel tühjaks ja Peek jätab „of“ välja. | „In transit“ |
| `At U.S. Postal Service facility, Accepted by U.S. Postal Service` | USA-s: USPS võttis paki pärast lendu TopYoult üle. See ei ole uus saadetis. | „In transit“ |

**Uuemad saatelehed.** TopYou sõnastab osa samu samme uuematel saatelehtedel teisiti:

| TopYou ütleb | Mida see sinu jaoks tähendab | Peek näitab |
| --- | --- | --- |
| `Carrier received the shipment` | Pakk on TopYou käes Hiinas: tema esimene skänn. | „Received by carrier“ |
| `Shipment arrived at a carrier facility` | Liigub edasi TopYou esimesest laost. Pakki ei võeta uuesti vastu. | „In transit“ |
| `Shipment started the customs clearance process at origin` | Hiina eksporditoll, rutiinne samm enne lendu. Toll ei pea seda kinni ega ole see sinu riigi imporditoll. | „In transit“ |
| `Shipment arrived in the destination country` | Jõudis sinu riiki. | „In transit“ |
| `Shipment started the customs clearance process at destination` | See on sinu riigi imporditollis. | „At customs“ |
| `Shipment completed the customs clearance process at destination` | Tollitud ja teel kohaletoimetava vedaja juurde. | „In transit“ |
| `Shipment is out for delivery` | Ei ole veel kulleriga teel, ükskõik mida sõnad ütlevad: Prantsusmaal ja Itaalias tähistab see üleandmist GOFO-le tema esimeses sorteerimiskeskuses, päevi enne kui GOFO juht välja sõidab. | „In transit“ |

**Liinid, mida toimetab kohale post.** Liinil, mida toimetab kohale sinu riigi post, sõnastab TopYou oma skännid kuni sinu riigi tollini veel ühel moel:

| TopYou ütleb | Mida see sinu jaoks tähendab | Peek näitab |
| --- | --- | --- |
| `Accepted by carrier` | Pakk on TopYou käes Hiinas: tema esimene skänn. | „Received by carrier“ |
| `Inbound in sorting center` | Mõni minut hiljem TopYou esimeses laos sisse kantud. Veel ei liigu. | „Received by carrier“ |
| `Outbound in sorting center` | Lahkus sellest laost. TopYou lisab `, Lastmile Number:` ja numbri, mille all post selle kohale toimetab; Peek jätab selle lõpu realt ära. | „In transit“ |
| `Received by line-haul`, `Hand over to airline` | Võeti vedamisele, seejärel anti lennufirmale üle. | „In transit“ |
| `Airline arrived at transit country or district.`, `Airline departed from transit or district country.` | Vahepeatus teel sinu riiki. | „In transit“ |
| `Airline arrived at destination country`, `Arrive at destination country` | Jõudis sinu riiki. | „In transit“ |
| `Export clearance success` | Hiina eksporditoll on selle vabastanud. Seda ei peeta kinni. | „In transit“ |
| `Import clearance success` | Sinu riigi toll on selle posti jaoks vabastanud. Post võib siiski näidata ka oma tolliskänne. | „In transit“ |
| `Customs Clearance Completed Successfully` | Sinu riigi toll vabastas selle minuteid pärast üleandmist kohaletoimetavale vedajale, kelle käes pakk nüüd on. | „In transit“ |

**Kohaletoimetava vedaja skännid.** Pärast üleandmist võib TopYou jälgija jätkata kohaletoimetava vedaja enda skännidega: USPS-i omadega USA-sse mineval pakil, GOFO omadega Prantsusmaal ja Itaalias, näiteks `Arrived at sorting center`, `The package left sorting center` ja `Package departed from sorting center` (ühes GOFO sorteerimiskeskustest või sealt lahkudes: „In transit“), `Arrived at GOFO Regional Destination Facility` (GOFO piirkondlikus depoos: „In transit“) ning `The driver is out for delivery` (GOFO juht toob seda: „Out for delivery“).

Saksamaal tulevad iMile skännid kujul iMile sammu nimi, koma ja iMile lause: `In Transit, Your order has been shipped from 【iMile Köln DC Center】.` (saadetud edasi iMile keskusest: „In transit“), `Delivery, Your order has arrived at 【Dortmund01】` (iMile jaamas, kust see kohale toimetatakse: „In transit“), `Delivery, Your order has assigned delivery drvier.` (juht on määratud, kuid pole veel teele asunud; kirjaviga on iMile oma: „In transit“) ja `Delivery, Our delivery associate is out for delivery.` (iMile juht toob seda: „Out for delivery“). Seega rida, mis algab sõnaga `Delivery`, ei tähenda, et juht on välja sõitnud. iMile rida, mis midagi ei liiguta, näiteks inventuur, jätab staatuse samaks. Väljastuspunkti teade algusega `Arrived, The parcel has been delivered to 【】. Please collect your parcel promptly at 【】 using your pickup code.` tähendab, et pakk ootab sind seal kättesaamiskoodiga järele tulemiseks: „Ready for pickup“.

Austrias tulevad DPD skännid DPD inglise keeles: `In parcel delivery center` (DPD tarnedepoos: „In transit“), `In delivery` (DPD juht toob seda: „Out for delivery“), `Unfortunately, consignee not present. Notification was left.` (kedagi polnud kohal ja DPD jättis teate: „Delivery attempted“), `Parcel was handed over to Pickup parcel shop` ja `Takeover by Pickup parcel shop` (ootab sind DPD Pickup punktis: „Ready for pickup“) ning `Parcel was not picked up` (ei võetud õigeks ajaks välja, nii et DPD saadab selle saatjale tagasi: „Needs attention“).

Kui kaks päeva möödub ilma uue skännita, kirjutab TopYou ise `Parcel in transit` („In transit“): see on TopYou enda teade, mitte uus skänn, ega tähenda veel, et kuller pakki sulle juba toob.

## Kes toimetab TopYou pakid kohale

**Ameerika Ühendriigid.** USPS võtab paki pärast lendu TopYou liinilt üle ja TopYou jälgija võib jätkata selle skännidega. Teine number TopYou kirjes on sel juhul see, mille järgi [USPS](carrier:usps) seda jälgib.

**Prantsusmaa ja Itaalia.** Kohale võib toimetada GOFO: [GOFO France](carrier:gofo-fr) või [GOFO Italy](carrier:gofo-it). TopYou jälgija näitab üleandmist kujul `Shipment is out for delivery`, seejärel GOFO skänne.

**Saksamaa.** Kohale võib toimetada [iMile](carrier:imile) ja TopYou jälgija jätkab siis iMile skännidega.

**Austria.** Kohale võib toimetada [DPD Austria](carrier:dpd-at) ja TopYou jälgija jätkab siis DPD skännidega.

**Mujal.** TopYou kirje võib anda kohaletoimetava vedaja numbri, kuid mitte tema nime, ja ka TopYou liini nimi, millel su pakk liigub, ei ütle seda: liin võib kanda teise vedaja nime. Posti kohale toimetataval liinil lõpetab posti number ka rea `Outbound in sorting center` pärast teksti `Lastmile Number:`. Nii et küsi müüjalt, milline ettevõte su tellimuse kohale toimetab.

## TopYou pakk ei saabu või jälgimine seisab

**Kinni real `Shipment started the customs clearance process at destination`.** Pakk on sinu riigi tollis. Kui sinult küsitakse imporditasusid, mis EL-is sisaldavad nüüd 2 € käitlustasu tooteliigi kohta (kehtib alates 1. novembrist 2026), vaata [tollikontrollis kinni olevad pakid](guide:customs); kui see jääb sinna päevadeks, anna müüjale teada. Rohkem juhendis [miks jälgimine lakkab uuenemast](guide:tracking-not-updating).

**Mitte midagi pärast ridu `Departed from customs`, `Shipment completed the customs clearance process at destination`, `Customs Clearance Completed Successfully` või `Import clearance success`.** Pakk peaks olema kohaletoimetava vedaja käes. Otsi tema numbrit TopYou jälgijast või küsi müüjalt, milline vedaja kohale toimetab ja millise numbriga. Taust juhendis [Hiinast saadetud paki jälgimine](guide:tracking-from-china).

**Ei leitud või veel pole skänne.** TopYou jälgija vastab tundmatule numbrile 查询不到 (ei leitud) ja võib enne esimest skänni vastata 暂无轨迹信息 (jälgimisandmed puuduvad). Peek näitab siis „Waiting for TopYou“ ja kontrollib edasi; kui TopYou ei tunne numbrit ka kahe päeva pärast ja miski muu pole selle kohta vastanud, annab Peek sellest teada ja lisab, et välismaalt saadetud pakk võib ilmuda alles mõne päeva pärast. Peek saab TopYou vastusest aru, kui TopYou kirje on olemas, kuid pakki pole veel skännitud. TopYou tunneb sel juhul numbrit: Peek kontrollib edasi ja näitab „Waiting for TopYou“, ilma palveta number üle kontrollida. Kui TopYou on päeva või kauem näidanud ainult `Parcel Data Received`, ütleb Peek „The sender hasn’t handed it to TopYou yet.“ Küsi poelt, millal ta selle välja saadab. Kontrolli number täht-tähelt üle müüja sõnumist; kui mõne päeva pärast midagi ei tule, küsi müüjalt, kas pakk ikka saadeti välja.

**Kohale toimetatud, kuid midagi ei tulnud.** USA paki puhul, mille toimetab kohale USPS: küsi oma postkontorist, siis anna müüjale teada. Rohkem juhendis [kohale toimetatud, kuid kätte saamata](guide:delivered-not-received).

**Kadunud või tagastatud.** Müüja tellis paki TopYou kaudu, seega tuleb tagasimakset või uut pakki küsida müüjalt või turuplatsilt. Vaata [kadunud pakid](guide:lost-parcel) ja [saatjale tagastatud](guide:returned-to-sender).

## TopYou kontaktnumber ja klienditeenindus

Seisuga 23. detsember 2026 annab TopYou veebisait [szty56.com](https://www.szty56.com/) telefoninumbri Shenzhenis, +86 755 8181 9898 (Hiinas 0755-81819898), infoliini +86 180 2584 4454, e-posti `2543370662@qq.com` ning tööajad kell 9.00–18.00 tööpäevadel ilma ajavööndita. See ei nimeta ühtegi teenindust saajatele: tema kliendid on poed, kes temaga saadavad. Müüja tellis paki TopYou kaudu ja tema on see, kellelt oma tellimuse kohta küsida, ning turuplats, kui müüja ei vasta.

## TopYou paki jälgimine Peekiga

[Peek](/) tunneb TopYou numbri ära kuju järgi: TYZR, täht, kümme numbrit ja YQ, mida ei kasuta ükski teine vedaja tema kataloogis. Kui R asemel on mõni muu täht, on kuju vaid nõrk vaste: Peek näitab „Checking tracking services…“ ja küsib TopYou jälgijalt, kas too numbrit tunneb. Peek küsib TopYou jälgijalt ainult nende kahe kujuga numbrite kohta. Kui sul on ainult kohaletoimetava vedaja number, kleebi hoopis see: Peek jälgib enam kui 5500 vedajat.

Peek loeb TopYou enda jälgijat ja näitab staatust, iga skänni TopYou või tema edastatava vedaja sõnadega, sihtriiki ning kaalu TopYou kirjes. Koht, mis on ainult riik, jäetakse TopYou enda skännidelt ära, nii et lennujaamaskänn Hiinas ei paista olevat sinu riigis. Kui TopYou kirje märgib paki kohale toimetatuks või tagastatuks, näitab Peek „Delivered“ või „Returned to sender“, isegi kui viimase skänni sõnad seda ei ütle. TopYou enda skännid on Pekingi ajas. Edastatavate kohaletoimetava vedaja skännide puhul ei anna TopYou jälgija alati õiget ajavööndit, nii et Peek selgitab välja nende aja; kõik kuvatakse sinu seadme ajavööndis. Eeldatavat tarnekuupäeva ei ole: TopYou ei anna ühtegi.

Kui TopYou kirjes on kohaletoimetava vedaja number, proovib Peek seda sinu riigi postis, kui see on kehtiv rahvusvaheline postisaadetise number (kaks tähte, üheksa numbrit õige kontrollnumbriga, kaks tähte), või muul juhul selle ühe vedaja juures, kellele see kuju kindlasti kuulub, eeldusel et Peek loeb selle vedaja enda jälgijat. Kui see vedaja näitab skänni, mis on vähemalt sama värske kui TopYou viimane, jälgib Peek pakki seal ja näitab mõlemat numbrit, jättes TopYou skännid ajalukku alles. Numbrit, mida Peek ei saa ühe kindla vedajaga siduda — näiteks paljast 20 numbrit, mida kasutavad USPS ja teised — ei proovita: Peek jääb TopYou jälgija juurde, mis võib näidata ka kohaletoimetava vedaja skänne.

Peek kontrollib kuni iga 10 minuti järel, kui pakk on sul avatud või selle tarnepäeval sisselülitatud teavitustega (muul ajal iga tund), ja iga tund, kui TopYou on vaikseks jäänud: 12 tunni järel ilma uue skännita, kuni pakk näitab veel „Label created“ või „Received by carrier“, või kahe päeva järel mis tahes muus etapis ja pärast seitset uudisteta päeva staatuses „Label created“ iga 6 tunni järel. Kui pakk on kulleriga tarnele läinud, kontrollib ta kuni iga 2 minuti järel: sel päeval alates kella 6-st kohaliku aja järgi, seni kuni TopYou enda jälgija vastab. Jälgimisteenuste kaudu kontrollib ta iga tund, vaikse päeva järel iga 3 tunni tagant ja kuni iga 15 minuti järel päeval, mil pakk läheb kulleriga tarnele, kui pakk on sul avatud või teavitused sisse lülitatud. Kui tarne võtab üle teine vedaja, järgib Peek pakki kohale toimetava vedaja tempot. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. Ta võib sind teavitada igast skännist, ainult tähtsatest sammudest või režiimis „Delivery only“. „Important steps“ (tarne, kättesaamine, toll, nurjunud katsed ja tagastused) annab märku sinu riigi tollist (`Shipment started the customs clearance process at destination`), GOFO reast `The driver is out for delivery` ja iMile reast `Delivery, Our delivery associate is out for delivery.` ning kohaletoimetamisest, kuid mitte Hiina eksporditollist, lennust, tollivabastusest ega reast `Shipment is out for delivery`. Peek ei saa sinu eest TopYou ega müüjaga ühendust võtta.

## Küsimused TopYou jälgimise kohta

### Mis on TopYou (通邮 / SZTY56)?

See on 深圳市通邮物流科技（集团）股份有限公司, nimetatud ka 通邮集团, Tongyou või SZTY56, piiriülene ekspedeerija Shenzhenis Hiinas. Ettevõte ütleb, et see asutati 2016. aastal, tal on filiaalid ja sorteerimiskeskused Shenzhenis, Guangzhous, Shanghais ja teistes Hiina linnades ning ta käsitleb üle 800 000 tellimuse päevas.

### Milline näeb välja TopYou jälgimisnumber ja miks seda ei leita?

TopYou saatelehed on 17-märgilised: `TYZR` (või `TYZ` ja muu täht), üks täht, kümme numbrit ja `YQ`. TopYou jälgija aadressil track.szty56.com on tõstutundlik ja vastab tundmatu numbri puhul 查询不到 või enne esimest skänni 暂无轨迹信息.

### Miks näitab TopYou minu riiki enne, kui mu pakk Hiinast lahkub?

Sest TopYou jälgija kirjutab sihtriigi omaenda skännide kõrvale juba lähtelennujaamas. Lähtu sõnastusest: `Arrived at airport of the original country` tähendab, et pakk ootab ikka veel oma lendu.

### Kes toimetab TopYou pakid kohale USA-s, Euroopas ja mujal?

Ameerika Ühendriikides võtab USPS paki üle pärast lendu. Prantsusmaal ja Itaalias võib see olla GOFO, Saksamaal iMile ja Austrias DPD. Mujal võib TopYou kirje näidata teist jälgimisnumbrit ilma vedajat nimetamata: küsi müüjalt, milline ettevõte kohale toimetab.

### Kuidas võtta TopYouga ühendust hilinenud või kadunud paki asjus?

Küsi kõigepealt müüjalt või turuplatsilt, sest saadetise broneeris TopYou juures pood. TopYou veebisait szty56.com annab Shenzheni telefoninumbri (+86 755 8181 9898, tööpäevadel 9:00–18:00), kuid mitte saajate kliendituge.

:::sources
- [TopYou: 通邮集团 (home page)](https://www.szty56.com/) – telefon, lahtiolekuajad
- [TopYou: 关于我们 (about)](https://www.szty56.com/view?path=about/about) – asutatud 2016, filiaalid, tellimusi päevas, teenused
- [TopYou: 轨迹查询 (tracking)](https://track.szty56.com/) – TopYou jälgija
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – liidu 2 € käitlustasu alates 1. novembrist 2026
- [European Commission: Guidance on the 3 EUR customs duty and Union handling fee](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € kaugmüügis müüdava tooteliigi kohta, olenemata selle väärtusest
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ettevõtte nimi ja muud nimed, TYZR-numbri kuju, suurtähed TopYou jälgijas, Peeki loetavate linkide puudumine, skännide sõnastused ja nende etapid, sihtriik TopYou enda skännide kõrval, Pekingi aeg ja edastatud skännide kellad, USPS-i ülevõtmine USA-s, GOFO Prantsusmaal ja Itaalias, iMile Saksamaal ja DPD Austrias, kohaletoimetava vedaja edastatud skännid ja väljastuspunkti teade, teine number, postiliini Lastmile number ja liini nimi, tundmatud numbrid ja skännideta numbrid, paki andmed enne TopYou kätte jõudmist, mida Peek näitab ja kuidas pakki üle annab
:::
