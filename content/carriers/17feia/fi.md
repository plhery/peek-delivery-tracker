---
title: 17FEIA paketin seuranta: FEI…YQ-numerot, tilat ja jakelu
description: Seuraa 17FEIA-pakettia (一起飞) Kiinasta: 17-merkkinen FEI…YQ-muoto, "Awaiting carrie scan" ja tullitilat, luovutus DPD/DHL/FedExille ja tuki.
slug: 17feia-paketin-seuranta
published: 2026-12-05
updated: 2026-12-25
---

Seuraa 17FEIA:n (一起飞, Shanghai Hongshan International Logistics / 上海宏杉国际物流) pakettia Kiinasta liittämällä sen 17-merkkinen `FEI…YQ`-numero (`FEI`, kaksi kirjainta kuten `SZ`, kymmenen numeroa ja `YQ`) yllä olevaan kenttään tai sivulle www.17feia.com. 17FEIA lähettää paketit Shenzhenin tai Shanghain varastoistaan, tullaa ne tuontitullissa ja luovuttaa jakelun paikalliselle kumppanille — kun sen tiedot nimeävät DPD Germanyn, DHL:n tai FedExin kumppaninumeron kera, Peek seuraa luovutusta automaattisesti.

## 17FEIA-seurantanumero: miltä se näyttää

Peek tuntee 17FEIA:n numerot muodossa FEI, kaksi kirjainta, kymmenen numeroa ja YQ: kaikkiaan 17 merkkiä. Shenzhenistä lähtevillä paketeilla kaksi kirjainta FEI:n jälkeen ovat SZ. Kaikki alla olevat esimerkit ovat keksittyjä:

| Numero | Mikä se on |
| --- | --- |
| `FEISZ4829105736YQ` | FEI, kaksi kirjainta, kymmenen numeroa ja YQ: 17FEIA:n numero. Peek tunnistaa 17FEIA:n pelkästä numerosta. |
| `FEISZ482910573YQ` | Vain yhdeksän numeroa: ei 17FEIA:n muoto. Tarkista puuttuva numero. |
| `FEISZ4829105736AB` | Kaksi muuta kirjainta kuin YQ lopussa. Peek ei tunnista 17FEIA:aa pelkästä numerosta, mutta kysyy 17FEIA:n seurannalta, onko paketti sillä. |
| `HHWKG4829105736YQ` | YQ lopussa, mutta HHW alussa: [HuaHan Logistics](carrier:huahan)in numero. |

Peekissä pienillä kirjaimilla, välilyönneillä ja yhdysmerkeillä ei ole merkitystä.

**Mistä sen löytää.** Toimitussähköpostista, tilaussivultasi tai huolintapalvelun tililtäsi, jos käytit sellaista. Muutoin katso [miten löydät seurantanumerosi](guide:find-tracking-number). Myöhemmin 17FEIA:n tiedot voivat antaa Peekille myös jakelusta vastaavan kuljetusyhtiön oman numeron.

## 17FEIA:n seurantatilojen selitykset

17FEIA:n tiedot antavat useimmille riveille lyhyen kiinankielisen tunnisteen ja tekstirivin, uusin ensin. Peek näyttää englanninkielisen tekstin ja lukee vaiheen tunnisteesta. 17FEIA:n omat rivit siinä järjestyksessä, jossa paketti yleensä kohtaa ne:

| 17FEIA sanoo | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `Item information received.` | 17FEIA:lla on paketin tiedot, ei vielä itse pakettia. | "Label created" |
| `The package is on the way to the facility.` (`包裹在去设施路上`) | Matkalla 17FEIA:n varastolle, jolla sitä ei vielä ole. | "Label created" |
| `Warehouse receipt.` (`仓库收货`) | 17FEIA:n varasto Shenzhenissä tai Shanghaissa on saanut paketin. | "Received by carrier" |
| `The order has information pending customer confirmation.` (`订单待客户确认`) | Varasto odottaa, että lähetyksen tilannut 17FEIA:n asiakas vahvistaa tilauksen. | "Received by carrier" |
| `Order Confirmed.` (`订单已确认`) | Tilaus on vahvistettu. | "Received by carrier" |
| `Order dispatched from warehouse.` (`订单已出库`) | Paketti lähti varastolta. | "In transit" |
| `Export declaration in progress.` (`出口报关中`) | Pakettia viedään vientitullaukseen Kiinassa, mikä on tavanomainen vaihe ennen lentoa. Tulli ei pidättele sitä, eikä kyse ole oman maasi tullista. | "In transit" |
| `Flight has departed.` (`航班已起飞`) | Lento on lähtenyt Kiinasta. | "In transit" |
| `Flight Arrived at Transit Hub.`, `Flight Departed from Transit Hub.` | Välilasku matkalla, sitten seuraava lento. | "In transit" |
| `Flight Arrived at Clearance Port.` (`航班抵达清关港`) | Laskeutunut paikkaan, jossa paketti käy tuontitullauksessa. | "In transit" |
| `Broker picked up Shipment and delivered to warehouse.` (`清关行提货到仓`) | Tullihuolitsija nouti lähetyksen varastolleen tullausta varten. Ei toimitus sinulle. | "At customs" |
| `Customs Clearance is in progress.` (`清关中`) | Tuontitulli tarkastaa sitä. | "At customs" |
| `Customs inspection in Progress, Release Pending.` (`海关查验，暂未放行`) | Lennon laskeuduttua tullaussatamaan tuontitulli tarkastaa lähetystä eikä ole vielä vapauttanut sitä. | "At customs" |
| `Customs Clearance Completed.` (`清关完成`) | Tuontitulli päästi sen läpi. | "In transit" |
| `Arrived at delivery hub，Awaiting carrie scan.` (`已交仓，等待上网`) | Luovutettu jakelusta vastaavan kuljetusyhtiön varikolle. Tuon yhtiön ensimmäinen skannaus tulee seuraavaksi ("carrie" on seurannan oma kirjoitusasu). | "In transit" |

**Kaksi riviä, jotka eivät muuta tilaa.** `Estimated departure date:` ja päivämäärä on ennen lentoa kirjattu suunnitelma, ei skannaus: Peek jättää sen pois. `Flight delayed.` (`航班延误`) tarkoittaa lennon myöhästymistä: Peek säilyttää edellisen rivin tilan.

**Edistymispalkki.** 17FEIA:n seurantasivu näyttää myös palkin vaiheesta 仓库收货 (varastovastaanotto) vaiheiden 飞机起飞 (kone nousi) ja 飞机落地 (kone laskeutui) kautta vaiheeseen 成功签收 (kuitattu). Peek ei kopioi palkkia, mutta näyttää tunnisteella 成功签收 merkityn rivin tilana "Delivered".

**Jakeluyhtiön rivit.** Luovutuksen jälkeen 17FEIA:n seuranta voi välittää jakelusta vastaavan kuljetusyhtiön skannaukset tunnisteella 运输途中 (kuljetuksessa) kyseisen yhtiön sanamuodolla ja paikalla, kuten DHL:n rivin `The international shipment has been processed in the export parcel center`. Peek lukee ne sanamuodon perusteella: vastaanotto pysyy tilassa "In transit", kun taas jakeluun lähtö tai toimitus vie tilan eteenpäin.

**Miksi kellonajat näyttävät olevan epäjärjestyksessä.** Kiinan varastovaiheet ovat Pekingin ajassa (UTC+8), talvella 8 tuntia Lontoota ja 13 tuntia New Yorkia edellä. Jakeluyhtiön skannaukset ovat paikallisessa ajassa. Lento- ja tullirivit eivät kerro paikkaa, eikä 17FEIA:n niille antama aikavyöhyke aina vastaa todellista. Seuraa rivien järjestystä.

## Kuka toimittaa 17FEIA:n paketit

Tuontitullauksen jälkeen 17FEIA luovuttaa paketin kuljetusyhtiölle, joka vie sen perille sinulle. Sivustolla [17feia.com](https://www.17feia.com/) 17FEIA mainostaa toimitusta nopeimmillaan 7 päivässä Eurooppaan, 6 päivässä Britanniaan ja 12 päivässä Yhdysvaltoihin.

**Mitä Peekin koodi näyttää.** Peek tuntee kolme nimeä, joita 17FEIA käyttää kumppaneistaan: DPD-DE on [DPD Germany](carrier:dpd-de), DE-DHL on [DHL](carrier:dhl) Saksassa ja FEDEX-GROUND on [FedEx](carrier:fedex). Se lukee 17FEIA:n tiedoista viisi kohdemaata: Saksa, Ranska, Alankomaat, Puola ja Yhdysvallat. Yksi Peekin koodin historioista näyttää DHL:n Saksassa ottavan vastaan Ranskaan matkalla olevan paketin luovuttaakseen sen siellä jakelua hoitavalle yhtiölle.

**Epäonnistunut toimitus.** Toimitusyritykset ja nouto noudattavat jakelusta vastaavan kuljetusyhtiön sääntöjä: kysy siltä sen omalla numerolla. Katso [epäonnistunut toimitus](guide:missed-delivery).

**Tulli EU:ssa.** EU:n ulkopuolelta verkossa ostetuista tavaroista peritään 1. heinäkuuta 2026 alkaen €3 tulli tavaraerää kohden enintään €150 arvoisista paketeista sekä 1. marraskuuta 2026 alkaen €2 unionin käsittelymaksu tavaraerää kohden arvosta riippumatta. Tavaraerä tarkoittaa tavaroita, joilla on sama tullinimike, kuvaus ja tarvittaessa alkuperä. Peek ei päässyt tarkistamaan, miten nämä peritään 17FEIA-paketilta: kysy myyjältä tai huolintapalvelultasi, sisältyivätkö ne hintaasi. Muualla maksettava summa riippuu maastasi. Kun tuontitulli tarkastaa lähetystä eikä ole vielä vapauttanut sitä, 17FEIA:n tiedoissa lukee `Customs inspection in Progress, Release Pending.` Katso [tullissa olevat paketit](guide:customs), ja ennen kuin maksat tekstiviestin tai sähköpostin perusteella, [toimitushuijausviestit](guide:delivery-scam-texts).

## 17FEIA-paketti ei päivity, on kadonnut tai palautettu

17FEIA työskentelee sille, joka tilasi lähetyksen: myyjälle tai käyttämällesi huolintapalvelulle. Jos paketti on myöhässä, kadonnut, vaurioitunut tai palautettu, ota ensin yhteyttä heihin.

**Numeroa ei löydy.** Tuntemattomalle numerolle 17FEIA:n seuranta ei näytä etenemistä. Paketti näyttää "Waiting for 17FEIA" ja Peek jatkaa tarkistamista. Jos 17FEIA ei vieläkään tunne numeroa kahden päivän kuluttua eikä mikään muukaan ole vastannut sille, Peek kertoo siitä ja lisää, että voi kestää päiviä, ennen kuin ulkomailta tuleva paketti näkyy seurannassa. Tarkista numero lähetysviestistä: FEI, kaksi kirjainta, kymmenen numeroa, YQ.

**Jumissa tilassa `The order has information pending customer confirmation.`** Jos käytit huolintapalvelua, tarkista tilisi tai viestisi siellä. Muutoin kysy myyjältä.

**Hiljaista lennon jälkeen.** Rivin `Flight has departed.` jälkeen ei välttämättä tule mitään uutta päiväkausiin. Neljän päivän jälkeen ilman uutta riviä Peek merkitsee paketin tuon rivin päivällä ("No tracking update since Mon 12 Oct"). Katso [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating) ja [Kiinasta tulevien pakettien seuranta](guide:tracking-from-china).

**Toimitettu, mutta mitään ei tullut.** Tarkista kotisi ympäristö ja kysy naapureilta, sitten jakeluyhtiöltä ja myyjältä. Katso [toimitettu mutta ei vastaanotettu](guide:delivered-not-received).

**Kadonnut tai palautettu.** Pyydä myyjältä tai huolintapalvelulta hyvitystä tai uutta pakettia. Katso [kadonneet paketit](guide:lost-parcel) ja [palautettu lähettäjälle](guide:returned-to-sender).

## 17FEIA:n yhteystiedot ja asiakaspalvelu

Sivustolla [17feia.com](https://www.17feia.com/) 17FEIA ilmoittaa (23.12.2026) puhelinnumeron `400-880-9976`, joka on kiinalainen palvelunumero, sähköpostin `info@17feia.com` ja Shanghain toimiston osoitteen: `上海市闵行区中春路7001号明谷科技园G栋7层`. Tilauksestasi kysy myyjältä tai huolintapalvelulta, joka tilasi lähetyksen: he ovat 17FEIA:n asiakkaita. Jakelusta kysy jakelusta vastaavalta kuljetusyhtiöltä.

## Seuraa 17FEIA-pakettia Peekillä

[Peek](/) tunnistaa 17FEIA:n heti FEI…YQ-numerosta ("Detected carrier"): mikään muu Peekin seuraama kuljetusyhtiö ei käytä tätä muotoa. Myös linkki 17FEIA:n seurantasivulle, jossa numero on kohdan `orderNumber=` jälkeen, toimii. Postinumeroa tai tiliä ei tarvita.

Liitä kaikki muutkin numerot, kuten jakeluyhtiön numero, silti: Peek seuraa yli 5 500 kuljetusyhtiötä. Kun muoto sopii useille kuljetusyhtiöille mutta ei yhdellekään varmasti, Peek näyttää "Checking tracking services…" kysellessään ympäriinsä; kun se ei sovi millekään, Peek etsii sen, kun olet lisännyt paketin. Jos haluat valita yhtiön itse, napauta "Change" ja hae nimellä 17FEIA, Feia tai 一起飞, tai käytä jo lisäämässäsi paketissa kohtaa "Change carrier". Peek kysyy 17FEIA:lta vain numeroista, jotka koostuvat osista FEI, kaksi kirjainta, kymmenen numeroa ja kaksi kirjainta: muunlaiselle numerolle rivi kertoo, että 17FEIA "doesn’t issue numbers like this one".

Peek näyttää tilan, jokaisen rivin 17FEIA:n englanninkielisessä muodossa paikkoineen silloin kun se mainitaan, sekä kohdemaan. Se lukee varastovaiheet Pekingin ajassa ja jakeluyhtiön skannaukset niiden paikan paikallisessa ajassa sekä näyttää kellonajat laitteesi aikavyöhykkeessä. Lento- ja tullirivit eivät mainitse paikkaa, joten Peek ottaa kellon niitä ympäröivistä riveistä: Pekingin aika siihen asti, kun rivi kertoo lennon saapuneen, sen jälkeen jakeluyhtiön kello, jos 17FEIA välittää sen skannauksia, muutoin oman maasi kello. Nämä kellonajat voivat heittää muutamalla tunnilla. Peek jättää pois edistymispalkin, lähtömaan, postinumerot ja painon. 17FEIA ei anna arvioitua toimituspäivää, palvelun nimeä, lähettäjän tai vastaanottajan tietoja eikä toimitustodistusta.

Kun 17FEIA nimeää DPD Germanyn, DHL:n tai FedExin kyseisen kuljetusyhtiön muotoisen numeron kera, pakettikortti kertoo sen (esimerkiksi "Delivery with DPD Germany") ja listaa tuon numeron 17FEIA:n numeron perään. Kun kyseisellä yhtiöllä on vasta ennakkoilmoitus paketista ilman omaa skannausta, kortissa lukee sen sijaan "Announced to …, not received yet". Heti kun tuo yhtiö näyttää skannauksen, joka on vähintään yhtä tuore kuin 17FEIA:n uusin, Peek seuraa pakettia siellä ja säilyttää 17FEIA:n historian. Kun 17FEIA:n seurantaan ei saada yhteyttä, Peek kysyy sen sijaan seurantapalveluilta ja näyttää niiden historian niiden sanamuodolla.

Kun pidät paketin auki tai sen toimituspäivänä ilmoitusten ollessa päällä, Peek tarkistaa enintään 10 minuutin välein ja enintään 2 minuutin välein klo 6:00 paikallista aikaa alkaen päivänä, jona paketti menee jakeluun, kunhan 17FEIA:n oma seuranta vastaa (pelkkien seurantapalvelujen kautta kerran tunnissa, 3 tunnin välein hiljaisen päivän jälkeen ja enintään 15 minuutin välein samana päivänä); muulloin kerran tunnissa. Kun toimituspäivänä on kulunut muutama tunti ilman uutisia, Peek tarkistaa harvemmin. Kahden uutisettoman päivän jälkeen (12 tuntia, kun paketti näyttää yhä "Label created" tai "Received by carrier") Peek tarkistaa kerran tunnissa, ja 6 tunnin välein seitsemän uutisettoman päivän jälkeen tilassa "Label created". Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Se voi ilmoittaa sinulle valinnoilla "Every scan", "Important steps" tai "Delivery only"; "Important steps" sisältää tullin tullaussatamassa, ei vientitullausta Kiinassa. Peek ei voi ottaa yhteyttä 17FEIA:aan, myyjään tai huolintapalveluusi puolestasi.

## Kysymyksiä 17FEIA-seurannasta

### Mikä on 17FEIA (一起飞)?

17FEIA (Shanghai Hongshan International Logistics / 上海宏杉国际物流) on kiinalainen kansainvälinen logistiikkayhtiö, joka vastaanottaa paketit Shenzhenin tai Shanghain varastoillaan, lähettää ne ulkomaille lentoteitse tai rekalla ja luovuttaa ne paikalliselle kuljetusyhtiölle tuontitullauksen jälkeen. Sen rahtikirjanumerot ovat 17 merkkiä pitkiä: `FEI`, kaksi kirjainta, kymmenen numeroa ja `YQ`.

### Missä voin seurata FEI…YQ-numeroa?

Liitä koko 17-merkkinen `FEI…YQ`-numero (tai `17feia.com`-linkki, jossa on `orderNumber=`) yllä olevaan kenttään Peekissä, joka tunnistaa 17FEIA:n heti, tai hae se suoraan osoitteessa www.17feia.com.

### Mitä "Arrived at delivery hub，Awaiting carrie scan." tarkoittaa 17FEIA-seurannassa?

Tuontitullaus on valmis ja 17FEIA on vienyt paketin paikallisen jakeluyhtiön varikolle ("carrie" on 17FEIA:n kirjoitusasu), jossa se odottaa tuon yhtiön ensimmäistä skannausta. Heti kun paikallinen kuljetusyhtiö skannaa sen, sen seuranta voi päivittyä 17FEIA:n seurantaa nopeammin.

### Kuka toimittaa 17FEIA-paketit tullin jälkeen?

Paikallinen kuljetusyhtiö, jolle 17FEIA luovuttaa paketin tuontitullauksen jälkeen. Peekin koodi tunnistaa luovutukset DPD Germanylle (`DPD-DE`), DHL:lle Saksassa (`DE-DHL`) ja FedExille (`FEDEX-GROUND`), kun 17FEIA:n tiedot sisältävät kyseisen yhtiön ja numeron; muutoin kysy myyjältä tai huolintapalvelulta.

### Kehen otan yhteyttä, jos 17FEIA-pakettini on jumissa tai kadonnut?

Ota yhteyttä myyjään tai huolintapalveluun, joka tilasi lähetyksen: he ovat 17FEIA:n asiakas (sen sivustolla ovat puhelinnumero `400-880-9976` ja sähköposti `info@17feia.com`). Kun paikallinen kuljetusyhtiö on skannannut paketin, ota jakelusta yhteyttä siihen.

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 tulli tavaraerältä enintään €150 asti 1. heinäkuuta 2026 alkaen, €2 unionin käsittelymaksu 1. marraskuuta 2026 alkaen
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 tavaraerältä arvosta riippumatta, mikä on tavaraerä
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nimet, numeromuoto ja lähdöt Shenzhenistä, seuranta ja linkki, tunnisteet, rivit ja vaiheet (mukaan lukien tullitarkastus), edistymispalkki, varastot, kellonajat, kumppanit, kohdemaat, mitä Peek lukee, luovutus
:::
