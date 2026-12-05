---
title: GEODIS Poland jälgimine: PL-number, staatused ja tarne
description: Jälgi GEODIS Poland (endine PEKAES) saadetist Strefa Klientas: PL + 16 numbrit, staatuste tähendused, alusetarne, nõuded ja +48 22 460 26 26.
slug: geodis-poland-paki-jalgimine
published: 2026-12-02
updated: 2026-12-02
---

GEODIS Poland (GEODIS Road Network, peakorteriga Błonies, endine PEKAES kuni GEODIS selle 2021. aastal ostis) on SNCF-ile kuuluva GEODIS-e Poola kaubaaluste ja pakkide võrgustik, mille tavapärane tarneaeg Poola piires on 24 kuni 48 tundi (alused era-aadressidele saabuvad esmaspäevast reedeni kell 8:00 kuni 16:00). Edasine sõltub sellest, mille saatja sulle andis:

- **Number, mis koosneb tähtedest PL ja 16 numbrist, või link Strefa Klientasse:** GEODIS Polandi saadetis, pakk või alus. Kleebi üks neist ülaltoodud kasti või otsi numbrit GEODIS Polandi enda jälgimislehel [Strefa Klienta](https://strefaklienta.pekaes.geodis.pl/en/).
- **Muu GEODIS-e number:** Peek loeb veel üht GEODIS-e jälgimissüsteemi, GEODIS France'i oma, mille numbrid algavad 1G-ga (allpool). Otsing lehel geodis.com leiab lennu-, mere- ja viimase miili saadetised ning suunab maanteeveod Strefa Klientasse.
- **Number puudub:** selle annab pood või saatja, enamasti tellimuse kinnituses või saatmise e-kirjas.

## GEODIS Polandi jälgimisnumber: vorming ja kust seda leida

GEODIS teenindab ainult ettevõtteid, seega on number selle käes, kes sulle GEODIS-ega kauba saatis — tavaliselt pood või tootja: kui sul seda pole, küsi saatjalt. Ikka ei leia? Vaata, [kuidas leida jälgimisnumber](guide:find-tracking-number).

| Number (väljamõeldud) | Mis see on |
| --- | --- |
| `PL4829105736491827` | PL ja 16 numbrit: GEODIS Polandi saadetise number, mida selle jälgimisleht nimetab „Shipment No.“. |
| `1G0000000000` | 1G ja 10 suurtähte või numbrit: Prantsusmaa [GEODIS](carrier:geodis)-e number, mida jälgitakse GEODIS-e Prantsusmaa saajaportaalis, mitte Strefa Klientas. |

Sisesta Strefa Klientas number väljale „Enter Shipment No.“ ja vajuta „Search“. Kui jälgimine vastab `Shipment with such number does not exist`, ei tunne see numbrit: võta ühendust poe või saatjaga, nagu GEODIS soovitab, kui number ei tööta. Poolakeelne vastus `Proszę wprowadzić właściwy numer przesyłki.` palub kehtivat saadetise numbrit: kontrolli kirjavigu.

## Mida GEODIS Polandi jälgimisstaatused tähendavad

Strefa Klienta töötab poola ja inglise keeles. Otsing kuvab esmalt kokkuvõtte: staatuse, sihtriigi, terminalid, kuupäevad, ühikute arvu ning tarne postiindeksi ja linna. Link „Details“ avab skaneeringud koos igaühe kellaaja ja terminali asukohaga. Ingliskeelse lehe sõnastused järjekorras, milles saadetis nendega tavaliselt kokku puutub:

| Mida GEODIS kuvab | Mida see sulle tähendab |
| --- | --- |
| `Received from the sender` | GEODIS on saadetise saatjalt peale korjanud. |
| `Inbound Scan From Driver to Terminal` | Juht tõi saadetise terminali: kogumisterminali pärast pealekorjet või pärast staatust `Outbound for Delivery` tarneterminali ringi lõpus. Kui enne seda pole kirjet `Consignee Absent` või `Failed delivery (SMS)`, ei tehtud sel ringil tarnekatset: saadetis ootab järgmist. |
| `Outbound Scan from (Collection) Terminal to Line-haul` | Saadetis lahkus sellest terminalist veokiga sinu aadressi teenindava terminali suunas. |
| `Inbound Scan from Line-haul to (Delivery) Terminal` | Saadetis jõudis terminali, kust see kohale toimetatakse. |
| `Awaiting Delivery` | Ootab selles terminalis tarneringi. |
| `Outbound for Delivery` | On tarneautos teel sinu poole. |
| `Consignee Absent` | Juht ei leidnud sind kohalt. |
| `Failed delivery (SMS)` | Tarnekatse ebaõnnestus, kinnitatud SMS-iga. |
| `Awaiting designation of new delivery date` | GEODIS ootab uue tarnekuupäeva määramist. |
| `Awaiting Decision` | GEODIS ootab saatja juhiseid. |
| `Delivery Refusal` | Saaja keeldus saadetisest. |
| `Request for Return` | GEODIS-el on tagastamisjuhis: saadetis on teel tagasi saatja juurde, kuid pole veel kohal. |
| `Delivered` | Kohale toimetatud. `Delivered (SMS)` tähendab sama, kinnitatud SMS-iga. |
| `Claim Received` | Esitatud on nõue. See on üksnes kanne; saadetis ei liigu. |

Mõned skaneeringud viitavad seisakule: `Stopped at Hub` ja `Stopped at Collection Terminal` (saadetis on peatatud sorteerimiskeskuses või esimeses terminalis), `Not Dispatched` (see jäi plaanitud veokist või ringist maha, kuid on endiselt võrgustikus) ja `Failure`. Rida, mis algab sõnaga `Pseudoscan`, tühistab eelnevad tarne-, tagastus- ja nõudeskaneeringud. Poolakeelne leht näitab samu samme poola keeles, näiteks `wydanie do dostawy` tarnel oleva ja `doręczone` kohale toimetatud saadetise kohta. Rohkem etappidest leiad juhendist [jälgimisstaatused](guide:tracking-statuses).

## GEODIS-e tarne Poolas: kojutarne, teavitamine ja kättesaamine

GEODIS-e üldtingimused, mis kehtivad alates 4. novembrist 2024, määravad tarnekorra. Need seovad tellijat — veo tellinud ettevõtet (tavaliselt poodi) — ning annavad enamiku tarnereeglitest alusesaadetiste (grupikauba) kohta:

- **Ebaõnnestunud tarne.** Kui sind pole kodus, jätab juht katse kohta teate. Pärast teist ebaõnnestunud katset läheb saadetis tagasi saatjale; see saadetakse tagasi ka siis, kui keeldud vastuvõtmisest või saatja andis vale aadressi. Vaata [ebaõnnestunud tarne](guide:missed-delivery) ja [tagastatud saatjale](guide:returned-to-sender).
- **Alused era-aadressile.** GEODIS tarnib neid ainult tööpäevadel, esmaspäevast reedeni kell 8:00 kuni 16:00. Tellija peab andma sinu mobiilinumbri: GEODIS saadab sellele tarneteateid ja lepib tarne eelnevalt kokku telefoni, SMS-i või e-posti teel, helistades hiljemalt päeval, mil tarne on võimalik. Kui sind ei saada kätte kahe tööpäeva jooksul, võtab GEODIS ühendust tellijaga ja saadab saadetise saatjale tagasi.
- **Mahalaadimine.** Juht laadib era-aadressile toodud aluse maha maapinna tasandil või lähimas ohutus sillutatud kohas, kui veok ei saa seal turvaliselt peatuda. Sissetoomine („wniesienie“), kindel kellaaeg ja tarne enne kella 10:00 või 12:00 (ainult teatud postiindeksid) on lisateenused, mida tellija saab tellida.
- **Kättesaamine terminalist.** Kui tellija palub sul saadetisele GEODIS-e terminali järele tulla, ootab see 48 tundi, arvestatuna tööpäevades alates sellest juhisest. Kätte saab esmaspäevast reedeni kell 11:00 kuni 16:00; pärast seda saadetakse see saatjale tagasi.
- **Lunamaks.** Maksta saab sularahas või kaardiga, BLIK-i või muu sularahavaba meetodiga, mida GEODIS aktsepteerib, kuni 10 000 PLN.
- **Allkirjastamine.** Allkirjastad juhi seadmel või saatedokumentidel. GEODIS-e tingimuste järgi ei saa sa sisu enne allkirjastamist kontrollida, seega vaata pakend üle ja märgi kõik kahjustused või puudujäägid kohe dokumentidele.

## GEODIS Polandi saadetis hilineb, on kahjustatud või kadunud

**Ei uuene.** Kui skaneeringud peatuvad päevadeks, vaata [jälgimine ei uuene](guide:tracking-not-updating) ja küsi poelt.

**Hilineb.** Poola tarbijakaitseamet UOKiK ütleb, et müüja peab kauba kohale toimetama viivitamata ja hiljemalt 30 päeva jooksul ostust, kui pole kokku lepitud teisiti. Seejärel saad anda müüjale lisatähtaja ning kui kaup ikka ei saabu, lepingust taganeda.

**Kahjustatud või puuduvad esemed.** Koosta tarne hetkel koos juhiga kahjuakt („protokół szkody“) GEODIS-e blanketil mõlema allkirjaga. Teata varjatud kahjustusest või puudujäägist GEODIS-ele 7 päeva jooksul kättesaamisest; nõude esitaja peab tõendama, et see juhtus enne tarnet. Hoia kaup GEODIS-e ülevaatuseks alles ja tee fotod, millel on kuupäev ja kellaaeg. GEODIS-e nõudevorm hoiatab, et ainuüksi kahjuakt ei ole nõue. Vaata [kahjustatud pakk](guide:damaged-parcel).

**Kes esitab nõude.** GEODIS-e tingimuste kohaselt esitab nõude tellija või tema kirjalikult volitatud isik. See saadetakse kirjalikult Błonie nõuete osakonda viivitamata: 14 päeva jooksul kättesaamisest kahjustuse või puudujäägi korral ja 21 päeva jooksul plaanitud tarnepäevast hilinemise või kadumise korral. Ostjana ajad asju poega: UOKiK ütleb, et müüja vastutab paki eest kuni selle kättesaamiseni sinu poolt, isegi kui kahju põhjustas vedaja, nii et esitad kaebuse müüjale, kes esitab nõude vedajale.

## GEODIS Polandi kontaktid ja klienditeenindus

GEODIS-e kanalid Poolas, kontrollitud 14. novembril 2026:

- **Klienditeenindus (Dział Obsługi Klienta):** +48 22 460 26 26, nagu on märgitud Strefa Klienta poolakeelsel lehel. Lahtiolekuaegu pole antud.
- **Nõuded posti teel:** Dział Reklamacji, ul. Spedycyjna 1, 05-870 Błonie. Nõude- ja kahjuakti blanketid on Strefa Klientas.
- **Asukohad:** [GEODIS-e Poola kontaktleht](https://geodis.com/pl-pl/skontaktuj-sie-z-nami) loetleb 42 asukohta Poolas koos aadressidega, nende hulgas GEODIS Road Networki esindused.
- **Veebivorm:** vorm lehel geodis.com on hinnapakkumiste jaoks ja küsib ettevõtte nime: see on mõeldud äriklientidele.

## GEODIS Polandi paki jälgimine Peekiga

PL ja 16 numbrit ei ole ainult GEODIS-ele kuuluv vorming (PL tähistab Poolat), nii et Peek ei tunne GEODIS Polandit pelgalt numbri järgi ära. Kleebi see sellegipoolest: Peek jälgib üle 5 500 vedaja. See küsib GEODIS Polandilt, kas number on tuttav, ja kuvab „GEODIS Poland has this parcel.“, kui on. Kui GEODIS seda veel ei näita, kuvatakse paki juures „Probably GEODIS Poland“ ja „Waiting for GEODIS Poland’s first scan“, kuni Peek edasi küsib; kui GEODIS seda ka nädala pärast ei näita, soovitab Peek numbrit saatjalt kontrollida või valida teise vedaja. Vedaja ise määramiseks vajuta vedaja real „Change“ ja vali „GEODIS Poland“ jaotisest „Fits this number“ või otsi seda; ka Pekaes sisestamine leiab selle. Üksnes „GEODIS“ on GEODIS France. Juba lisatud pakil kasuta valikut „Change carrier“. Numbrit sisaldav Strefa Klienta link ei vaja midagi sellest: Peek tunneb selle otse ära kui GEODIS Polandi.

Peek loeb Strefa Klientat inglise keeles ning kuvab staatuse, iga skaneeringu GEODIS-e ingliskeelses sõnastuses koos terminali asukohaga, tarneaja ja sihtriigi. Poola terminalide skaneeringud loetakse Varssavi ajas; välismaal asuv terminal säilitab oma kellaaja. Peek kuvab iga kellaaja sinu seadme ajavööndis; lehel peektracker.com ning iPhone'i ja Androidi rakendustes lõpeb ajalugu reaga „Times are in your time zone:“ ja vööndi nimega. Kui `Pseudoscan`-rida tühistab varasemad skaneeringud, eemaldab Peek need samuti, ja `Claim Received` jätab staatuse muutmata. GEODIS-e jälgimine ei anna eeldatavat tarnekuupäeva, kaalu, teenuse nime, saaja nime ega tarnetõendit. Peek jätab välja tarne postiindeksi, ühikute arvu, terminalikoodid ning märkused, mis võivad sisaldada allkirjastaja nime. Kuni saadetis on teel, võib marsruut sinu kaardil lõppeda tarne linnas; jagatud linkidel seda ei näidata.

Kui sul on saadetis avatud või tarnepäeval sisselülitatud teavitustega, kontrollib Peek kuni iga 10 minuti järel, ning päeval, mil GEODIS skaneerib saadetise tarnele, alates kell 6:00 kohaliku aja järgi kuni iga 2 minuti järel, niikaua kui GEODIS-e enda jälgimine vastab (ainult jälgimisteenuste kaudu kord tunnis, pärast vaikset päeva iga 3 tunni järel ja sel päeval kuni iga 15 minuti järel); muul ajal kord tunnis. Pärast kaht päeva ilma uudisteta (12 tundi, kui saadetis näitab endiselt „Label created“ või „Received by carrier“) kontrollib Peek kord tunnis, ja pärast seitset päeva ilma uudisteta staatuses „Label created“ iga 6 tunni järel. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. See võib sind teavitada iga skaneeringu, oluliste sammude või ainult tarnepäeva puhul. See ei saa määrata tarnekuupäeva, korraldada kättesaamist ega esitada nõuet: helista GEODIS-ele või küsi poelt.

## Küsimused GEODIS Polandi jälgimise kohta

### Kas GEODIS Poland on sama mis PEKAES?

Jah. GEODIS ostis PEKAES-i 2021. aastal ja võrgustikku juhib nüüd GEODIS Road Network. Selle jälgimisleht asub endiselt aadressil strefaklienta.pekaes.geodis.pl.

### Kui kaua võtab GEODIS-el pakkide ja aluste tarne Poolas?

GEODIS nimetab tavapäraseks ajaks Poolas 24 kuni 48 tundi või ekspressteenusega järgmist päeva enne keskpäeva. Tingimused annavad kuni 30 kg pakkidele 48 tundi pealekorjest (välja arvatud nädalavahetused ja riigipühad) ning alustele 2 tööpäeva, mõlemad „reeglina“.

### Kas GEODIS tarnib Poolas laupäeviti ja kas juht toob tellimuse tuppa?

GEODIS-e tingimused ei maini laupäevaseid tarneid: era-aadresside alused tarnitakse esmaspäevast reedeni kell 8:00 kuni 16:00 maapinna tasandil. Sissetoomist („wniesienie“) pakutakse ainult alusesaadetistele, kui saatja selle tellib (kuni 300 kg, 150 m mahalaadimiskohast, liftita kuni teise korruseni).

### Mitu tarnekatset GEODIS Poland teeb ja kui kaua ootab terminalist kättesaamine?

Pärast teist ebaõnnestunud katset tagastatakse saadetis saatjale. Kui saatja taotleb kättesaamist terminalist, ootab saadetis 48 tundi (tööpäevades) ja sellele saab järele tulla esmaspäevast reedeni kell 11:00 kuni 16:00.

### Mis on GEODIS Polandi klienditeeninduse telefoninumber ja kuidas kahjust teatada?

Helista Dział Obsługi Klienta numbril +48 22 460 26 26. Nähtava kahjustuse korral allkirjasta koos juhiga kahjuakt („protokół szkody“); varjatud kahjustusest teata 7 päeva jooksul kättesaamisest ja veebitellimuste puhul võta ühendust poega (tellija esitab kirjaliku nõude 14 päeva jooksul kättesaamisest kahjustuse korral või 21 päeva jooksul plaanitud tarnepäevast hilinemise või kadumise korral).

:::sources
- [GEODIS Poland: Strefa Klienta, shipment tracking](https://strefaklienta.pekaes.geodis.pl/en/) – otsinguväli ja nupp (loetud 14. novembril 2026), vastus tundmatu numbri puhul, nõude- ja kahjuakti blanketid
- [GEODIS Poland: Strefa Klienta, Śledzenie przesyłek](https://strefaklienta.pekaes.geodis.pl/pl/) – klienditeeninduse number, üldtingimused
- [GEODIS Road Network: Ogólny Regulamin Świadczenia Usług, from 4 November 2024](https://strefaklienta.pekaes.geodis.pl/pl/?file=files/pekaes/Dla%20Klienta%20-%20nowe%20www/GEODIS_SK/GEODIS%20RN_Ogolny%20Regulamin%20Swiadczenia%20Uslug_od%2004.11.2024.pdf) – tellija, katsed, alused era-aadressidele, teavitamine, mahalaadimine, sissetoomine, terminalist kättesaamine, lunamaks, allkirjastamine, tarneajad, nõuded
- [GEODIS Road Network: Formularz zgłoszenia reklamacji](https://strefaklienta.pekaes.geodis.pl/pl/?file=files/pekaes/Dla%20Klienta%20-%20nowe%20www/GEODIS_SK/GRN%20Formularz%20zgloszenia%20reklamacji.pdf) – nõuete aadress, kahjuakt ei ole nõue
- [GEODIS: Śledź swoją przesyłkę](https://geodis.com/pl-pl/sledz-swoja-przesylke) – kus number on, lennu-, mere- ja viimase miili saadetised lehel geodis.com, maanteevedu oma jälgimislehel, mittetöötav number
- [GEODIS: Twój obszar roboczy](https://geodis.com/pl-pl/twoj-obszar-roboczy) – Strefa Klienta kui GEODIS-e jälgimine
- [GEODIS: Transport palet i paczek](https://geodis.com/pl-pl/uslugi-transportowe/transport-palet-i-paczek) – ainult ettevõtetele, transiidiajad
- [GEODIS: Skontaktuj się z nami](https://geodis.com/pl-pl/skontaktuj-sie-z-nami) – kontaktivorm, 42 asukohta
- [GEODIS: Historia](https://geodis.com/pl-pl/historia) – PEKAES-i ost 2021. aastal, SNCF
- [UOKiK: Odpowiedzialność za przesyłkę](https://prawakonsumenta.uokik.gov.pl/prawa-ogolne/odpowiedzialnosc-sprzedawcy-za-przesylke/) – müüja vastutus kuni tarneni
- [UOKiK: Wydanie towaru](https://prawakonsumenta.uokik.gov.pl/prawa-ogolne/wydanie-towaru/) – 30 päeva, lisatähtaeg, taganemine
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numbri vorm, lingid Strefa Klientasse, staatuste sõnastused, ringilt terminali naasmine, GEODIS France'i numbrid, mida Peek loeb
:::
