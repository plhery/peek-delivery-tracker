---
title: Cainiao jälgimine: numbrid, staatused ja kontaktid
description: Jälgi AliExpressi Cainiao pakki: millised numbrid on Cainiao omad, mida iga staatus tähendab, kus ootab välja võtmata pakk ja kelle poole pöörduda.
slug: cainiao-paki-jalgimine
published: 2026-10-11
updated: 2026-11-17
---

Cainiao on Alibaba logistikakontsern: see saadab välismaale selliste platvormide nagu AliExpress müüjate pakke ning selle jälgimissait [global.cainiao.com](https://global.cainiao.com/) jälgib ainult Cainiao ja AliExpressi pakke. Sisesta number sinna või ülalolevasse kasti. AliExpressis asub number jaotises My Orders: leia tellimus ja klõpsa Tracking.

## Cainiao jälgimisnumber: kuidas see välja näeb

Ükski Cainiao leht ei anna LP, CNG, DOFR ega CNFR kujusid. Sait võtab vastu ainult tähti ja numbreid ning selle enda näide on postisaadetise number: kaks tähte, üheksa numbrit ja seejärel HK. Kujud väljamõeldud numbritega:

| Number | Kelle oma see on |
| --- | --- |
| `LP12345678901234` | LP ja 14 numbrit: tõenäoliselt Cainiao, kuigi mitte kindlasti. |
| `CNG12345678900000` | CNG ja 14 numbrit: Cainiao. |
| `DOFR1234567890123HD` | DOFR või CNFR, 13 numbrit ja seejärel HD: Cainiao. |
| `RR000000005CN` | [Postisaadetise number](guide:tracking-number-formats): Cainiao sait jälgib seda kuju, kuid samamoodi teeb seda post, siin [China Post](carrier:china-post). |
| `YT1234567890123456` | Mitte Cainiao, vaid [YunExpress](carrier:yunexpress). |

Cainiao jälgimine vastab ka teistele kujudele, nagu AP ja 14 numbrit. Ükski Cainiao leht ei ütle, kus number väljaspool AliExpressi ilmub, ja ükski ei maini saajatele saadetavaid SMS-e: vaata [kuidas leida oma jälgimisnumber](guide:find-tracking-number). Kui sait ei näita jälgimist, palub Cainiao kontrollida, kas tegu on ikka Cainiao või AliExpressi numbriga.

## Cainiao jälgimisstaatused: mida need tähendavad

Peamised read järjekorras, nagu pakk neid kohtab:

| Cainiao ütleb | Mida see sinu jaoks tähendab |
| --- | --- |
| `Shipment information received by warehouse electronically` | Müüja ladu on saanud tellimuse andmed. |
| `Warehouse packaging complete` | Müüja ladu on tellimuse pakkinud; ühelgi vedajal seda veel pole. |
| `Received by logistics company` | Esimene vedaja skaneering. |
| `Export customs clearance complete` | Eksporditollivormistus on valmis; pakk on teel. |
| `Departed from departure country/region` | Lahkub lähteriigist. |
| `Import customs clearance started` | Sinu riigi tollis ([mis seal toimub](guide:customs)). |
| `Received by local delivery company` | Üle antud vedajale, kes selle kohale toimetab, mitte sinule. |
| `Out for delivery` | Kohaletoimetamisel: viimane etapp. |
| `Delivery attempt unsuccessful.Unable to deliver to mailbox` | Katse ebaõnnestus; põhjus järgneb esimesele lausele. |
| `Arrived at pick-up point. Package available for collection.` | Ootab sind väljastuspunktis. |
| `Package delivered` | Sulle kohale toimetatud või oled selle välja võtnud. |

`Carrier update` on Cainiao teade: pakk on transiidis. `Accepted for transportation by postal service` on pärast üleandmist paki üle võttev postipartner, mitte esimene skaneering; `Delivery Carrier Accepted` tähendab, et see on kohaliku vedaja käes. Väljastuspunkti rea allkirjastab väljastuspunkt, mitte sina; `Package delivered` järgneb siis, kui selle välja võtad. `Processing delay at sorting center` on viivitus, mitte rike. `Delivery failed` lõpetab tarne pärast katseid. `Shipment cancelled` tähendab, et müüja pealekorjetellimus suleti enne pealekorjet: saadetis on tühistatud ja seda ei toimetata kohale ning Peek näitab „Needs attention“. Kohaliku vedaja enda staatuste kohta vaata [mida jälgimisstaatused tähendavad](guide:tracking-statuses).

## Nurjunud Cainiao tarnekatse, väljastuspunktid ja pakiautomaadid

Cainiao ütleb, et tarnib kohalikult üheksas riigis ja piirkonnas neid nimetamata, ning mujal nimetab Hispaania, Prantsusmaa ja Poola, kus tal on oma pakiautomaadid. Ühendkuningriigi, Iirimaa ja USA kohta ei nimeta ükski Cainiao leht kohalikku vedajat ega anna tarnekatsete reegleid. Pärast üleandmist näitab jälgimislehe nupp „View Contact Information“ kohaliku vedaja andmeid, kui need Cainiaol olemas on.

Cainiao `Tracking notice` ütleb, et säästutarne „ei sisalda jälgimist pärast seda, kui pakk on üle antud sihtriigi või -piirkonna vedajale.“ Selle vedaja nime küsi müüjalt või vaata [kes tavaliselt Hiinast tulevaid pakke tarnib](guide:tracking-from-china) sinu riigis.

Cainiao `Undelivered` katab olukorra, kus kedagi polnud kodus, kuller ei leidnud aadressi või tarne lükati sinu palvel edasi; see soovitab paluda vedajalt uut tarnet või pakk välja võtta. `Awaiting Collection` ja `First Notification to recipient` tähendavad samuti, et pakk ootab sind. Võta see kohe välja, soovitab Cainiao, „muidu võidakse see saatjale tagasi saata.“

Hispaanias, kus Cainiaol on oma võrgustik ja ta annab [Ecoscooting](carrier:ecoscooting)u kontaktid enda omadena, ütleb Ecoscootingu KKK, et proovib uuesti 3 tööpäeva jooksul pärast nurjunud katset ja hoiab pakke oma väljastuspunktides või pakiautomaatides 14 päeva, saates PIN-koodi e-postiga või SMS-iga.

## Cainiao jälgimine ei uuene või pakk on kadunud

**Jälgimist pole veel.** Cainiao KKK ütleb, et jälgimine ilmub tavaliselt 11 päeva jooksul pärast saatmist; kui 12 päeva pärast pole midagi muutunud, võid müüjaga ühendust võtta. `Not Found` võib tähendada ka valet numbrit või seda, et vedaja pole pakki veel sisestanud.

**Jäi pärast sinu riiki jõudmist seisma.** Cainiao KKK ütleb, et sihtriik ei ole tavaliselt uuendusi saatnud, ja soovitab küsida kohalikust postkontorist. Vale aadress või telefoninumber võib seda samuti kinni hoida; tollis käsib Cainiao saajatel tolliga ühendust võtta. Pikkade pauside kohta vaata [miks jälgimine enam ei uuene](guide:tracking-not-updating).

**Väga hilinenud või kadunud.** Cainiao palub oodata hiliseima lubatud tarnekuupäevani. Pärast seda mine AliExpressi tellimuse puhul jaotisesse Customer Service (jaotises Help) või Disputes&Reports AliExpressis. Ühtegi Cainiao nõudevormi saajatele ei leitud: tagasimaksed käivad AliExpressi või müüja kaudu.

**Kohale toimetatud, kuid pakki pole.** Cainiao soovitab võtta ühendust saatja või vedajaga. AliExpressi pakkide puhul võib selle leht küsida „Did you receive it?“ ja linkida Help Centerisse. Rohkem lehel [kohale toimetatud, kuid kätte saamata](guide:delivered-not-received).

**Tagastatud.** `Unclaimed` ja `Storage term expired` tähendavad, et keegi ei võtnud seda õigel ajal välja, `Unsuccessful delivery` ebaselget aadressi või telefoninumbrit. Küsi müüjalt, mis edasi saab.

## Cainiao klienditugi ja kontaktnumber

Seisuga 9. oktoober 2026 ei sisalda Cainiao ingliskeelne kontaktileht ühtegi telefoninumbrit. See annab:

- **E-post**: cainiaoglobalcs@service.cainiao.com nime all „Customer Service“, täpsustamata, keda see teenindab.
- **AliExpressi tellimused**: link AliExpressi klienditoele, mille Help Center pakub „Online Service“ teenust märkega 24/7.

Hiinakeelse saidi numbrid teenindavad Hiinat ja kaupmehi. Alusta müüjast või AliExpressist, seejärel jälgimises näidatud vedajast.

Hispaanias loetleb Ecoscootingu KKK numbrid +34 912 15 93 69, tasuta liini +34 800 00 03 69 ja customersupport@ecoscooting.com (tööpäeviti 9:00–18:00, nädalavahetustel 9:00–13:00); Cainiao España kaupmehesait annab esimese numbri, e-posti ja samad kellaajad. Portugalis annab Ecoscooting numbri +351 300 609 006.

## Jälgi Cainiao pakki Peekiga

[Peek](/) näitab neid pakke nimena „AliExpress / Cainiao“. See tunneb kohe ära DOFR-, CNFR-, CNG-, AP- ja CNBR-numbrid; LP-numbrite ja muude Cainiao viidete nagu CNUSUP või CNMEX puhul küsib ta Cainiaolt tõenäoliste vedajate seas. Üksinda sisestatud postisaadetiste numbrid lähevad postile, välja arvatud need, mis lõpevad TY, MI, XX või GO, mille puhul küsib ta ka Cainiaolt. Teiste postisaadetiste numbrite puhul kleebi global.cainiao.com link parameetriga `mailNoList=`, mis jõuab Cainiaoni numbrist olenemata. See ei tunne ära track.cainiao.com ega AliExpressi tellimuste linke.

AliExpress annab sulle vahel kohaletoimetava vedaja enda numbri, näiteks SDA numbri Itaaliasse mineva paki puhul, samal ajal kui pakk on veel Cainiao käes. Mõne sellise kuju puhul küsib Peek selle vedaja kõrval ka Cainiaolt. Kui mõlemad seda tunnevad, jääb pakk nime AliExpress / Cainiao alla ja tarniva vedaja skaneeringud lisanduvad ajalukku kohe, kui too pakist teatab.

Kuni hoiad pakki lahti või selle tarnepäeval sisselülitatud teavitustega, kontrollib see kuni iga 30 minuti järel, isegi kui pakk on kohaletoimetamisel (tund pärast nurjunud kontrolli); muul ajal kord tunnis. Käsitsi värskendamine ootab sama kaua. See märgib iga skaneeringu kaardile ja saab sind teavitada igast skaneeringust, ainult olulistest sammudest või „Delivery only“. Kui tarne võtab üle teine vedaja, järgib Peek pakki tarniva vedaja tempot. Pärast kahte uudisteta päeva (12 tundi, kuni pakk näitab veel „Label created“ või „Received by carrier“) kontrollib Peek kord tunnis ja pärast seitset uudisteta päeva staatuses „Label created“ iga 6 tunni järel. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. See näitab staatust, ajalugu, skaneeringu kohta kui Cainiao selle annab, oodatavat tarnet päevade vahemikuna kui see on antud, tarneaega ja kohaliku vedaja numbrit kui Cainiao selle avaldab. See ei saa sinu eest Cainiaoga ühendust võtta ega nõuet esitada.

## Küsimused Cainiao jälgimise kohta

### Kus on minu Cainiao pakk?

Uusim jälgimisrida näitab selle etappi ja linna ainult siis, kui skaneering selle nimetab. Pärast rida `Received by local delivery company` on see sinu riigi vedaja käes; kui säästujälgimine seal peatub, küsi müüjalt, millise vedaja käes.

### Kas Cainiao on usaldusväärne?

Cainiao on Alibaba logistikakontsern, mis asutati 2013. aastal ja asub Hangzhous Hiinas. AliExpress suunab oma ostjad Cainiao jälgimissaidile.

### Kui kaua võtab Cainiao tarne aega?

See sõltub tarnevalikust. Cainiao lubadused müüjatele, mitte sinu tellimuse kuupäev: Premium võtab 5 kuni 10 kalendripäeva suure nõudlusega riikidesse nagu Hispaania, Holland, Ühendkuningriik ja Belgia; Standard 10 kuni 18 päeva võtmeriikidesse (kiireimal juhul 7 pärast pealekorjet Ühendkuningriiki, Prantsusmaale või Saksamaale); Economy 20 kuni 45.

### Kui kaua Cainiao pakke hoiab?

Cainiao ei anna päevade arvu ja soovitab paki kohe välja võtta. Hispaanias annab Ecoscootingu KKK oma väljastuspunktides ja pakiautomaatides 14 päeva.

:::sources
- [Cainiao: Global Express Tracking](https://global.cainiao.com/) – ainult Cainiao ja AliExpress, näidisnumber
- [Cainiao: Guidance](https://global.cainiao.com/helpDoc.htm?slug=ofzig4) – tähed ja numbrid
- [Cainiao: Logistics Status Explanation](https://global.cainiao.com/helpDoc.htm?slug=phdx0i) – staatused, järeletulemise tähtaeg
- [Cainiao: FAQ](https://global.cainiao.com/helpDoc.htm?slug=bp5fbp) – hilinemised, toll, tagastused, vaidlused
- [Cainiao: tracking page language file](https://lang.alicdn.com/mcms/global-track/0.0.10/global-track.json) – säästutarne teade, kontaktinupp
- [Cainiao: About Cainiao](https://www.cainiao.com/en/about-us-brief-introduction.html) – Alibaba, 2013, üheksa riiki
- [Cainiao: Overseas Local](https://www.cainiao.com/en/global-local-capabilities.html) – Hispaania, Prantsusmaa, Poola, pakiautomaadid
- [Cainiao: Cross-border Express Delivery](https://www.cainiao.com/en/global-express.html) – tarneajad
- [Cainiao: Contact Cainiao](https://www.cainiao.com/en/about-us-contact-us.html) – e-post, AliExpressi link
- [Cainiao: 联系我们](https://www.cainiao.com/about-us-contact-us.html) – hiina numbrid
- [Cainiao España: Sobre Cainiao](https://es.cainiao.com/about-us.html) – oma võrgustik Hispaanias, kontakt
- [Ecoscooting: Delivery](https://ecoscooting.com/) – Hispaania ja Portugali liinid, 3 päeva, 14 päeva
- [AliExpress: How to track my package?](https://service.aliexpress.com/page/knowledge?pageId=82&knowledge=1060063468&language=en) – My Orders, Online Service
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mida Peek näitab, `Shipment cancelled` suletud pealekorjetellimuse puhul
:::
