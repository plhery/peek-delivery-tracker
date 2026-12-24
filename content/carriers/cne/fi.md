---
title: CNE Express seuranta: 3A5V-numerot, tilat ja yhteystiedot
description: Seuraa CNE Express -pakettia (递一物流) Kiinasta: 3A5V…-tunnus, Arrived at destination ja tulli, paikalliset jakelijat, toimitusajat ja yhteystiedot.
slug: cne-express-paketin-seuranta
published: 2026-12-05
updated: 2026-12-25
---

Seuraa Kiinasta tulevaa CNE Express -pakettia (递一物流, CNE EXPRESS CO LTD, perustettu Shanghaissa 2003) liittämällä sen `3A5V` + 9 numeron tunnus yllä olevaan kenttään tai [CNE:n englanninkieliseen seurantaan](https://www.cne.com/en/track). CNE lähettää rajat ylittäviä tilauksia eBayn, Walmartin, TikTokin, Temun ja SHEINin myyjien puolesta ja luovuttaa loppujakelun paikallisille kumppaneille, kuten USPS:lle, Royal Mailille, DHL:lle, La Postelle, Evrille, GLS:lle tai DPD:lle — tarkista `Last mile number` CNE:n seurannan kohdasta `Shipment Information` tai anna Peekin seurata tunnistettuja luovutuksia automaattisesti.

## CNE Express -seurantanumero: miltä se näyttää

CNE ei julkaise virallista numeromuotoa. Muoto, jonka Peek tunnistaa CNE:n numeroksi, keksityin numeroin:

| Numero | Mikä se on |
| --- | --- |
| `3A5V482910573` | 3A5V ja 9 numeroa: CNE Expressin numero. |
| `3A5V48291057` | Vain 8 numeroa: ei vastaa CNE:n muotoa. Peek ei nimeä CNE:tä eikä muoto sovi yhdellekään kuljetusyhtiölle, joten Peek etsii numeron seurantapalveluista lisättyäsi sen. Tarkista, puuttuuko yksi numero. |

Pienet kirjaimet, välilyönnit ja väliviivat eivät vaikuta Peekissä. CNE:n seuranta hyväksyy useita numeroita kerrallaan välilyönnein tai pilkuin eroteltuna.

**Mistä se löytyy.** Myyjän lähetysviestistä tai tilaussivultasi. Jos et löydä sitä, katso [kuinka löydät seurantanumerosi](guide:find-tracking-number) tai oppaat [Temu-tilauksista](guide:temu-orders) ja [SHEIN-tilauksista](guide:shein-orders).

**Muut numerot.** Kohdassa `Shipment Information` CNE:n seuranta voi näyttää myös myyjän `Order number` -numeron ja `Last mile number` -tunnuksen: jakelijan oman numeron paketillesi sekä sen verkkosivun ja puhelinnumeron.

**CNE:n postipaketit.** CNE myy myös China Postin omia palveluja, kuten International E-packet- ja China Post Packet -lähetyksiä. China Postin muotoisesta numerosta katso [China Post](carrier:china-post).

## CNE Express -seurantatilojen selitykset

CNE:n seuranta näyttää yleisen tilan kunkin paketin tapahtumarivien yläpuolella. Englanniksi, kuten CNE ne merkitsee:

| CNE:n tila | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `Shipping` | Matkalla. | uusimman rivin tila |
| `Customs inspection` | Tullin hallussa (扣关 CNE:n kiinankielisellä sivulla). | "At customs" |
| `Delivered` | Toimitettu. | "Delivered" |
| `Invalid address`, `Lost`, `Exception`, `Destroyed` | Väärä osoite, kadonnut tai tuhoutunut paketti tai muu ongelma. | "Needs attention" |
| `Returned` | Lähetetty takaisin myyjälle. | "Returned to sender" |
| `Not delivered` | CNE:n kiinankielisellä sivulla lukee 未发送, "ei lähetetty": paketti ei ole vielä lähtenyt. | uusimman rivin tila |

Myös `Time out` ja `Unknown` voivat näkyä: niiden kohdalla Peek lukee tapahtumarivejä. Jokainen rivi kertoo ajan, CNE:n tekstin ja paikan. Yleisimmät rivit tyypillisessä järjestyksessä:

| CNE ilmoittaa | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `Parcel Infomation Received` | Myyjä lähetti paketin tiedot CNE:lle (kirjoitusasu on CNE:n). Paketti ei ole vielä CNE:llä. | "Label created" |
| `Picked Up by Courier` | CNE nouti paketin myyjältä Kiinassa. | "Received by carrier" |
| `Arrived at CNE Facility`, `Inbound scan`, `Shipment Processed`, `Shipment Loaded` | CNE:n toimipaikassa: vastaanottoskannattu, lajiteltu, lastattu. | "In transit" |
| `Departed CNE Facility`, `Departure Scan`, `Depart From Local Facility` | Lähti toimipaikasta. | "In transit" |
| `Arrived Export Airport`, `Released From Export Customs` | Lentokentällä Kiinassa ja sen jälkeen Manner-Kiinan vientitullin läpi. Ei oman maasi tulli. | "In transit" |
| `Shipment Departed From Original Country` | Lento on lähtenyt Kiinasta. | "In transit" |
| `Arrived At Transit Airport`, `Shipment Depart From Transit Airport` | Välilasku matkalla. | "In transit" |
| `Arrived at Import Airport`, `Arrived at destination` | Paketti on laskeutunut maahasi. Lajittelu ja tullaus ovat vielä edessä: se ei ole paikallisessa jakelupisteessäsi. | "In transit" |
| `The shipment is picked up by customs broker` | Tulliasiamies otti paketin tuontitullausta varten. | "At customs" |
| `Released From Import Customs`, `Pickup from airport` | Läpäissyt tuontitullin, sen jälkeen noudettu lentokentältä. | "In transit" |
| `Handled by local carrier` | CNE luovutti paketin maassasi jakelusta vastaavalle kuljetusyhtiölle. Sen oma vastaanottoskannaustapahtuma seuraa perässä. | "In transit" |
| `Arrived At The Delivery Company`, `Your shipment has arrived at sorting center`, `Your shipment is in process at sorting center`, `Parcel Unloaded From Container` | Jakelevalla kuljetusyhtiöllä tai sitä edeltävässä lajittelukeskuksessa. | "In transit" |
| `Your shipment has been processed at sorting center and ready for shipping`, `Your shipment has departed from the transit origin`, `Your shipment has arrived at the transit destination` | Lajiteltu maassasi ja lähetetty edelleen jakelevan yhtiön paikalliseen terminaaliin ennen jakelukierrosta. Tämä "transit" tarkoittaa tuota viimeistä osuutta, ei välipysähdystä ulkomailla. | "In transit" |
| `On Board with Courier` | Jakeluautossa: matkalla toimitukseen. | "Out for delivery" |
| `Your shipment delivery attempt failed [Recipient not at home]` | Kuriiri ei tavoittanut ketään kotoa. Toimitusta yritetään uudelleen. | "Delivery attempted", tai "Needs attention" niin kauan kuin CNE:n tila on `Exception` |
| `Sorting failed []` | Lajittelu epäonnistui. Tyhjät hakasulkeet ovat CNE:n. | "Needs attention" |
| `It was returned to customer's address by CNE` | CNE palautti paketin myyjälle, joka on sen asiakas. | "Returned to sender" |

Luovutuksen jälkeen jakelevan kuljetusyhtiön omat rivit ilmestyvät CNE:n historiaan, usein lyhyenä tunnisteena ja sen perässä olevana selityksenä. Peek lukee tunnisteen ja tuntemattomien sanamuotojen osalta tilan, jonka CNE antaa kyseiselle riville. CNE:n seuranta näyttää ajat ilman aikavyöhykettä, eivätkä kaikki perustu samaan kellonaikaan (katso kysymykset alla).

## Kuka toimittaa CNE Express -paketit

CNE liikennöi omia linjojaan Eurooppaan, Yhdysvaltoihin, Kanadaan, Australiaan, Brasiliaan ja muihin maihin ja valitsee ulkomailla jakeluun paikalliset kumppanit. Kumppanisivulla mainitaan maailmanlaajuisina logistiikkakumppaneina USPS, Royal Mail, Austrian Post, Correos, Poste Italiane, GLS, La Poste, DHL, Evri, DPD ja POST Luxembourg.

Peek tunnistaa kolme CNE:n käyttämää viimeisen osuuden toimittajakoodia: DHL Saksassa ([DHL Paket](carrier:dhl)), [Royal Mail](carrier:royal-mail) Isossa-Britanniassa ja [USPS](carrier:usps) Yhdysvalloissa. Kun CNE nimeää jonkin näistä ja antaa kyseisen yhtiön oman numeron paketille, Peekin pakettikortti kertoo sen (esimerkiksi "Delivery with USPS") ja näyttää numeron. Niin kauan kuin kyseisellä yhtiöllä on vain ennakkoilmoitus ilman omaa skannausta, kortissa lukee sen sijaan "Announced to …, not received yet". Ilman tuota numeroa Peek ei nimeä jakelevaa yhtiötä: se seuraa pakettia omalla numerollaan, ei CNE:n numerolla. Muut koodit, kuten US SPX, eivät yhdistä pakettia mihinkään yhtiöön Peekissä.

CNE ei julkaise sääntöjä toimitusyrityksistä, saapumisilmoituksista tai noutopisteistä: ne määräytyvät jakelevan kuljetusyhtiön mukaan. Katso sen sivu, kuten [Evri](carrier:evri), [La Poste / Colissimo](carrier:la-poste), [Correos](carrier:correos-spain), [Poste Italiane](carrier:poste-italiane), [Austrian Post](carrier:austrian-post) tai [POST Luxembourg](carrier:post-luxembourg), sekä [epäonnistunut toimitus](guide:missed-delivery).

**Tullaus EU:ssa.** EU:n ulkopuolelta verkossa ostetuista tavaroista peritään 1.7.2026 alkaen 3 € tulli nimikettä kohti enintään 150 € arvoisista paketeista sekä 1.11.2026 alkaen 2 € EU:n käsittelymaksu nimikettä kohti arvosta riippumatta. Nimike tarkoittaa tavaroita, joilla on sama tullinimike, kuvaus ja tarvittaessa alkuperä. EU:n arvonlisäveroalueella maksetaan lisäksi maahantuonnin arvonlisävero, ellei sitä veloitettu ostohetkellä IOSS-järjestelmän kautta. CNE ilmoitti myyjilleen 22.10.2026 perivänsä EU-reiteillään 2 € käsittelymaksun heiltä etukäteen 26.10. alkaen kultakin tullinimikkeeltä jokaisessa paketissa heinäkuusta lähtien samalla tavalla perityn 3 € tullin lisäksi sekä tekevänsä tullauksen myyjän ilmoittamien tietojen perusteella. Ilmoituksessa ei mainita arvonlisäveroa eikä mahdollisia maksuja, joita jakeleva yhtiö voi pyytää sinulta. Muualla maksut riippuvat maastasi: katso [tullissa olevat paketit](guide:customs).

**Viivästykset.** CNE julkaisee reittiviivästykset, kuten ulkomaiset lakot tai huonon sään, kiinankielisellä uutissivullaan (新闻公告).

## CNE Express -paketti ei päivity, kadonnut tai palautettu

CNE:n asiakkaita ovat lähetyksen tilanneet myyjät: jos paketti on myöhässä, kadonnut, vaurioitunut tai palautettu, ota ensin yhteyttä myyjään tai kauppapaikkaan.

**Ei vielä tietoja.** Jos CNE:n seuranta ei löydä mitään, CNE:llä ei vielä ole merkintää numerosta: Peek näyttää "Waiting for CNE Express" ja jatkaa tarkistamista. Jos CNE ei edelleenkään tunne numeroa kahden päivän kuluttua eikä yksikään seurantapalvelu löydä sitä, Peek kertoo siitä ja lisää, että voi kestää päiviä, ennen kuin ulkomailta tuleva paketti näkyy seurannassa. `Not delivered` tarkoittaa, ettei pakettia ole vielä lähetetty (未发送 CNE:n kiinankielisellä sivulla); tällöin Peek näyttää uusimman rivin tilan, kuten "Label created" riville `Parcel Infomation Received`. Jos mitään ei muutu muutamassa päivässä, tarkista numero myyjältä.

**Ei päivitystä päiväkausiin.** Kun yhä matkalla oleva paketti ei ole saanut uutta riviä neljään päivään, Peek merkitsee sen viimeisimmän rivin päivällä ("No tracking update since Mon 12 Oct") ja muistuttaa, että paketit pysyvät usein hiljaa pitkien lentojen, tullauksen tai viikonlopun aikana; kolmen viikon hiljaisuuden jälkeen se kehottaa kysymään myyjältä. Niin kauan kuin Peek seuraa pakettia CNE:n seurannassa, ilmoituksessa on "Get help from CNE Express" -linkki CNE:n yhteystietosivulle. Paketti, joka näyttää yhä "Label created", ei saa ilmoitusta eikä linkkiä: Peek sanoo "The sender hasn’t handed it to CNE Express yet." Katso [miksi seuranta ei päivity](guide:tracking-not-updating) ja [Kiinasta tulevien pakettien seuranta](guide:tracking-from-china).

**Tullissa.** `Customs inspection` (扣关, tullin pidättämä) tai `The shipment is picked up by customs broker` tarkoittaa, että paketti on tullissa. CNE tullaa sen myyjän ilmoittamien tietojen mukaan, joten kysy ensin myyjältä, jos paketti jää sinne.

**Kadonnut, tuhoutunut, väärä osoite tai palautettu.** Jos tila on `Lost`, `Destroyed` tai `Invalid address`, ilmoita heti myyjälle ja pyydä hyvitystä tai uutta lähetystä: myyjä tilasi kuljetuksen CNE:ltä ja CNE asioi hänen kanssaan. `Returned` tai `It was returned to customer's address by CNE` tarkoittaa, että paketti palautui myyjälle: pyydä kauppaa lähettämään se uudelleen tai palauttamaan rahat. Katso [kadonneet paketit](guide:lost-parcel) ja [palautettu lähettäjälle](guide:returned-to-sender).

**Toimitettu, mutta ei perillä.** CNE:n seurannassa `View POD` -linkin sisältävä rivi näyttää toimitustodistuksen, kuten valokuvan: sen avaamiseen CNE pyytää vastaanottajan nimen tai postinumeron. Tarkista mahdolliset jättöpaikat, kysy naapureilta ja ilmoita sitten myyjälle. Katso [toimitettu, mutta ei vastaanotettu](guide:delivered-not-received).

## CNE Express -asiakaspalvelu ja yhteystiedot

CNE:n [yhteystietosivulla](https://www.cne.com/en/about/contact):

- **Palvelunumero**: 400-021-5600, kiinalainen palvelunumero, jota CNE kutsuu nimellä National Service Hotline.
- **Shanghain pääkonttori**: +86 21-5109 6677, 15/F, Block G, Lane 1777, Hualong Road, Qingpu District, Shanghai.
- **Aukioloajat**: 08:30–18:00, maanantaista sunnuntaihin. CNE ei ilmoita aikavyöhykettä; sen lajittelukeskukset toimivat ympäri vuorokauden.
- **Verkkolomake**: neuvontalomake samalla sivulla. Valitse tyypiksi `Complaint` ja anna puhelinnumerosi, sähköpostisi, nimesi, seurantanumerosi ja viestisi.

CNE ei ilmoita asiakaspalvelun sähköpostiosoitetta; sen muut toimipisteet eri puolilla Kiinaa palvelevat myyjiä. Tilaukseesi liittyvissä asioissa ota ensin yhteyttä myyjään: sopimus CNE:n kanssa on myyjällä, ei sinulla.

## Seuraa CNE Express -pakettia Peekillä

[Peek](/) tunnistaa CNE Expressin heti 3A5V-numerosta ("Detected carrier"). cne.com-seurantalinkki, jossa on `?no=`, liittää paketin CNE Expressille numeromuodosta riippumatta; jos linkissä on useita numeroita, Peek ottaa ensimmäisen. Liitä silti mikä tahansa muukin CNE-numero: Peek seuraa yli 5 500 kuljetusyhtiötä. Kun numeron muoto sopii useaan yhtiöön, Peek näyttää "Checking tracking services…" kysellessään niiltä; kun se ei sovi yhteenkään, Peek etsii numeron lisättyäsi sen. Jos Peek ei nimeä CNE:tä, napauta "Change" ja valitse CNE Express kohdasta "All carriers" (myös haku CNE tai 递一物流 löytää sen) tai käytä "Change carrier" -toimintoa jo lisätyssä paketissa.

Peek lukee CNE:n oman seurannan: tilan, jokaisen rivin paikkakuntineen, kohdemaan sekä jakelevan kuljetusyhtiön silloin, kun CNE ilmoittaa yhden edellä mainituista kolmesta numeroineen. Se lukee tapahtuman `Arrived at destination` sekä CNE:n rivin luovutuksesta paikalliselle kuljetusyhtiölle Pekingin ajassa, päättelee muiden rivien kellonajan sijainnin tai kuljetusosuuden perusteella ja näyttää kaikki ajat laitteesi aikavyöhykkeessä. Myyjän tilausnumero, jakelevan yhtiön verkkosivu ja puhelinnumero sekä CNE:n toimitustodistus jätetään pois. CNE ei ilmoita arvioitua toimituspäivää eikä painoa.

Kun CNE nimeää jakelevan kuljetusyhtiön ja antaa sen numeron, Peek kysyy tiedot myös siltä: yhdeltä edellä mainituista kolmesta, maasi postilta postilähetysnumeron (kaksi kirjainta, yhdeksän numeroa, kaksi kirjainta) tapauksessa tai siltä yhdeltä yhtiöltä, johon numeron muoto viittaa. Kun kyseinen yhtiö näyttää vähintään yhtä tuoreen skannauksen kuin CNE:n uusin, Peek seuraa pakettia siellä ja säilyttää CNE:n historian.

Kun sinulla on paketti auki tai toimituspäivänä ilmoitusten ollessa päällä, Peek tarkistaa tilanteen enintään 10 minuutin välein ja klo 6:00 alkaen uusimman skannauksen kellonajassa (UTC-ajassa, jos skannauksessa ei ole aikavyöhykettä) enintään 2 minuutin välein sinä päivänä, jona CNE skannaa paketin jakeluun, kunhan CNE:n oma seuranta vastaa (pelkkien seurantapalveluiden kautta tunnin välein, hiljaisen vuorokauden jälkeen 3 tunnin välein ja enintään 15 minuutin välein samana päivänä); muulloin tunnin välein. Kun toimituspäivänä on kulunut muutama tunti ilman uutisia, Peek tarkistaa harvemmin. Kun toinen kuljetusyhtiö ottaa jakelun haltuun, Peek siirtyy sen tarkistustahtiin. Kahden päivän uutisettoman jakson jälkeen (12 tunnin jälkeen, jos paketti on yhä tilassa "Label created" tai "Received by carrier") Peek tarkistaa tunnin välein, ja 6 tunnin välein seitsemän uutisettoman päivän jälkeen tilassa "Label created". Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Se voi lähettää ilmoituksia asetuksella "Every scan", "Important steps" tai "Delivery only". Se ei voi ottaa yhteyttä CNE:hen tai myyjään puolestasi.

## Kysymyksiä CNE Express -seurannasta

### Onko CNE Express (递一物流) luotettava?

Kyllä. Vuonna 2003 perustettu ja pääkonttoriaan Shanghaissa pitävä CNE EXPRESS CO LTD (递一国际物流有限公司) ylläpitää Jiaxingin ja Dongguanin lajittelukeskuksia, jotka sen mukaan ovat pystyneet käsittelemään yli 2 miljoonaa lähetystä päivässä vuodesta 2020 lähtien, ja lähettää tilauksia Amazonin, eBayn, Walmartin, TikTokin, Temun ja SHEINin myyjien puolesta.

### Kuka toimittaa CNE Express -paketit ja mistä löytyy loppujakelun numero?

CNE luovuttaa loppujakelun paikalliselle posti- tai kuriirikumppanille — sen kumppanisivulla luetellaan USPS, Royal Mail, DHL, La Poste, Correos, Poste Italiane, Austrian Post, GLS, DPD, Evri ja POST Luxembourg. Katso `Last mile number` CNE:n seurannan kohdasta `Shipment Information` (Peek seuraa luovutuksia DHL Saksalle, Royal Mailille, USPS:lle ja kelvolliselle kohdemaan postille automaattisesti).

### Mitä "Arrived at destination" tarkoittaa CNE Expressin seurannassa?

Pakettisi on laskeutunut maahasi, ei vielä paikalliseen jakelutoimipaikkaasi — lajittelu ja tuontitullaus ovat edelleen edessä ennen luovutusta paikalliselle kuljetusyhtiölle. CNE kirjaa tämän skannauksen Pekingin ajassa, kun taas paikallisen kuljetusyhtiön skannaukset voivat käyttää paikallista aikaa, joten aikaleimat voivat näyttää olevan epäjärjestyksessä.

### Kuinka kauan CNE Expressin toimitus kestää?

CNE:n palvelusivuilla annetaan viiteajoiksi 3–8 arkipäivää CNE Priority Expressille (Yhdysvaltoihin, Isoon-Britanniaan, Ranskaan ja Saksaan) ja 5–20 arkipäivää CNE Standard Expressille; luota kaupan näyttämään toimitusarvioon.

### Miten otan yhteyttä CNE Expressiin juuttuneesta tai kadonneesta paketista?

Kysy ensin myyjältä, sillä sopimus CNE:n kanssa on myyjällä. Tavoittaaksesi CNE:n suoraan soita sen kiinalaiseen palvelunumeroon `400-021-5600` tai Shanghain toimistoon `+86 21-5109 6677` (08:30–18:00, maanantaista sunnuntaihin, aikavyöhykettä ei ole mainittu) tai lähetä neuvontalomake osoitteessa [cne.com/en/about/contact](https://www.cne.com/en/about/contact) tyypillä `Complaint`.

:::sources
- [CNE: Track your parcel](https://www.cne.com/en/track) – seuranta, tilanimikkeet, tapahtumarivit, Shipment Information, View POD
- [CNE: 运单追踪 (seuranta, kiinaksi)](https://www.cne.com/track) – englanninkielisten tilojen taustalla olevat 未发送 ja 扣关
- [CNE: Home](https://www.cne.com/en) – 2003, Shanghai, paikalliset kumppanit ulkomailla, kohdemaat, kauppapaikat, palvelunumero
- [CNE: 首页 (etusivu, kiinaksi)](https://www.cne.com/) – 递一物流, 递一国际物流有限公司
- [CNE: About us](https://www.cne.com/en/about/intro) – lajittelukeskukset, yli 2 miljoonan päivittäisen lähetyksen kapasiteetti vuodesta 2020, kauppapaikat
- [CNE: Partner](https://www.cne.com/en/about/partner) – maailmanlaajuiset logistiikkakumppanit
- [CNE: Contact us](https://www.cne.com/en/about/contact) – palvelunumero, Shanghain toimisto, aukioloajat, neuvontalomake
- [CNE: Postal Parcel](https://www.cne.com/en/solutions/economyParcel) – CNE:n myymät China Postin palvelut
- [CNE: CNE Priority Express](https://www.cne.com/en/solutions/product/36024) – 3–8 arkipäivää, reitit
- [CNE: CNE Standard Express](https://www.cne.com/en/solutions/product/36025) – 5–20 arkipäivää
- [CNE: 新闻公告 (uutiset ja tiedotteet)](https://www.cne.com/news/notice) – viivästystiedotteet kohdemaittain
- [CNE: 关于欧盟国家2026年11月税改通知 (EU:n veromuutostiedote)](https://www.cne.com/news/article/rDe4ANa6KYOW) – 2 € peritään myyjiltä etukäteen 26.10. alkaen 3 € lisäksi pakettia ja tullinimikettä kohti; tullaus myyjän ilmoituksen perusteella
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € tulli 1.7.2026 alkaen, 2 € EU:n käsittelymaksu 1.11.2026 alkaen
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € nimikettä kohti arvosta riippumatta, nimikkeen määritelmä
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numeromuoto ja linkit, sanamuodot ja koodit (loppujakelun lajittelu, paikallinen terminaali ja epäonnistunut toimitus), viimeisen osuuden toimittajat, kellonajat, luovutus, mitä Peek lukee
:::
