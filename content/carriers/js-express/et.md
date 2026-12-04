---
title: JS Express jälgimine: JSE…YQ numbrid, skannid ja tarne
description: Jälgi JS Express (急速国际) pakki Hiinast: milline näeb välja JSE…YQ number, mida skannid tähendavad ning kes tarnib USA-s, Kanadas ja Euroopas.
slug: js-express-paki-jalgimine
published: 2026-11-29
updated: 2026-11-29
---

JS Express (急速国际, ka JS EXP) on Hiina logistikaettevõte piiriülestele veebipoodidele, mida Suzhous haldab 急创速供应链管理（苏州）有限公司. Kui pood saatis sinu tellimuse JS Expressiga, algab number tähtedega JSE ja lõpeb tähtedega YQ: kleebi see ülalolevasse kasti. JS Express toob paki Hiinast välja ja kohalik kuller sinu riigis toimetab selle kohale: ajalugu näitab USA-s USPS-i, GOFO-d või SpeedX-i, Kanadas Straightshipi, Ühendkuningriigis Yodelit, Saksamaal DHL-i, iMile’i või J&T Expressi, Prantsusmaal Colissimot ja Hispaanias CTT Expressi ning osadel liinidel FedExit.

## JS Expressi jälgimisnumber: milline see välja näeb

JS Expressi saatelehed koosnevad algusest JSE, kahest tähest, kümnest numbrist ja lõpust YQ — kokku 17 märki. Väljamõeldud numbritega:

| Number | Mis see on |
| --- | --- |
| `JSEAA0000000000YQ` | JSE, kaks tähte, kümme numbrit ja YQ: JS Expressi saateleht. |
| `JSEAA000000000YQ` | Ainult üheksa numbrit: ei ole JS Expressi kuju. Kontrolli, kas üks number on puudu. |
| `JXCAA0000000000YQ` | Lõpeb samuti YQ-ga, aga algab JXC-ga: [Juxi Expressi](carrier:juxi-express) number. |

Teised Hiina ekspedeerijad kasutavad sama kuju oma algustähtedega: FEI tähistab 17FEIA-d, WNB WanbExpressi, SFC SFC-d, CJP CJ Packetit. JSE märgib JS Expressi. Tühikud ja väiketähed ei loe Peekis. Teise tähe kohal sisestatud nulli loeb see O-ks ja kümne numbri hulgas oleva O nulliks. JS Expressi jälgija vajab kogu numbrit: osa sellest ei leia midagi.

**Kust seda leida.** Pood saadab numbri tarneteates või näitab seda sinu tellimuse lehel. JS Express ütleb, et teeb tihedat koostööd Amazoni, Walmarti, Shopify, eBay, AliExpressi, Wishi ja Shopeega. Kui sa seda ei leia, vaata [kuidas leida jälgimisnumber](guide:find-tracking-number).

**Jagatavat linki ei ole.** JS Expressi jälgimislehed võtavad numbri vormi kaudu, nii et ükski link ei ava üht konkreetset pakki: kopeeri number. Ingliskeelne leht „Express Query“ vastab kohe; hiinakeelne küsib esmalt pildikoodi (验证码).

## JS Expressi jälgimisstaatuste selgitus

JS Expressi leht kuvab iga skanni kellaaja, 【sulgudes】 koha ja sõnastusega, uuemad eespool ja „Latest“ ülaosas. Sõnastused on enamasti inglise keeles. Järjekorras, kuidas pakk need saab:

| JS Express ütleb | Mida see sinu jaoks tähendab | Peek näitab |
| --- | --- | --- |
| `Electronic notification of order creation received.` | Pood on saatnud tellimuse andmed JS Expressile. JS Expressil pakki veel ei ole. | „Label created“ |
| `PRE-ADVICE` | Partneril on paki andmed enne, kui JS Expressi ladu paki kätte saab. | Etapp, kus pakk juba oli |
| `Item has been collected` | JS Expressi ladu Hiinas on paki vastu võtnud: esimene päris skann. | „Received by carrier“ |
| `Item inbound in sorting center.`, `Item outbound in sorting center.` | Sorteeritud JS Expressis Hiinas. | „In transit“ |
| `Domestic allocation has begun`, `Under domestic allocation` | Endiselt JS Expressi laos Hiinas pärast sorteerimist ja enne väljumist. | „In transit“ |
| `Waybill Generated for` | Kuller sinu riigis on loonud oma saatelehe, samal ajal kui pakk on veel JS Expressi laos Hiinas. | „Label created“ või etapp, kus pakk juba oli, tavaliselt „In transit“ |
| `Arrive at transit center` | JS Expressi transiidikeskuses Hiinas sorteerimise ja väljumise vahel. | „In transit“ |
| `Item departed from origin.`, `Arrive at international airport to abroad` | Teel välja, seejärel lennujaamas Hiinas. | „In transit“ |
| `Arrived at export center`, `Exports Center Sorting and Packing`, `Arrived at Origin Port` | Mõnel liinil kahe eelmise vahel: Hiina ekspordikeskus sorteerib ja pakib saadetise, seejärel jõuab see Hiina väljumissadamasse. | „In transit“ |
| `Shipment arrived at facility and measured.`, `Depart from facility to service provider.` | Hiina käitluskeskus kaalub ja mõõdab paki ning saadab selle edasi lennuliinile. | „In transit“ |
| `Start on-site transportation and shipment` | Hiina lennujaamas pärast saabumist: kohapealne käitlemine on alanud enne Hiina eksporditolli vabastust. | „In transit“ |
| `Released From Export Customs` | Hiina eksporditoll on läbitud. Mitte sinu riigi toll. | „In transit“ |
| `DEPART ORIGIN AIRPORT`, `Departure from the original airport`, `Item Flight departure`, `Initial landing`, `Connecting flights flight takeoff` | Lend on väljunud, mõnikord vahemaandumise ja jätkulennuga. | „In transit“ |
| `ARRIVED AT DESTINATION AIRPORT`, `Arrival to the destination airport`, `Item Flight landing`, `NOA-Notification of arrival from GHA` | Maandunud sinu riigis. NOA on lennujaama maapealse teenindaja saabumisteade. | „In transit“ |
| `The customs clearance agent is queuing up to pick up the goods` | Sinu riigi tolliagent ootab lennujaama kaubaterminalis järjekorras saadetise kättesaamist: see pole veel ei agendi ega tolli käes. | „In transit“ |
| `The customs clearance agent has picked up the goods` | Agent võttis saadetise kaubaterminalist imporditollivormistuseks. | „At customs“ |
| `The goods have been picked up abroad` | Sinu riigi agent tõi saadetise lennujaamast ära. See ei ole uus pealekorje müüjalt. | „In transit“ |
| `Customs clearance agent received the shipment in destnation country.` | Sinu riigi tolliagent võttis saadetise pärast lendu imporditollivormistuseks vastu. „destnation“ on JS Expressi enda kirjapilt. | „At customs“ |
| `Inbound to customs temporary warehouse` | Tollilaos, ootab imporditollivormistust. | „At customs“ |
| `Released From Import Customs`, `Released from customs: customs cleared.` | Sinu riigi toll on paki vabastanud. | „In transit“ |
| `Depart from the destination distribution center.` | Sinu riigi jaotuskeskus saadab paki pärast tolli edasi. | „In transit“ |
| `In transit, it's progressing through post network` | Sinu riigi post veab pakki oma võrgustikus edasi enne kättetoimetamisringi. | „In transit“ |
| `collection by overseas warehouse` | JS Expressi ladu sinu riigis võttis paki pärast tolli vastu. | „In transit“ |
| `Load cargo overseas`, `Vehicles depart from` | See ladu laadib paki kullerile, seejärel lahkub veok skannis näidatud kohast. | „In transit“ |
| `Delivery to local courier`, `Last Mile Delivery` | Üle antud kohalikule kullerile sinu riigis enne tema esimest skanni. Ei ole veel sulle kätte toimetatud. | „In transit“ |
| `Delivery in progress` | Mõnel marsruudil: sinu riigi vedajal on pakk pärast tema jaama jõudmist ja enne kättetoimetamisringi. Sõnadest hoolimata ei ole see veel kulleri ringil. | „In transit“ |
| `到达待取` | JS Expressi enda hiinakeelne staatus: kohale jõudnud, ootab järeletulemist. Kohana on märgitud vaid riik. | „Ready for pickup“ |
| `The delivery address is incorrect. Please ask the recipient to contact their local area?` | JS Expressi enda teade pärast kulleri ebaõnnestunud tarnet: aadress on ebaselge või vale. Palub ühendust võtta kohaliku esindusega, mille telefoninumbri näitab JS Expressi leht; Peek jätab telefoninumbrid välja. | „Needs attention“ |

**Kulleri skannid.** Pärast rida `Delivery to local courier` jätkub ajalugu kulleri sõnadega. USA-s USPS: `Accepted at USPS Origin Facility` või `Accepted at USPS Facility` (esimene skann, mitte uus saadetis), `Out for Delivery`, `Delivered, Front Door/Porch`. SpeedX-i omad tulevad nimeta: `Processing at Transit Facility`, `In transit to destination facility`, `Arrival at Destination Facility` ja `Processing at Designated Facility`, kõik „In transit“. Ka ühe teise USA partneri skannid tulevad nimeta: `Arrived at Origin Hub` (esimene keskus saabumislennujaama juures), `Departed Destination Hub` ja `Arrived At Warehouse` (viimase miili ladu enne tarnesõitu), kõik „In transit“. Kanadas Straightshipi `Package is received at a Straightship station`, seejärel `Package will be delivered before 9:00pm`, juhi selle päeva ring („Out for delivery“: järgneb kohaletoimetamine või katse), ja `Delivered` koos linnaga sulgudes. Saksamaal DHL-i read inglise keeles ja vahel punktiga lõpus: `The instruction data for this shipment have been provided by the sender to DHL electronically`, paki andmete kirje („Label created“ või „In transit“, kui skann oli varem), siis `The shipment is in transit to DHL` („In transit“); väike pakk võib saada ka saksakeelse `Die Sendung wurde im Briefzentrum bearbeitet.` DHL-i kirjakeskusest („In transit“). iMile’i juht võib ringi lõpetada reaga `Route not completed` („Delivery attempted“). J&T Express Germany read tulevad saksa keeles koos kohtadega 【】 sulgudes: `【】【】Ihr Sendung wurde abgeholt.` on tema esimene skann paki ülevõtmisel pärast lendu ja tolli; järgnevad `【】Die Sendung hat【】verlassen. Weiterversand nach【】` (lahkus ühest kohast järgmisse) ja `【】Die Sendung ist bei【】 angekommen.` (keskuses või jaotusdepoos enne ringi), kõik „In transit“. Kui tarnib FedEx, on `Shipment information sent to FedEx` tema silt, kirjutatud enne kui JS Expressi ladu paki saab („Label created“); järgnevad `Arrived at FedEx location`, `Left FedEx origin facility` ja `On the way` („In transit“). Ungaris järgnevad kulleri `Arrived to HU HUB`, `Linehaul Transit` (vedu keskusest sorteerimiskeskusse) ja `Shipment arrived to sorting centre / Shipment in the sorting centre`, kõik „In transit“. Hispaanias tähendab CTT Expressi hispaaniakeelne `Enviado`, et ta on paki pärast vastuvõtmist enne tarnesõitu edasi saatnud („In transit“).

**Nimetu kuller.** Mõnel liinil edastab JS Express tarniva kulleri skannid suurtähtedega ilma kullerit või riiki nimetamata. `SHIPMENT RECEIVED`, `PROCESSED AT HUB` ja `SHIPMENT PROCESSED` tähendavad, et kulleri keskus võttis paki vastu, ning `DEPARTED FROM DEPOT`, et pakk lahkus sealt jaotusdepoosse, kõik „In transit“. `RECEIVED AT LOCAL DEPOT` on see depoo enne iga ringi ja uuesti pärast ebaõnnestunud katset: kulleri enda depoo, mitte pakipunkt, nii et Peek jätab eelmise rea staatuse alles. `DELIVERY ATTEMPTED: 1ST DELIVERY ATTEMPT`, `DELIVERY ATTEMPTED: 2ND DELIVERY ATTEMPT` ja `DELIVERY ATTEMPTED: 3RD DELIVERY ATTEMPT` on ebaõnnestunud katsed („Delivery attempted“). Kolmanda korral palub kuller tarne broneerida; `SHIPMENT REDIRECTED: ON CONSIGNEE'S REQUEST` tähendab siis, et pakk liigub sinu kokkulepitud tarne poole („In transit“). `DELIVERY EXCEPTION` on probleem kulleri keskuses enne ringi, ja `DELIVERY EXCEPTION, WAIT FOR INFORMATION CONFIRMATION` pärast `ARRIVE AT THE WAREHOUSE` („In transit“) tähendab, et kuller hoiab pakki kuni andmete kinnitamiseni: Peek näitab mõlemat olekuna „Needs attention“. Kui Peek ei näita kulleri numbrit, küsi müüjalt, kes tarnib ja mida kuller vajab.

**Read, mis ei ole skannid.** `SHIPPING INFORMATION RECEIVED`, `SHIPMENT CREATED`, `Data Received`, USPS-i `Shipping Label Created, USPS Awaiting Item`, `Package information is created in the system` ning Euroopa keskuses `Shipment Data Uploaded` ja seejärel `Processed` on partneri kirjed paki andmete kohta, mõnikord päevi enne paki kättesaamist. `Consignee Contacted`, mis kirjutatakse hetkel, kui tarniv kuller registreerib ebaõnnestunud tarne, on tema kõne või sõnum sulle: ka see ei muuda staatust.

**Kellaajad vales järjekorras.** Kellaaegadel puudub ajavöönd ja need segavad erinevaid kellasid: Pekingi aeg Hiinas, kohalik aeg lennujaamades ja enamikul kulleritel ning UTC Straightshipi puhul, tundide võrra Kanada kelladest ees. Järgi ridade järjekorda, mitte kellaaegu. Peekis näitavad J&T Express Germany saksakeelsed read aegu, mille annab J&T Express Germany enda jälgija.

## Kes tarnib JS Expressi pakke

**Ameerika Ühendriigid.** JS Expressi ajalugu näitab kohaletoimetamist [USPS-iga](carrier:usps) (USPS-i skannid kuni kättetoimetamiseni), [GOFO-ga](carrier:gofo) (GOFO skannid sorteerimiskeskusest tarneringini) või [SpeedX-iga](carrier:speedx), mille skannid teda ei nimeta. Kui pakk on USPS-i käes, võtab USPS saatjalt või saajalt vastu Missing Mail otsingu alates 7 päeva möödumisest postitamisest.

**Kanada.** Kanada kuller [Straightship](carrier:straightship) tarnib osa JS Expressi pakke; selle skannid ilmuvad JS Expressi ajaloos.

**Saksamaa, Prantsusmaa ja Hispaania.** JS Expressi Euroopa liin katab selliseid riike nagu Ühendkuningriik, Prantsusmaa, Saksamaa, Itaalia, Hispaania, Šveits ja Taani, kuid mitte mõningaid kaugemaid sihtnumbreid. Saksamaa puhul nimetab JS Express viimaseks miiliks DPD-d ja teisi kullereid ning ütleb, et üle 98% pakkidest toimetatakse kohale 8 tööpäevaga; ajalugu on seal näidanud [DHL Paketi](carrier:dhl), [iMile’i](carrier:imile) Saksa keskuse ja [J&T Express Germany](carrier:j-and-t-de) saksakeelseid skanne. Prantsusmaal on see näidanud [Colissimo](carrier:la-poste) prantsuskeelseid ja Hispaanias [CTT Expressi](carrier:ctt-express) skanne.

**Ühendkuningriik, Iirimaa, Austraalia ja mujal.** Osadel liinidel näitab ajalugu [FedExi](carrier:fedex) skanne. Ühendkuningriigis näitab JS Expressi ajalugu Yodeli skanne; neist kaks, `DESPATCHED AND ON ROUTE TO YODEL` ja `PARCEL PICKED UP`, tulevad siis, kui pakk on veel JS Expressi laos Hiinas. Austraalia puhul nimetab JS Express alla 4 kg pakkidele Australia Posti ja Fastway (praegu [Aramex Australia](carrier:aramex-au)) ning üle selle DPEX-i. JS Expressi kirje võib sisaldada kohaliku kulleri numbrit, kuid mitte nime, ja JS Expressi leht ei näita kumbagi. Peek nimetab kulleri, kui see number sobib ühele vedajale sinu riigis, ja küsib sinu riigi postilt [postisaadetise numbri](guide:tracking-number-formats) kohta (kaks tähte, üheksa numbrit, kaks tähte); lähemalt allpool. Kui Peek kullerit ei nimeta, küsi müüjalt, kes tarnib.

Tarnekatsed, teated ja väljastuspunktid järgivad kohaliku kulleri reegleid: JS Express ei avalda ühtegi. Rida `到达待取` nimetab vaid riigi, nii et kontrolli kulleri jälgimist või küsi müüjalt, kus pakk ootab.

## JS Expressi pakk ei saabu või jälgimine seisab

**„未获取到任何数据,请提供有效单号!“** JS Expressi ingliskeelne leht vastab nii hiina keeles numbrile, mida ta ei tunne: „andmeid ei leitud, sisesta kehtiv saatelehe number“. `No track data for now!` tähendab, et skanne veel pole. Peek näitab mõlemal juhul „Waiting for JS Express“ ja kontrollib edasi. Kui JS Express ei tunne numbrit ka kaks päeva hiljem ja ükski teine pole sellele vastanud, näitab Peek „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.“ Kontrolli number märk-märgilt üle; kui mõne päeva järel midagi ei ilmu, küsi müüjalt, kas pakk on teele pandud.

**Kinni real `Electronic notification of order creation received.`** JS Express ei ole pakki veel peale korjanud. Küsi poelt, millal see üle anti.

**Kinni real `Inbound to customs temporary warehouse`.** Pakk ootab sinu riigi tolli. Mõnel marsruudil kõlavad read `Start Custom clearance Process` ja seejärel `customs clearance completed`; varasem `Under customs clearance, please wait patiently.` on Hiina eksporditoll lähtelennujaamas, nii et Peek näitab sellele „In transit“. JS Express müüb oma Euroopa liini ja USA tavaliini tasutud tollimaksudega (DDP): see kogub impordimaksud poelt ette, nii et neil liinidel ei tohiks sinult maksu küsida. Kui kuller siiski makset küsib, täpsusta enne tasumist müüjaga. EL-is kehtib alates 1. novembrist 2026 €2 käitlustasu kaubaliigi kohta; selle maksab müüja või tarneettevõte ning võib selle sulle edasi kanda. Vaata [tollis kinni olevad pakid](guide:customs); kui pakk seisab seal päevi, teata müüjale. Lähemalt lehtedel [miks jälgimine enam ei uuene](guide:tracking-not-updating) ja [Hiinast saadetud paki jälgimine](guide:tracking-from-china).

**Midagi ei järgne reale `Delivery to local courier`.** Pakk on kohaliku kulleri käes. Kui Peek näitab kulleri numbrit, otsi seda kulleri enda jälgimisest; kui ei, küsi müüjalt, kes tarnib.

**Tarnitud, aga midagi ei jõudnud.** Küsi kõigepealt kohalikult kullerilt (USA-s USPS-ilt), seejärel müüjalt. USA liinil aitab JS Express kontrollida tarnet, mida kuller näitab, kuid mida sa ei saanud, ent hüvitist ei maksa, nii et otsustavad müüja reeglid. Vaata [märgitud tarnituks, kuid kätte saamata](guide:delivered-not-received).

**Kadunud, kahjustatud või tagastatud.** JS Expressi klient on müüja. JS Expressi tingimuste järgi esitab klient kirjaliku nõude 30 päeva jooksul pärast paki vastuvõtmist JS Expressis ja kindlustatud pakkide nõuded oma konto kaudu. Küsi seega poelt või müügiplatvormilt raha tagasi või uut pakki viivitamata. Pakk, mida ei saa kohale toimetada (kedagi pole kodus, keelduti, vale aadress, toll), saadetakse saatja soovil tasu eest tagasi või hävitatakse; USA liinil ei too JS Express tagastatud pakki Hiinasse tagasi ega saada seda uuesti välja. Mõnel marsruudil tähendavad `Refused` ja seejärel `Returned`, et pakist keelduti tarnesõidul ja see on tagasi kulleri sorteerimiskeskuses, veel mitte müüjal: Peek näitab „Needs attention“. Vaata [kadunud pakid](guide:lost-parcel) ja [tagastatud saatjale](guide:returned-to-sender).

## JS Expressi kontaktnumber ja klienditeenindus

Seisuga 30. oktoober 2026 loetleb JS Expressi hiinakeelne kontaktileht järgmist. Ingliskeelne kontaktileht on vanem ja annab endiselt teisi numbreid ja aadresse.

- **Infotelefon**: 400-0353-518 — Hiina teenusnumber, antud ka rahvusvahelisteks päringuteks. JS Express ei avalda lahtiolekuaegu ega ütle, kas see töötab välismaalt.
- **QQ ja WeChat**: ettevõtte QQ 4000353518 ja ametlik WeChati konto js-express.
- **Kaebused**: vorm ingliskeelsel kaebuste lehel ja sama infotelefon.
- **Kontorid**: peakontor ja ladu Suzhous, lisalaod üle Hiina ning selle võrgustiku kontorid Hongkongis ja Walnutis Californias. USA kontori ainus telefoninumber on Hiina infotelefon.

JS Expressi nõuded käivad paki broneerinud müüja kaudu. Tellimuse kohta küsi müüjalt; tarne enda kohta kohalikult kullerilt.

## Jälgi JS Expressi pakki Peekiga

[Peek](/) tunneb JS Expressi numbri ära kuju järgi — JSE, kaks tähte, kümme numbrit ja YQ, mida ükski teine vedaja tema kataloogis ei kasuta — ning küsib selle järgi JS Expressi jälgijalt. Kui sul on ainult kohaliku kulleri number, kleebi see: Peek jälgib enam kui 4 500 vedajat.

Peek näitab JS Expressi ingliskeelse lehe ajalugu, iga skanni koos kohaga ning sihtriiki, mille see leht välja jätab. `到达待取` kuvatakse kujul „Arrived, awaiting collection“. Telefoninumbrid eemaldatakse; allakirjutanu nimi säilitatakse. Peek jätab välja tarnefotod ja poe tellimusnumbri, mida JS Expressi kirje võib sisaldada. Oodatava tarnena näitab see JS Expressi hinnangulist päeva; kui pakk on kulleri ringil, sealhulgas Straightshipi `Package will be delivered before 9:00pm`, päeva ei näidata, sest „Out for delivery“ tähendab juba täna. Read, mis ei ole skannid, staatust ei muuda.

Peek loeb Hiina read Pekingi ajas, Straightshipi omad UTC-s ja J&T Express Germany saksakeelsed read iga rea näidatud ajavööndi nihkega, tuletab ülejäänute kella koha või sihtriigi järgi ja näitab kõiki sinu seadme ajavööndis, uuemad eespool.

Kui kulleri number sobib ühele sinu riigis tegutsevale vedajale, nagu USPS-i vöötkood USA-s või Straightshipi number Kanadas, näitab Peek „Delivery with“ seda vedajat koos tema numbriga ja küsib ka temalt; rahvusvaheline postisaadetise number läheb sinu riigi postile. Kuni sellel vedajal on ainult eelteade ilma enda skannita, näidatakse selle asemel „Announced to …, not received yet“. Kui vedaja näitab vähemalt sama värsket skanni kui JS Expressi uusim, jälgib Peek pakki seal, näitab mõlemat numbrit ja hoiab JS Expressi skannid alles. Seni jääb see JS Expressi juurde, mille ajalugu sisaldab sageli ka kulleri skanne.

Kui pakk on sul avatud või selle tarnepäeval koos sisselülitatud teavitustega, kontrollib Peek kuni iga 10 minuti järel ja kuni iga 2 minuti järel (iga 5 minuti järel, kui JS Expressi jälgija tuleb avada brauseris) alates kell 6 kohaliku aja järgi päeval, mil pakk läheb kulleri ringile, seni kuni JS Expressi enda jälgija vastab; muidu kord tunnis. Jälgimisteenuste kaudu kord tunnis, iga 3 tunni järel pärast vaikset päeva ja kuni iga 15 minuti järel tarnepäeval samadel tingimustel. Kui tarne võtab üle teine vedaja, järgib Peek tarniva vedaja rütmi. SpeedX-i numbriga USA-sse saadetud pakki saab Peek jälgida [SpeedX-is](carrier:speedx). Pärast kaht päeva uudisteta (12 tundi, kui pakk näitab endiselt „Label created“ või „Received by carrier“) kontrollib Peek kord tunnis ja pärast seitset uudisteta päeva staatuses „Label created“ iga 6 tunni järel. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. See võib teavitada igast skannist, ainult tähtsatest sammudest (toll, probleemid, „Ready for pickup“, kulleri ring, tarne ja tagastus) või „Delivery only“. Peek ei saa sinu eest JS Expressi ega müüjaga ühendust võtta.

## Küsimused JS Expressi jälgimise kohta

### Mis on JS Express (急速国际)?

Hiina logistikaettevõte piiriülestele veebimüüjatele, mida haldab 急创速供应链管理（苏州）有限公司. See ütleb, et alustas 2010. aastal Hongkongis ja avas 2011. aastal oma baasi Suzhous.

### Kus saan JS Expressi pakki jälgida?

Ülalolevas kastis või JS Expressi ingliskeelsel „Express Query“ lehel aadressil js-exp.com. Hiinakeelne leht küsib esmalt pildikoodi.

### Mida tähendab 未获取到任何数据 JS Expressi jälgimisel?

„Andmeid ei leitud“: JS Expressi jälgija ei tunne numbrit kas trükivea tõttu või seetõttu, et JS Express pole pakki veel kätte saanud. Kontrolli seda müüjalt.

### Kes tarnib JS Expressi pakke minu riigis?

Kohalik kuller sinu riigis. JS Expressi ajalugu näitab USA-s USPS-i, GOFO-d või SpeedX-i, Kanadas Straightshipi, Ühendkuningriigis Yodelit, Saksamaal DHL-i, iMile’i või J&T Expressi, Prantsusmaal Colissimot ja Hispaanias CTT Expressi ning osadel liinidel FedExit. Mujal küsi müüjalt, milline ettevõte tarnib.

### Kellega ühendust võtta kadunud JS Expressi paki puhul?

Müüjaga, kellelt tellisid: tema broneeris paki JS Expressis ja esitab nõuded. JS Expressi infotelefon 400-0353-518 on Hiina number.

:::sources
- [JS Express: 急速国际 (home page)](https://www.js-exp.com/) – haldav ettevõte
- [JS Express: Introduction](https://www.js-exp.com/EN/index.php?page=6) – Hongkong 2010, Suzhou 2011, piiriülene e-kaubandus
- [JS Express: 企业介绍 (introduction)](https://www.js-exp.com/index.php?page=6) – Suzhou 2011, harukontorid, platvormid
- [JS Express: Express Query](https://www.js-exp.com/EN/index.php?page=19) – ingliskeelne jälgija, mida see näitab, vastused
- [JS Express: 快件查询 (tracking)](https://www.js-exp.com/index.php?page=19) – pildikood
- [JS Express: Insurance Claims](https://www.js-exp.com/EN/index.php?page=29) – kliendinõuded, 30 päeva, kättetoimetamatud pakid
- [JS Express: 投保理赔 (insurance claims)](https://www.js-exp.com/index.php?page=29) – 30 päeva JS Expressis vastuvõtmisest, nõuded kliendi kontolt
- [JS Express: Complaint](https://www.js-exp.com/EN/index.php?page=32) – vorm, infotelefon
- [JS Express: Contact Us](https://www.js-exp.com/EN/index.php?page=35) – infotelefon, QQ, WeChat, vanemad numbrid ja aadressid
- [JS Express: 联系我们 (contact us)](https://www.js-exp.com/index.php?page=35) – infotelefon rahvusvahelisteks päringuteks, QQ, WeChat, kontorid
- [JS Express: 国际专线 (international lines)](https://www.js-exp.com/index.php?catid=13) – Saksamaa liin: DPD jt, üle 98% 8 tööpäevaga; Austraalia liin: Australia Post, Fastway, DPEX
- [JS Express: 急速美国专线 (US line)](https://www.js-exp.com/index.php?aid=27) – tasutud tollimaksud (DDP), tagastusi ei tooda Hiinasse tagasi ega saadeta uuesti, tarnitud aga kätte saamata
- [JS Express: 急速欧洲专线 (Europe line)](https://www.js-exp.com/index.php?aid=35) – riigid, tasutud tollimaksud (DDP), kaugemad sihtnumbrid
- [Aramex Australia: About Aramex Australia](https://www.aramex.com.au/why-aramex/about-us/) – Fastwayst sai Aramex Australia
- [Revenue: Union Handling Fee press release](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – €2 kaubaliigi kohta alates 1. novembrist 2026, maksab müüja või tarneettevõte, võib ostjale edasi kanda
- [USPS: Missing Mail and Lost Packages](https://www.usps.com/help/missing-mail.htm) – saatjad või saajad, alates 7 päevast
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numbrikujud, skannide sõnastused ja etapid, kellad (J&T Express Germany read märgitud nihkega alates 9. novembrist), USPS-i, GOFO, SpeedX-i, Straightshipi, Yodeli, DHL-i, iMile’i, J&T Express Germany, FedExi, Colissimo ja CTT Expressi skannid, nimetu kulleri keskuse, depoo, ebaõnnestunud tarne, ümbersuunamise ja erandi skannid, nimetu USA partneri keskuse skannid, iMile’i Saksa keskused, brauseri varuvõimalus, toll, keeldumised ja tagastused, kulleri number, mida Peek näitab ja kuidas pakki üle annab
:::
