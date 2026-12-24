---
title: CNE Express jälgimine: 3A5V numbrid, staatused ja kontakt
description: Jälgi Hiinast saadetud CNE Expressi (递一物流) pakki: 3A5V… vorming, Arrived at destination ja toll, kohalikud partnerid, tarneajad ja kontakt.
slug: cne-express-paki-jalgimine
published: 2026-12-05
updated: 2026-12-25
---

Jälgi Hiinast tulevat CNE Expressi (递一物流, CNE EXPRESS CO LTD, asutatud Shanghais 2003. aastal) pakki, kleepides selle `3A5V` + 9 numbri koodi ülalolevasse kasti või [CNE ingliskeelsesse jälgimisse](https://www.cne.com/en/track). CNE saadab piiriüleseid tellimusi eBay, Walmarti, TikToki, Temu ja SHEINi müüjate jaoks ning annab lõpptarne üle kohalikele partneritele nagu USPS, Royal Mail, DHL, La Poste, Evri, GLS või DPD — vaata CNE jälgimises `Shipment Information` alt `Last mile number` välja või lase Peekil tuvastatud üleandmisi automaatselt jälgida.

## CNE Expressi jälgimisnumber: kuidas see välja näeb

CNE ei avalda ametlikku numbrivormingut. Kuju, mille Peek tunneb ära CNE omana, väljamõeldud numbritega:

| Number | Mis see on |
| --- | --- |
| `3A5V482910573` | 3A5V ja 9 numbrit: CNE Expressi number. |
| `3A5V48291057` | Ainult 8 numbrit: ei vasta CNE kujule. Peek ei nimeta CNE-d ja kuju ei sobi ühelegi vedajale, seega otsib Peek numbrit pärast lisamist jälgimisteenustest. Kontrolli, kas üks number on puudu. |

Väiketähed, tühikud ja sidekriipsud ei ole Peekis olulised. CNE jälgimine võtab vastu mitu numbrit korraga, eraldatuna tühikute või komadega.

**Kust selle leiad.** Müüja saatmiskirjast või oma tellimuse lehelt. Kui sa seda ei leia, vaata [kuidas leida jälgimisnumber](guide:find-tracking-number) või juhendeid [Temu tellimuste](guide:temu-orders) ja [SHEINi tellimuste](guide:shein-orders) kohta.

**Muud numbrid.** `Shipment Information` all võib CNE jälgimine näidata ka müüja `Order number` koodi ja `Last mile number` numbrit: kohaletoimetava vedaja numbrit sinu pakile koos selle veebilehe ja telefoniga.

**CNE postipakid.** CNE müüb ka China Posti enda teenuseid, nagu International E-packet ja China Post Packet. China Posti kujuga numbri puhul vaata [China Post](carrier:china-post).

## CNE Expressi jälgimisstaatuste selgitus

CNE jälgimine paneb iga paki ridade kohale üldstaatuse. Inglise keeles, nagu CNE neid tähistab:

| CNE staatus | Mida see sulle tähendab | Peek näitab |
| --- | --- | --- |
| `Shipping` | Teel. | uusima rea staatust |
| `Customs inspection` | Tollis kinni (扣关 CNE hiinakeelsel lehel). | "At customs" |
| `Delivered` | Kohale toimetatud. | "Delivered" |
| `Invalid address`, `Lost`, `Exception`, `Destroyed` | Vale aadress, kadunud või hävitatud pakk või muu probleem. | "Needs attention" |
| `Returned` | Saadetud tagasi müüjale. | "Returned to sender" |
| `Not delivered` | CNE hiinakeelsel lehel on 未发送, „saatmata“: pakk ei ole veel teele läinud. | uusima rea staatust |

Ilmuda võivad ka `Time out` ja `Unknown`: nende puhul lähtub Peek sündmuste ridadest. Iga rida sisaldab aega, CNE sõnastust ja kohta. Ridadest, mida inimesed näevad, paki tavalises liikumisjärjekorras:

| CNE ütleb | Mida see sulle tähendab | Peek näitab |
| --- | --- | --- |
| `Parcel Infomation Received` | Müüja saatis paki andmed CNE-le (kirjaviga on CNE oma). Pakk ei ole veel CNE käes. | "Label created" |
| `Picked Up by Courier` | CNE korjas paki Hiinas müüja juurest peale. | "Received by carrier" |
| `Arrived at CNE Facility`, `Inbound scan`, `Shipment Processed`, `Shipment Loaded` | CNE keskuses: sisse skannitud, sorteeritud, peale laaditud. | "In transit" |
| `Departed CNE Facility`, `Departure Scan`, `Depart From Local Facility` | Lahkus keskusest. | "In transit" |
| `Arrived Export Airport`, `Released From Export Customs` | Lennujaamas Hiinas, seejärel läbi Mandri-Hiina eksporditolli. Mitte sinu riigi toll. | "In transit" |
| `Shipment Departed From Original Country` | Lend on Hiinast väljunud. | "In transit" |
| `Arrived At Transit Airport`, `Shipment Depart From Transit Airport` | Vahepeatus teel. | "In transit" |
| `Arrived at Import Airport`, `Arrived at destination` | Pakk maandus sinu riigis. Sorteerimine ja toll on veel ees: see ei ole sinu kohalikus kättetoimetamise jaoskonnas. | "In transit" |
| `The shipment is picked up by customs broker` | Tollimaakler võttis paki impordivormistuseks. | "At customs" |
| `Released From Import Customs`, `Pickup from airport` | Läbis imporditolli ja võeti seejärel lennujaamast peale. | "In transit" |
| `Handled by local carrier` | CNE andis selle üle sinu riigis kohaletoimetavale vedajale. Järgneb selle vedaja enda vastuvõtuskanneering. | "In transit" |
| `Arrived At The Delivery Company`, `Your shipment has arrived at sorting center`, `Your shipment is in process at sorting center`, `Parcel Unloaded From Container` | Kohaletoimetava vedaja juures või sellele eelnevas sorteerimiskeskuses. | "In transit" |
| `Your shipment has been processed at sorting center and ready for shipping`, `Your shipment has departed from the transit origin`, `Your shipment has arrived at the transit destination` | Sinu riigis sorteeritud ja saadetud edasi kohaletoimetava vedaja kohalikku jaama enne kättetoimetamisringi. See „transit“ on viimane etapp, mitte vahepeatus välismaal. | "In transit" |
| `On Board with Courier` | Kulleri kaubikus: kättetoimetamisel. | "Out for delivery" |
| `Your shipment delivery attempt failed [Recipient not at home]` | Kuller ei leidnud kedagi kodust. Kohaletoimetamist proovitakse uuesti. | "Delivery attempted", või "Needs attention" seni, kuni CNE staatus on `Exception` |
| `Sorting failed []` | Sorteerimine ebaõnnestus. Tühjad nurksulud on CNE omad. | "Needs attention" |
| `It was returned to customer's address by CNE` | CNE saatis paki tagasi müüjale, kes on tema klient. | "Returned to sender" |

Pärast üleandmist ilmuvad CNE ajaloos kohaletoimetava vedaja enda read, sageli lühikese sildina koos selgitusega. Peek loeb silti ning tundmatute sõnastuste korral staatust, mille CNE sellele reale annab. CNE jälgimine näitab kellaaegu ilma ajavööndita ja kõik ei põhine samal kellal (vt küsimusi allpool).

## Kes toimetab CNE Expressi pakid kohale

CNE peab oma liine Euroopasse, USAsse, Kanadasse, Austraaliasse, Brasiiliasse ja teistesse riikidesse ning valib välismaal kohaletoimetamiseks kohalikud partnerid. Partnerite lehel on globaalsete logistikapartnerite seas loetletud USPS, Royal Mail, Austrian Post, Correos, Poste Italiane, GLS, La Poste, DHL, Evri, DPD ja POST Luxembourg.

Peek loeb kolme koodi, mida CNE kasutab viimase miili partnerite tähistamiseks: DHL Saksamaal ([DHL Paket](carrier:dhl)), [Royal Mail](carrier:royal-mail) Ühendkuningriigis ja [USPS](carrier:usps) USAs. Kui CNE nimetab neist ühe ja annab selle vedaja enda numbri paki jaoks, näitab Peeki pakikaart seda (näiteks "Delivery with USPS") koos numbriga. Kuni sel vedajal on ainult eelinfo ilma oma skannimiseta, näitab kaart selle asemel "Announced to …, not received yet". Ilma selle numbrita Peek kohaletoimetavat vedajat ei nimeta: vedaja jälgib pakki oma numbri, mitte CNE numbri järgi. Muud koodid, näiteks US SPX, ei seo Peekis ühtegi vedajat.

CNE ei avalda reegleid tarnekatsete, teavituste ega väljastuspunktide kohta: need määrab kohaletoimetav vedaja. Vaata tema lehte, näiteks [Evri](carrier:evri), [La Poste / Colissimo](carrier:la-poste), [Correos](carrier:correos-spain), [Poste Italiane](carrier:poste-italiane), [Austrian Post](carrier:austrian-post) või [POST Luxembourg](carrier:post-luxembourg), ja [ebaõnnestunud tarne](guide:missed-delivery).

**Toll ELis.** Väljastpoolt ELi veebist ostetud kaupadele kehtib alates 1. juulist 2026 kuni 150 € väärtusega pakkide puhul 3 € tollimaks kaubaartikli kohta ja alates 1. novembrist 2026 2 € liidu käitlustasu kaubaartikli kohta väärtusest sõltumata. Kaubaartikkel on sama tariifse klassifikatsiooni, kirjelduse ja vajadusel päritoluga kaup. ELi käibemaksualal tuleb tasuda ka impordikäibemaks, kui seda ei võetud ostul IOSSi kaudu. CNE teatas oma müüjatele 22. oktoobril 2026, et ELi suundadel kogub ta neilt 2 € tasu ette alates 26. oktoobrist iga paki iga tariifikoodi eest lisaks 3 € tollimaksule, mida ta kogub samamoodi alates juulist, ning teeb tollivormistuse müüja deklareeritud andmete alusel. Teates ei räägita käibemaksust ega tasudest, mida kohaletoimetav vedaja võib sinult küsida. Mujal sõltuvad maksud sinu riigist: vaata [tollis kinni olevad pakid](guide:customs).

**Viivitused.** Marsruudiviivitustest, nagu streigid või halb ilm välismaal, teatab CNE oma hiinakeelsel uudistelehel (新闻公告).

## CNE Expressi pakk ei uuene, on kadunud või tagastatud

CNE kliendid on saatmise tellinud müüjad: hilinenud, kadunud, kahjustatud või tagastatud paki puhul pöördu esmalt müüja või kauplemisplatvormi poole.

**Veel mitte midagi.** Kui CNE jälgimine ei leia midagi, pole CNE-l veel selle numbri kohta kirjet: Peek näitab "Waiting for CNE Express" ja jätkab kontrollimist. Kui CNE ei tunne numbrit ka kahe päeva pärast ja ükski jälgimisteenus seda ei leia, annab Peek sellest teada ja lisab, et välismaalt saadetud pakk võib ilmuda alles mõne päeva pärast. `Not delivered` tähendab, et pakki pole veel teele pandud (未发送 CNE hiinakeelsel lehel); Peek näitab siis uusima rea staatust, näiteks "Label created" rea `Parcel Infomation Received` puhul. Kui mõne päeva jooksul midagi ei muutu, kontrolli numbrit müüjalt.

**Päevi ilma uuenduseta.** Kui veel teel oleval pakil ei ole neli päeva uut rida, märgib Peek selle viimase rea kuupäevaga ("No tracking update since Mon 12 Oct") ja tuletab meelde, et pakid jäävad pikkadel lendudel, tollis või nädalavahetusel sageli vaikseks; pärast kolme nädalat uudisteta soovitab küsida müüjalt. Seni kuni Peek jälgib pakki CNE lehel, lisab märkus lingi "Get help from CNE Express" CNE kontaktilehele. Pakk, mis näitab endiselt "Label created", ei saa märkust ega linki: Peek ütleb "The sender hasn’t handed it to CNE Express yet." Vaata [miks jälgimine enam ei uuene](guide:tracking-not-updating) ja [Hiinast tulevate pakkide jälgimine](guide:tracking-from-china).

**Tollis.** `Customs inspection` (扣关, tollis kinni) või `The shipment is picked up by customs broker` tähendab, et pakk on tollis. CNE vormistab selle müüja deklareeritud andmete põhjal, nii et küsi esmalt müüjalt, kui see sinna püsima jääb.

**Kadunud, hävitatud, vale aadress või tagastatud.** Staatuste `Lost`, `Destroyed` või `Invalid address` korral teavita kohe müüjat ja palu raha tagasi või uut pakki: müüja tellis CNE ja CNE suhtleb temaga. `Returned` või `It was returned to customer's address by CNE` tähendab, et pakk läks tagasi müüjale: palu poel see uuesti saata või raha tagastada. Vaata [kadunud pakid](guide:lost-parcel) ja [tagastatud saatjale](guide:returned-to-sender).

**Kohale toimetatud, aga pakki pole.** CNE jälgimises sisaldab `View POD` rida kättetoimetamise tõendit, näiteks fotot: selle näitamiseks küsib CNE saaja nime või postiindeksit. Vaata üle kohad, kuhu see võidi jätta, küsi naabritelt ja teavita seejärel müüjat. Vaata [kohale toimetatud, kuid kätte saamata](guide:delivered-not-received).

## CNE Expressi klienditeenindus ja kontakt

CNE [kontaktilehel](https://www.cne.com/en/about/contact):

- **Infoliin**: 400-021-5600, Hiina teenindusnumber, mida CNE nimetab National Service Hotline.
- **Shanghai peakontor**: +86 21-5109 6677, 15/F, Block G, Lane 1777, Hualong Road, Qingpu District, Shanghai.
- **Lahtiolekuajad**: 08:30 kuni 18:00, esmaspäevast pühapäevani. CNE ei nimeta ajavööndit; sorteerimiskeskused töötavad ööpäevaringselt.
- **Veebivorm**: nõustamisvorm samal lehel. Vali tüübiks `Complaint` ning sisesta telefon, e-post, nimi, jälgimisnumber ja sõnum.

CNE ei avalda klienditeeninduse e-posti aadressi; tema teised kontorid üle Hiina teenindavad müüjaid. Tellimuse asjus küsi esmalt müüjalt: CNE tellis tema, mitte sina.

## Jälgi CNE Expressi pakki Peekiga

[Peek](/) tunneb CNE Expressi kohe 3A5V-numbri järgi ära ("Detected carrier"). cne.com jälgimislink parameetriga `?no=` liigitab paki CNE Expressi alla sõltumata numbrivormingust; kui lingis on mitu numbrit, võtab Peek esimese. Kleebi julgelt ka muu CNE number: Peek jälgib enam kui 5 500 vedajat. Kui numbri kuju sobib mitmele vedajale, näitab Peek kontrollimise ajal "Checking tracking services…"; kui ei sobi ühelegi, otsib ta numbrit pärast lisamist. Kui Peek ei nimeta CNE-d, puuduta "Change" ja vali CNE Express jaotisest "All carriers" (otsing CNE või 递一物流 leiab selle samuti) või kasuta juba lisatud pakil valikut "Change carrier".

Peek loeb CNE enda jälgimist: staatust, iga rida koos kohaga, sihtriiki ja kohaletoimetavat vedajat, kui CNE nimetab ühe ülalmainitud kolmest koos tema numbriga. Sündmust `Arrived at destination` ja CNE rida kohalikule vedajale üleandmisest loeb ta Pekingi ajas, ülejäänud ridade kellaaja tuletab koha või teekonnaetapi järgi ning näitab kõiki aegu sinu seadme ajavööndis. Müüja tellimuse number, kohaletoimetava vedaja veebileht ja telefon ning CNE kättetoimetamise tõend jäävad välja. CNE ei anna eeldatavat tarnekuupäeva ega kaalu.

Kui CNE nimetab kohaletoimetava vedaja ja annab tema numbri, küsib Peek ka sellelt vedajalt: ühelt ülalmainitud kolmest, sinu riigi postilt postisaadetise numbri puhul (kaks tähte, üheksa numbrit, kaks tähte) või ainsalt vedajalt, millele selle numbri kuju viitab. Niipea kui too vedaja näitab vähemalt sama värsket skannimist kui CNE uusim, jälgib Peek pakki seal ja säilitab CNE ajaloo.

Kui sul on pakk lahti või tarnepäeval teavitustega sees, kontrollib Peek kuni iga 10 minuti järel ning päeval, mil CNE skannib paki kulleri kätte, alates kella 6:00 viimase skannimise kella järgi (UTC järgi, kui skannimine ajavööndit ei näita) kuni iga 2 minuti järel, kuni CNE enda jälgimine vastab (ainult jälgimisteenuste kaudu kord tunnis, pärast vaikset päeva iga 3 tunni järel ja sel päeval kuni iga 15 minuti järel); muul ajal kord tunnis. Tarnepäeval kontrollib Peek pärast mõnda uudisteta tundi harvemini. Kui kohaletoimetamise võtab üle teine vedaja, järgib Peek tolle vedaja tempot. Kahe uudisteta päeva järel (12 tunni järel, kuni pakk näitab endiselt "Label created" või "Received by carrier") kontrollib Peek kord tunnis, ja iga 6 tunni järel pärast seitset uudisteta päeva staatuses "Label created". Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. See võib teavitada sündmustest "Every scan", "Important steps" või "Delivery only". See ei saa sinu eest CNE ega müüjaga ühendust võtta.

## Küsimused CNE Expressi jälgimise kohta

### Kas CNE Express (递一物流) on usaldusväärne?

Jah. 2003. aastal asutatud ja Shanghais peakontorit omav CNE EXPRESS CO LTD (递一国际物流有限公司) haldab Jiaxingis ja Dongguanis sorteerimiskeskusi, mis ettevõtte väitel suudavad alates 2020. aastast töödelda üle 2 miljoni saadetise päevas, ning saadab pakke Amazoni, eBay, Walmarti, TikToki, Temu ja SHEINi müüjate jaoks.

### Kes toimetab CNE Expressi pakid kohale ja kust leida viimase miili number?

CNE annab lõpptarne üle kohalikule posti- või kullerpartnerile — partnerite lehel on kirjas USPS, Royal Mail, DHL, La Poste, Correos, Poste Italiane, Austrian Post, GLS, DPD, Evri ja POST Luxembourg. Vaata CNE jälgimises `Shipment Information` alt `Last mile number` (Peek jälgib automaatselt üleandmisi DHL Saksamaale, Royal Mailile, USPSile ja kehtivatele sihtriigi postidele).

### Mida tähendab „Arrived at destination“ CNE Expressi jälgimises?

Sinu pakk on maandunud sinu riigis, mitte sinu kohalikus kättetoimetamise jaoskonnas — enne kohalikule vedajale üleandmist seisavad ees veel sorteerimine ja imporditoll. CNE salvestab selle skannimise Pekingi ajas, samas kui kohalikud vedajad võivad kasutada kohalikku aega, mistõttu ajatemplid võivad tunduda vales järjekorras.

### Kui kaua võtab CNE Expressi tarne aega?

CNE teenuselehed annavad suunavateks aegadeks 3 kuni 8 tööpäeva CNE Priority Expressile (USAsse, Ühendkuningriiki, Prantsusmaale ja Saksamaale) ja 5 kuni 20 tööpäeva CNE Standard Expressile; lähtu poe näidatavast tarneprognoosist.

### Kuidas võtta CNE Expressiga ühendust kinni jäänud või kadunud paki pärast?

Küsi esmalt müüjalt, sest leping CNE-ga on tema nimel. CNE-ga otse ühenduse võtmiseks helista Hiina infoliinile `400-021-5600` või Shanghai kontorisse `+86 21-5109 6677` (08:30 kuni 18:00, esmaspäevast pühapäevani, ajavööndit pole märgitud) või saada nõustamisvorm aadressil [cne.com/en/about/contact](https://www.cne.com/en/about/contact) tüübiga `Complaint`.

:::sources
- [CNE: Track your parcel](https://www.cne.com/en/track) – jälgimine, staatuse sildid, read, Shipment Information, View POD
- [CNE: 运单追踪 (jälgimine, hiina k.)](https://www.cne.com/track) – 未发送 ja 扣关 ingliskeelsete siltide taga
- [CNE: Home](https://www.cne.com/en) – 2003, Shanghai, kohalikud partnerid välismaal, sihtriigid, platvormid, infoliin
- [CNE: 首页 (avaleht, hiina k.)](https://www.cne.com/) – 递一物流, 递一国际物流有限公司
- [CNE: About us](https://www.cne.com/en/about/intro) – sorteerimiskeskused, üle 2 miljoni saadetise päevas alates 2020. aastast, platvormid
- [CNE: Partner](https://www.cne.com/en/about/partner) – globaalsed logistikapartnerid
- [CNE: Contact us](https://www.cne.com/en/about/contact) – infoliin, Shanghai kontor, lahtiolekuajad, nõustamisvorm
- [CNE: Postal Parcel](https://www.cne.com/en/solutions/economyParcel) – CNE kaudu müüdavad China Posti teenused
- [CNE: CNE Priority Express](https://www.cne.com/en/solutions/product/36024) – 3 kuni 8 tööpäeva, marsruudid
- [CNE: CNE Standard Express](https://www.cne.com/en/solutions/product/36025) – 5 kuni 20 tööpäeva
- [CNE: 新闻公告 (uudised ja teated)](https://www.cne.com/news/notice) – viivitusteated sihtriikide kaupa
- [CNE: 关于欧盟国家2026年11月税改通知 (ELi maksumuudatuse teade)](https://www.cne.com/news/article/rDe4ANa6KYOW) – alates 26. oktoobrist müüjatelt ette kogutav 2 € lisaks 3 €-le iga paki ja tariifikoodi kohta; tollivormistus müüja deklaratsiooni alusel
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € tollimaks alates 1. juulist 2026, 2 € liidu käitlustasu alates 1. novembrist 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € kaubaartikli kohta väärtusest sõltumata, kaubaartikli määratlus
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numbrivorming ja lingid, sõnastused ja koodid (viimase miili sorteerimine, kohalik jaam ja ebaõnnestunud tarne), viimase miili partnerid, ajavööndid, üleandmine, mida Peek loeb
:::
