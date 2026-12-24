---
title: ECMS Express seuranta: numerot, skannaukset ja jakelu
description: Seuraa ECMS Express (易客满) -pakettia: miltä 16-merkkiset numerot näyttävät, mitä skannaukset tarkoittavat, kuka toimittaa ja kuinka tavoitat ECMS:n.
slug: ecms-express-paketin-seuranta
published: 2026-12-01
updated: 2026-12-25
---

ECMS Express (易客满, myös ECMS Global) on kansainvälinen pikakuljetusyhtiö, joka kuljettaa paketteja verkkokauppojen puolesta. Jos kauppa lähetti tilauksesi ECMS:llä, seurantanumerossasi on 16 merkkiä ja se alkaa kirjaimilla EC, ES, AP tai AX: liitä se yllä olevaan kenttään. ECMS kuljettaa paketin ulkomaille ja tullin läpi, minkä jälkeen paikallinen kuljetusyhtiö toimittaa sen perille.

## ECMS Express -seurantanumero: miltä se näyttää

ECMS:n numerot ovat 16 merkkiä pitkiä: ensin EC, ES, AP tai AX, sitten kolmesta viiteen kirjainta ja loput numeroita. Keksityillä merkeillä:

| Numero | Mikä se on |
| --- | --- |
| `ECLAX48291057364` | EC, kolme kirjainta ja yksitoista numeroa: ECMS-numero. |
| `ECSZXA4829105736` | EC, neljä kirjainta ja kymmenen numeroa: myös ECMS. |
| `ECSZXAB482910573` | EC, viisi kirjainta ja yhdeksän numeroa: myös ECMS. |
| `ESLAX48291057364`, `APLAX48291057364`, `AXLAX48291057364` | Samat rakenteet alkaen kirjaimilla ES, AP tai AX. |
| `ECLAX4829105736` | Vain 15 merkkiä: ei ECMS:n muotoa. Tarkista, puuttuuko jokin numero. |

Mikään muu kuljetusyhtiö Peekin luettelossa ei käytä näitä muotoja. Välilyönneillä ja pienillä kirjaimilla ei ole Peekissä merkitystä.

**Mistä sen löytää.** ECMS tulostaa numeron paketin osoitekortin rahtikirjaan, ja kauppa välittää sen lähetysvahvistussähköpostissaan tai tilaussivullasi. Jos et löydä sitä, katso [miten seurantanumeron löytää](guide:find-tracking-number).

**Seurantalinkki.** ECMS:n seurantaan johtava linkki, joka päättyy merkkijonoon `?number=` ja numeroon, esitäyttää kyseisen numeron ja avaa kuvatarkistuksen. Muissa ECMS-linkeissä numero on kohdan `orderNumber=` tai `trackingno=` jälkeen. Voit liittää minkä tahansa näistä Peekiin: se löytää ECMS-numeron linkistä.

## ECMS Expressin seurantatilat selitettynä

ECMS:n seuranta pyytää sinua ensin läpäisemään kuvatarkistuksen ("Security verification"). Sen jälkeen se tiivistää paketin tilan yhdellä kahdeksasta nimikkeestä välillä Shipment Information Received ja Delivered tai Exception, ja luettelee skannaukset uusimmasta alkaen päivämäärän, kellonajan ja paikan kanssa. Peek näyttää jokaisen skannauksen ECMS:n oman kirjauksen sanoin. Siinä järjestyksessä kuin paketti ne saa:

| ECMS ilmoittaa | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `Virtual Manifest has been received by carrier`, `Virtual Manifest has been received`, `Shipment info confirmed` | Kauppa on lähettänyt paketin tiedot ECMS:lle. Paketti ei ole vielä ECMS:llä. | "Label created" |
| `Documents and information required for clearance have been received by the carrier.`, `ID information has been reviewed and verified` | ECMS on vastaanottanut tullin tarvitsemat asiakirjat tai tarkistanut vastaanottajan henkilöllisyyden. Ei vieläkään itse paketin skannausta. | "Label created" |
| `Shipment arrived at carrier facility.`, `Shipment arrived at origin facility.` | ECMS:n lähtövarastolla on paketti: sen ensimmäinen todellinen skannaus. | "Received by carrier" |
| `Parcel has arrived at export distribution warehouse` | ECMS:n vientijakeluvarastolla, samana päivänä kuin ensimmäinen skannaus. | "In transit" |
| `Shipment departed from carrier facility.`, `Shipment departed from origin facility.` | Paketti on lähtenyt kyseiseltä varastolta. | "In transit" |
| `Flight departure`, `Flight arrival` | Lento on lähtenyt ja sitten laskeutunut. | "In transit" |
| `Arriving notification received from terminal` | Lentokentän rahtiterminaali vahvistaa lennon rahdin saapuneen. | "In transit" |
| `Shipment has arrived at ECMS transit warehouse`, `Shipment has departed from ECMS transit warehouse` | ECMS:n varasto saapumislentokentällä: paketti saapuu sinne ennen tuontitullausta ja lähtee sen valmistuttua. | "In transit" |
| `Shipment started customs clearance process.` | Kohdemaan tulli käsittelee pakettia. | "At customs" |
| `Shipment completed customs clearance process.` | Tuontitulli on päästänyt paketin läpi. | "In transit" |
| `Shipment arrived at destination facility`, `Parcel at destination facility, ready for next step`, `Parcel Weight` | Kohdemaan toimipisteessä, jossa paketti punnitaan ja odottaa paikallista kuljetusyhtiötä. | "In transit" |
| `Shipment is tendering to third party carrier for final delivery.` | ECMS luovuttaa paketin paikalliselle kuljetusyhtiölle, joka toimittaa sen. Tämän numero voi näkyä tästä eteenpäin. | "In transit" |
| `Return to origin` | Ongelma kohdetoimipisteessä, ei aina palautus: Peekin koodissa olevassa historiassa paikallinen kuljetusyhtiö otti paketin seuraavana päivänä ja toimitus jatkui. | "Needs attention" |
| `Local carrier has accepted package for final delivery` | Paikallinen kuljetusyhtiö on vastaanottanut paketin. | "In transit" |
| `Shipment is in Transit within the carrier‘s network`, `Parcel in transit during last mile delivery` | Liikkuu paikallisen kuljetusyhtiön verkostossa ECMS:n välittämänä. Jälkimmäinen rivi voi toistua myöhempinä päivinä. | "In transit" |
| `Shipment is out for delivery.` | Jakelukierroksella. | "Out for delivery" |
| `Available for pickup` | Paikallinen kuljetusyhtiö säilyttää pakettia noutoasi varten. | "Ready for pickup" |
| `Shipment delivered to customer` | Toimitettu. | "Delivered" |

**Kiinaksi.** Joissakin historioissa nämä vaiheet ovat kiinaksi, ja Peek antaa niille saman vaiheen kuin niiden englanninkielisille vastineille: `发货预报已收到，正在等待货物到达我们的始发站仓库` (tiedot vastaanotettu, odotetaan pakettia), `干线航班起飞` ja `干线航班已到达` (lento lähti, laskeutui), `货物已进入清关流程` (tullissa), `货物已清关放行` (tullattu), `货物已到达目的站仓库` (kohdevarastolla) ja `货物出库前往配送中心安排最终派送` (matkalla paikalliselle kuljetusyhtiölle).

**Ajat.** ECMS liittää omiin skannauksiinsa ne tehneen aseman kellonajan ja UTC-siirtymän, ja Peek lukee ne sellaisinaan. Paikallisen kuljetusyhtiön skannauksilla, sellaisina kuin ECMS ne välittää, on nollasiirtymä: Peek lukee ne UTC-aikana, ellei kyseisen syötteen skannaus silloin osuisi yli kymmenen minuuttia myöhemmäksi kuin ECMS:n kirjaushetki; silloin Peek lukee syötteen ajat paikallisena aikana paikan mukaan päivättynä. Täsmälleen keskiyöhön leimattu lentorivi (`Flight departure`, `Flight arrival`) antaa vain lennon päivän ja näkyy Peekissä sinä päivänä ilman kellonaikaa. Katso myös [paketin seuranta Kiinasta](guide:tracking-from-china).

## Kuka toimittaa ECMS Express -paketit

Viimeistä osuutta varten ECMS kertoo tekevänsä yhteistyötä "luotettavien paikallisten kuljetusyhtiöiden kanssa". Sen seuranta voi nimetä tämän kuljetusyhtiön ruudussa "Last Mile Delivery" kohdassa "LM Provider", kuljetusyhtiön oman numeron kohdassa "LM Tracking No." sekä linkin "Track with …". Peekin koodin sisältämissä historioissa paikallinen kuljetusyhtiö on Yhdysvalloissa [SpeedX](carrier:speedx), jonka skannaukset ECMS välittää muodossa `Parcel in transit during last mile delivery`.

**Kauanko toimitus kestää.** ECMS:n mukaan se riippuu lähtömaasta, kohdemaasta ja palvelusta. Yhdysvalloista sen palvelusivu ilmoittaa 3–6 arkipäivää Isoon-Britanniaan, 3–11 Kanadaan, 3–8 Australiaan ja 4–8 Euroopan unioniin.

**Toimitusyritykset ja nouto** noudattavat paikallisen kuljetusyhtiön sääntöjä, joten kysy siltä: ECMS ei julkaise sääntöjä vastaanottajille. Katso [epäonnistunut toimitus](guide:missed-delivery).

## ECMS Express -paketti ei saavu tai seuranta on jumissa

**"We could not find a shipment for this tracking number."** ECMS:n seuranta ei tunne numeroa: syynä on näppäilyvirhe tai se, ettei kauppa ole vielä lähettänyt tietoja ECMS:lle. Peek näyttää "Waiting for ECMS Express" ja jatkaa tarkistamista. Tarkista numero; jos mitään ei tule muutaman päivän kuluttua, kysy myyjältä, onko paketti varmasti lähetetty. Jos ECMS ei vieläkään tunne numeroa kahden päivän jälkeen eikä yksikään seurantapalvelu löydä sitä, Peek kertoo siitä ja lisää, että voi kestää päiviä, ennen kuin ulkomailta tuleva paketti näkyy seurannassa.

**Jumissa tilassa `Virtual Manifest has been received`.** ECMS:llä on tiedot, muttei pakettia. Kysy kaupalta, milloin se luovutti paketin.

**Jumissa tullissa.** Rivin `Shipment started customs clearance process.` jälkeen paketti odottaa maasi tullia. ECMS:n UKK kertoo, että DDU- tai DAP-lähetyksissä vastaanottajan voi täytyä maksaa tullit ja verot ennen toimitusta; DDP-lähetyksissä lähettäjä maksaa ne yleensä etukäteen. ECMS:n Britannian tukisivu lisää, ettei ECMS toimita pakettia ennen kuin tullit ja verot on maksettu, ja että se alkaa palauttaa pakettia, jos maksua ei saada 30 päivän kuluessa. Jos sinua pyydetään maksamaan, katso [tullissa olevat paketit](guide:customs).

**Ei mitään rivin `Shipment is tendering to third party carrier for final delivery.` jälkeen.** Paikallisella kuljetusyhtiöllä on paketti tai se saa sen pian, ja sen oma seuranta voi olla ECMS:ää edellä. Etsi sen nimi ja numero ECMS:n "Last Mile Delivery" -ruudusta ja, ellei Peek jo seuraa pakettia siellä, lisää myös tuo numero Peekiin. Lisää oppaassa [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating).

**Toimitettu, mutta mitään ei tullut.** Kysy paikalliselta kuljetusyhtiöltä, minne se jätti paketin, ja kerro sitten myyjälle. Katso [toimitettu, mutta ei vastaanotettu](guide:delivered-not-received).

**Kadonnut, vahingoittunut tai väärät tuotteet.** ECMS:n UKK ohjaa sinut kaupan tai myyjän puoleen korvaavan tuotteen tai hyvityksen saamiseksi. Vain lähettäjä voi tehdä korvausvaatimuksen ECMS:lle kirjallisesti 30 päivän kuluessa siitä, kun ECMS otti paketin vastaan, joten ota nopeasti yhteyttä kauppaan. Katso [kadonneet paketit](guide:lost-parcel).

**Palautettu.** ECMS:n syihin kuuluvat kielletyt tai rajoitetut tavarat, väärät tai puutteelliset lähetystiedot, tulliongelmat, maksamattomat tullit ja verot sekä vastaanottaja, joka ei pysty suorittamaan tullivaiheita. Pelkkä rivi `Return to origin` ei ole todiste palautuksesta: jos paikallisen kuljetusyhtiön skannauksia ei tule muutaman päivän sisällä, kysy myyjältä. Katso [palautettu lähettäjälle](guide:returned-to-sender).

**Tilauksen peruuttaminen tai muuttaminen.** ECMS ei voi tehdä sitä: se on vain kuljetusyhtiö. Kysy myyjältä.

## ECMS Expressin yhteystiedot ja asiakaspalvelu

ECMS:n Contact Us -sivulla luetellaan nämä numerot englanninkielisille maille ilman aikavyöhykettä aukioloajoille. Kanadalla ja Irlannilla ei ole omaa merkintää.

- **Yhdysvallat**: +1 626 956 5388, customerserviceus@ecmsglobal.com, maanantaista perjantaihin klo 09:00–18:00.
- **Iso-Britannia**: 01753 528888, cs.uk@ecmsglobal.com, maanantaista perjantaihin klo 08:30–17:00.
- **Australia**: +61 2 8317 6262, cs.au@ecmsglobal.com, maanantaista perjantaihin klo 11:00–20:00, lauantaisin klo 11:00–15:00.
- **Viestilomake**: tiedustelun tyypiksi "Shipment Support", mukana kenttä seurantanumerolle. Kullakin alueella on myös sähköpostiosoite.

## ECMS Express -paketin seuranta Peekissä

[Peek](/) tunnistaa ECMS-numeron sen muodon perusteella ja kysyy sillä ECMS:n seurannalta. Tiliä, postinumeroa tai puhelinnumeroa ei tarvita.

ECMS:n kuvatarkistus on yksinumeroisten lukujen yhteen- tai vähennyslasku. Peek lukee sen itse ja yrittää epäonnistuessaan vielä kerran uudella kuvalla. Jos ECMS ei siltikään vastaa, Peek kysyy sillä välin seurantapalveluilta ja näyttää niiden hallussa olevan historian niiden omin sanoin.

Peek näyttää tilan, jokaisen skannauksen kaupungin, alueen ja maan kanssa sekä kohdemaan, uusin ensin, ja kaikki ajat laitteesi aikavyöhykkeessä; sivustolla peektracker.com sekä iPhone- ja Android-sovelluksissa historia päättyy tekstiin "Times are in your time zone:" ja aikavyöhykkeen nimeen. Se jättää pois kaupan viitenumeron ja mahdolliset maksulinkit ECMS:n kirjauksesta, eikä näytä painoa tai arvioitua toimituspäivää.

Kun ECMS:n kirjaus nimeää Peekin tunteman paikallisen kuljetusyhtiön, Peek näyttää "Delivery with" kyseisen kuljetusyhtiön, numeroineen silloin kun ECMS:n skannaukset sellaisen antavat. Kun kyseisellä kuljetusyhtiöllä on vasta ennakkoilmoitus paketista ilman omaa skannausta, sen sijaan näkyy "Announced to …, not received yet". Jos Peek lukee tuon kuljetusyhtiön omaa seurantaa, se kysyy myös sieltä, ja heti kun kuljetusyhtiö näyttää vähintään yhtä tuoreen skannauksen kuin ECMS:n viimeisin, Peek seuraa pakettia siellä ja säilyttää ECMS:n skannaukset. Muussa tapauksessa lisää "LM Tracking No." omana pakettinaan: Peek seuraa yli 5 500 kuljetusyhtiötä.

Kun paketti on sinulla auki, tai sen toimituspäivänä ilmoitusten ollessa päällä, Peek tarkistaa enintään 10 minuutin välein, ja enintään 2 minuutin välein alkaen klo 6 paikallista aikaa päivänä, jona paketti lähtee jakeluun, niin kauan kuin ECMS:n oma seuranta vastaa; muuten tunnin välein. Kun toimituspäivänä on kulunut muutama tunti ilman uutisia, Peek tarkistaa harvemmin. Pelkkien seurantapalveluiden kautta tarkistus tapahtuu tunnin välein, 3 tunnin välein hiljaisen päivän jälkeen ja enintään 15 minuutin välein päivänä, jona paketti on jakelussa, paketin ollessa auki tai ilmoitusten ollessa päällä. Heti kun Peek seuraa pakettia paikallisella kuljetusyhtiöllä, se noudattaa sen tahtia. Kahden uutisettoman päivän jälkeen (12 tunnin jälkeen, jos paketti näyttää yhä tilaa "Label created" tai "Received by carrier") Peek tarkistaa tunnin välein, ja 6 tunnin välein seitsemän päivän jälkeen ilman uutisia tilassa "Label created". Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Se voi ilmoittaa asetuksilla "Every scan", "Important steps" tai "Delivery only". "Important steps" kattaa ECMS:n tullivaiheen, rivin `Return to origin`, jakelukierroksen, rivin `Available for pickup` ja toimituksen, mutta ei lentoja tai varastoskannauksia. Peek ei voi ottaa puolestasi yhteyttä ECMS:ään tai myyjään.

## Kysymyksiä ECMS Express -seurannasta

### Mikä on ECMS Express (易客满)?

Vuonna 2013 perustettu kansainvälinen pikakuljetus- ja logistiikkayhtiö, jolla on omat toimipisteet Manner-Kiinassa, Hongkongissa, Singaporessa, Yhdysvalloissa, Isossa-Britanniassa, Euroopassa, Etelä-Koreassa ja Japanissa. Sen kiinankielinen sivusto ilmoittaa yhtiön nimeksi 天津易客满国际物流有限公司.

### Missä voin seurata ECMS Express -pakettia?

Yllä olevassa kentässä tai ECMS:n "Track Your Shipment" -sivulla osoitteessa ecmsglobal.com sen jälkeen, kun olet läpäissyt kuvatarkistuksen.

### Kuka toimittaa ECMS Express -paketit maassani?

Paikallinen kuljetusyhtiö, jonka kanssa ECMS tekee yhteistyötä ja jonka ECMS:n seuranta voi nimetä kohdassa "LM Provider". Peekin koodin sisältämissä historioissa se on Yhdysvalloissa SpeedX; muiden maiden osalta tarkista kyseinen ruutu tai kysy myyjältä.

### Mitä "Shipment is tendering to third party carrier for final delivery" tarkoittaa?

ECMS luovuttaa pakettisi sen toimittavalle paikalliselle kuljetusyhtiölle, jonka numero voi tämän jälkeen näkyä ECMS:n seurannassa kohdassa "LM Tracking No.". Peek näyttää "In transit".

### Kehen otan yhteyttä kadonneesta ECMS Express -paketista?

Ensin myyjään: ECMS:n UKK ohjaa vastaanottajat kaupan puoleen hyvityksiä ja korvaavia tuotteita varten, ja vain lähettäjä voi tehdä korvausvaatimuksen ECMS:lle. Itse toimituksesta kysy paikalliselta kuljetusyhtiöltä; ECMS ilmoittaa puhelinnumerot Yhdysvalloissa, Isossa-Britanniassa ja Australiassa.

:::sources
- [ECMS Express: Home](https://www.ecmsglobal.com/en-us/home.html) – pikakuljetus verkkokaupoille
- [ECMS Express: About ECMS](https://www.ecmsglobal.com/en-us/about.html) – perustettu 2013
- [易客满: 关于我们 (tietoa meistä)](https://www.ecmsglobal.com/zh-cn/about.html) – 2013, omat toimipisteet, yrityksen nimi
- [ECMS Express: Parcel Delivery Service](https://www.ecmsglobal.com/en-us/express.html) – paikalliset kuljetusyhtiöt viimeiselle osuudelle, kuljetusajat Yhdysvalloista
- [ECMS Express: Track Your Shipment](https://www.ecmsglobal.com/en-us/tracking.html) – kuvatarkistus, yhteenvetosanat, skannaukset, "Last Mile Delivery" -ruutu, ei löytynyt -ilmoitus, linkki
- [ECMS Express: FAQ](https://www.ecmsglobal.com/en-us/faq.html) – rahtikirja, tullit ja verot, palautukset, peruuttaminen, kadonneet paketit, lähettäjän korvausvaatimukset 30 päivän kuluessa
- [ECMS Express: Contact Us](https://www.ecmsglobal.com/en-us/contact-us.html) – alueelliset puhelinnumerot ja aukioloajat, viestilomake
- [ECMS Express: Support (UK)](https://www.ecmsglobal.com/en-uk/support.html) – toimitus vasta kun tullit ja verot on maksettu, palautus 30 päivän jälkeen ilman maksua
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nimet, numeromuodot, linkit, kuvatarkistus ja uusintayritys, skannaustekstit englanniksi ja kiinaksi sekä niiden vaiheet, kellonajat, paikat, paikallinen kuljetusyhtiö ja sen numero, mitä Peek jättää pois, seurantapalvelut
:::
