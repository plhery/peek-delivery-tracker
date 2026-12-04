---
title: XYL-Ships paki jälgimine: NUDE ja XLWL numbrid ning olekud
description: Jälgi XYL-Ships (FXYL) pakki Hiinast: NUDE ja XLWL numbrite kujud, transiidi- ja tarneolekute tähendus, vaiksed pausid ja kellelt küsida.
slug: xyl-ships-paki-jalgimine
published: 2026-12-01
updated: 2026-12-01
---

XYL-Ships (XYL-ships International Logistics, tuntud ka kui FXYL) on Hiina piiriülese logistika pakkuja, kellel on Hiina Tsiviillennundusameti (CAAC) ja IATA tunnustatud lennukauba müügiagendi kvalifikatsioonid. Kommertslennu-, mere-, raudtee- ja maanteevedude kõrval toimetab see Hiinast rahvusvahelistesse sihtkohtadesse piiriüleseid üksikuid e-kaubanduse väikepakke ning annab need lõplikuks kättetoimetamiseks üle kohalikele posti- või kullerpartneritele. Pakki saad otsida valiku „Track Order“ kaudu lehel [xylships.com](https://xylships.com/) või kleepides oma jälgimisnumbri ülalolevasse kasti.

## XYL-Ships jälgimisnumbrid: NUDE ja XLWL vormingud

Kontrolli jälgimisnumbrit e-poe saatmiskirjast või tellimuste ajaloo lehelt. XYL-Ships väikepakkidel on tavaliselt 16- või 17-kohaline tähtedest ja numbritest koosnev kood, mis algab tunnusega `NUDE`, `XLWL` või `FXLP` ja lõpeb tunnusega `EX`, `EXP` või `DH`:

| Vorming (väljamõeldud) | Mis see on |
| --- | --- |
| `NUDE4829173640EX` | `NUDE`, 10 numbrit ja `EX`. |
| `XLWL4829173640EX` | `XLWL`, 10 numbrit ja `EX`. |
| `XLWL4829173640EXP` | `XLWL`, 10 numbrit ja `EXP`. |
| `FXLP4829173640DH` | `FXLP`, 10 numbrit ja `DH`. |

Kuna need koodid on omased XYL-Shipsile, ei kattu need riiklike postivöötkoodidega. Kui pood andis sulle selle asemel rahvusvahelise S10 postisaadetise numbri (kaks tähte, üheksa numbrit ja kaks riigitähte, näiteks `CN`) või mõne muu kulleri koodi, vaata [jälgimisnumbrite vorminguid](guide:tracking-number-formats), et näha, millisele vedajale see kuulub.

## Mida XYL-Ships jälgimisolekud tähendavad

XYL-Ships avaldab oma jälgimissündmused inglise keeles, jälgides pakki Hiina lähtesorteerimisest läbi põhiveo sihtriigi kohaliku jaotuspartnerini:

| XYL-Ships ütleb | Mida see sinu jaoks tähendab | Peek näitab |
| --- | --- | --- |
| `Shipment inbound in sorting center` | XYL-Ships võttis paki vastu ja skaneeris selle oma lähtesorteerimiskeskuses. | „In transit“ |
| `Departed from sorting center`, `Arrived at sorting warehouse`, `Leaving warehouse` | Liigub läbi lähteriigi sorteerimisladude enne põhiveole üleandmist. | „In transit“ |
| `Hand over to transportation company`, `Departed from origin transportation center`, `Arrived at destination transportation center` | Üle antud rahvusvahelisele põhiveo vedajale, lahkus Hiinast ja saabus sihtriigi vastuvõtukeskusesse. | „In transit“ |
| `Package in transit. Flight containing package has departed.`, `Package in transit. Flight containing package has arrived.` | Pakki vedav lend väljus ja seejärel maandus, enne tolli. | „In transit“ |
| `Arrival at the entry customs checkpoint`, `Initiated customs clearance at destination country.` | Sihtriigi piiritollis, kus imporditollivormistus on käimas. | „At customs“ |
| `Detained by customs officials`, `The package is currently under inspection at locally ,awaiting release` | Toll peab pakki kinni või kontrollib seda ega ole seda veel vabastanud (esimene rida kordub iga päev, kui pakk on kinni peetud). | „At customs“ |
| `Customs clearance delayed: … in duties pending payment` | Toll peab pakki kinni, kuni real nimetatud tollimaksud (summa ja selle valuuta) on tasutud. | „At customs“ |
| `Arriving at the local sorting warehouse` | Sihtriigi sorteerimislaos pärast imporditollivormistust. | „In transit“ |
| `Released and the package is being transferred`, `Package is being transferred locally` | Lubatud sihtriiki ja liigub kohalikku riigisisesesse ülekandesse. | „In transit“ |
| `Transfer again, send to the transportation partner department`, `Arrival at transportation partner department, waiting for processing`, `Leaving transportation partner department, sent to the transit hub` | Üle antud kohaliku tarnepartneri töötlusosakonnale ja saadetud selle transiidisõlme. | „In transit“ |
| `Arriving at the transit hub, waiting for distribution`, `Leave the transit hub, transport to the destination city`, `Arriving at the destination city, about to distribute to the post office` | Sorteeritud piirkondlikus transiidisõlmes ja transporditud sinu sihtlinna kohalikuks üleandmiseks. | „In transit“ |
| `The courier has received this parcel for delivery and will set a delivery time shortly` | Kohalik tarnekuller on paki kätte saanud, kuid kättetoimetamisring ei ole veel alanud. | „In transit“ |
| `Parcel currently being delivered` | Täna kohaliku kulleri kättetoimetamisringil. | „Out for delivery“ |
| `Delivered` | Registreeritud sinu sihtkohas kohale toimetatuna. | „Delivered“ |

Pane tähele kahte teekonna lõpuosas olevat rida, mida on lihtne valesti mõista. `Arriving at the destination city, about to distribute to the post office` tähendab, et pakk antakse üle kohalikku posti- või partnervõrku, mitte et see ootaks sind postkontori letis järele tulemiseks. Samamoodi jääb `The courier has received this parcel for delivery and will set a delivery time shortly` endiselt olekusse „In transit“, sest kättetoimetamisring ei ole veel alanud — selle päeva saabumise ootamiseks oota olekut `Parcel currently being delivered`.

## Kuidas XYL-Ships piiriülene tarne toimib

Lehel [xylships.com](https://xylships.com/) tutvustab XYL-Ships kommertslennukaubavedu (sealhulgas riigisisest 6-tunnist ja 12-tunnist esmaklassilist lennuvedu ning FBA uksest ukseni konsolideerimist), merekonteinerite konsolideerimist, raudtee- ja maanteevedusid ning piiriülest üksikute e-kaubanduse väikepakkide käitlemist — tuues esile üksikute väikepakkide kliendijuhtumi, kus 99% täideti 20 päeva jooksul.

**Kohalik viimase miili tarne.** Nagu XYL-Ships enda jälgimisread näitavad, antakse pakk sihtriiki jõudmisel üle kohalikule transpordipartnerile või postiasutusele lõplikuks kättetoimetamiseks.

**Tarnetingimused ja puuduvad üksikasjad.** `xylships.com` ei avalda saajale tehtavate kättetoimetamiskatsete arvu, pakiautomaadi reegleid, hoiutähtaegu, transiidigarantiisid ega kahjunõuete tähtaegu. Kui pakk jõuab sinu riiki, sõltuvad tegelikud uksel üleandmise reeglid (naabrile jätmine, kindlasse kohta jätmine või teatisega hoiupäevad) sellest kohalikust posti- või kullerpartnerist, kes tarne lõpule viib.

**Imporditollimaksud ja toll.** Kuna XYL-Ships saadetised pärinevad Hiinast, kehtivad EL-i, Ühendkuningriiki, USA-sse või teistesse piirkondadesse sisenevatele pakkidele sinu riigi impordikäibemaksu ja tollireeglid. EL-i sisenevate saadetiste puhul pea meeles, et kuni €150 väärtusega pakkidele kehtib €3 tollimaks iga kaubaliigi kohta ning €2 EL-i käitlustasu iga kaubaliigi kohta olenemata väärtusest. Vaata [tollis kinni peetud pakid](guide:customs), kuidas sihtriigi tollikontrollid tarnet mõjutavad.

## XYL-Ships pakk on kinni jäänud, vaikne või kätte saamata

Kui ostsid kauba veebipoest, mis saatis selle XYL-Shipsiga, on müüja sinu lepingupartner ja peamine kontakt viivituste, tagasimaksete või asendustellimuste korral.

**Pikk vaikus transiidi ajal.** Mitmepäevased pausid on tavalised olekute `Departed from origin transportation center` ja `Arrived at destination transportation center` vahel, kui pakid ootavad lende, tollivormistust ja sihtriigi saabumisskaneeringuid. Vaata [miks jälgimine enam ei uuene](guide:tracking-not-updating).

**Peekis puudub kohalik jälgimisnumber.** Peek jälgib pakki kohaliku partneri kaudu sinu `NUDE` või `XLWL` numbri alusel ega näita eraldi kohalikku viitenumbrit. Kui tarne ebaõnnestub ja vajad kohaliku partneri nime või numbrit, küsi seda müüjalt.

**Märgitud `Delivered`, aga kusagilt ei leia.** Kontrolli esmalt postkasti, veranda ala, hoone vastuvõttu ja naabreid. Kui pakki ikka välja ei ilmu, teata sellest kohe müüjale ja küsi üleandmistõendit. Vaata [kohale toimetatud, aga kätte saamata](guide:delivered-not-received).

**Kahjustatud, kadunud või tagastatud.** Hoia alles fotod kahjustatud pakendist ja võta kohe poega ühendust või ava makseteenuse või turuplatsi ostjakaitse vaidlus enne tellimuse tähtaja lõppu. Vaata [kahjustatud pakk](guide:damaged-parcel), [kadunud pakk](guide:lost-parcel) ja [saatjale tagastatud](guide:returned-to-sender).

## Ühenduse võtmine XYL-Shipsiga (ja miks küsida esmalt müüjalt)

`xylships.com` on ettevõtetele suunatud ekspedeerimissait, kus on minimaalsed tarbijatoe andmed:

- **E-post:** `fzxyl9527@163.com` (ainus kontakt, mis on kirjas [xylships.com](https://xylships.com/) jaluses).
- **Telefon, tänavaadress ja kahjunõuete portaal:** lehel `xylships.com` avaldamata.

Kuna XYL-Ships teeb koostööd äriklientidest saatjatega, mitte üksikute jaesaajatega, võta kadunud pakkide, aadressivigade või tagasimaksete puhul esmalt ühendust veebipoe või turuplatsiga — kauplejal on otsene ligipääs oma veokontole ja ostjakaitse protsessidele.

> Suhtu kahtlusega ootamatutesse SMS-idesse või e-kirjadesse, mis paluvad sul klõpsata makselingil, et XYL-Ships pakk „avada“ või „ümber ajastada“. Kinnita kõik tõelised tollimaksed otse oma riigi postiteenistuses või tolliametis, mitte kunagi kontrollimata tekstisõnumi kaudu. Vaata [tarnepettuse SMS-id](guide:delivery-scam-texts).

## Jälgi XYL-Ships pakki Peekiga

[Peek](/) tunneb `NUDE` (`NUDE` + 10 numbrit + `EX`), `XLWL` (`XLWL` + 10 numbrit + `EX` või `EXP`) ja `FXLP` (`FXLP` + 10 numbrit + `DH`) jälgimisnumbrid automaatselt ja suure kindlusega ära XYL-Shipsina. Kuna XYL-Ships ei kasuta Peekis vedajapõhiseid jälgimis-URL-e, kleebi lingi asemel jälgimisnumber ise; kui pead kunagi vedaja käsitsi valima, puuduta lisamisel „Change“ või paki ekraanil „Change carrier“ ja vali XYL-Ships (otsing „FXYL“ leiab selle samuti).

Peek loeb XYL-Ships JSON-jälgimisvoogu otse ning näitab etappi („In transit“, „At customs“, „Out for delivery“ või „Delivered“), XYL-Ships ingliskeelseid skaneerimiskirjeldusi, skaneerimise asukohta, kui voog selle sisaldab, ja selgete ajavööndinihetega ajatempleid (kuvatakse sinu seadme ajavööndis). Peek jätab välja saatja aadressi ja sisemised kliendiviited. See ei näita eeldatavat kuupäeva, kaalu, kohaliku vedaja numbrit ega kättetoimetamisfotot. Kuni pakk on teel, võib marsruut sinu kaardil lõppeda saaja linnas; jagatud linkidel seda ei näidata.

Kui pakk on sul Peekis avatud või selle tarnepäeval sisselülitatud teavitustega, kontrollib Peek kuni iga 10 minuti järel; päeval, mil XYL-Ships näitab `Parcel currently being delivered`, iga 2 minuti järel alates kella 6.00-st XYL-Ships uusima skaneeringu kella järgi, seni kuni XYL-Ships enda jälgija vastab. Muul ajal kontrollib Peek kord tunnis. Pärast 12 tundi ainult olekuga „Label created“ või „Received by carrier“, või kahe päeva järel ilma uudisteta, kontrollib see kord tunnis olenemata sellest, kuidas sa seda jälgid, ja pärast seitset päeva olekus „Label created“ iga 6 tunni järel. Kui XYL-Ships jälgija ei vasta ja Peek jälgib pakki ainult jälgimisteenuste kaudu, kontrollib see kord tunnis, iga 3 tunni järel pärast vaikset päeva ning kuni iga 15 minuti järel päeval, mil pakk on kättetoimetamisel, kui sul on see avatud või teavitused on sisse lülitatud. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes.

Kui uusim skaneering on neli päeva vana ja pakk on endiselt olekus „Label created“, „Received by carrier“ või „In transit“, märgistab Peek selle vastava skaneeringu päevaga, näiteks „No tracking update since Mon 12 Oct“. Paki lehel on siis kirjas „Parcels often go quiet on long flights, at customs or over a weekend.“. Pärast kolme nädalat ilma uue skaneeringuta seisab seal „Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.“. Pakile, mis on endiselt olekus „Label created“, ei näidata kumbagi märkust: Peek kirjutab „The sender hasn’t handed it to XYL-Ships yet.“.

Saad valida teavituste eelseaded „Every scan“, „Important steps“ või „Delivery only“. Peek jälgib ainult sündmusi ega saa nimetada kohalikku vedajat ega võtta sinu eest XYL-Shipsiga ühendust.

## Küsimused XYL-Ships jälgimise kohta

### Mis on XYL-Ships (FXYL)?

XYL-Ships International Logistics on Hiina ekspediitor ja piiriülese e-kaubanduse vedaja, kellel on CAAC ja IATA lennuagendi kvalifikatsioonid. Kauplejad kasutavad seda väikepakkide Hiinast välja toimetamiseks enne nende üleandmist sinu riigi kohalikele vedajatele.

### Mida tähendavad `NUDE...EX` ja `XLWL...EX` jälgimisnumbrid?

Mõlemad eesliited on XYL-Ships jälgimisvormingud: `NUDE` või `XLWL`, millele järgneb 10 numbrit ja `EX` (või `EXP` mõnel `XLWL` pakil). Kleebi kogu kood Peeki või Track Order kasti lehel [xylships.com](https://xylships.com/).

### Miks ütleb minu XYL-Ships jälgimine `about to distribute to the post office`?

See tähendab, et pakk on jõudnud sinu sihtlinna ja antakse üle kohalikule posti- või tarnepartnerile viimase miili kättetoimetamiseks. Enne selleks päevaks tarne ootamist oota olekut `Parcel currently being delivered`.

### Kes toimetab XYL-Ships pakid minu riigis kohale?

XYL-Ships annab pakid pärast sihtriiki jõudmist üle kohalikule transpordipartnerile või postiteenistusele ja tema jälgimisread ei nimeta seda kohalikku vedajat; Peek teist jälgimisnumbrit ei näita. Kui tarne ebaõnnestub, küsi kohaliku vedaja andmeid müüjalt.

:::sources
- [XYL-Ships International Logistics](https://xylships.com/) – CAAC ja IATA lennukauba müügiagendi kvalifikatsioonid, lennu-, mere-, raudtee-, maantee- ja piiriülesed üksikute väikepakkide teenused, Track Order otsing ja kontakti e-post `fzxyl9527@163.com`
- [Universal Parcel Scraper: xyl-ships](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/xyl-ships) – `NUDE`, `XLWL` ja `FXLP` vormingute tuvastus, FXYL alias, JSON-jälgija integratsioon, ingliskeelsete olekute vastendamine, välja jäetud väljad ja värskendussagedus
:::
