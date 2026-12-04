---
title: Shouwu jälgimine: SWECN…YQ numbrid, staatused ja tarne
description: Jälgi Shouwu Internationali (守务国际) pakki Hiinast: kuidas näeb välja SWECN…YQ number, mida staatused tähendavad ja kes paki kohale toimetab.
slug: shouwu-paki-jalgimine
published: 2026-11-29
updated: 2026-11-29
---

Shouwu International (守务国际, ka SWE) on Shanghai logistikaettevõte, mis saadab Hiina veebimüüjate pakke Euroopasse ja Ameerika Ühendriikidesse, kus kohalik post või kuller need kohale toimetab. Kui pood saatis sinu tellimuse Shouwuga, algab number tähisega SWECN ja lõpeb tähtedega YQ: kleebi see ülalolevasse kasti või Shouwu jälgimislehele aadressil [admin.shshouwu.com](https://admin.shshouwu.com/track.html). Pood annab numbri koos tellimuse saatmisandmetega.

## Shouwu jälgimisnumber: milline see välja näeb

Shouwu saatelehed koosnevad tähisest SWECN, kaheteistkümnest numbrist ja lõpust YQ, kokku 19 märki. Väljamõeldud numbritega:

| Number | Mis see on |
| --- | --- |
| `SWECN482910573649YQ` | SWECN, kaksteist numbrit ja YQ: Shouwu saateleht. |
| `SWECN48291057364YQ` | Ainult üksteist numbrit: ei vasta Shouwu kujule. Kontrolli, kas mõni number jäi puudu. |
| `JSEAA4829105736YQ` | Lõpeb samuti tähtedega YQ, aga algab JSE-ga: [JS Expressi](carrier:js-express) number. |

Ka teised Hiina ekspedeerijad lõpetavad oma saatelehed tähtedega YQ, oma algustähtede ja Peeki kataloogis enamasti kümne numbriga. SWECN ja kaksteist numbrit tähistavad Shouwut. Tühikud, sidekriipsud ja väiketähed Peekis ei loe.

**Kust seda leida.** Kui seda pole poe saatmiskirjas ega sinu tellimuse lehel, vaata [kuidas leida oma jälgimisnumber](guide:find-tracking-number).

**Võid selle asemel saada kulleri numbri.** Shouwu laseb müüjal valida, kumba numbrit edasi anda: Shouwu enda oma, mis jälgib pakki algusest lõpuni, või sinu riigis kohaletoimetava kulleri numbrit. Nii võib Shouwu pakk jõuda sinuni [Royal Maili](carrier:royal-mail), Yodeli või [Evri](carrier:evri) numbriga Ühendkuningriigis või [USPS-i](carrier:usps) numbriga USA-s. Kleebi see siiski: Peek jälgib üle 4500 vedaja.

**Jälgimislink.** Shouwu nupp „Copy Link“ annab lingi tema jälgimisele koos `?q=` ja numbriga. See avab konkreetse paki ning kogu lingi saab Peeki kleepida. Shouwu jälgimine võtab korraga kuni 40 numbrit, ühe rea kohta.

## Shouwu jälgimisstaatuste selgitus

Shouwu jälgimine on inglise keeles hiinakeelse pealkirja all. See annab iga paki staatuse ja sihtriigi ning seejärel iga skänni aja ja sõnastuse, kuid mitte kohanimesid.

| Shouwu staatus | Mida see sulle tähendab | Peek näitab |
| --- | --- | --- |
| `Not Found` | Shouwul pole selle numbri all veel midagi: „We seem can't identify the number.“ | „Waiting for Shouwu International“ |
| `Preparing` | Shouwu selgitab seda kui pakki, mis on üle antud tema Hiina lattu või mida seal kaalutakse ja pitseeritakse. Võib ilmuda enne esimest skänni. | „Label created“, seejärel „Received by carrier“ pärast partneri pealekorjet või laoskänni |
| `In Transit` | Kõik alates vedajale üleandmisest kuni tolli ja sinu riigis liikumiseni. | „In transit“ või uusima skänni etapp, näiteks „At customs“; „Label created“, kuni on ainult tellimuse andmed ja `Carrier received the shipment` |
| `Undelivered` | Tarnekatse ebaõnnestus. | „Delivery attempted“, või „Ready for pickup“ või „Returned to sender“, kui uusim skänn seda ütleb |
| `Delivered` | Saajale kohale toimetatud. | „Delivered“ |

Shouwu nimetab oma staatusi „auto-judged by the system“ ja „only for information reference use“. Skännid ütlevad rohkem:

| Shouwu ütleb | Mida see sulle tähendab | Peek näitab |
| --- | --- | --- |
| `Shipment information received`, `Order information received. We're expecting your parcel to arrive with us.` | Müüja broneeris paki. Shouwul seda veel pole. | „Label created“ |
| `Carrier received the shipment` | Shouwu kirjutab selle kaks tundi pärast tellimuse andmeid, päevi enne esimest laoskänni: pakki pole veel kellegi käes. | „Label created“ |
| `Picked up by Shipping Partner` | Shouwu saatmispartner korjas paki müüjalt peale: esimene skänn pärast tellimuse andmeid. | „Received by carrier“ |
| `Arrival processing center` | Shouwu ladu Hiinas võttis paki vastu. | „Received by carrier“ |
| `Package processing completed` | Ladu lõpetas töötlemise enne lendu. | „Received by carrier“ |
| `Shipment started the customs clearance process at origin` | Hiinas algas eksporditolli vormistamine, tavapärane samm enne lendu. Toll ei pea pakki kinni. | „In transit“ |
| `The package is shipped from the transfer warehouse to the airport Export customs clearance in progress` | Saadeti vahelaost lennujaama, kus toimub Hiina eksporditoll: see ei ole sinu riigi toll. | „In transit“ |
| `Export customs declaration completed`, `Export customs clearance completed`, `Export Released` | Hiina vabastas paki ekspordiks; midagi ei peeta kinni. | „In transit“ |
| `The parcel has arrived at the airport and is currently being loaded onto a flight` | Väljumislennujaamas pärast eksporditolli, laaditakse lennule. | „In transit“ |
| `Arrived at Shanghai Pudong Airport`, `Departed from export airport` | Shanghai lennujaamas, seejärel Hiinast välja lennanud. | „In transit“ |
| `The ship has already set sail` | Mereliinil: laev lahkus Hiinast pärast eksporditolli ja enne välissadamasse jõudmist. | „In transit“ |
| `Arrived at airport of Destination`, `Shipment arrived in the destination country` | Maandus sinu riigis. | „In transit“ |
| `NOA received` | Sinu riigi agent sai lennufirma saabumisteate; järgneb toll. | „In transit“ |
| `Shipment started the customs clearance process at destination`, `Customs clearance in progress`, `Currently undergoing customs clearance in the destination country`, `Currently processing import customs clearance`, `Customs clearance for imports` | Sinu riigi toll vormistab pakki. | „At customs“ |
| `Custom clearance completed`, `Shipment completed the customs clearance process at destination`, `Customs clearance has been completed`, `Customs clearance in the destination country has been completed` | Sinu riigi toll lasi paki läbi. | „In transit“ |
| `Scheduled For Delivery` | Shouwu rida pärast imporditolli, päevi enne kulleri depood ja jaotusringi: tarne on kavandatud, mitte käimas. | „In transit“ |
| `Delivery to local courier`, `The goods have been deliverey to the final delivery service provider`, `The goods have been delivered to the carrier` | Üle antud kullerile, kes toimetab kohale sinu riigis, mitte sulle üle antud („deliverey“ on Shouwu kirjapilt). | „In transit“ |
| `Your consignment has been picked up` | Kuller võttis selle pärast tolli peale Shouwu välisdepoost: see pole pealekorje müüjalt (see on `Picked up by Shipping Partner` alguses) ega sinu enda järeletulek. | „In transit“ |
| `Picked up` | USA-s võttis FedEx paki pärast imporditolli peale Shouwu depoost (rida annab linna ja sihtnumbri). See pole pealekorje müüjalt (`Picked up by Shipping Partner`) ega sinu järeletulek. | „In transit“ |
| `Arrived at FedEx location`, `Departed FedEx location` | FedExi enda skännid tema USA rajatistes pärast paki võtmist Shouwu depoost. | „In transit“ |
| `The shipment has been processed in the destination parcel center` | DHL sorteeris selle sinu aadressi teenindavas pakikeskuses enne jaotusringi. | „In transit“ |
| `Mis routed` | Saksamaal kohaletoimetav kuller saatis paki valesse keskusesse ja saadab selle edasi: viivitus, mitte peatumine. Jaotusring võib siiski toimuda samal päeval. | „In transit“ |
| `Out for delivery` | Kohaliku kulleri jaotusringil. | „Out for delivery“ |
| `Abnormal delivery` | Ring ei saanud pakki kohale toimetada. Kulleri põhjus järgneb eraldi skännina nurksulgudes, näiteks `<Incorrect address.>`. | „Delivery attempted“ |
| `The recipient is unknown` | DHL-i ring Saksamaal ei leidnud aadressilt sellist saajat; pakk läheb tagasi. | „Delivery attempted“ |
| `Shipment will be returned to origin-Bad address` | DHL saadab paki tagasi, sest ei leidnud aadressi: teel tagasi, veel mitte saatja käes. Küsi müüjalt. | „Needs attention“ |
| `Delivered by post man`, `This parcel has been delivered` | Kohalik post või kuller toimetas paki kohale. | „Delivered“, kui Shouwu staatus ütleb `Delivered` |
| `Shipment sent directly from parcel center to business customer` | DHL toimetas selle oma pakikeskusest otse äriaadressile. Kui DHL oli paki tagasi saatnud, tähendab sama rida, et tagastus jõudis saatjani. | „Delivered“, või „Returned to sender“ pärast tagastust |

Kui Itaalias toimetab kohale iMile, edastab Shouwu ajalugu iMile read koos keskusega 【】-sulgudes (sinul võib olla muu keskus kui Milan center või ROM 10):

| Shouwu ütleb | Mida see sulle tähendab | Peek näitab |
| --- | --- | --- |
| `【Milan center】Received.` | iMile keskus võttis paki vastu. | „In transit“ |
| `【Milan center】Parcel shipped to【ROM 10】.`, `【ROM 10】Arrived.` | Saadeti edasi iMile tarnejaama ja saabus seejärel sinna. | „In transit“ |
| `【ROM 10】Shipment out for delivery.` | iMile jaotusringil. | „Out for delivery“ |
| `<User not at home>`, `【ROM 10】 Back To DS.` | Juht ei leidnud sind kodust ja pakk on tagasi tarnejaamas. | „Delivery attempted“ |
| `【ROM 10】Parcel shipped to【Milan Transit Center】.` | Pärast kaht ebaõnnestunud ringi saadab jaam selle tagasi iMile keskusesse. | „In transit“ |
| `Back to Sender for reason: wrong recipient address or address related problem` | Pärast ebaõnnestunud ringe saadab iMile paki tagasi, siin aadressi tõttu (kooloni järel võib olla muu põhjus): teel tagasi, veel mitte saatja käes. Küsi müüjalt. | „Needs attention“ |
| `【Milan Transit Center】Order Closed.` | iMile sulgeb tarnetellimuse kohale toimetamata; küsi müüjalt. | „Needs attention“ |

**Kui kohale toimetab DPD.** Liinil, mida teenindab [DPD](carrier:dpd-de), jätkub Shouwu ajalugu DPD sõnastustega, igaüks lõpeb punktiga: `In transit.`, seejärel `At parcel delivery centre.` — DPD jaotusdepoo enne ringi ja uuesti pärast ebaõnnestunud katset („In transit“) — ning `Out for delivery.` („Out for delivery“). `Unfortunately we have not been able to deliver your parcel. Consignee address not correct.` on vale aadressi tõttu ebaõnnestunud ring: pakk naaseb DPD depoosse, mitte saatjale („Delivery attempted“).

**Hiinakeelsed read.** Mõned pakid saavad ka ridu, mida Shouwu kirjutab hiina keeles ja mida Peek näitab kirjutatud kujul. `货物电子信息已经收到` (kauba elektroonilised andmed saadud) tuleb tellimuse andmetega: „Label created“. Edasi kõik „In transit“: `申报过港中` partii koodi järel (partii on deklareeritud teekonnaks Hongkongi), `已到港，安排航班中` (väljumissadamas, ootab lendu), `预计23号的航班` (broneeritud lend, siin 23. kuupäevaks; `二程` ees teise etapi jaoks), `航班已飞` ja `二程航班已飞` (lend või teise etapi lend on väljunud) ning `已落地` (maandunud). `已落地，清关提货中` (maandunud, tollivormistuses ja lennufirmalt pealekorjel) on „At customs“; `清关完成` (tollitud) ja `已交仓扫描` (skännitud kohaletoimetava kulleri depoos) on jälle „In transit“.

**Tundide võrra nihkes ajad.** Shouwu süsteem salvestab iga skänni kohaliku aja nii, nagu oleks see Pekingi aeg — ka välismaal tehtud skännid — ja tema jälgimine näitab seda sinu ajavööndis. Nii paistab skänn Ühendkuningriigis või USA-s tunde varasem ja lend tundide võrra lühem. Lähtu ridade järjekorrast. Peek arvutab iga skänni kellaaja selle koha või etapi järgi, millel pakk asus, ning näitab neid sinu seadme ajavööndis; aadressil peektracker.com ja iPhone'i ning Androidi äppides lõpeb ajalugu reaga „Times are in your time zone:“ ja selle nimega.

## Kes toimetab Shouwu pakid kohale

Shouwu ütleb, et töötab otse USPS-i, Royal Maili, La Poste'i, DHL-i, DPD ja Hermesega. Tema hiinakeelsed liinilehed nimetavad kullerid riigiti:

- **Ühendkuningriik.** Ühendkuningriigi liinid katavad kogu riigi. Viimase miili kullerid on Royal Mail, Yodel ja Evri (seal kirjutatud ERVI); akudega kaupade liin käib peamiselt Royal Mailiga.
- **Ameerika Ühendriigid.** USA liinid katavad kogu riigi, kohale toimetab peamiselt USPS; Peeki loetud ajalugudes toimetab seal kohale ka [FedEx](carrier:fedex).
- **Euroopa Liit.** Shouwul on liinid ka Saksamaale, kus olenevalt liinist toimetab kohale peamiselt [DHL](carrier:dhl), [Hermes](carrier:hermes-de) või [DPD](carrier:dpd-de), Prantsusmaale (peamiselt [Colissimo](carrier:la-poste)), Hollandisse (peamiselt DHL), Rootsi (peamiselt [Early Bird](carrier:early-bird)) ja Itaaliasse (säästuliin 10 kuni 12 tööpäeva, kohale toimetavad UniUni ja [Poste Italiane](carrier:poste-italiane); Peeki loetud ajalugudes toimetab seal ülalolevate ridadega kohale ka [iMile](carrier:imile)). Ka siin võib müüja anda edasi kulleri numbri.
- **Iirimaa, Kanada ja Austraalia.** Shouwu ei loetle neile ühtki liini ega nimeta kullerit. Küsi müüjalt, kes kohale toimetab.

Shouwu jälgimine ei anna kulleri nime ega numbrit peale selle, mida skänni sõnastus võib mainida.

**Ebaõnnestunud tarned.** Katsed, teated ja väljastuspunktid järgivad kulleri reegleid. Staatuse `Undelivered` all käsib Shouwu jälgimine kohe vedajaga ühendust võtta uue tarne jaoks või pakile enne vedaja tähtaega järele tulla, muidu „might be returned to the sender“. Shouwu hiinakeelsed Ühendkuningriigi ja USA liinitingimused ütlevad, et kättetoimetamatut pakki ei saadeta Hiinasse tagasi, vaid see hävitatakse vaikimisi. Igal juhul reageeri teatele kiiresti. Vaata [ebaõnnestunud tarne](guide:missed-delivery) ja [välja võtmata pakid](guide:uncollected-parcel).

## Shouwu pakk ei saabu või jälgimine on kinni

**`Not Found`.** Shouwu annab neli põhjust: ta pole pakki veel vastu võtnud, pole seda veel skänninud, number on vale või saadeti pakk nii ammu, et jälgimine on kadunud. Tema sõnul võtab töötlemine tavaliselt paar päeva. Peek näitab „Waiting for Shouwu International“ ja kontrollib edasi. Kui Shouwu ei tunne numbrit ka kahe päeva pärast ja miski muu pole sellele vastanud, näitab Peek „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.“ Kontrolli number märk-märgilt üle; kui mõne päeva järel midagi ei tule, küsi müüjalt.

**Kinni olekul `Preparing`, `Shipment information received` või `Carrier received the shipment`.** Shouwul pole pakki veel käes või pole seda oma laost teele pannud. Küsi müüjalt, millal see üle anti.

**Kinni tollis.** Pärast ridu `Shipment started the customs clearance process at destination`, `Customs clearance in progress`, `Currently undergoing customs clearance in the destination country`, `Currently processing import customs clearance`, `Customs clearance for imports` või `已落地，清关提货中` ootab see sinu riigi tolli. EL-i liinidel kuuluvad väljastpoolt EL-i veebist ostetud kaubad nüüd €3 tollimaksu alla tooteliigi kohta kuni €150 väärtusega pakkides (alates 1. juulist 2026) ja EL-i €2 käitlustasu alla tooteliigi kohta igasuguse väärtuse korral (alates 1. novembrist 2026); Shouwu liinilehed ei ütle, kes neid maksab. Kui sult küsitakse imporditasusid, vaata [tollis kinni peetud pakid](guide:customs).

**Pärast `Delivery to local courier` ei tule midagi.** Pakk on kulleri käes, kuid Shouwu jälgimine ei anna kulleri numbrit. Küsi müüjalt kulleri number ja kleebi see Peeki. Rohkem juhendites [miks jälgimine lakkab uuenemast](guide:tracking-not-updating) ja [Hiinast tuleva paki jälgimine](guide:tracking-from-china).

**Kohale toimetatud, aga midagi ei tulnud.** Shouwu liinitingimused ütlevad, et kui kulleri leht näitab tarnet, mis kunagi ei saabunud, aitab Shouwu asja uurida, aga ei hüvita midagi. Küsi seega kõigepealt kullerilt ja siis müüjalt. USA-s võtab USPS vastu Missing Maili otsingu saatjalt või saajalt alates 7 päevast pärast postitamist. Vaata [kohale toimetatud, kuid kätte saamata](guide:delivered-not-received).

**Kadunud või kahjustatud.** Shouwu klient on müüja ning Shouwu liinitingimuste järgi peab ta esitama nõude 30 päeva jooksul alates sellest, kui Shouwu paki teele pani. Paki eest, millel puudub kättetoimetamise skänn pärast seda, kui Shouwu ladu selle vastu võttis, maksab Shouwu deklareeritud väärtuse pluss saatmiskulu, maksimaalselt 200 jüaani saadetise kohta, ja transpordikahjustuste eest mitte midagi. Küsi seega poelt või müügiplatvormilt raha tagasi või uut pakki ja ära viivita. Vaata [kadunud pakid](guide:lost-parcel).

## Shouwu kontaktnumber ja klienditeenindus

Seisuga 30. oktoober 2026 on Shouwu veebileht www.sedel.com hiinakeelne ja mõeldud saadetisi broneerivatele müüjatele. Seal on Shanghai peakontori ja viie filiaali mobiilinumbrid, QQ vestluslink ja WeChati koodid. Puuduvad e-posti aadress, kontaktivorm, ingliskeelne kontakt ja kõik saajatele mõeldu. Jälgimislehel pole ühtki kontakti.

Tellimuse osas küsi müüjalt: see broneeris paki Shouwu juures ja esitab nõuded. Kohaletoimetamise enda kohta küsi oma riigi kullerilt.

## Jälgi Shouwu pakki Peekiga

[Peek](/) tunneb Shouwu numbri ära selle kuju järgi: SWECN, kaksteist numbrit ja YQ, mida ei kasuta ükski teine vedaja tema kataloogis, ning küsib sellega Shouwu jälgimiselt. Kontot, sihtnumbrit ega telefoninumbrit pole vaja.

Peek võtab paki etapi Shouwu staatusest, nagu ülaltoodud tabelites, ja näitab sihtriiki ning iga skänni koos selle kohaga, mille Shouwu leht välja jätab. Numbrit sisaldav kohanimi, näiteks sihtnumber, jäetakse välja. Shouwu ei anna tarnehinnangut, seega Peek eeldatavat tarnepäeva ei näita.

Kuna kullerit ei nimetata, ei näita Peek rida „Delivery with“ ega anna pakki kullerile üle, isegi kui ajalugu edastab iMile ridu. Kui sul on kulleri number, lisa see Peeki eraldi pakina.

Kui pakk on sul avatud või selle tarnepäeval sisselülitatud teavitustega, kontrollib Peek kuni iga 10 minuti järel ja alates kella 6-st kohaliku aja järgi päeval, mil pakk läheb kulleriga tarnele, kuni iga 2 minuti järel, seni kuni Shouwu enda jälgimine vastab; muul ajal kord tunnis. Jälgimisteenuste kaudu on see kord tunnis, vaikse päeva järel iga 3 tunni tagant ja tarnepäeval samal tingimusel kuni iga 15 minuti järel. Kahe uudisteta päeva järel (12 tunni järel, kuni pakk näitab veel „Label created“ või „Received by carrier“) kontrollib Peek kord tunnis ja pärast seitset uudisteta päeva staatuses „Label created“ iga 6 tunni järel. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. See võib teavitada sind igast skännist, ainult tähtsatest sammudest (kohaletoimetamine, väljastuspunkt, toll, ebaõnnestunud katsed ja tagastused) või „Delivery only“ režiimis. See ei saa sinu eest Shouwu ega müüjaga ühendust võtta.

## Küsimused Shouwu jälgimise kohta

### Mis on Shouwu International (守务国际)?

Shanghai logistikaettevõte 上海守务国际物流有限公司, mis saadab pakke piiriülestele veebimüüjatele. Ta ütleb, et alustas 2018. aastal lennukauba ekspedeerijana ja läks 2019. aastal üle e-kaubanduse liinidele Euroopasse ja USA-sse.

### Kus ma saan Shouwu pakki jälgida?

Ülalolevas kastis või Shouwu ingliskeelsel jälgimislehel aadressil admin.shshouwu.com. Kasuta kogu SWECN…YQ numbrit.

### Kes toimetab Shouwu pakid kohale Ühendkuningriigis ja USA-s?

Kohalik post või kuller: Shouwu liinilehed nimetavad Royal Maili, Yodelit ja Evrit Ühendkuningriigis ning peamiselt USPS-i USA-s. Iirimaa, Kanada ja Austraalia jaoks ei nimeta ta kedagi, seega küsi müüjalt.

### Kui kaua Shouwu kohaletoimetamine aega võtab?

See sõltub müüja valitud liinist. Shouwu orientiirajad on 5 kuni 8 tööpäeva Ühendkuningriigi standardliinil, 10 kuni 12 Ühendkuningriigi säästuliinil, 6 kuni 8 USA standardliinil ja 8 kuni 12 USA säästuliinil. EL-is on need 4 kuni 7 tööpäeva Saksamaale ja Prantsusmaale, 4 kuni 8 Hollandisse ja Rootsi ning 10 kuni 12 Itaaliasse.

### Kellega võtta ühendust kadunud Shouwu paki asjus?

Müüjaga, kellelt tellisid: see broneeris paki Shouwu juures ja saab esitada nõude 30 päeva jooksul saatmisest. Shouwu ei avalda saajatele kontakti.

:::sources
- [Shouwu International: 守务国际包裹追踪 (pakkide jälgimine)](https://admin.shshouwu.com/track.html) – ingliskeelne jälgimine, 40 numbrit, staatused ja nende selgitused, skännid ilma kohtadeta, „Copy Link“, „Not Found“
- [Shouwu International: 首页 (avaleht)](http://www.sedel.com/) – kontaktiloend, QQ vestlus, ettevõtte nimi
- [Shouwu International: 关于我们 (meist)](http://www.sedel.com/about-us.html) – 2018 ja 2019, otsepartnerid
- [Shouwu International: 主营线路 (peamised liinid)](http://www.sedel.com/main-route.html) – liinid riigiti
- [Shouwu International: 英国标快 (UK standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=2) – Royal Mail, Yodel, ERVI, numbri valik, 5 kuni 8 tööpäeva, Hiinasse tagasi ei saadeta, nõuded
- [Shouwu International: 英国经济 (UK economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=3) – 10 kuni 12 tööpäeva
- [Shouwu International: 英国带电 (UK, akud)](http://www.sedel.com/main-route-secondary.html?groupId=3&groupItemId=4) – peamiselt Royal Mail
- [Shouwu International: 美国标快 (US standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=1) – peamiselt USPS, 6 kuni 8 tööpäeva, Hiinasse tagasi ei saadeta, nõuded
- [Shouwu International: 美国经济 (US economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=21) – 8 kuni 12 tööpäeva
- [Shouwu International: 德国标快 (Saksamaa standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=19) – peamiselt DHL, numbri valik, 4 kuni 7 tööpäeva, nõuded
- [Shouwu International: 德国经济 (Saksamaa economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=22) – peamiselt Hermes, 4 kuni 7 tööpäeva
- [Shouwu International: 德国带电 (Saksamaa, akud)](http://www.sedel.com/main-route-secondary.html?groupId=3&groupItemId=25) – peamiselt DPD, 4 kuni 7 tööpäeva
- [Shouwu International: 法国标快 (Prantsusmaa standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=20) – peamiselt Colissimo, 4 kuni 7 tööpäeva
- [Shouwu International: 荷兰标快 (Holland standard express)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=28) – peamiselt DHL, 4 kuni 8 tööpäeva
- [Shouwu International: 瑞典经济 (Rootsi economy)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=29) – peamiselt EarlyBird, 4 kuni 8 tööpäeva
- [Shouwu International: 意大利经济 (Itaalia economy)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=27) – UniUni ja Poste Italiane, numbri valik, 10 kuni 12 tööpäeva
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 tollimaks alates 1. juulist 2026, €2 käitlustasu alates 1. novembrist 2026
- [USPS: Missing Mail and Lost Packages](https://www.usps.com/help/missing-mail.htm) – saatjad või saajad, alates 7 päevast
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numbri kuju, jälgimine ja link, staatused, skännisõnastused ja etapid (ekspordi- ja sihtkoha tolli, lennujaama laadimise ja üleandmise read loetud alates 9. novembrist, partneri pealekorje müüjalt, FedExi pealekorje USA depoost ja laeva väljumine Hiinast alates 14. novembrist, FedExi enda skännid ja DHL-i tarne ärikliendile alates 15. novembrist), Itaalias edastatud iMile read (ka tagastus saatjale), DPD read, kellad, kohad, mida Peek näitab
:::
