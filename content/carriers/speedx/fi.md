---
title: SpeedX paketin seuranta: tilat, toimitusyritykset, tuki
description: Seuraa SpeedX-pakettia USA:ssa: miltä SPX-seurantanumero näyttää, mitä SpeedX:n tilat tarkoittavat, toimitusyritykset, kuvat ja miten tavoitat tuen.
slug: speedx-paketin-seuranta
published: 2026-12-04
updated: 2026-12-25
---

SpeedX (Speed Xpress Inc., New Hyde Park, New York) on viimeisen mailin jakeluyhtiö, joka toimittaa verkkokauppatilauksia ovelle Yhdysvalloissa. Seuraa pakettia osoitteessa [tracking.speedx.io](https://tracking.speedx.io/) tai liitä sen numero yllä olevaan kenttään. Numero tulee kaupasta, josta tilasit: SpeedX luo osoitekortin kaupalle, joten kaupalla on numero ennen kuin paketti on SpeedX:llä.

## SpeedX-seurantanumero: muoto ja mistä sen löytää

SpeedX kertoo kaikkien numeroidensa alkavan kirjaimilla `SPX`. Käytännössä se on SPX, kolme kirjainta ja sitten 12 tai 18 numeroa. Muodot keksityillä merkeillä:

| Muoto (keksitty) | Mikä se on |
| --- | --- |
| `SPXLGA482910573649` | SPX, 3 kirjainta ja 12 numeroa (18 merkkiä) |
| `SPXLGA482910573649182736` | SPX, 3 kirjainta ja 18 numeroa (24 merkkiä) |

Peek ei välitä pienistä kirjaimista eikä välilyönneistä.

**Mistä se löytyy.** Katso kaupan toimitusviestistä tai tilaussivultasi. Jos et löydä sitä, SpeedX neuvoo kysymään myyjältä; [seurantanumeron löytäminen](guide:find-tracking-number) luettelee muita paikkoja etsiä. SpeedX voi myös lähettää tekstiviestipäivityksiä, kun paketti on jakelussa, ja niihin voi ilmoittautua sen verkkosivuilla.

**Samankaltaiset numerot.** `SPX`, jota seuraavat pelkät numerot, ei vastaa kumpaakaan muotoa. Ei myöskään `SPXPH` ja numerot: se on SPX Express Filippiineillä, eri yhtiö. Jos `SPX…`-numerossa on numero liikaa tai liian vähän, vertaa sitä kaupan sähköpostiin. SpeedX:n numerot eivät koskaan mene päällekkäin [UniUni](carrier:uniuni)n, [GOFO](carrier:gofo)n tai [USPS](carrier:usps):n numeroiden kanssa. Jos numeroa ei silti löydy, SpeedX suosittelee tarkistamaan myyjältä: pakettisi saattaa olla toisella viimeisen mailin jakeluyhtiöllä.

## Mitä SpeedX:n seurantatilat tarkoittavat

SpeedX:n seurantasivu on vain englanniksi. Nämä ovat rivit, jotka paketti yleensä kohtaa järjestyksessä.

| SpeedX:n tila | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `Shipping Label Created` | Kauppa loi osoitekortin. Paketti ei ole vielä SpeedX:llä. | "Label created" |
| `Pickup Requested` | Kauppa tilasi SpeedX:ltä noudon paketille. Paketti ei ole vielä SpeedX:llä. | "Label created" |
| `Parcel Picked Up` | SpeedX:n kuljettaja on noutanut paketin kaupasta. | "Received by carrier" |
| `Processing at Origin Facility` | SpeedX:llä on paketti, ja sitä lajitellaan ensimmäisessä toimipisteessä. | "In transit" |
| `In transit to destination facility` | Matkalla SpeedX:n toimipisteiden välillä. | "In transit" |
| `Processing at Transit Facility` | Lajiteltu matkan varrella olevassa toimipisteessä. | "In transit" |
| `Arrival at Destination Facility` | Se on saapunut aluettasi palvelevaan toimipisteeseen. | "In transit" |
| `Processing at Designated Facility` | Lajiteltu siellä kuljettajan reitille. | "In transit" |
| `Out for Delivery` | Kuljettajalla, ja matkalla luoksesi tänään. | "Out for delivery" |
| `Attempted Delivery: No access` | Kuljettaja ei päässyt ovellesi: portti, kerrostalo, rakennustyömaa tai huono sää. | "Delivery attempted" |
| `Delivered` | Toimitettu. Sivu kertoo, minne se jätettiin, esimerkiksi postihuoneeseen, ja näyttää kuvan. | "Delivered" |
| `Waiting for collection from Parcelshop` | Kierroksen jälkeen paketti jätettiin noutopisteeseen (parcelshop), jossa se odottaa noutoasi. | "Ready for pickup" |
| `Self picked up from Parcelshop` | Paketti on noudettu noutopisteestä. | "Delivered" |
| `Parcel Void` | SpeedX merkitsi ongelman paketin kanssa. Kysy kaupalta. | "Needs attention" |
| `Exception- Parcel not found at the sort facility` | Pakettia ei löytynyt lajittelukeskuksesta. Kysy kaupalta. | "Needs attention" |
| `Parcel Disposal` | SpeedX ilmoitti ongelmasta eikä selitä sitä. Kysy kaupalta, mitä tapahtuu seuraavaksi. | "Needs attention" |

Niin kauan kuin seuranta näyttää vain `Shipping Label Created`, SpeedX ei ole vastaanottanut pakettia: se on yhä kaupalla tai sen varastossa.

Toimitusyrityksellä voi olla myös muita syitä, kuten `Attempted Delivery:Building Closed/Weekend/Holiday` suljetulle yritykselle; Peek näyttää senkin tilana "Delivery attempted". Toimitusyrityksen alle SpeedX lisää huomautuksen siitä, mitä tapahtuu seuraavaksi: `The package is undeliverable and schedule to redelivery` tarkoittaa, että se lähtee uudelleen jakeluun, `The package is undeliverable and return to facility` että se palaa toimipisteeseen. Peek näyttää huomautuksen sanamuodon perässä.

Kun viimeisin tapahtuma on ongelma (`Parcel Void`, `Parcel Disposal`, kateissa oleva paketti), SpeedX luokittelee sen kategoriaan kuten `Last Mile Intercept` tai `Last Mile Undelivered`. SpeedX ei selitä näitä julkisesti: kysy kaupalta.

## SpeedX-toimitus, toimitusyritys ja nouto

**Paketit ulkomailta.** SpeedX toimittaa myös Yhdysvaltain ulkopuolelta lähetettyjä tilauksia. Sen rajat ylittävä palvelu voi vastaanottaa ne suurissa yhdysvaltalaisissa lentokenttäkeskuksissa ja tullata ne Yhdysvaltain tullin läpi omalla huolinnallaan ennen lajittelua jakeluverkostoonsa. Tulleista ja niiden maksajasta katso [tullissa olevat paketit](guide:customs).

**Viikonloput.** SpeedX toimittaa koko palvelualueellaan lauantaisin klo 8–20 paikallista aikaa ja joillakin alueilla myös sunnuntaisin samoihin aikoihin. Se ei tarjoa toimitusaikaikkunoita eikä ilmoitusta kuljettajan ollessa lähellä.

**Allekirjoitus ja kuva.** Useimmat SpeedX-paketit eivät vaadi allekirjoitusta; ikärajoitetut tuotteet, kuten alkoholi, voivat edellyttää vähintään 21-vuotiasta aikuista. Jos kukaan ei ole kotona, kuljettaja jättää paketin ja ottaa kuvan. Nähdäksesi sen seuraa pakettia osoitteessa speedx.io ja syötä toimitusosoitteen ZIP-postinumero.

**Ohjeet ja osoite.** SpeedX vastaanottaa toimitusohjeita (porttikoodit, minne paketti jätetään, aukioloajat, puhelinnumero) Miles-chatbottinsa kautta seurantanumerollasi. Kuljettaja saa ne myös. Et voi puhua kuljettajalle suoraan. SpeedX voi muuttaa katuosoitetta tai asunnon numeroa, jos saa tiedon ajoissa; eri kaupungin, osavaltion tai ZIP-koodin osalta ota yhteys myyjään.

**Epäonnistunut toimitus.** Jos toimitusyritys kirjattiin ja mielestäsi näin ei olisi pitänyt käydä, tarkista osoite kaupan verkkosivustolta ja lähetä sitten korjaukset tai ohjeet chatin kautta. SpeedX:n mukaan paketti tulisi silloin toimittaa uudelleen 1–2 arkipäivän kuluessa. SpeedX ei julkaise, kuinka monta yritystä se tekee tai kuinka kauan se säilyttää pakettia.

**Nouto.** SpeedX sanoo, ettet voi noutaa pakettia sen toimipisteistä: sen täytyy toimittaa se. Jotkin paketit päätyvät silti kierroksen jälkeen noutopisteeseen (parcelshop): silloin historiassa näkyy `Waiting for collection from Parcelshop`, ja noudat paketin sieltä.

## SpeedX-paketti ei liiku, jäänyt toimittamatta tai kadonnut

**Ei liiku.** SpeedX pyytää ottamaan yhteyttä myyjään, jos tila ei ole muuttunut kolmeen arkipäivään. Lisää aiheesta [seuranta, joka ei päivity](guide:tracking-not-updating).

**Toimitettu mutta ei näy.** SpeedX itse toteaa, että paketti merkitään joskus toimitetuksi ennen kuin se todellisuudessa saapuu, tai jätetään odottamattomaan paikkaan kiinteistön alueella. Tarkista toimituskuva, sitten etu- ja takakuisti, postihuone tai postilaatikko, autotalli, talon sivusta ja suojaisat paikat, ja kysy muilta kotitaloudessa tai rakennuksessa. Ilmoita SpeedX:lle Milesin kautta ja ota sitten yhteyttä myyjään jatkotoimia varten. Katso myös [toimitettu mutta ei vastaanotettu](guide:delivered-not-received).

**Kadonnut, vahingoittunut tai väärä osoite.** SpeedX ei ota vastaan vastaanottajien korvausvaatimuksia. Ota yhteyttä myyjään korvausvaatimusta, hyvitystä tai uutta tuotetta varten tilausnumeron, seurantanumeron ja mahdollisten viestien kanssa; vahingon tapauksessa myyjä voi pyytää kuvia. SpeedX ei julkaise tälle määräaikaa.

**Palautukset.** Toimituksen jälkeen palautus hoituu sen kaupan kautta, josta ostit; SpeedX ei nouda palautuksia osoitteestasi. Jos pakettia ei ole vielä toimitettu, voit pyytää Milesiä pysäyttämään toimituksen ja SpeedX voi palauttaa paketin myyjälle.

## SpeedX:n asiakaspalvelunumero ja chat

SpeedX:n kanavat vastaanottajille Yhdysvalloissa sen [tukisivun](https://speedx.io/customer-service-and-support/) mukaan:

- **Chat:** Miles, SpeedX:n chatbotti, päivittäin klo 8–20 ET. Avaa seuranta, syötä numerosi, ja chat ilmestyy näytön alakulmaan.
- **Puhelin:** 1-948-218-8088, maanantaista perjantaihin klo 9–21 EST ja viikonloppuisin klo 11–20 EST. Sama sivu sanoo myös, ettei SpeedX:llä ole puhelinnumeroa ja ohjaa Milesiin, joten varaudu ohjaukseen chattiin.
- **Sähköposti:** speedxsupport@speedx.io.

## SpeedX-pakettien seuranta Peekillä

[Peek](/) tunnistaa SpeedX:n heti kummankin muotoisesta SPX-numerosta tai tracking.speedx.io-linkistä, jossa numero on.

Se lukee SpeedX:n oman seurantasivun ja näyttää tilan sekä jokaisen skannauksen kaupunkeineen kartalla SpeedX:n kirjaamana aikana, lisäksi toimitusajan ja — kun SpeedX:n sivu sellaisen antaa — arvioidun toimituspäivän. Se jättää pois toimituskuvan, joten katso kuvaa SpeedX:n sivulta. Paketin ollessa matkalla oman karttasi reitti voi päättyä paikkakunnallesi; jaetut linkit eivät näytä sitä. Kun SpeedX lisää huomautuksen paikasta, johon paketti jätettiin, toimitusrivi säilyttää sen sellaisenaan; jaetulla linkillä näkyy vain "Delivered". Luovutusta toiselle kuljetusyhtiölle seurattavaksi ei ole.

Kun pidät paketin auki tai sen toimituspäivänä ilmoitusten ollessa päällä, Peek tarkistaa enintään 10 minuutin välein tai enintään 2 minuutin välein klo 6:00 paikallista aikaa alkaen päivänä, jona SpeedX skannaa paketin jakeluun, kunhan SpeedX:n oma seuranta vastaa (pelkkien seurantapalvelujen kautta kerran tunnissa, 3 tunnin välein hiljaisen päivän jälkeen ja enintään 15 minuutin välein samana päivänä); muulloin kerran tunnissa. Kun toimituspäivänä on kulunut muutama tunti ilman uutisia, Peek tarkistaa harvemmin. Se voi ilmoittaa sinulle tilan muuttuessa. Kahden uutisettoman päivän jälkeen (12 tuntia, kun paketti näyttää yhä "Label created" tai "Received by carrier") Peek tarkistaa kerran tunnissa, ja 6 tunnin välein seitsemän uutisettoman päivän jälkeen tilassa "Label created". Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Neljän päivän jälkeen ilman uutta skannausta paketin näyttäessä "Label created", "Received by carrier" tai "In transit" Peek kertoo sen hiljentyneen ja linkittää SpeedX:n tukisivulle ("Get help from SpeedX"). Paketti, joka on yhä tilassa "Label created", ei saa tätä ilmoitusta: Peek sanoo "The sender hasn’t handed it to SpeedX yet." Jos SpeedX:n sivu ei vastaa, muilla seurantalähteillä on harvoin SpeedX-paketteja, joten mitään uutta ei ehkä ilmesty ennen kuin se taas vastaa.

## Kysymyksiä SpeedX-seurannasta

### Onko SpeedX-seuranta luotettava?

Kyllä. SpeedX on New Yorkissa vuonna 2022 perustetun viimeisen mailin jakeluyhtiön Speed Xpress Inc:n brändi, joka toimittaa verkkokauppojen tilauksia eri puolilla Yhdysvaltoja. Arvostelijat mainitsevat muun muassa Temusta tilatut paketit.

### Voinko noutaa SpeedX-pakettini itse?

Et SpeedX:ltä: se ei salli noutoa toimipisteistään, joten sen täytyy toimittaa paketti. Jos seuranta kuitenkin näyttää `Waiting for collection from Parcelshop`, paketti jätettiin kierroksen jälkeen noutopisteeseen ja noudat sen sieltä.

### Kauanko SpeedX:n toimitus kestää?

SpeedX ei julkaise toimitusaikaa vastaanottajille. Se myy lähettäjille seuraavan ja toisen päivän toimitusta, ja mikä tahansa arvioitu päivä tulee kaupalta, minkä SpeedX sanoo voivan poiketa todellisesta päivästä.

### Miksi SpeedX-seurantanumeroni ei toimi?

SpeedX:n seurantasivu sanoo, ettei lähettäjä ehkä ole vielä toimittanut sille paketin tietoja tai että numero on väärä. SpeedX neuvoo tarkistamaan numeron myyjältä, sillä paketti saattaa olla toisella kuljetusyhtiöllä.

:::sources
- [SpeedX: Customer Service and Support](https://speedx.io/customer-service-and-support/) – SPX-etuliite, sanasto, tekstiviestit, viikonloput, allekirjoitus, kuvat, ohjeet, osoitemuutokset, ei noutoa, viivästykset, etukäteen toimitetuiksi merkityt paketit, korvausvaatimukset, palautukset, puhelin, sähköposti, chatbotin aukioloajat
- [SpeedX: Tracking](https://tracking.speedx.io/) – tilojen sanamuodot, huomautukset, luokat, tuntemattoman numeron viesti, vain englanniksi
- [SpeedX: Tech-Enabled Last Mile Delivery](https://speedx.io/) – viimeisen mailin toimittaja, SpeedX:n tekemät osoitekortit, Yhdysvaltain ZIP-koodien kattavuus, seuraavan ja toisen päivän palvelut, toimitustodistuskuvat
- [SpeedX: Cross-Border Shipping](https://speedx.io/cross-border-shipping/) – ulkomailta tulevat paketit Yhdysvaltain lentokenttäkeskuksissa, tullihuolinta, lajittelu SpeedX:n verkostoon
- [SpeedX: About Us](https://speedx.io/about-us/) – perustettu 2022 New Yorkissa, Yhdysvaltain kaupungit
- [SpeedX: Privacy Policy](https://speedx.io/privacy-policy/) – Speed Xpress Inc., New Hyde Parkin osoite
- [Trustpilot: SpeedX Reviews](https://www.trustpilot.com/review/speedx.io) – arvostelijat, jotka mainitsevat Temu-paketit
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mitä Peek lukee SpeedX:ltä, mitä se näyttää kullekin tilalle ja mitkä numerot se tunnistaa
:::
