---
title: JD Logistics seuranta: JD-numerot, tilat ja yhteystiedot
description: Seuraa JD Logistics (京东物流) -pakettia: miltä JD- ja VG-numerot näyttävät, mitä JD:n vaiheet tarkoittavat, kuka toimittaa USA:ssa ja tuki.
slug: jd-logistics-paketin-seuranta
published: 2026-12-01
updated: 2026-12-01
---

JD Logistics (京东物流, Jingdong Logistics) on JD.comin logistiikkaliiketoiminta, joka on itse listattu Hongkongin pörssiin. Ulkomailla se toimii nimillä JoyLogistics ja JoyExpress: se lähettää myyjien varastoja omista varastoistaan Yhdysvalloissa, Isossa-Britanniassa, Australiassa ja muissa maissa sekä kuljettaa verkkokauppiaiden paketteja Kiinasta. Seuraa pakettia [JD:n kansainvälisessä seurannassa](https://www.jingdonglogistics.com/Tracking) englanniksi tai liitä numero yllä olevaan kenttään. Numeron antaa kauppa, joka lähetti tilauksesi.

## JD Logistics -seurantanumero: miltä se näyttää

Muodot, jotka Peek tunnistaa JD Logisticsiksi, sekä yksi, joka ei ole se, keksityillä numeroilla:

| Numero | Mikä se on |
| --- | --- |
| `JD4829105736491` | JD ja 13 numeroa: JD Logisticsin rahtikirja. |
| `JDA482910573649` | JD, yksi kirjain ja 12 numeroa: myös JD Logistics. |
| `JDAP48291057364` | JD, kaksi kirjainta ja 11 numeroa: myös JD Logistics. |
| `VG48291057364` | VG ja 11 numeroa: myös JD Logistics, mutta La Posten numerot voivat olla tämän muotoisia, joten Peek ei nimeä JD:tä heti (alla). |
| `JD482910573649182736` | JD ja 18 numeroa: ei JD Logistics. [DHL Paket](carrier:dhl) käyttää tätä muotoa. |

Pienillä kirjaimilla, välilyönneillä ja viivoilla ei ole merkitystä Peekissä. JD:n kansainvälinen seuranta hyväksyy kerralla enintään 100 numeroa välilyönneillä erotettuina: paina Enter tai "Track".

**Mistä sen löytää.** JD:n tilannut kauppa antaa sen lähetysvahvistuksessaan tai tilaussivullasi. Jos et löydä sitä, katso [miten löydät seurantanumerosi](guide:find-tracking-number).

**Paketti Kiinan sisällä.** Kiinan sisällä matkalla olevaa pakettia, esimerkiksi huolitsijan varastolle, seurataan JD:n kiinankielisellä sivustolla [jdl.com](https://www.jdl.com/orderSearch). Kirjoita rahtikirja- tai pakettinumero kohtaan `运单查询` (rahtikirjahaku) ja paina `立即查询` (hae nyt). Se hyväksyy useita numeroita pilkuilla, välilyönneillä tai rivinvaihdoilla erotettuina.

## JD Logistics -seurantatilojen selitykset

JD:n kansainvälinen seuranta antaa jokaisen vaiheen englanniksi ja ilmoittaa paikan, jossa se tapahtui. Nämä ovat vaiheet, jotka Peek on nähnyt JD:n omilla sanoilla siinä järjestyksessä kuin joltakin JD:n ulkomaanvarastolta lähtevä paketti kohtaa ne:

| JD sanoo | Peekin tila | Mitä se tarkoittaa sinulle |
| --- | --- | --- |
| `Picking Completed.` | "Received by carrier" | Tilauksesi kerättiin JD:n varastossa, jossa myyjän varasto jo oli. |
| `Weighed at Warehouse.` | "Received by carrier" | Punnittu samassa varastossa ennen lähtöä. |
| `Departed from Warehouse.` | "In transit" | Se on lähtenyt JD:n varastosta. |
| `Handed over to Carrier` | "In transit" | JD luovutti sen kuljetusyhtiölle, joka toimittaa sen lähelläsi. |
| `Shipping Label Created` | ei muutosta | Kyseisen kuljetusyhtiön osoitekortti, jonka JD välitti eteenpäin. Paketin tila pysyy ennallaan. |
| `Arrived at GOFO Regional Hub` | "In transit" | Yhdysvalloissa: GOFO Express, jonka JD:n historia näyttää toimittavan siellä, skannasi sen keskuksessaan. |

**Kiinasta tuleva paketti** käy läpi muut vaiheet tässä järjestyksessä. Ensin `Shipment Picked up` (noudettu kaupasta), sitten `Arrived at Warehouse`, `Weighed at Warehouse` ja `Consolidation Completed` JD:n varastossa Kiinassa, jossa se odottaa lähtöä: kaikki "Received by carrier". Konsolidoitu tarkoittaa pakattuna muiden pakettien kanssa lennolle, ei toimitettuna. Sitten kaikki "In transit": `Departed from Warehouse.`, `Arrive at airport`, `Customs released from origin port` (vientitullaus tehty), `Departure from origin port`, `Arrive at destination port`, `Cleanrance agency picked` (JD:n kirjoitusasu: tullausagentti nouti tullatun paketin, et sinä) ja `Handover to local carrier`. Yhdysvalloissa GOFO:n vaiheet seuraavat JD:n koodien alla: `Arrived at GOFO Regional Hub`, `In Transit to Next Facility`, `Loaded on Vehicle` (lastattu GOFO:n keskuksessa) ja `Arrived at GOFO Delivery Station` ("In transit"), sitten `Out for Delivery` ("Out for delivery").

**Paikallisen kuljetusyhtiön numero.** JD:n seurannassa Kiinasta tulevan paketin rivi `Departed from Warehouse.` päättyy tekstiin "Tracking no" ja numeroon, jonka lähelläsi toimittava kuljetusyhtiö antoi paketille (Yhdysvalloissa GFUS-alkuinen GOFO-numero). Peek jättää tuon numeron pois riviltä, mutta kysyy sillä kyseisen kuljetusyhtiön seurantaa silloin, kun numeron muoto tunnistaa kuljetusyhtiön, kuten GFUS ja 14 numeroa tunnistavat GOFO:n. Kun GOFO näyttää vähintään yhtä tuoreen skannauksen kuin JD:n uusin, Peek seuraa pakettia siellä, säilyttää JD:n vaiheet historiassa ja paketti näyttää "Delivery with GOFO Express". Jos numeroa ei voi yhdistää kuljetusyhtiöön Peekissä, hae sitä paikallisen kuljetusyhtiön sivustolta.

Peek lukee JD:n muut vaiheet koodista, jonka JD antaa jokaiselle: tilaus luotu ("Label created"); tullaus aloitettu ("At customs"); tullaus valmis, purku tai lastaus lajittelukeskuksessa, purku määränpään toimipisteessä sekä paketti lähetetty edelleen ulkomaiseen lajittelukeskukseen tai saapunut sinne ("In transit"); JD:n kuriiri matkalla luoksesi ("Out for delivery"); kuitattu vastaanotetuksi ("Delivered"). Jokainen rivi säilyttää JD:n omat sanat. JD:n jakelurivi mainitsee kuriirin nimen ja puhelinnumeron: Peek jättää molemmat pois.

**JD:n kiinalaisen seurannan rivit.** Kiinan sisällä liikkuvan paketin rivit ovat kiinaksi. Niiden joukossa ovat `京东快件已取件` (noudettu lähettäjältä), `已到达【…】` (saapunut hakasuluissa mainittuun paikkaan: lajittelukeskukseen tai jakeluasemalle ennen kuriirin kierrosta), `正在派送中` (jakelussa) ja `已送达` (toimitettu).

## JD Logistics -toimitus Yhdysvalloissa, Isossa-Britanniassa, Kanadassa ja Australiassa

**Paketit Kiinasta.** JD:n Cross-Border Parcels -palvelu Kiinasta lähettäville verkkokauppiaille luettelee Yhdysvallat, Ison-Britannian, Australian, Kanadan, Meksikon ja Venäjän. Myyjät valitsevat vakio-, pika- tai edullisen toimituksen. JD lennättää paketit pois ja luovuttaa ne sitten paikallisille kumppaneille loppujakeluun, joka JD:n mukaan kestää keskimäärin 3–6 arkipäivää. Se ei nimeä näitä kumppaneita. Yhdysvalloissa JD:n historia näyttää, että [GOFO Express](carrier:gofo) toimittaa, ja GOFO:n vaiheet näkyvät JD:n omassa seurannassa.

**Paketit lähelläsi olevasta JD-varastosta.** JD:llä on varastoja myös ulkomailla: muun muassa Yhdysvalloissa (New Jersey, Los Angeles ja Atlanta), Englannissa ja Sydneyssä. Siellä varastoa pitävä myyjä voi lähettää tilauksesi oman maasi sisältä: silloin historiassa näkyvät ensin `Picking Completed.` ja `Weighed at Warehouse.`. Kiinasta lähtevä paketti alkaa sen sijaan rivillä `Shipment Picked up`.

JD:n sivuilla ei kerrota, montako toimitusyritystä paikallinen kuljetusyhtiö tekee tai missä paketti odottaa, jos toimitus epäonnistuu: se riippuu maasi kuljetusyhtiöstä. Katso [epäonnistunut toimitus](guide:missed-delivery).

**Tulli.** Kiinasta tuleva paketti kulkee maasi tullin kautta. JD:n säännöissä kansainväliselle pikatoimitukselle Kiinasta todetaan, että tullauksessa voi syntyä tulleja ja veroja, että lähettäjä tai vastaanottaja maksaa ne ja etteivät ne sisälly toimituskuluun. Kysy kaupalta, sisältyivätkö ne hintaasi. Lisää artikkelissa [tulliin jääneet paketit](guide:customs).

## JD Logistics -paketti ei päivity, on kadonnut tai palautettu

**Ei vielä mitään.** Jos JD:n seuranta ei löydä numerolla mitään, tarkista se myyjältä. Peek näyttää "Waiting for JD Logistics" ja jatkaa tarkistamista.

**Ei päivitystä päiväkausiin.** Kun paketilla, jonka tila on "Label created", "Received by carrier" tai "In transit", ei ole ollut uutta skannausta 4 päivään, Peek huomauttaa, että paketit hiljenevät usein pitkillä lennoilla, tullissa tai viikonlopun yli (kolmen viikon jälkeen ilman skannausta se kehottaa sen sijaan kysymään myyjältä), ja lisää linkin "Get help from JD Logistics" JD:n yhteystietosivulle (kun GOFO on ottanut paketin haltuunsa, "Get help from GOFO Express" ja GOFO:n asiakaspalvelusivun). Lähetys, joka on yhä tilassa "Label created", ei saa kumpaakaan ilmoitusta: Peek sanoo silloin "The sender hasn’t handed it to JD Logistics yet." Lisää artikkeleissa [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating) ja [pakettien seuranta Kiinasta](guide:tracking-from-china).

**Myöhässä tai kadonnut.** Myyjä tilasi JD:n, joten kysy ensin myyjältä. Kiinasta lähtevän kansainvälisen pikapalvelunsa säännöissä JD kutsuu rahtikirjan arvioitua toimitusaikaa vain viitteelliseksi: JD ei palauta postikuluja eikä maksa korvauksia myöhästymisestä. Katso [kadonneet paketit](guide:lost-parcel).

**Palautettu.** JD:n säännöt Kiinasta lähtevälle kansainväliselle pikapalvelulle eivät tarjoa palautuspalvelua sen jälkeen, kun paketti on poistunut Manner-Kiinasta. Tilauksen palauttamiseksi kysy kaupalta, miten toimia. Katso [palautettu lähettäjälle](guide:returned-to-sender).

**Toimitettu, mutta ei löydy.** Kysy kaupalta, tarkista naapureilta ja rakennuksesi vastaanotosta ja katso [toimitettu mutta ei vastaanotettu](guide:delivered-not-received).

## JD Logistics -asiakaspalvelu ja yhteystiedot

JD:n kansainvälinen [Contact Us -sivu](https://www.jingdonglogistics.com/contact) antaa asiakaspalvelun maittain aukioloaikoineen:

- **Yhdysvallat**: org.cs.us1@jd.com, maanantaista perjantaihin klo 8:00–17:00.
- **Iso-Britannia**: org.cs.eu1@jd.com, maanantaista perjantaihin klo 9:00–18:00, sama asiakaspalvelu kuin Saksalle, Alankomaille ja Ranskalle.
- **Australia**: +61 (02) 87239755 ja org.cs.intl1@jd.com, maanantaista perjantaihin klo 9:00–18:00.

JD ei nimeä aikavyöhykettä näille ajoille, on kiinni pyhäpäivinä eikä listaa yhteystietoja Kanadalle tai Irlannille. Kiinassa JD:n palvelunumero on 950616, kirjoitettuna 0086 950616 JD:n englanninkielisellä International Express -sivulla; [jdl.comin Contact Us -sivulla](https://www.jdl.com/en/contactUs) on myös "Online Consultation" -painike. Itse tilauksesta kysy kaupalta: myyjä tilasi JD:n, et sinä.

## Seuraa JD Logistics -pakettia Peekillä

[Peek](/) tunnistaa JD Logisticsin heti yllä olevan taulukon JD…-muodoista. VG-numero sopii myös La Posten muotoon: Peek tarkistaa sen La Postelta ja muilta seurantapalveluilta, ja jos ne eivät löydä sitä, napauta "Change" ja valitse JD Logistics. jingdonglogistics.com-seurantalinkki, jossa on `waybillCodes=`, kirjaa paketin JD Logisticsille riippumatta siitä, mikä numero siinä on; jdl.com-linkistä Peek ottaa numeron vain, jos se vastaa jotakin JD…-muodoista. Jos JD-numerosi näyttää erilaiselta, liitä se silti: Peek seuraa yli 5 500 kuljetusyhtiötä. Napauta sitten "Change" ja valitse JD Logistics kohdasta "All carriers" (haku sanoilla Jingdong tai 京东物流 löytää sen myös), tai käytä "Change carrier" -valintaa jo lisäämälläsi paketilla.

Peek lukee JD:n kansainvälistä seurantaa: tilan, jokaisen vaiheen JD:n sanoilla paikkakuntineen ja maineen (englanniksi, vaikka JD kirjoittaisi maan kiinaksi) sekä toimitusajan. Ajat luetaan skannauksen tehneen paikan kellosta ja näytetään laitteesi aikavyöhykkeessä; sivustolla peektracker.com sekä iPhone- ja Android-sovelluksissa historian alla oleva rivi nimeää tuon aikavyöhykkeen. Peek ei näytä odotettua toimituspäivää JD-paketeille. Se jättää pois vastaanottajan tiedot ja toimituskuvat, joita JD:n seurannassa voi olla, kuriirin nimen ja puhelinnumeron sekä paikallisen kuljetusyhtiön numeron lähtörivin lopusta.

Kiinan sisällä liikkuvien pakettien JD-numeroille (JD ja 13 numeroa, jotka alkavat numerolla 0; JDJ, JDK, JDV tai JDX ja 12 numeroa; JDVA, JDVB, JDVC tai JDAZ ja 11) Peek avaa JD:n kiinalaisen seurannan osoitteessa jdl.com kansainvälisen sijaan. Muodoille JDW ja 12 numeroa tai JDAP ja 11 se lukee vain kansainvälistä seurantaa; muille JD-numeroille ensin kansainvälistä ja sitten kiinalaista, jos ensimmäisestä ei löydy mitään. Peek näyttää kiinankieliset rivit kiinaksi ilman kuriirin nimeä, puhelinnumeroa tai kuittaajan nimeä. JD:n kiinalainen seuranta pyytää usein tarkistusta, jota Peek ei voi ohittaa: silloin Peek jättää sen kyseisen numeron osalta väliin vähintään 6 tunniksi, enintään vuorokaudeksi, joten jos Kiinan sisällä oleva paketti ei näytä Peekissä mitään, hae sitä osoitteesta jdl.com. Tyhjä vastaus JD:ltä ei todista numeroa vääräksi: Peek jatkaa tarkistamista.

Kun paketti on sinulla auki tai sen toimituspäivänä ilmoitusten ollessa päällä, Peek tarkistaa enintään 10 minuutin välein, ja enintään 2 minuutin välein (5 minuutin välein, kun sen on avattava JD:n kiinalainen seuranta) kello 6.00 paikallista aikaa alkaen päivänä, jona JD skannaa paketin jakeluun, kunhan JD:n oma seuranta vastaa; muulloin tunnin välein. Pelkkien seurantapalveluiden kautta tarkistus tapahtuu tunnin välein, 3 tunnin välein hiljaisen päivän jälkeen ja enintään 15 minuutin välein päivänä, jona paketti on jakelussa, kun se on auki tai ilmoitukset ovat päällä. Kun toinen kuljetusyhtiö ottaa toimituksen hoitaakseen, Peek noudattaa pakettia toimittavan kuljetusyhtiön tahtia. Kahden päivän jälkeen ilman uutisia (12 tunnin jälkeen, kun paketti näyttää yhä "Label created" tai "Received by carrier") Peek tarkistaa tunnin välein ja seitsemän uutisettoman päivän jälkeen tilassa "Label created" 6 tunnin välein. Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Se voi ilmoittaa sinulle asetuksilla "Every scan", "Important steps" tai "Delivery only". Se ei voi ottaa yhteyttä JD:hen tai kauppaan puolestasi.

## Kysymyksiä JD Logistics -seurannasta

### Onko JD Logistics luotettava?

Kyllä. JD.com aloitti maanlaajuisen logistiikkaverkostonsa rakentamisen vuonna 2007, perusti JD Logisticsin liiketoimintaryhmäksi vuonna 2017 ja listasi sen Hongkongin pörssiin toukokuussa 2021 (osaketunnus 2618). Yhtiön mukaan sillä oli 30. kesäkuuta 2026 yli 1 600 omaa varastoa sekä 2 000 kolmansien osapuolten ylläpitämää varastoa 26 markkinalla.

### Miten seuraan JD Logistics -pakettia?

Osoitteessa jingdonglogistics.com/Tracking tai osoitteessa jdl.com Kiinan sisällä kulkevalle paketille. Tai liitä numero yllä olevaan kenttään.

### Kuka toimittaa JD Logistics -paketit Yhdysvalloissa?

JD ei nimeä paikallisia kumppaneitaan. Yhdysvalloissa JD:n historia näyttää GOFO Expressin toimittavan: rivien `Handed over to Carrier` tai `Handover to local carrier` jälkeen JD:n omassa seurannassa tulee vaiheita, kuten `Arrived at GOFO Regional Hub` ja `Arrived at GOFO Delivery Station`. Kun JD:n lähtörivillä on GOFO:n GFUS-numero, Peek seuraa pakettia myös GOFO:n seurannassa heti kun GOFO on skannannut sen.

### Miksi JD Logistics -seurantani ei päivity?

JD:llä ei ole vielä mitään numerolla, paketti on lennolla tai tullissa tai paikallinen kuljetusyhtiö ei ole raportoinut. Kun skannauksia ei ole tullut 4 päivään, kysy myyjältä tai maasi JD-asiakaspalvelusta. Kiinan sisällä olevan paketin kohdalla tarkista jdl.com.

### Miten otan yhteyttä JD Logisticsiin?

Sivuston jingdonglogistics.com Contact Us -sivun kautta, josta löytyvät asiakaspalvelu ja aukioloajat Yhdysvalloille, Isolle-Britannialle, Australialle ja muille maille, muttei Kanadalle tai Irlannille. Kiinassa jdl.comin Contact Us -sivun kautta. Tilauksestasi kysy ensin kaupalta.

:::sources
- [JD Logistics: Track your shipment](https://www.jingdonglogistics.com/Tracking) – englanninkielinen seuranta, enintään 100 numeroa välilyönneillä erotettuina, Enter tai "Track"
- [JD Logistics: About JINGDONG Logistics](https://www.jingdonglogistics.com/about) – JD.comin logistiikkaliiketoiminta, HKEX 2618, JoyLogistics ja JoyExpress, varastot ja markkinat 30. kesäkuuta 2026
- [JD Logistics: Contact Us](https://www.jingdonglogistics.com/contact) – asiakaspalvelun sähköpostit, Australian numero, aukioloajat ja sulkupäivät maittain, 950616
- [JD Logistics: Cross-Border Parcels](https://www.jingdonglogistics.com/ser/CrossExport) – palveltavat maat, toimitusvaihtoehdot, lennot, loppujakelukumppanit, 3–6 arkipäivää
- [JD Logistics: JINGDONG Logistics (USA)](https://www.jingdonglogistics.com/ser/GlobalWarehouseUS) – Yhdysvaltain varastot
- [JD Logistics: JINGDONG Logistics (United Kingdom)](https://www.jingdonglogistics.com/ser/GlobalWarehouseUK) – varasto Englannissa
- [JD Logistics: JINGDONG Logistics (Australia)](https://www.jingdonglogistics.com/ser/GlobalWarehouseAS) – Sydneyn varastot
- [JDL: 运单查询 (rahtikirjahaku)](https://www.jdl.com/orderSearch) – kiinankielinen seuranta, rahtikirja- tai pakettinumero, useita numeroita
- [JDL: 服务细则 (palveluehdot)](https://www.jdl.com/serviceDetails) – kansainvälinen pikapalvelu: tullit ja verot, arvio vain viitteellinen, ei palautuksia ulkomaille lähetyksen jälkeen
- [JDL: International Express](https://www.jdl.com/en/crossBorder/internationalC2C) – pikakuljetus Kiinasta ulkomaisille vastaanottajille, 0086 950616
- [JDL: Contact Us](https://www.jdl.com/en/contactUs) – palvelunumero 950616, Online Consultation
- [JDL: Company Profile](https://www.jdl.com/en/profile) – 2007, 2017, listautuminen Hongkongiin toukokuussa 2021
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numeromuodot ja linkit, JD:n vaihetekstit ja koodit, GOFO JD:n historiassa, mitä Peek lukee ja jättää pois, JD:n kiinalainen seuranta ja mitkä numerot avaavat sen, siirtyminen GOFO:lle
:::
