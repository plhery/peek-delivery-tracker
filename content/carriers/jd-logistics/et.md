---
title: JD Logistics jälgimine: JD-numbrid, olekud ja kontakt
description: Jälgi JD Logisticsi (京东物流) pakki: JD- ja VG-numbrite kujud, mida JD sammud tähendavad, kes tarnib USA-s ja kuidas JD-ga ühendust võtta.
slug: jd-logistics-paki-jalgimine
published: 2026-12-01
updated: 2026-12-01
---

JD Logistics (京东物流, Jingdong Logistics) on JD.com-i logistikaäri, mis on ka ise Hongkongi börsil noteeritud. Välismaal tegutseb see kaubamärkide JoyLogistics ja JoyExpress all: see saadab müüjate laokaupa oma ladudest USA-s, Ühendkuningriigis, Austraalias ja teistes riikides ning veab veebimüüjate pakke Hiinast. Jälgi pakki [JD rahvusvahelises jälgijas](https://www.jingdonglogistics.com/Tracking) inglise keeles või kleebi number ülalolevasse kasti. Number tuleb poest, mis sinu tellimuse välja saatis.

## JD Logisticsi jälgimisnumber: kuidas see välja näeb

Kujud, mida Peek tunneb JD Logisticsina, ja üks, mis seda ei ole, väljamõeldud numbritega:

| Number | Mis see on |
| --- | --- |
| `JD4829105736491` | JD ja 13 numbrit: JD Logisticsi saateleht. |
| `JDA482910573649` | JD, täht ja 12 numbrit: samuti JD Logistics. |
| `JDAP48291057364` | JD, kaks tähte ja 11 numbrit: samuti JD Logistics. |
| `VG48291057364` | VG ja 11 numbrit: samuti JD Logistics, kuid sellise kujuga võivad olla ka La Poste'i numbrid, nii et Peek ei nimeta JD-d kohe (allpool). |
| `JD482910573649182736` | JD ja 18 numbrit: ei ole JD Logistics. Seda kuju kasutab [DHL Paket](carrier:dhl). |

Väiketähed, tühikud ja sidekriipsud ei loe Peekis. JD rahvusvaheline jälgija võtab korraga vastu kuni 100 tühikutega eraldatud numbrit: vajuta Enter või „Track“.

**Kust seda leida.** Selle annab JD tellinud pood oma saatmise e-kirjas või sinu tellimuse lehel. Kui sa seda ei leia, vaata [kuidas oma jälgimisnumbrit leida](guide:find-tracking-number).

**Pakk Hiina sees.** Hiina sees teel olevat pakki, näiteks ekspedeerija lattu, jälgitakse JD hiinakeelsel saidil [jdl.com](https://www.jdl.com/orderSearch). Sisesta saatelehe- või pakinumber jaotisesse `运单查询` (saatelehe otsing) ja vajuta `立即查询` (otsi kohe). See võtab vastu mitu numbrit komade, tühikute või reavahetustega eraldatuna.

## JD Logisticsi jälgimisolekute selgitus

JD rahvusvaheline jälgimine annab iga sammu inglise keeles koos kohaga, kus see toimus. Need on sammud, mida Peek on näinud JD enda sõnadega selles järjekorras, nagu mõnest JD välisriigi laost saadetud pakk neid kohtab:

| JD ütleb | Peeki olek | Mida see sinu jaoks tähendab |
| --- | --- | --- |
| `Picking Completed.` | „Received by carrier“ | Sinu tellimus komplekteeriti JD laos, kus müüja kaup juba seisis. |
| `Weighed at Warehouse.` | „Received by carrier“ | Kaalutud samas laos enne väljumist. |
| `Departed from Warehouse.` | „In transit“ | See on JD laost lahkunud. |
| `Handed over to Carrier` | „In transit“ | JD andis selle üle vedajale, kes tarnib sinu lähedal. |
| `Shipping Label Created` | muutusteta | Selle vedaja silt, mille JD edastas. Paki olek jääb samaks. |
| `Arrived at GOFO Regional Hub` | „In transit“ | USA-s: GOFO Express, vedaja, keda JD ajalugu seal tarnimas näitab, skaneeris selle oma sõlmpunktis. |

**Pakk Hiinast** läbib teised sammud selles järjekorras. Esmalt `Shipment Picked up` (poest peale korjatud), siis `Arrived at Warehouse`, `Weighed at Warehouse` ja `Consolidation Completed` JD Hiina laos, kus seda väljumiseni hoitakse: kõik olekuga „Received by carrier“. Konsolideeritud tähendab koos teiste pakkidega lennuks kokku pakitud, mitte kätte toimetatud. Seejärel kõik olekuga „In transit“: `Departed from Warehouse.`, `Arrive at airport`, `Customs released from origin port` (ekspordi tollivormistus tehtud), `Departure from origin port`, `Arrive at destination port`, `Cleanrance agency picked` (JD kirjaviis: tolliagentuur võttis tollitud paki peale, mitte sina) ja `Handover to local carrier`. USA-s järgnevad JD koodide all GOFO sammud: `Arrived at GOFO Regional Hub`, `In Transit to Next Facility`, `Loaded on Vehicle` (laaditud GOFO sõlmpunktis) ja `Arrived at GOFO Delivery Station` („In transit“), seejärel `Out for Delivery` („Out for delivery“).

**Kohaliku vedaja number.** JD jälgijas lõpeb Hiinast tuleva paki rida `Departed from Warehouse.` sõnadega „Tracking no“ ja numbriga, mille sinu piirkonnas tarniv vedaja pakile andis (USA-s GFUS-iga algav GOFO number). Peek jätab selle numbri reast välja, kuid küsib sellega tolle vedaja jälgijalt, kui numbri kuju määrab vedaja, nagu GFUS ja 14 numbrit määravad GOFO. Niipea kui GOFO näitab vähemalt sama värsket skaneeringut kui JD uusim, jälgib Peek pakki seal, hoiab JD sammud ajaloos alles ja pakil kuvatakse „Delivery with GOFO Express“. Numbri puhul, mida Peek ei suuda vedajaga siduda, otsi seda kohaliku vedaja saidilt.

JD muid samme loeb Peek igaühele JD poolt antud koodi järgi: tellimus loodud („Label created“); tollivormistus alustatud („At customs“); tollivormistus lõpetatud, mahalaadimine või pealelaadimine sorteerimiskeskuses, mahalaadimine sihtpunktis ja välismaa sorteerimiskeskusesse edasi saadetud või sinna saabunud pakk („In transit“); JD kuller teel sinu juurde („Out for delivery“); allkirjaga vastu võetud („Delivered“). Iga rida säilitab JD enda sõnad. JD kättetoimetamise rida nimetab kulleri ja annab tema telefoninumbri: Peek jätab mõlemad välja.

**Read JD hiinakeelsest jälgijast.** Hiina sees oleva paki puhul on read hiina keeles. Nende seas on `京东快件已取件` (saatjalt peale korjatud), `已到达【…】` (saabunud nurksulgudes nimetatud kohta: sorteerimiskeskusesse või jaotusjaama enne kulleri ringi), `正在派送中` (kättetoimetamisel) ja `已送达` (kohale toimetatud).

## JD Logisticsi kohaletoimetamine USA-s, Ühendkuningriigis, Kanadas ja Austraalias

**Pakid Hiinast.** JD teenus Cross-Border Parcels Hiinast saatvatele veebimüüjatele loetleb USA, Ühendkuningriigi, Austraalia, Kanada, Mehhiko ja Venemaa. Müüjad valivad standard-, ekspress- või soodustarne. JD lennutab pakid välja ja annab need seejärel kohalikele partneritele viimaseks miiliks, mis JD sõnul kestab keskmiselt 3 kuni 6 tööpäeva. Ta ei nimeta neid partnereid. USA-s näitab JD ajalugu, et tarnib [GOFO Express](carrier:gofo), ja GOFO sammud tulevad JD enda jälgimises.

**Pakid sinu lähedal asuvast JD laost.** JD haldab ladusid ka välismaal: muu hulgas USA-s (New Jersey, Los Angeles ja Atlanta), Inglismaal ja Sydneys. Seal kaupa hoidev müüja võib sinu tellimuse saata sinu riigi seest: siis näitab ajalugu esmalt `Picking Completed.` ja `Weighed at Warehouse.`. Hiinast tulev pakk algab selle asemel reaga `Shipment Picked up`.

JD lehed ei ütle, mitu kättetoimetamiskatset kohalik vedaja teeb või kus ebaõnnestunud tarnega pakk ootab: see sõltub sinu riigi vedajast. Vaata [ebaõnnestunud kättetoimetamine](guide:missed-delivery).

**Toll.** Hiinast tulev pakk läbib sinu riigi tolli. JD rahvusvahelise ekspressteenuse reeglid Hiinast ütlevad, et tollivormistusel võivad tekkida tollimaksud ja maksud, et neid tasub saatja või saaja ning et saatmistasu neid ei sisalda. Küsi poelt, kas sinu hind neid sisaldas. Rohkem lehel [tollis kinni peetud pakid](guide:customs).

## JD Logisticsi pakk ei uuene, on kadunud või tagastatud

**Veel mitte midagi.** Kui JD jälgija selle numbri alt midagi ei leia, kontrolli seda müüjaga. Peek näitab „Waiting for JD Logistics“ ja jätkab kontrollimist.

**Päevi ilma uuenduseta.** Kui olekus „Label created“, „Received by carrier“ või „In transit“ pakil pole 4 päeva jooksul uut skaneeringut olnud, märgib Peek, et pakid jäävad pikkadel lendudel, tollis või nädalavahetusel sageli vaikseks (pärast kolme nädalat ilma skaneeringuta soovitab selle asemel müüjalt küsida), ning lisab JD kontaktilehele viiva lingi „Get help from JD Logistics“ (kui GOFO on üle võtnud, siis „Get help from GOFO Express“ ja GOFO klienditoe lehe). Saadetis, mis on endiselt olekus „Label created“, ei saa kumbagi märkust: Peek ütleb „The sender hasn’t handed it to JD Logistics yet.“. Rohkem lehtedel [miks jälgimine enam ei uuene](guide:tracking-not-updating) ja [Hiinast tulevate pakkide jälgimine](guide:tracking-from-china).

**Hilineb või kadunud.** JD tellis müüja, nii et küsi esmalt müüjalt. Hiinast lähtuva rahvusvahelise ekspressteenuse reeglites nimetab JD saatelehel toodud eeldatavat tarneaega ainult suunavaks: hilinemise korral ei tagasta JD saatmistasu ega maksa hüvitist. Vaata [kadunud pakid](guide:lost-parcel).

**Tagastatud.** JD reeglid Hiinast lähtuvale rahvusvahelisele ekspressteenusele ei paku tagastusteenust pärast paki lahkumist Mandri-Hiinast. Tellimuse tagastamiseks küsi poelt, kuidas toimida. Vaata [saatjale tagastatud](guide:returned-to-sender).

**Kohale toimetatud, aga pole seal.** Küsi poelt, uuri naabritelt ja hoone vastuvõtust ning vaata [kohale toimetatud, aga kätte saamata](guide:delivered-not-received).

## JD Logisticsi klienditeenindus ja kontakt

JD rahvusvaheline [Contact Us leht](https://www.jingdonglogistics.com/contact) annab klienditeeninduse riikide kaupa koos lahtiolekuaegadega:

- **Ameerika Ühendriigid**: org.cs.us1@jd.com, esmaspäevast reedeni, 8:00 kuni 17:00.
- **Ühendkuningriik**: org.cs.eu1@jd.com, esmaspäevast reedeni, 9:00 kuni 18:00, sama klienditeenindus mis Saksamaa, Hollandi ja Prantsusmaa jaoks.
- **Austraalia**: +61 (02) 87239755 ja org.cs.intl1@jd.com, esmaspäevast reedeni, 9:00 kuni 18:00.

JD ei nimeta nende tundide ajavööndit, on riigipühadel suletud ega loetle kontakti Kanada ega Iirimaa jaoks. Hiinas on JD infotelefon 950616, JD ingliskeelsel International Expressi lehel kirjutatud 0086 950616; [jdl.com Contact Us lehel](https://www.jdl.com/en/contactUs) on ka nupp „Online Consultation“. Tellimuse enda kohta küsi poelt: JD tellis müüja, mitte sina.

## Jälgi JD Logisticsi pakki Peekiga

[Peek](/) tunneb JD Logisticsi kohe ära ülaloleva tabeli JD… kujudest. VG-number sobib ka La Poste'i kujuga: Peek kontrollib seda La Poste'i ja teiste jälgimisteenuste juures ning kui nad seda ei leia, puuduta „Change“ ja vali JD Logistics. `waybillCodes=` parameetriga jingdonglogistics.com jälgimislink paigutab paki JD Logisticsi alla olenemata numbrist; jdl.com lingist võtab Peek numbri ainult siis, kui sellel on üks JD… kujudest. Kui sinu JD-number näeb teistsugune välja, kleebi see ikkagi: Peek jälgib üle 4500 vedaja. Seejärel puuduta „Change“ ja vali JD Logistics jaotisest „All carriers“ (selle leiab ka otsides Jingdong või 京东物流) või kasuta juba lisatud pakil valikut „Change carrier“.

Peek loeb JD rahvusvahelist jälgimist: olekut, iga sammu JD sõnadega koos linna ja riigiga (inglise keeles, isegi kui JD kirjutab riigi hiina keeles) ning kättetoimetamise aega. Kellaajad loetakse skaneeringu teinud koha kella järgi ja kuvatakse sinu seadme ajavööndis; saidil peektracker.com ning iPhone'i ja Androidi rakendustes nimetab selle ajavööndi ajaloo all olev rida. Peek ei näita JD pakkidele eeldatavat kättetoimetamise kuupäeva. See jätab välja saaja andmed ja kättetoimetamise fotod, mida JD jälgimine võib sisaldada, kulleri nime ja telefoninumbri ning kohaliku vedaja numbri väljumisrea lõpust.

Hiina sees olevate pakkide JD-numbrite puhul (JD ja 13 numbrit, mis algavad 0-ga; JDJ, JDK, JDV või JDX ja 12 numbrit; JDVA, JDVB, JDVC või JDAZ ja 11) avab Peek rahvusvahelise asemel JD hiinakeelse jälgija aadressil jdl.com. JDW ja 12 numbri või JDAP ja 11 puhul loeb see ainult rahvusvahelist jälgijat; muude JD-numbrite puhul esmalt rahvusvahelist, seejärel hiinakeelset, kui esimeses midagi pole. Peek kuvab hiinakeelseid ridu hiina keeles ilma kulleri nime, telefoninumbri või allakirjutaja nimeta. JD hiinakeelne jälgija küsib sageli kontrolli, millest Peek läbi ei pääse: siis jätab Peek selle antud numbri osas 6 tunniks või kauemaks, kuni üheks päevaks, vahele, nii et kui Hiina sees olev pakk Peekis midagi ei näita, otsi seda lehelt jdl.com. Tühi vastus JD-lt ei tõenda, et number on vale: Peek jätkab kontrollimist.

Kui pakk on sul avatud või selle tarnepäeval sisselülitatud teavitustega, kontrollib Peek kuni iga 10 minuti järel ja kuni iga 2 minuti järel (iga 5 minuti järel, kui peab avama JD hiinakeelse jälgija) alates kella 6.00-st kohaliku aja järgi päeval, mil JD skaneerib paki kättetoimetamisele läinuks, seni kuni JD enda jälgija vastab; muul ajal kord tunnis. Ainult jälgimisteenuste kaudu on see kord tunnis, iga 3 tunni järel pärast vaikset päeva ja kuni iga 15 minuti järel päeval, mil pakk on kättetoimetamisel, kui sul on see avatud või teavitused on sisse lülitatud. Kui tarne võtab üle teine vedaja, järgib Peek pakki tarniva vedaja tempot. Pärast kahte päeva ilma uudisteta (12 tundi, kui pakk näitab endiselt „Label created“ või „Received by carrier“) kontrollib Peek kord tunnis ja pärast seitset uudisteta päeva staatuses „Label created“ iga 6 tunni järel. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. See saab sulle teada anda seadetega „Every scan“, „Important steps“ või „Delivery only“. See ei saa sinu eest JD ega poega ühendust võtta.

## Küsimused JD Logisticsi jälgimise kohta

### Kas JD Logistics on usaldusväärne?

Jah. JD.com alustas oma üleriigilise logistikavõrgu rajamist 2007. aastal, lõi JD Logisticsi ärigrupina 2017. aastal ja noteeris selle Hongkongi börsil 2021. aasta mais (aktsiakood 2618). Ettevõtte sõnul oli tal 2026. aasta 30. juunil üle 1600 enda lao ja lisaks 2000 kolmandate osapoolte hallatavat ladu 26 turul.

### Kuidas ma JD Logisticsi pakki jälgin?

Lehel jingdonglogistics.com/Tracking või Hiina sees oleva paki puhul lehel jdl.com. Või kleebi number ülalolevasse kasti.

### Kes tarnib JD Logisticsi pakid USA-s?

JD ei nimeta oma kohalikke partnereid. USA-s näitab JD ajalugu, et tarnib GOFO Express: pärast sammu `Handed over to Carrier` või `Handover to local carrier` tulevad JD enda jälgimises sammud nagu `Arrived at GOFO Regional Hub` ja `Arrived at GOFO Delivery Station`. Kui JD väljumisrida annab GOFO GFUS-numbri, jälgib Peek pakki ka GOFO jälgijas niipea, kui GOFO on selle skaneerinud.

### Miks minu JD Logisticsi jälgimine ei uuene?

JD-l pole selle numbri all veel midagi, pakk on lennul või tollis, või kohalik vedaja pole veel andmeid edastanud. Pärast 4 skaneeringuta päeva küsi müüjalt või oma riigi JD klienditeeninduselt. Hiina sees oleva paki puhul kontrolli jdl.com-i.

### Kuidas ma JD Logisticsiga ühendust võtan?

Lehe jingdonglogistics.com jaotise Contact Us kaudu, mis annab klienditeeninduse ja lahtiolekuajad USA, Ühendkuningriigi, Austraalia ja teiste riikide jaoks, kuid mitte Kanada ega Iirimaa jaoks. Hiinas jdl.com Contact Us lehe kaudu. Oma tellimuse kohta küsi esmalt poelt.

:::sources
- [JD Logistics: Track your shipment](https://www.jingdonglogistics.com/Tracking) – ingliskeelne jälgija, kuni 100 tühikutega eraldatud numbrit, Enter või „Track“
- [JD Logistics: About JINGDONG Logistics](https://www.jingdonglogistics.com/about) – JD.com-i logistikaäri, HKEX 2618, JoyLogistics ja JoyExpress, laod ja turud 2026. aasta 30. juunil
- [JD Logistics: Contact Us](https://www.jingdonglogistics.com/contact) – klienditeeninduse e-postid, Austraalia number, lahtiolekuajad ja suletud päevad riigiti, 950616
- [JD Logistics: Cross-Border Parcels](https://www.jingdonglogistics.com/ser/CrossExport) – teenindatavad riigid, tarnevalikud, lennud, viimase miili partnerid, 3 kuni 6 tööpäeva
- [JD Logistics: JINGDONG Logistics (USA)](https://www.jingdonglogistics.com/ser/GlobalWarehouseUS) – USA laod
- [JD Logistics: JINGDONG Logistics (United Kingdom)](https://www.jingdonglogistics.com/ser/GlobalWarehouseUK) – ladu Inglismaal
- [JD Logistics: JINGDONG Logistics (Australia)](https://www.jingdonglogistics.com/ser/GlobalWarehouseAS) – Sydney laod
- [JDL: 运单查询 (saatelehe otsing)](https://www.jdl.com/orderSearch) – hiinakeelne jälgija, saatelehe- või pakinumber, mitu numbrit
- [JDL: 服务细则 (teenusereeglid)](https://www.jdl.com/serviceDetails) – rahvusvaheline ekspress: tollimaksud ja maksud, prognoos ainult suunav, pärast välismaale saatmist tagastusi ei tehta
- [JDL: International Express](https://www.jdl.com/en/crossBorder/internationalC2C) – ekspress Hiinast välismaa saajatele, 0086 950616
- [JDL: Contact Us](https://www.jdl.com/en/contactUs) – infotelefon 950616, Online Consultation
- [JDL: Company Profile](https://www.jdl.com/en/profile) – 2007, 2017, Hongkongi börsil noteerimine 2021. aasta mais
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numbrikujud ja lingid, JD sammude sõnastused ja koodid, GOFO JD ajaloos, mida Peek loeb ja välja jätab, JD hiinakeelne jälgija ja millised numbrid selle avavad, üleandmine GOFO-le
:::
