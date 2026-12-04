---
title: Straightship-seuranta: STRTD-numerot, tilat ja toimitus
description: Seuraa Straightship-pakettia Kanadassa (STRTD, STRCA, STSH): mitä ReadyForShipping ja "delivered before 9:00pm" tarkoittavat, tulli ja asiakaspalvelu.
slug: straightship-paketin-seuranta
published: 2026-10-23
updated: 2026-11-27
---

Seuraa Straightship-pakettia Kanadassa liittämällä `STRTD`-, `STRCA`- tai `STSH`-seurantakoodisi yllä olevaan kenttään tai sivustolle [straightship.com](https://www.straightship.com/new/). Burnabyssa Brittiläisessä Kolumbiassa toimiva Straightship tekee yhteistyötä muun muassa SHEINin kanssa ja jakaa omilla kuljettajillaan (sen mukaan yli 85 toimituskeskusta kattaa 95% Kanadan väestöstä); jätä jäljessä laahaava `ReadyForShipping`-yhteenveto huomiotta ja seuraa historian uusinta riviä (kaikki aikaleimat ovat UTC-ajassa), tai ota yhteyttä +1 (800) 452-3304 / SS@straightship.com epäonnistuneen toimitusyrityksen jälkeen.

## Straightship-seurantakoodi: miltä se näyttää

Straightship ei julkaise numeromuotoa. Peekin tuntemat koodit näyttävät tältä, keksityillä numeroilla:

| Koodi | Mikä se on |
| --- | --- |
| `STRTD482910573` | STRTD ja 9 numeroa. |
| `STRTD4829105736491827` | STRTD ja 16 numeroa (myös 17 esiintyy). |
| `STRCA4829105736498` | STRCA ja 13 numeroa. |
| `STSHYW48291057364` | STSH, kaksi kirjainta ja 11 numeroa. |

Pienillä kirjaimilla ja välilyönneillä ei ole Peekissä merkitystä. Straightshipin seuranta vastaa tuntemattomaan numeroon `No results found!`: tarkista numero kaupan sähköpostista. Etkö löydä koodia lainkaan? Katso [miten löydät seurantakoodisi](guide:find-tracking-number) ja SHEIN-tilauksen kohdalla [SHEIN-tilausten seuranta](guide:shein-orders).

## Straightshipin seurantatilojen selitykset

Straightshipin seuranta on englanninkielinen. Se näyttää yhteenvedon, jossa on "Package Status", historian yläpuolella, jossa näkyvät kunkin skannauksen aika, tila ja paikkakunta. Yleensä näkyvät rivit suurin piirtein siinä järjestyksessä kuin paketti kohtaa ne:

| Straightship sanoo | Mitä se tarkoittaa sinulle |
| --- | --- |
| `Package information is created in the system` | Kauppa loi osoitekortin. Paketti ei ole vielä Straightshipillä: se on yhä myyjällä tai matkalla Aasiasta. |
| `Package Received with Origin Scan warehouse` | Straightshipin ensimmäinen skannaus Kanadassa paikkakunnan ja provinssin kanssa. |
| `Package is received at a Straightship station` | Paketti saapui yhteen Straightshipin varikoista. Vanhemmilla sivuilla lukee `Arrived at Facility`. |
| `Package arrived at transit station` | Läpikulkuvarikolla, matkalla paikalliselle varikollesi. |
| `Package is in transit to a Straightship station` | Matkalla varikoiden välillä ennen jakavaa varikkoa. |
| `Loading` | Kuormataan varikolla ennen jakelukierrosta. Voi näkyä kahdesti sekuntien välein. |
| `Package will be delivered before 9:00pm` | Jakelussa tänään. Toimitus tai toimitusyritys tapahtuu samana päivänä. |
| `Attempted Delivery` | Kuljettaja yritti, mutta ei voinut toimittaa. |
| `Shipment delayed` | Myöhässä. Straightship ei kerro syytä seurannassa. |
| `Delivered` | Toimitettu paikkakunnan ja provinssin kanssa. |
| `Package is being returned to shipper` | Matkalla takaisin myyjälle. |

Kaksi epäonnistuneen yrityksen riviä kertoo, mitä tehdä. `An attempt was made to deliver your package-consignee closed (please e-mail SS@straightship.com to make arrangement)` tarkoittaa, että osoite oli suljettu; sama rivi tekstillä `unable to leave package at safe location` tekstin `consignee closed` tilalla tarkoittaa, ettei kuljettaja löytänyt turvallista paikkaa jättää pakettia. Molemmat pyytävät lähettämään sähköpostia Straightshipille seuraavan toimituksen sopimiseksi.

Kolme asiaa hämmentää ihmisiä:

- **Yhteenveto laahaa perässä.** "Package Status" voi jäädä tilaan `ReadyForShipping` (tai `Ready For Shipping`) paketin liikkuessa varikoiden välillä. Lue historiaa: sen uusin rivi ratkaisee. Myöhempiä arvoja ovat `Shipped`, `Delivered` ja `ReturnedToSender`.
- **"In progress" ei tarkoita jakelussa.** `Delivery is in progress` ja `Your order is in Progress` ilmestyvät toteutumattoman toimituksen jälkeen, joskus päiviä myöhemmin ja ennen palautusta. Lähetä sähköpostia Straightshipille, jos näet ne.
- **Ajat ovat UTC-ajassa.** Seuranta kertoo historian alla, että jokainen aika on Coordinated Universal Time -ajassa. Iltaskannaus Kanadassa näyttää siksi seuraavan päivän päivämäärän.

Palautettavana oleva paketti voidaan yhä skannata varikolla ja lähettää uudelleen jakeluun: `Package is being returned to shipper` ei ole aina viimeinen rivi.

## Straightship-toimitus Kanadassa: kuka paketin tuo

Straightshipin seuranta on tarkoitettu Kanadaan: sen otsikko on "Canada B2C Shipment Tracking". Straightship kertoo oman toimitusverkostonsa kattavan 95% Kanadan väestöstä yli 85 toimituskeskuksella, ja jakelurivi lupaa toimituksen ennen klo 21. Se toimittaa perille myös kiinalaisen logistiikkayrityksen [JS Express](carrier:js-express) paketteja: JS Expressin seuranta näyttää Straightshipin skannaukset Kanadassa, ja kun JS Expressin tietueessa on `STRTD`- tai `STRCA`-numero, Peek kysyy myös Straightshipiltä.

Paketeille, jotka se tuo Kanadaan Yhdysvalloista, Straightship tarjoaa eri vaihtoehtoja viimeisen mailin kuljettajiksi: oman verkostonsa, [Canada Postin](carrier:canada-post) tai [UPS:n](carrier:ups) sekä englanninkielisellä sivullaan [Purolatorin](carrier:purolator), mutta kiinankielisellä sivullaan FedExin. Valinta riippuu lähetyksestä. Straightship kertoo palvelun toimittavan 6–10 päivässä ja tullaavan 24 tunnissa. Sen seuranta näyttää vain Straightshipin omat varikot eikä nimeä muuta kuljetusyhtiötä tai toista numeroa.

Straightship ei julkaise sääntöjä siitä, montako yritystä se tekee, jättääkö se ilmoituslapun tai kuinka kauan se säilyttää toimittamatonta pakettia varikolla. Sen se kuitenkin kertoo:

- **Epäonnistuneen yrityksen jälkeen** lähetä sähköpostia osoitteeseen SS@straightship.com, kuten seurantarivi pyytää, ja liitä seurantakoodi.
- **Osoitteen tai puhelinnumeron muuttamiseksi** käytä yhteydenottolomaketta ja valitse "Address and/or contact details update".
- **Toimitustodistus**: seuranta näyttää uusimman tilan ja toimituskuvan, kun se on saatavilla ("and POD image (Where available)").

## Tulli Aasiasta saapuvalle Straightship-paketille

Straightship tullaa lähetykset niitä käyttävien yritysten puolesta, ja kiinankielisen palvelusivun mukaan se voi kerätä verot Kanadassa (`DDU`). Jos sinua pyydetään maksamaan Straightship-paketista, tarkista asia ensin myyjältä. SHEIN sanoo, että kaikki sen Kanadaan menevät tilaukset toimitetaan tullattuna ilman tullimaksuja sinulle. Muut seurantapalvelut voivat näyttää tilan `Customs Released` ennen ensimmäistä skannausta Kanadassa; Straightshipin oma seuranta ei näytä. Ennen ensimmäistä skannausta historiassa voi näkyä myös `Customs Held For Examination` tullin tutkiessa pakettia, tai `Customs Rejected`, mikä ei aina tarkoita loppua: yhdessä Peekin seuraamassa paketissa tulli tutki sen ja vapautti sen kaksi päivää myöhemmin. Peek näyttää molemmat rivit tilana "At customs"; jos tila pysyy päiviä, kysy myyjältä.

Maksettava summa riippuu arvosta ja tavaroiden alkuperästä. Kuriirilla ei makseta mitään 20 CAD asti Kiinasta tai mistä tahansa muusta maasta paitsi Yhdysvalloista ja Meksikosta, ja sen yli menevät tullit ja verot. Yhdysvalloista tai Meksikosta ei makseta mitään 40 CAD asti, vain verot 150 CAD asti sekä tullit ja verot sen yli.

Kuriirilla saapuvissa paketeissa Canada Border Services Agency (CBSA) antaa kuriirin hoitaa tullit ja verot puolestasi. CBSA kertoo kuriirin ottavan sinuun yhteyttä tullien ja verojen maksamisen järjestämiseksi ennen toimitusta ja pitävän pakettia, kunnes maksat, ja että kuriirin tullausmaksut ovat erillisiä tulleista ja veroista eivätkä CBSA:n hallinnassa. CBSA ei koskaan ota sinuun yhteyttä puhelimitse, tekstiviestillä tai sähköpostitse kysyäkseen Social Insurance Number -tunnustasi tai korttinumeroasi: sellainen viesti on huijaus. Maksut, poikkeukset ja palautukset löytyvät oppaasta [tulliin jääneet paketit](guide:customs).

## Straightship-paketti ei saavu, kadonnut tai palautettu

**Kuka toimii.** Straightshipin asiakkaita ovat sen kanssa lähettävät myyjät ja alustat, eikä se julkaise reklamaatioreittiä vastaanottajille. Hyvitystä tai uutta pakettia varten ota yhteys kauppaan; SHEINin kohdalla katso [SHEIN-tilausten seuranta](guide:shein-orders).

**Jumiutunut ennen Kanadaa.** `Package information is created in the system` ilman jatkoa tarkoittaa, ettei paketti ole vielä saapunut Straightshipille Kanadaan. Se voi olla yhä matkalla Aasiasta. Kysy myyjältä, milloin se lähti; katso [paketin seuranta Kiinasta](guide:tracking-from-china).

**Ei päivityksiä Kanadassa.** Jos mikään ei liiku useaan päivään varikkoskannauksen jälkeen tai näkyy `Shipment delayed`, käytä Straightshipin yhteydenottolomaketta valinnalla "Delivery Status Enquiry". Lisää oppaassa [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating).

**Merkitty toimitetuksi, mutta ei löydy.** Etsi toimituskuvaa Straightshipin seurannasta (sitä ei aina ole), tarkista sitten naapurit, talosi postihuone ja turvalliset paikat ovesi ympäriltä. SHEIN lisää, että harvinaisissa tapauksissa paketti näkyy toimitettuna jopa 48 tuntia ennen saapumistaan. Käytä sitten lomakkeen kohtaa "Delivered Order Not Received" ja ilmoita myyjälle; SHEIN-tilauksessa etsi Omat tilaukset -osiosta "Parcel Delivered, Not Received" -painiketta, joka käynnistää hyvityspyynnön. Katso [toimitettu mutta ei saatu](guide:delivered-not-received).

**Palautettu.** `Package is being returned to shipper` tarkoittaa, että paketti palaa myyjälle. Pyydä myyjää hyvittämään tai lähettämään se uudelleen; katso [palautettu lähettäjälle](guide:returned-to-sender).

## Straightship-yhteystiedot ja asiakaspalvelu

Marraskuun 14. päivänä 2026 tarkistettuna Straightship ilmoittaa:

- **Puhelin**: +1 (800) 452-3304, maanantaista perjantaihin klo 08:00–21:00 ja lauantaina klo 08:00–16:00, Eastern time.
- **Sähköposti**: SS@straightship.com, epäonnistuneiden toimitusyritysten riveissä annettu osoite.
- **Yhteydenottolomake**: [yhteystietosivulla](https://www.straightship.com/new/contact.html), seurantakoodi vaaditaan. Straightship pyytää odottamaan vastausta 2 arkipäivää.

Itse tilausta, hyvitystä tai palautusta varten ota yhteys myyjään.

## Straightship-paketin seuranta Peekillä

[Peek](/) tunnistaa Straightshipin heti yllä olevien muotojen `STRTD`- tai `STRCA`-numerosta, jota yksikään muu sen luettelon kuljetusyhtiö ei jaa. `STSH`-numerosta se ei suoraan tunnista, sillä osa sopii myös Colis Privén numeroihin: Peek kysyy Straightshipiltä, onko paketti sillä, ja valitsee sen, kun vastaus on myönteinen. Jos Straightship ei tule esiin, napauta "Change" ja valitse se kohdasta "Fits this number". Myös straightship.com-seurantalinkin (`/track-your-shipment/tracking-id/` ja numero) voi liittää. Peek seuraa Straightshipillä vain näitä muotoja: jos valitset Straightshipin "Change"-valinnalla muulle numerolle, Peek sanoo sen olevan "doesn’t issue numbers like this one". Muun muotoiselle Straightship-numerolle käytä Straightshipin omaa seurantaa.

Peek lukee Straightshipin omaa seurantaa ja näyttää tilan, historian kunkin skannauksen paikkakunnan ja provinssin kanssa sekä toimitusajan. Se lukee seurannan ajat UTC-aikana seurannan ilmoituksen mukaisesti ja näyttää ne laitteesi aikavyöhykkeessä; peektracker.comissa sekä iPhone- ja Android-sovelluksissa historia päättyy tekstiin "Times are in your time zone:" ja sen nimeen. `Package will be delivered before 9:00pm` lasketaan jakelussa olevaksi, yritysrivit epäonnistuneiksi yrityksiksi ja `Delivery is in progress` matkalla olevaksi. Peek ei näytä arvioitua toimituspäivää ja jättää pois asiakasviitteen ja toimituskuvan: katso ne Straightshipin seurannasta. Koska Straightship ei nimeä muuta kuljetusyhtiötä, Peek seuraa Straightship-numeroa loppuun saakka.

Kun pidät paketin auki, tai sen toimituspäivänä ilmoitusten ollessa päällä, Peek tarkistaa enintään 10 minuutin välein, tai 2 minuutin välein klo 6.00 Pacific time alkaen sinä päivänä, jona Straightship skannaa paketin jakeluun, iltatoimitukset mukaan lukien, kun Straightshipin oma seuranta vastaa (pelkkien seurantapalvelujen kautta tunnin välein, hiljaisen vuorokauden jälkeen 3 tunnin välein ja sinä päivänä enintään 15 minuutin välein); muulloin kerran tunnissa. Kahden uutisettoman päivän jälkeen (12 tunnin jälkeen, kun paketti näyttää yhä "Label created" tai "Received by carrier") Peek tarkistaa tunnin välein, ja 6 tunnin välein seitsemän päivän jälkeen ilman uutisia tilassa "Label created". Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Se voi ilmoittaa sinulle vaihtoehdoilla "Every scan", "Important steps" tai "Delivery only". Se ei voi ottaa yhteyttä Straightshipiin tai myyjään puolestasi.

## Kysymyksiä Straightship-seurannasta

### Miksi Straightship sanoo yhä ReadyForShipping?

Straightshipin "Package Status" -yhteenveto voi jäädä tilaan `ReadyForShipping` (tai `Ready For Shipping`) vaikka paketti liikkuu jo varikoiden läpi Kanadassa. Lue aina uusin aikaleimattu skannaus sen alla olevasta historiasta (ajat ovat UTC-ajassa).

### Mitä "Package will be delivered before 9:00pm" tarkoittaa?

Pakettisi on tänään jakelussa Straightshipin kuljettajalla, ja toimitus tai toimitusyritys tapahtuu samana päivänä. Epäonnistuneen yrityksen (`consignee closed` tai `unable to leave package at safe location`) jälkeen lähetä sähköpostia osoitteeseen SS@straightship.com seurantakoodisi kanssa uuden toimituksen sopimiseksi.

### Onko Straightship luotettava?

Kyllä. Straightship Solutions Limited toimii Burnabyssa Brittiläisessä Kolumbiassa, listaa yli 85 toimituskeskusta jotka kattavat 95% Kanadan väestöstä, tekee yhteistyötä SHEINin, Canada Postin, FedExin, COSCOn ja YTOn kanssa ja tarjoaa tukea numerossa +1 (800) 452-3304 (ma–pe 08:00–21:00, la 08:00–16:00 ET).

### Kuinka kauan Straightshipin toimitus kestää?

Straightship ilmoittaa 6–10 päivää (tullaus 24 tunnin sisällä) USA–Kanada-palvelulleen eikä julkaise kiinteää kuljetusaikaa Aasiasta — seuraa kaupan tilausarviota kunnes `Package will be delivered before 9:00pm` ilmestyy.

### Kuka toimittaa Straightship-paketit?

Straightshipin omat kuljettajat ympäri Kanadaa seurannan mukaisesti; USA–Kanada-lähetyksille Straightship listaa viimeisen mailin vaihtoehdoiksi myös Canada Postin, UPS:n ja Purolatorin (tai FedExin kiinankielisellä palvelusivullaan).

:::sources
- [Straightship: Home](https://www.straightship.com/new/) – Aasiasta Pohjois-Amerikkaan, oma kalusto, seurantakenttä, POD-kuva, kumppanit, puhelin, sähköposti, aukioloajat (luettu 14. marraskuuta 2026)
- [Straightship: About](https://www.straightship.com/new/about.html) – ovelta ovelle Aasiasta Pohjois-Amerikkaan
- [Straightship: Services](https://www.straightship.com/new/services.html) – oma verkosto joka kattaa 95% Kanadan väestöstä; USA–Kanada-palvelu 6–10 päivässä, tulli 24 tunnissa, viimeisen mailin vaihtoehdot oma verkosto, Canada Post, Purolator tai UPS; tullaus
- [Straightship: 服务 (services, Chinese)](https://www.straightship.com/new/cn/services.html) – sama USA–Kanada-palvelu omalla verkostolla, Canada Postilla, FedExillä tai UPS:llä viimeiselle mailille
- [Straightship: Resources](https://www.straightship.com/new/resources.html) – yli 85 toimituskeskusta, yli 500 000 Amazon-pakettia päivässä, Walmart ja Costco (luettu 14. marraskuuta 2026)
- [Straightship: Contact](https://www.straightship.com/new/contact.html) – yhteydenoton syyt, seurantakoodi pakollinen, 2 arkipäivää (luettu 14. marraskuuta 2026)
- [Straightship: Privacy Policy](https://www.straightship.com/new/privacy.html) – Straightship Solutions Limited, Burnaby
- [CBSA: Importing casual goods by courier](https://www.cbsa-asfc.gc.ca/import/courier/lvs-efv/prsn-eng.html) – kuriirit hoitavat tullit ja verot, tullausmaksut CBSA:n hallinnan ulkopuolella
- [CBSA: Protect yourself against fraud](https://www.cbsa-asfc.gc.ca/security-securite/pyaf-pvcf-eng.html) – kuriiri järjestää maksun ennen toimitusta ja pitää pakettia, ei SIN- tai korttipyyntöjä
- [CBSA: Low-value shipment thresholds](https://www.cbsa-asfc.gc.ca/services/cusma-aceum/lvs-efv-eng.html) – kuriirilla: 20 CAD muista maista, 40 CAD ja 150 CAD USA:sta ja Meksikosta
- [SHEIN Canada: Are there any additional fees for customs?](https://ca.shein.com/faq/detail?id=2307) – tilaukset Kanadaan toimitetaan tullattuna
- [SHEIN Canada: My order is marked as delivered, but I haven't received it](https://ca.shein.com/faq/detail?id=2362) – toimitettu jopa 48 tuntia etuajassa, Parcel Delivered, Not Received
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mitä Peek näyttää, numeromuodot, skannaustekstit, UTC-huomautus, yhteenvetoarvot, `Customs Released` muissa seurannoissa, kahden päivän jälkeen vapautetut tullipidätykset, luovutus JS Expressiltä
:::
