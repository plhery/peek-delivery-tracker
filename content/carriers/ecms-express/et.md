---
title: ECMS Express jälgimine: numbrid, skaneeringud ja tarne
description: Jälgi ECMS Expressi (易客满) pakki: millised näevad välja 16-märgilised numbrid, mida skaneeringud tähendavad, kes tarnib ja kuidas ECMS-iga ühendust võtta.
slug: ecms-express-paki-jalgimine
published: 2026-12-01
updated: 2026-12-25
---

ECMS Express (易客满, ka ECMS Global) on rahvusvaheline ekspressfirma, mis saadab pakke veebipoodide nimel. Kui pood saatis sinu tellimuse ECMS-iga, on sinu numbril 16 märki ja see algab tähtedega EC, ES, AP või AX: kleebi see ülaltoodud kasti. ECMS toimetab paki välismaale ja läbi tolli, seejärel toob kohalik vedaja selle kohale.

## ECMS Expressi jälgimisnumber: milline see välja näeb

ECMS-i numbrid on 16 märki pikad: EC, ES, AP või AX, seejärel kolm kuni viis tähte ning ülejäänud on numbrid. Väljamõeldud märkidega:

| Number | Mis see on |
| --- | --- |
| `ECLAX48291057364` | EC, kolm tähte ja üksteist numbrit: ECMS-i number. |
| `ECSZXA4829105736` | EC, neli tähte ja kümme numbrit: samuti ECMS. |
| `ECSZXAB482910573` | EC, viis tähte ja üheksa numbrit: samuti ECMS. |
| `ESLAX48291057364`, `APLAX48291057364`, `AXLAX48291057364` | Samad paigutused, mis algavad tähtedega ES, AP või AX. |
| `ECLAX4829105736` | Ainult 15 märki: ei ole ECMS-i paigutus. Kontrolli, kas üks number on puudu. |

Ükski teine vedaja Peeki kataloogis neid paigutusi ei kasuta. Tühikud ja väiketähed ei ole Peekis olulised.

**Kust seda leida.** ECMS trükib numbri paki sildil olevale saatelehele ja pood edastab selle saatmiskirjas või sinu tellimuse lehel. Kui sa seda ei leia, vaata, [kuidas oma jälgimisnumbrit leida](guide:find-tracking-number).

**Jälgimislink.** Link ECMS-i jälgijale, mis lõpeb `?number=` ja numbriga, täidab selle numbri ette ja avab pildikontrolli. Teised ECMS-i lingid kannavad numbrit pärast `orderNumber=` või `trackingno=`. Võid kleepida neist ükskõik millise Peeki: see leiab ECMS-i numbri lingist ise üles.

## ECMS Expressi jälgimisstaatuste selgitus

ECMS-i jälgija palub sul esmalt läbida pildikontrolli („Security verification“). Seejärel võtab ta paki kokku ühega kaheksast sildist, alates Shipment Information Received kuni Delivered või Exception, ja loetleb skaneeringud, uuemad ees, koos kuupäeva, kellaaja ja kohaga. Peek näitab iga skaneeringut ECMS-i kirje sõnadega. Järjekorras, milles pakk neid saab:

| ECMS kirjutab | Mida see sinu jaoks tähendab | Peek näitab |
| --- | --- | --- |
| `Virtual Manifest has been received by carrier`, `Virtual Manifest has been received`, `Shipment info confirmed` | Pood on saatnud ECMS-ile paki andmed. ECMS-il ei ole pakki veel käes. | „Label created“ |
| `Documents and information required for clearance have been received by the carrier.`, `ID information has been reviewed and verified` | ECMS on kätte saanud tolliks vajalikud dokumendid või kontrollinud saaja isikutunnistust. Ikka veel mitte paki enda skaneering. | „Label created“ |
| `Shipment arrived at carrier facility.`, `Shipment arrived at origin facility.` | ECMS-i ladu teekonna alguses sai paki kätte: selle esimene päris skaneering. | „Received by carrier“ |
| `Parcel has arrived at export distribution warehouse` | ECMS-i ekspordi jaotuslaos, samal päeval kui see esimene skaneering. | „In transit“ |
| `Shipment departed from carrier facility.`, `Shipment departed from origin facility.` | Pakk lahkus sellest laost. | „In transit“ |
| `Flight departure`, `Flight arrival` | Lend väljus ja seejärel maandus. | „In transit“ |
| `Arriving notification received from terminal` | Lennujaama kaubaterminal kinnitab, et lennu last on saabunud. | „In transit“ |
| `Shipment has arrived at ECMS transit warehouse`, `Shipment has departed from ECMS transit warehouse` | ECMS-i ladu saabumislennujaamas: pakk jõuab sinna enne imporditolli ja lahkub pärast selle läbimist. | „In transit“ |
| `Shipment started customs clearance process.` | Sihtriigi toll teeb tollivormistust. | „At customs“ |
| `Shipment completed customs clearance process.` | Imporditoll lasi selle läbi. | „In transit“ |
| `Shipment arrived at destination facility`, `Parcel at destination facility, ready for next step`, `Parcel Weight` | Sihtriigi keskuses, kus see kaalutakse ja ootab kohalikku vedajat. | „In transit“ |
| `Shipment is tendering to third party carrier for final delivery.` | ECMS annab paki üle kohalikule vedajale, kes selle kohale toimetab. Alates sellest võib ilmuda tema number. | „In transit“ |
| `Return to origin` | Probleem sihtkeskuses, mitte alati tagastus: Peeki koodis olevas ajaloos võttis kohalik vedaja paki järgmisel päeval üle ja tarne jätkus. | „Needs attention“ |
| `Local carrier has accepted package for final delivery` | Kohalik vedaja on paki vastu võtnud. | „In transit“ |
| `Shipment is in Transit within the carrier‘s network`, `Parcel in transit during last mile delivery` | Liigub kohaliku vedaja võrgustikus, nagu ECMS seda edasi annab. Teine rida võib hilisematel päevadel korduda. | „In transit“ |
| `Shipment is out for delivery.` | Kättetoimetamisringil. | „Out for delivery“ |
| `Available for pickup` | Kohalik vedaja hoiab pakki sinu järeletulekuks. | „Ready for pickup“ |
| `Shipment delivered to customer` | Kohale toimetatud. | „Delivered“ |

**Hiina keeles.** Mõned ajalood esitavad need sammud hiina keeles ja Peek määrab neile sama etapi mis nende ingliskeelsetele vastetele: `发货预报已收到，正在等待货物到达我们的始发站仓库` (andmed saadud, paki ootel), `干线航班起飞` ja `干线航班已到达` (lend väljus, maandus), `货物已进入清关流程` (tollis), `货物已清关放行` (toll läbitud), `货物已到达目的站仓库` (sihtlaos) ning `货物出库前往配送中心安排最终派送` (teel kohaliku vedaja juurde).

**Ajad.** Oma skaneeringutele annab ECMS need teinud jaama kellaaja ja UTC-nihke ning Peek loeb neid selliselt. Kohaliku vedaja skaneeringud, mida ECMS edasi annab, kannavad nullnihet: Peek loeb neid UTC-na, välja arvatud juhul, kui mõni selle voo skaneering jääks siis rohkem kui kümme minutit pärast aega, mil ECMS selle salvestas; sel juhul loeb Peek voo aegu kohaliku ajana, kuupäevastatuna koha järgi. Täpselt südaööle märgitud lennurida (`Flight departure`, `Flight arrival`) annab ainult lennupäeva ja kuvatakse Peekis selle päevana ilma kellaajata. Vaata ka [Hiinast saabuva paki jälgimine](guide:tracking-from-china).

## Kes toimetab kohale ECMS Expressi pakid

Viimase etapi jaoks ütleb ECMS, et teeb koostööd „usaldusväärsete kohalike vedajatega“. Tema jälgija võib selle vedaja nimetada kastis „Last Mile Delivery“ jaotises „LM Provider“, vedaja enda numbriga jaotises „LM Tracking No.“ ja lingiga „Track with …“. Peeki koodis olevates ajalugudes on kohalik vedaja Ameerika Ühendriikides [SpeedX](carrier:speedx), kelle skaneeringuid ECMS edastab kui `Parcel in transit during last mile delivery`.

**Kui kaua see aega võtab.** ECMS ütleb, et see sõltub lähtekohast, sihtkohast ja teenusest. Ameerika Ühendriikidest annab tema teenuseleht 3 kuni 6 tööpäeva Ühendkuningriiki, 3 kuni 11 Kanadasse, 3 kuni 8 Austraaliasse ja 4 kuni 8 Euroopa Liitu.

**Tarnekatsed ja järeletulemine** järgivad kohaliku vedaja reegleid, seega küsi sellelt vedajalt: ECMS saajatele neid ei avalda. Vaata [luhtunud tarne](guide:missed-delivery).

## ECMS Expressi pakk ei jõua kohale või jälgimine seisab

**„We could not find a shipment for this tracking number.“** ECMS-i jälgija seda numbrit ei tunne: trükiviga või ei ole pood veel ECMS-ile andmeid saatnud. Peek näitab „Waiting for ECMS Express“ ja jätkab kontrollimist. Kontrolli numbrit; kui mõne päeva pärast midagi ei ilmu, küsi müüjalt, kas pakk tõesti saadeti. Kui ECMS ei tunne numbrit ka pärast kahte päeva ega leia seda ka ükski jälgimisteenus, annab Peek sellest teada ja lisab, et välismaalt saadetud pakk võib ilmuda alles mõne päeva pärast.

**Seisab real `Virtual Manifest has been received`.** ECMS-il on andmed, mitte pakk. Küsi poelt, millal see paki üle andis.

**Kinni tollis.** Pärast rida `Shipment started customs clearance process.` ootab pakk sinu riigi tolli. ECMS-i KKK ütleb, et DDU või DAP saadetiste puhul võib saajal tulla enne kättetoimetamist maksta tollimaksud ja maksud; DDP saadetiste puhul maksab saatja need tavaliselt ette. ECMS-i Briti tugileht lisab, et ECMS ei toimeta pakki kätte enne, kui tollimaksud ja maksud on tasutud, ning hakkab seda tagastama, kui makse ei laeku 30 päeva jooksul. Kui sinult küsitakse maksmist, vaata [tollis kinni peetud pakid](guide:customs).

**Midagi ei järgne reale `Shipment is tendering to third party carrier for final delivery.`** Kohalikul vedajal on pakk käes või jõuab see kohe temani ja tema enda jälgimine võib olla ECMS-ist ees. Otsi tema nimi ja number ECMS-i kastist „Last Mile Delivery“ ning, kui Peek ei jälgi pakki juba seal, lisa ka see number Peeki. Lähemalt artiklis [miks jälgimine lakkab uuenemast](guide:tracking-not-updating).

**Kohale toimetatud, kuid midagi ei tulnud.** Küsi kohalikult vedajalt, kuhu ta paki jättis, seejärel teavita müüjat. Vaata [kohale toimetatud, kuid kätte saamata](guide:delivered-not-received).

**Kadunud, kahjustatud või valed tooted.** ECMS-i KKK suunab sind asenduse või tagasimakse saamiseks poe või müüja juurde. Nõude saab ECMS-ile esitada ainult saatja kirjalikult 30 päeva jooksul alates paki vastuvõtmisest ECMS-i poolt, seega teavita poodi kiiresti. Vaata [kadunud pakid](guide:lost-parcel).

**Tagastatud.** ECMS-i põhjuste hulka kuuluvad keelatud või piiratud kaubad, valed või puudulikud tarneandmed, tolliprobleemid, tasumata tollimaksud ja maksud ning saaja, kes ei saa tollitoiminguid lõpule viia. Ainuüksi rida `Return to origin` ei tõenda tagastust: kui mõne päeva jooksul ei järgne kohaliku vedaja skaneeringuid, küsi müüjalt. Vaata [tagastatud saatjale](guide:returned-to-sender).

**Tellimuse tühistamine või muutmine.** ECMS ei saa seda teha: ta on ainult vedaja. Küsi müüjalt.

## ECMS Expressi kontaktnumber ja klienditeenindus

ECMS-i leht Contact Us loetleb need numbrid ingliskeelsetele riikidele ilma kellaaegade ajavööndita. Kanadal ja Iirimaal oma kirjet pole.

- **Ameerika Ühendriigid**: +1 626 956 5388, customerserviceus@ecmsglobal.com, esmaspäevast reedeni, 09:00 kuni 18:00.
- **Ühendkuningriik**: 01753 528888, cs.uk@ecmsglobal.com, esmaspäevast reedeni, 08:30 kuni 17:00.
- **Austraalia**: +61 2 8317 6262, cs.au@ecmsglobal.com, esmaspäevast reedeni 11:00 kuni 20:00, laupäeval 11:00 kuni 15:00.
- **Sõnumivorm**: päringu tüübiks „Shipment Support“ koos väljaga jälgimisnumbri jaoks. Igal piirkonnal on ka e-posti aadress.

## ECMS Expressi paki jälgimine Peekiga

[Peek](/) tunneb ECMS-i numbri ära selle kuju järgi ja küsib sellega ECMS-i jälgijalt. Kontot, postiindeksit ega telefoninumbrit pole vaja.

ECMS-i pildikontroll on ühekohaliste arvude liitmis- või lahutamistehe. Peek loeb selle ise välja ja kui see ebaõnnestub, proovib veel korra uue pildiga. Kui ECMS ikka ei vasta, küsib Peek vahepeal jälgimisteenustelt ja näitab nende käes olevat ajalugu nende endi sõnadega.

Peek näitab staatust, iga skaneeringut linna, piirkonna ja riigiga ning sihtriiki, uuemad ees, kõigi aegadega sinu seadme ajavööndis; lehel peektracker.com ning iPhone’i ja Androidi äppides lõpeb ajalugu reaga „Times are in your time zone:“ ja selle nimega. Ta jätab välja poe viitenumbri ja kõik makselingid ECMS-i kirjest ega näita kaalu ega eeldatavat tarnekuupäeva.

Kui ECMS-i kirje nimetab kohalikku vedajat, keda Peek tunneb, näitab Peek „Delivery with“ seda vedajat koos tema numbriga, kui ECMS-i skaneeringud selle annavad. Kuni sel vedajal on ainult eelteade pakist ilma oma skaneeringuta, näitab ta selle asemel „Announced to …, not received yet“. Kui Peek loeb selle vedaja enda jälgijat, küsib ta ka temalt, ja niipea kui see vedaja näitab skaneeringut, mis on vähemalt sama värske kui ECMS-i viimane, jälgib Peek pakki seal ja hoiab ECMS-i skaneeringud alles. Muul juhul lisa „LM Tracking No.“ eraldi pakina: Peek jälgib üle 5500 vedaja.

Kuni hoiad pakki avatuna või selle tarnepäeval sisselülitatud teavitustega, kontrollib Peek kuni iga 10 minuti järel, ning päeval, mil pakk läheb kättetoimetamisele, alates kella 6.00-st kohaliku aja järgi kuni iga 2 minuti järel, seni kuni ECMS-i enda jälgija vastab; muul juhul kord tunnis. Tarnepäeval kontrollib Peek pärast mõnda uudisteta tundi harvemini. Ainult jälgimisteenuste kaudu toimub see kord tunnis, iga 3 tunni järel pärast vaikset päeva ja kuni iga 15 minuti järel kättetoimetamisele mineku päeval, kuni hoiad seda avatuna või teavitused on sisse lülitatud. Niipea kui Peek jälgib pakki kohaliku vedaja juures, järgib ta selle vedaja tempot. Pärast kaht päeva ilma uudisteta (12 tundi, kuni pakk näitab endiselt „Label created“ või „Received by carrier“) kontrollib Peek kord tunnis ning kui pakk on seitse päeva ilma uudisteta olekus „Label created“, iga 6 tunni järel. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. Ta saab sind teavitada valikutega „Every scan“, „Important steps“ või „Delivery only“. „Important steps“ hõlmab ECMS-i tollietappi, rida `Return to origin`, kättetoimetamisringi, rida `Available for pickup` ja kohaletoimetamist, mitte lende ega laoskaneeringuid. Peek ei saa sinu eest ECMS-i ega müüjaga ühendust võtta.

## Küsimused ECMS Expressi jälgimise kohta

### Mis on ECMS Express (易客满)?

Rahvusvaheline ekspress- ja logistikaettevõte, mis asutati 2013. aastal ning millel on oma filiaalid Mandri-Hiinas, Hongkongis, Singapuris, USA-s, Ühendkuningriigis, Euroopas, Lõuna-Koreas ja Jaapanis. Selle hiinakeelne sait annab ettevõtte nimeks 天津易客满国际物流有限公司.

### Kus saan ECMS Expressi pakki jälgida?

Ülaltoodud kastis või ECMS-i lehel „Track Your Shipment“ aadressil ecmsglobal.com pärast pildikontrolli läbimist.

### Kes toimetab minu riigis kohale ECMS Expressi pakid?

Kohalik vedaja, kellega ECMS koostööd teeb ja kelle ECMS-i jälgija võib nimetada jaotises „LM Provider“. Peeki koodis olevates ajalugudes on selleks USA-s SpeedX; teiste riikide puhul kontrolli seda kasti või küsi müüjalt.

### Mida tähendab „Shipment is tendering to third party carrier for final delivery“?

ECMS annab sinu paki üle kohalikule vedajale, kes selle kohale toimetab; tema number võib seejärel ilmuda ECMS-i jälgijas jaotises „LM Tracking No.“. Peek näitab „In transit“.

### Kellega võtta ühendust kadunud ECMS Expressi paki puhul?

Esmalt müüjaga: ECMS-i KKK suunab saajad tagasimaksete ja asenduste jaoks poe juurde ning nõude saab ECMS-ile esitada ainult saatja. Kättetoimetamise enda kohta küsi kohalikult vedajalt; ECMS loetleb telefoninumbreid USA-s, Ühendkuningriigis ja Austraalias.

:::sources
- [ECMS Express: Home](https://www.ecmsglobal.com/en-us/home.html) – ekspress veebipoodidele
- [ECMS Express: About ECMS](https://www.ecmsglobal.com/en-us/about.html) – asutatud 2013
- [易客满: 关于我们 (meist)](https://www.ecmsglobal.com/zh-cn/about.html) – 2013, oma filiaalid, ettevõtte nimi
- [ECMS Express: Parcel Delivery Service](https://www.ecmsglobal.com/en-us/express.html) – kohalikud vedajad viimaseks etapiks, tarneajad Ameerika Ühendriikidest
- [ECMS Express: Track Your Shipment](https://www.ecmsglobal.com/en-us/tracking.html) – pildikontroll, kokkuvõttesõnad, skaneeringud, kast „Last Mile Delivery“, mitteleidmise teade, link
- [ECMS Express: FAQ](https://www.ecmsglobal.com/en-us/faq.html) – saateleht, tollimaksud ja maksud, tagastused, tühistamine, kadunud pakid, saatja nõuded 30 päeva jooksul
- [ECMS Express: Contact Us](https://www.ecmsglobal.com/en-us/contact-us.html) – piirkondlikud telefoninumbrid ja lahtiolekuajad, sõnumivorm
- [ECMS Express: Support (UK)](https://www.ecmsglobal.com/en-uk/support.html) – kättetoimetamine alles pärast maksude tasumist, tagastamine pärast 30 päeva maksmata
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nimed, numbrikujud, lingid, pildikontroll ja korduskatse, skaneeringute sõnastused inglise ja hiina keeles ning nende etapid, kellaajad, kohad, kohalik vedaja ja selle number, mida Peek välja jätab, jälgimisteenused
:::
