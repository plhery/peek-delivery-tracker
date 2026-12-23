---
title: TopYou seuranta: TYZR-numerot, skannaukset ja jakelijat
description: Seuraa TopYou-pakettia (通邮 / SZTY56) Kiinasta: TYZR…YQ-numerot, skannausten merkitys, jakelijat (USPS, GOFO, iMile, DPD) ja yhteystiedot Shenzhenissä.
slug: topyou-paketin-seuranta
published: 2026-11-29
updated: 2026-12-24
---

TopYou (通邮, Tongyou, 通邮集团 tai SZTY56 — 深圳市通邮物流科技（集团）股份有限公司, joka kertoo, että se perustettiin Shenzhenissä vuonna 2016) on rajat ylittävä huolitsija, joka liikennöi kansainvälisiä linjoja Kiinasta. Liitä 17-merkkinen `TYZR…YQ`-rahtikirjanumerosi yllä olevaan kenttään (tai isoilla kirjaimilla sivustolla `track.szty56.com`) seurataksesi pakettia Shenzhenistä viennin, lennon, tullin ja loppujakeluun luovutuksen kautta, kuten USPS Yhdysvalloissa, GOFO Ranskassa ja Italiassa, iMile Saksassa tai DPD Itävallassa.

## TopYou-seurantanumero: miltä se näyttää

TopYoun rahtikirjanumerot ovat TYZR, yksi kirjain, kymmenen numeroa ja YQ, yhteensä 17 merkkiä; osassa on R:n tilalla jokin muu kirjain. Keksityillä numeroilla:

| Numero | Mikä se on |
| --- | --- |
| `TYZRA0000000017YQ` | TYZR, kirjain, kymmenen numeroa ja YQ: TopYoun rahtikirjanumero. |
| `TYZRA000000017YQ` | Vain yhdeksän numeroa: ei TopYoun muoto. Tarkista puuttuva numero. |
| `JXCAB0000000017YQ` | Päättyy myös merkkeihin YQ, kuten muidenkin kiinalaisten huolitsijoiden rahtikirjat, mutta alkaa JXC: [Juxi Expressin](carrier:juxi-express) numero. |

Välilyönneillä ja pienillä kirjaimilla ei ole väliä, kun liität numeron Peekiin. TopYoun oma seuranta, [track.szty56.com](https://track.szty56.com/), erottaa isot ja pienet kirjaimet, joten kirjoita numero sinne isoilla kirjaimilla. Jos et löydä sitä tilauksesi tiedoista, katso [miten seurantanumero löytyy](guide:find-tracking-number).

**Toinen numero.** TopYoun tietueessa voi olla myös toimittavan kuljetusyhtiön oma numero, jonka TopYoun seuranta näyttää.

**Kopioi numero, älä linkkiä.** Peek ei lue TopYoun seurannan linkkejä: liitä itse numero.

## TopYou-seurantatilojen selitykset

TopYou kirjoittaa skannauksensa englanniksi. Järjestyksessä, jossa paketti ne saa:

| TopYou sanoo | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `Parcel Data Received` | Kauppa on lähettänyt TopYoulle paketin tiedot, mutta paketti ei ole vielä TopYoulla. | "Label created" |
| `Arrived at the first mile sorting center` | TopYoun varastolla Kiinassa on paketti: ensimmäinen skannaus TopYoun käsissä. | "Received by carrier" |
| `Departed from the first mile sorting center` | Se on lähtenyt siitä varastosta. | "In transit" |
| `Arrived at airport of the original country` | Lähtölentoasemalla ennen lentoa. | "In transit" |
| `Departed from Airport to destination country` | Lento maahasi on lähtenyt. | "In transit" |
| `Arrived at destination airport` | Laskeutunut maahasi. | "In transit" |
| `Departed from customs of` | Maasi tulli on vapauttanut sen. TopYou jättää maan sanan "of" jälkeen tyhjäksi, ja Peek jättää sanan "of" pois. | "In transit" |
| `At U.S. Postal Service facility, Accepted by U.S. Postal Service` | Yhdysvalloissa: USPS on ottanut paketin TopYoulta lennon jälkeen. Se ei ole uusi lähetys. | "In transit" |

**Uudemmat rahtikirjat.** TopYou muotoilee osan samoista vaiheista toisin uudemmissa rahtikirjoissaan:

| TopYou sanoo | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `Carrier received the shipment` | Paketti on TopYoulla Kiinassa: sen ensimmäinen skannaus. | "Received by carrier" |
| `Shipment arrived at a carrier facility` | Matkalla eteenpäin TopYoun ensimmäisestä varastosta. Pakettia ei oteta uudelleen vastaan. | "In transit" |
| `Shipment started the customs clearance process at origin` | Kiinan vientitullaus, rutiinivaihe ennen lentoa. Tulli ei pidättele sitä, eikä se ole maasi tuontitulli. | "In transit" |
| `Shipment arrived in the destination country` | Se on saapunut maahasi. | "In transit" |
| `Shipment started the customs clearance process at destination` | Maasi tuontitullilla on se. | "At customs" |
| `Shipment completed the customs clearance process at destination` | Tullattu ja matkalla toimittavalle kuljetusyhtiölle. | "In transit" |
| `Shipment is out for delivery` | Ei vielä jakelussa, sanoista huolimatta: Ranskassa ja Italiassa se merkitsee luovutusta GOFOlle sen ensimmäisessä lajittelukeskuksessa, päiviä ennen kuin GOFOn kuljettaja lähtee liikkeelle. | "In transit" |

**Linjat, jotka toimittaa posti.** Linjalla, jonka toimittaa maasi posti, TopYou muotoilee skannauksensa vielä yhdellä tavalla maasi tulliin asti:

| TopYou sanoo | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `Accepted by carrier` | Paketti on TopYoulla Kiinassa: sen ensimmäinen skannaus. | "Received by carrier" |
| `Inbound in sorting center` | Kirjattu TopYoun ensimmäiseen varastoon minuutteja myöhemmin. Se ei liiku vielä. | "Received by carrier" |
| `Outbound in sorting center` | Se on lähtenyt tuosta varastosta. TopYou lisää loppuun `, Lastmile Number:` ja numeron, jolla posti toimittaa sen; Peek jättää tuon loppuosan riviltä pois. | "In transit" |
| `Received by line-haul`, `Hand over to airline` | Otettu kuljetukseen, sitten luovutettu lentoyhtiölle. | "In transit" |
| `Airline arrived at transit country or district.`, `Airline departed from transit or district country.` | Välipysähdys matkalla maahasi. | "In transit" |
| `Airline arrived at destination country`, `Arrive at destination country` | Se on saapunut maahasi. | "In transit" |
| `Export clearance success` | Kiinan vientitulli on selvittänyt sen. Sitä ei pidätellä. | "In transit" |
| `Import clearance success` | Maasi tulli on selvittänyt sen postia varten. Posti voi silti näyttää omia tulliskannauksiaan. | "In transit" |
| `Customs Clearance Completed Successfully` | Maasi tulli on selvittänyt sen minuutteja sen jälkeen, kun se luovutettiin toimittavalle kuljetusyhtiölle, jolla paketti nyt on. | "In transit" |

**Toimittavan kuljetusyhtiön skannaukset.** Luovutuksen jälkeen TopYoun seuranta voi jatkaa toimittavan kuljetusyhtiön omilla skannauksilla: USPS:n skannauksilla Yhdysvaltoihin menevässä paketissa, GOFOn skannauksilla Ranskassa ja Italiassa, kuten `Arrived at sorting center`, `The package left sorting center` ja `Package departed from sorting center` (jossakin GOFOn lajittelukeskuksessa tai lähdössä sieltä: "In transit"), `Arrived at GOFO Regional Destination Facility` (GOFOn aluevarastossa: "In transit") ja `The driver is out for delivery` (GOFOn kuljettaja tuo sitä: "Out for delivery").

Saksassa iMilen skannaukset tulevat muodossa iMilen nimi vaiheelle, pilkku ja iMilen lause: `In Transit, Your order has been shipped from 【iMile Köln DC Center】.` (lähetetty eteenpäin iMilen keskuksesta: "In transit"), `Delivery, Your order has arrived at 【Dortmund01】` (iMilen asemalla, josta se jaetaan: "In transit"), `Delivery, Your order has assigned delivery drvier.` (kuljettaja on nimetty mutta ei ole lähtenyt; kirjoitusvirhe on iMilen: "In transit") ja `Delivery, Our delivery associate is out for delivery.` (iMilen kuljettaja tuo sitä: "Out for delivery"). Sana `Delivery` rivin alussa ei siis tarkoita, että kuljettaja olisi lähtenyt. iMilen rivi, joka ei liikuta mitään, kuten varastolaskenta, jättää tilan ennalleen. Noutopisteen ilmoitus, joka alkaa `Arrived, The parcel has been delivered to 【】. Please collect your parcel promptly at 【】 using your pickup code.`, tarkoittaa, että paketti odottaa siellä noutoasi noutokoodilla: "Ready for pickup".

Itävallassa DPD:n skannaukset tulevat DPD:n englanniksi: `In parcel delivery center` (DPD:n jakelukeskuksessa: "In transit"), `In delivery` (DPD:n kuljettaja tuo sitä: "Out for delivery"), `Unfortunately, consignee not present. Notification was left.` (ketään ei ollut paikalla ja DPD jätti ilmoituksen: "Delivery attempted"), `Parcel was handed over to Pickup parcel shop` ja `Takeover by Pickup parcel shop` (odottaa sinua DPD Pickup -noutopisteessä: "Ready for pickup") sekä `Parcel was not picked up` (ei noudettu ajoissa, joten DPD palauttaa sen lähettäjälle: "Needs attention").

Kun kaksi päivää kuluu ilman uutta skannausta, TopYou kirjoittaa itse `Parcel in transit` ("In transit"): se on TopYoun ilmoitus, ei uusi skannaus, eikä vielä merkki siitä, että paketti olisi lähtenyt jakeluun sinulle.

## Kuka toimittaa TopYou-paketit

**Yhdysvallat.** USPS ottaa paketin TopYoun linjalta lennon jälkeen, ja TopYoun seuranta voi jatkaa sen skannauksilla. TopYoun tietueen toinen numero on silloin se, jolla [USPS](carrier:usps) seuraa sitä.

**Ranska ja Italia.** Jakelija voi olla GOFO: [GOFO France](carrier:gofo-fr) tai [GOFO Italy](carrier:gofo-it). TopYoun seuranta näyttää luovutuksen tilana `Shipment is out for delivery` ja sen jälkeen GOFOn skannaukset.

**Saksa.** Jakelija voi olla [iMile](carrier:imile), ja TopYoun seuranta jatkaa silloin iMilen skannauksilla.

**Itävalta.** Jakelija voi olla [DPD Austria](carrier:dpd-at), ja TopYoun seuranta jatkaa silloin DPD:n skannauksilla.

**Muualla.** TopYoun tietue voi antaa toimittavan kuljetusyhtiön numeron, mutta ei sen nimeä, eikä TopYou-linjan nimikään sitä kerro: linjalla voi olla toisen kuljetusyhtiön nimi. Postin toimittamalla linjalla postin numero päättää myös `Outbound in sorting center` -rivin kohdan `Lastmile Number:` jälkeen. Kysy siis myyjältä, mikä yhtiö toimittaa tilauksesi.

## TopYou-paketti ei saavu tai seuranta on jumissa

**Jumissa tilassa `Shipment started the customs clearance process at destination`.** Paketti on maasi tullissa. Jos sinulta pyydetään tuontimaksuja, joihin EU:ssa kuuluu nyt 2 €:n käsittelymaksu tuotetyyppiä kohti (voimassa 1.11.2026 alkaen), katso [tulliin pysähtyneet paketit](guide:customs); jos se pysyy siellä päiviä, kerro myyjälle. Lisää oppaassa [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating).

**Ei mitään tilojen `Departed from customs`, `Shipment completed the customs clearance process at destination`, `Customs Clearance Completed Successfully` tai `Import clearance success` jälkeen.** Toimittavalla kuljetusyhtiöllä pitäisi olla paketti. Etsi sen numero TopYoun seurannasta tai kysy myyjältä, mikä yhtiö toimittaa ja millä numerolla. Taustaa oppaassa [paketin seuranta Kiinasta](guide:tracking-from-china).

**Ei löydy tai ei skannauksia vielä.** TopYoun seuranta vastaa 查询不到 (ei löydy) tuntemattomalle numerolle ja voi vastata 暂无轨迹信息 (ei vielä seurantatietoja) ennen ensimmäistä skannausta. Peek näyttää silloin "Waiting for TopYou" ja jatkaa tarkistamista; jos TopYou ei tunne numeroa vielä kahden päivän jälkeenkään eikä mikään muu ole vastannut siitä, Peek kertoo siitä ja lisää, että voi kestää päiviä, ennen kuin ulkomailta tuleva paketti näkyy seurannassa. Peek näkee TopYoun vastauksesta, milloin TopYou listaa lähetyksen mutta ei ole vielä skannannut sitä. TopYou tuntee numeron silloin: Peek jatkaa tarkistamista ja näyttää "Waiting for TopYou" ilman pyyntöä tarkistaa numero. Jos TopYou on näyttänyt pelkkää tilaa `Parcel Data Received` päivän tai kauemmin, Peek sanoo "The sender hasn’t handed it to TopYou yet." Kysy kaupalta, milloin se lähettää sen. Tarkista numero merkki merkiltä myyjän viestistä; jos muutaman päivän jälkeen ei kuulu mitään, kysy myyjältä, lähetettiinkö paketti todella.

**Toimitettu, mutta mitään ei tullut.** Yhdysvaltoihin menevässä USPS:n toimittamassa paketissa: kysy postitoimistostasi, kerro sitten myyjälle. Lisää oppaassa [toimitettu mutta ei saatu](guide:delivered-not-received).

**Kadonnut tai palautettu.** Myyjä varasi paketin TopYoulta, joten myyjä tai kauppapaikka on se, jolta pyydät hyvitystä tai uutta pakettia. Katso [kadonneet paketit](guide:lost-parcel) ja [palautettu lähettäjälle](guide:returned-to-sender).

## TopYoun puhelinnumero ja asiakaspalvelu

Tilanne 23.12.2026: TopYoun verkkosivusto [szty56.com](https://www.szty56.com/) antaa puhelinnumeron Shenzhenissä, +86 755 8181 9898 (0755-81819898 Kiinan sisällä), neuvontanumeron +86 180 2584 4454, sähköpostin `2543370662@qq.com` ja aukioloajat klo 9.00–18.00 arkipäivisin ilman aikavyöhykettä. Se ei mainitse vastaanottajien palvelua: sen asiakkaita ovat kaupat, jotka lähettävät sen kautta. Myyjä varasi paketin TopYoulta ja on se, jolta kysyt tilauksestasi, ja kauppapaikka, ellei myyjä vastaa.

## TopYou-paketin seuranta Peekillä

[Peek](/) tunnistaa TopYou-numeron sen muodosta: TYZR, kirjain, kymmenen numeroa ja YQ, jota mikään muu luettelon kuljetusyhtiö ei käytä. Kun R:n tilalla on muu kirjain, muoto on vain heikko osuma: Peek näyttää "Checking tracking services…" ja kysyy TopYoun seurannalta, tunteeko se numeron. Peek kysyy TopYoun seurannalta vain näiden kahden muodon numeroista. Jos sinulla on vain toimittavan kuljetusyhtiön numero, liitä se sen sijaan: Peek seuraa yli 5 500 kuljetusyhtiötä.

Peek lukee TopYoun omaa seurantaa ja näyttää tilan, jokaisen skannauksen TopYoun tai sen välittämän kuljetusyhtiön sanoin, kohdemaan ja TopYoun tietueessa olevan painon. Paikka, joka on pelkkä maa, jätetään pois TopYoun omista skannauksista, jotta lentokenttäskannaus Kiinassa ei näyttäisi olevan maassasi. Kun TopYoun tietue merkitsee paketin toimitetuksi tai palautetuksi, Peek näyttää "Delivered" tai "Returned to sender", vaikka viimeisen skannauksen sanat eivät niin sanoisikaan. TopYoun omat skannaukset ovat Pekingin ajassa. Välittämiensä toimittavan kuljetusyhtiön skannausten osalta TopYoun seuranta ei aina anna oikeaa aikavyöhykettä, joten Peek selvittää niiden ajan; se näyttää ne kaikki laitteesi aikavyöhykkeessä. Arvioitua toimituspäivää ei ole: TopYou ei anna sellaista.

Kun TopYoun tietueessa on toimittavan kuljetusyhtiön numero, Peek kokeilee sitä maasi postissa, jos se on kelvollinen kansainvälinen postilähetysnumero (kaksi kirjainta, yhdeksän numeroa oikealla tarkistusnumerolla, kaksi kirjainta), tai muuten sillä yhdellä kuljetusyhtiöllä, jolle muoto varmasti kuuluu, kunhan Peek lukee kyseisen yhtiön omaa seurantaa. Heti kun kyseinen kuljetusyhtiö näyttää vähintään yhtä tuoreen skannauksen kuin TopYoun uusin, Peek seuraa pakettia siellä ja näyttää molemmat numerot, pitäen TopYoun skannaukset historiassa. Numeroa, jota Peek ei voi sitoa yhteen kuljetusyhtiöön, kuten pelkkää 20 numeroa, jota USPS ja muut käyttävät, ei kokeilla: Peek pysyy TopYoun seurannassa, joka voi näyttää myös toimittavan yhtiön skannaukset.

Peek tarkistaa enintään 10 minuutin välein, kun paketti on sinulla auki tai sen toimituspäivänä ilmoitusten ollessa päällä (muulloin tunnin välein), ja tunnin välein, kun TopYou on hiljentynyt: 12 tunnin kuluttua ilman uutta skannausta paketin ollessa yhä tilassa "Label created" tai "Received by carrier", tai kahden päivän kuluttua missä tahansa muussa vaiheessa, ja 6 tunnin välein seitsemän päivän jälkeen ilman uutisia tilassa "Label created". Kun paketti on jakelussa, se tarkistaa enintään 2 minuutin välein: tuona päivänä klo 6 paikallista aikaa alkaen, kun TopYoun oma seuranta vastaa. Seurantapalvelujen kautta se tarkistaa tunnin välein, 3 tunnin välein hiljaisen päivän jälkeen ja enintään 15 minuutin välein tuona jakeluun lähdön päivänä, kun paketti on auki tai ilmoitukset päällä. Kun toinen kuljetusyhtiö ottaa toimituksen haltuunsa, Peek noudattaa toimittavan yhtiön tahtia. Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Se voi ilmoittaa sinulle jokaisesta skannauksesta, vain tärkeistä vaiheista tai vaihtoehdolla "Delivery only". "Important steps" (toimitus, nouto, tulli, epäonnistuneet yritykset ja palautukset) hälyttää maasi tullista (`Shipment started the customs clearance process at destination`), GOFOn rivistä `The driver is out for delivery` ja iMilen rivistä `Delivery, Our delivery associate is out for delivery.` sekä toimituksesta, mutta ei Kiinan vientitullauksesta, lennosta, tullin vapautuksesta tai rivistä `Shipment is out for delivery`. Peek ei voi ottaa yhteyttä TopYouhun tai myyjään puolestasi.

## Kysymyksiä TopYou-seurannasta

### Mikä on TopYou (通邮 / SZTY56)?

Se on 深圳市通邮物流科技（集团）股份有限公司, jota kutsutaan myös nimillä 通邮集团, Tongyou tai SZTY56, rajat ylittävä huolitsija Shenzhenissä Kiinassa. Se kertoo, että se perustettiin vuonna 2016, että sillä on toimipisteitä ja lajittelukeskuksia Shenzhenissä, Guangzhoussa, Shanghaissa ja muissa Kiinan kaupungeissa ja että se käsittelee yli 800 000 tilausta päivässä.

### Miltä TopYou-seurantanumero näyttää ja miksei se löydy?

TopYoun rahtikirjanumerot ovat 17-merkkisiä: `TYZR` (tai `TYZ` ja muu kirjain), yksi kirjain, kymmenen numeroa ja `YQ`. TopYoun seuranta osoitteessa track.szty56.com erottaa isot ja pienet kirjaimet ja vastaa 查询不到, kun numero on tuntematon, tai 暂无轨迹信息 ennen ensimmäistä skannausta.

### Miksi TopYou näyttää maani ennen kuin pakettini lähtee Kiinasta?

Koska TopYoun seuranta kirjoittaa kohdemaan omien skannaustensa viereen jo lähtölentoasemalla. Luota sanamuotoon: `Arrived at airport of the original country` tarkoittaa, että paketti odottaa yhä lentoaan.

### Kuka toimittaa TopYou-paketit Yhdysvalloissa, Euroopassa ja muualla?

Yhdysvalloissa USPS ottaa paketin lennon jälkeen. Ranskassa ja Italiassa se voi olla GOFO, Saksassa iMile ja Itävallassa DPD. Muualla TopYoun tietue voi näyttää toisen seurantanumeron nimeämättä kuljetusyhtiötä: kysy myyjältä, mikä yhtiö toimittaa.

### Miten otan yhteyttä TopYouhun myöhästyneestä tai kadonneesta paketista?

Kysy ensin myyjältä tai kauppapaikalta, sillä kauppa varasi lähetyksen TopYoulta. TopYoun sivusto szty56.com antaa shenzheniläisen puhelinnumeron (+86 755 8181 9898, arkipäivisin 9.00–18.00), mutta ei vastaanottajien tukipalvelua.

:::sources
- [TopYou: 通邮集团 (home page)](https://www.szty56.com/) – puhelin, aukioloajat
- [TopYou: 关于我们 (about)](https://www.szty56.com/view?path=about/about) – perustettu 2016, toimipisteet, tilauksia päivässä, palvelut
- [TopYou: 轨迹查询 (tracking)](https://track.szty56.com/) – TopYoun seuranta
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – EU:n 2 €:n käsittelymaksu 1.11.2026 alkaen
- [European Commission: Guidance on the 3 EUR customs duty and Union handling fee](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € etämyydyltä tuotetyypiltä arvosta riippumatta
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – yrityksen nimi ja muut nimet, TYZR-numeron muoto, isot kirjaimet TopYoun seurannassa, ei Peekin lukemia linkkejä, skannausten sanamuodot ja niiden vaiheet, kohdemaa TopYoun omien skannausten vieressä, Pekingin aika ja välitettyjen skannausten kellot, USPS:n haltuunotto Yhdysvalloissa, GOFO Ranskassa ja Italiassa, iMile Saksassa ja DPD Itävallassa, toimittavan kuljetusyhtiön välitetyt skannaukset ja noutopisteen ilmoitus, toinen numero, postin linjan Lastmile-numero ja linjan nimi, tuntemattomat numerot ja skannaamattomat numerot, paketin tiedot ennen kuin paketti on TopYoulla, mitä Peek näyttää ja miten se luovuttaa paketin
:::
