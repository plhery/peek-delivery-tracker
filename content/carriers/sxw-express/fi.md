---
title: SXW Express paketin seuranta: SXW-numerot ja skannaukset
description: Seuraa Shenzhenistä tulevaa SXW Express (Shengxingwang) -pakettia: miltä SXW-numero näyttää, missä SXW:n seuranta on, vaiheet ja yhteystiedot.
slug: sxw-express-paketin-seuranta
published: 2026-11-29
updated: 2026-11-29
---

SXW Express on nimi, jota Peek käyttää Shenzhen Shengxingwang Supply Chain Management Co., Ltd. -yhtiöstä (深圳胜兴旺供应链管理有限公司), joka on kiinalaisessa Shenzhenissä toimiva logistiikkayhtiö ja kuljettaa tavaroita ulkomaille yritysten ja verkkokauppiaiden puolesta. Jos kiinalainen kauppa lähetti tilauksesi SXW:llä, etsi numero, jossa on SXW ja kaksitoista numeroa — muoto, jonka Peek tunnistaa SXW:ksi — ja liitä se yllä olevaan ruutuun. Voit tarkistaa sen myös itse SXW:n omassa seurannassa, joka avautuu sxwexpress.cn-sivun "Express Tracking" -ruudusta. Peek lukee samaa seurantaa puolestasi.

## SXW Express -seurantanumero: miltä se näyttää

SXW:n sivusto ei anna numeromuotoa. Muoto, jonka Peek tuntee SXW Expressin omaksi, on SXW ja kaksitoista numeroa, yhteensä 15 merkkiä. Keksityillä numeroilla:

| Numero | Mikä se on |
| --- | --- |
| `SXW000000000017` | SXW ja kaksitoista numeroa: SXW Expressin muoto. Peek tunnistaa SXW Expressin heti. |
| `SXW00000000017` | Vain yksitoista numeroa: ei SXW:n muoto. Tarkista puuttuva numero. |
| `GFUS00000000000017` | GFUS ja neljätoista numeroa: [GOFO Expressin](carrier:gofo) numero. SXW:n tieto voi antaa sellaisen Yhdysvaltoihin menevälle paketille (katso alla). |

Välilyönnit, viivat ja pienet kirjaimet eivät vaikuta, kun liität numeron Peekiin.

**Mistä sen löytää.** Myyjä tilaa kuljetuksen SXW:ltä ja välittää numeron. Jos et löydä sitä, katso [miten löydät seurantanumerosi](guide:find-tracking-number).

**Tarkistaminen SXW:n sivustolla.** Sivun sxwexpress.cn etusivulla "Express Tracking" -välilehdellä on ruutu, jossa lukee "Enter your tracking number here!", ja "Track"-painike. Tulos avautuu uuteen välilehteen SXW:n seurantaan kiinaksi. Samassa seurannassa on myös englanninkielinen sivu. Ruudun vieressä oleva 17TRACK-logo johtaa 17TRACK-palveluun, joka on erillinen seurantapalvelu eikä SXW:n oma seuranta.

## SXW Express -seurantatilojen selitykset

Useimmat SXW:n seurannan vaiheet ovat englanniksi; kolme on kiinaksi, ja Peek näyttää ne englanniksi. Tässä tärkeimmät:

| SXW:n seuranta sanoo | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `Parcel Data Received` | Myyjä on lähettänyt paketin tiedot. Paketti ei vielä ole kenelläkään. | "Label created" |
| `货物电子信息已经收到` → `The electronic cargo information has been received` | Tarkoittaa, että sähköiset rahtitiedot on vastaanotettu: sama asia SXW:n seurantajärjestelmän kirjoittamana. | "Label created" |
| `到达收货点` → `Arrived at the receiving point` | Tarkoittaa, että paketti on saapunut vastaanottopisteeseen: SXW:llä on se. Tämä on ensimmäinen skannaus sen hallussa. | "Received by carrier" |
| `Parcel picked up` | Paketti on noudettu: ensimmäinen skannaus kuljettavalla linjalla. | "Received by carrier" |
| `货物离开操作中心` → `Goods leave the operation center` | Tarkoittaa, että tavara on lähtenyt toimintakeskuksesta: SXW:n omasta keskuksesta. | "In transit" |
| `Parcel received at Shenzhen Sorting Centre.` | Shenzhenin lajittelukeskuksella on paketti. | "In transit" |
| `Parcel processed at Shenzhen Sorting Centre.` | Lajiteltu siellä. | "In transit" |
| `Parcel departure in Shenzhen Sorting Centre.` | Matkalla ulos kyseisestä lajittelukeskuksesta. | "In transit" |
| `Parcel departure in Transit Facility, Parcel Departure` | Paketti on lähtenyt kauttakulkulaitoksesta ja on matkalla. | "In transit" |
| `Customs declaration completed` | Vienti-ilmoitus Kiinassa on valmis ennen lentoa. Kyse on Kiinan tullista, ei maasi tullista, eikä paketti ole pysäytetty. | "In transit" |
| `Parcel is leaving Airport, Parcel Leaving Port` | Lento lähtee Kiinan lentokentältä vienti-ilmoituksen jälkeen. | "In transit" |

**Kiinan- ja englanninkieliset rivit.** Kiinankieliset rivit tulevat SXW:n omasta järjestelmästä ja useimmat englanninkieliset pakettia kuljettavalta linjalta. Siksi kaksi riviä voi sanoa lähes saman asian: `货物电子信息已经收到` ja `Parcel Data Received` tarkoittavat molemmat, että tiedot on vastaanotettu, ja `到达收货点` sekä `Parcel picked up` tarkoittavat molemmat, että paketti on nyt jollakulla.

**Muut rivit.** SXW:n seuranta voi näyttää rivejä, joita ei ole tässä taulukossa. Peek tulkitsee tällaisen rivin sen sanoista mahdollisuuksien mukaan ja näyttää sen sellaisena kuin SXW:n seuranta sen kirjoitti.

**Kellonajat.** Peek lukee ajat Kiinassa Pekingin aikana ja näyttää ne laitteesi aikavyöhykkeessä; ensimmäisestä rivistä alkaen, jonka paikka päättyy toisen maan koodiin, se säilyttää kyseisen maan paikallisen ajan. Talvella klo 20.00 Pekingissä oleva vaihe on klo 13.00 Pariisissa tai Berliinissä, klo 12.00 Lontoossa ja klo 7.00 New Yorkissa. Vaihe, joka on päivätty Pekingin ajassa Peekin tarkistushetken jälkeiseksi, odottaa kunnes sen aika koittaa.

## Kuka toimittaa SXW Express -paketit

SXW:n sivusto sanoo tarjoavansa "DDU/DDP door-to-door delivery" ja "local last-mile delivery" -palveluja ja että sen verkosto kattaa Euroopan, Amerikan, Kaakkois-Aasian, Lähi-idän ja Afrikan. Sen tuotelistassa mainitaan Hongkongin UPS-linjat, "ARAMEX Special Line", "Middle East and Europe small package" ja "US Express Mail Small Packet". Sivusto ei kerro, mikä yhtiö toimittaa paketin maassasi.

**Mitä Peekin koodi näyttää.** Yhdysvaltoihin menevälle paketille SXW:n tieto voi antaa [GOFO Expressin](carrier:gofo) numeron (GFUS ja neljätoista numeroa) SXW:n oman numeron rinnalla. Silloin Peek nimeää GOFO Expressin toimittavaksi yhtiöksi ("Delivery with GOFO Express") ja näyttää sen numeron sekä linkin GOFO:n seurantaan. Ainoa poikkeus on tieto, jonka lähetyskanava nimeää toisen yhtiön, kuten UPS:n: silloin Peek ei nimeä toimittavaa yhtiötä. Kun GOFO listaa paketin mutta ei ole vielä skannannut sitä, rivi kuuluu "Announced to GOFO Express, not received yet". Kun GOFO:n oma seuranta näyttää vähintään yhtä tuoreen skannauksen kuin SXW:n uusin tai uudemman, Peek seuraa pakettia siellä. Kun tiedon lähetyskanava nimeää [Swiss Postin](carrier:swiss-post) kelvollisella Swiss Post -numerolla Sveitsiin tai Liechtensteiniin menevälle paketille, Peek siirtää seurannan Swiss Postille samalla tavalla.

**Toimitusyritykset ja nouto.** Nämä noudattavat toimittavan yhtiön sääntöjä, eikä SXW:n sivusto anna mitään sääntöjä. Kysy myyjältä, mikä yhtiö toimittaa, ja pyydä sen seurantanumero, sekä katso [epäonnistunut toimitus](guide:missed-delivery).

**Tullimaksut EU:ssa.** 1. heinäkuuta 2026 alkaen EU:n ulkopuolelta verkosta ostetuista tavaroista enintään 150 € arvoisissa paketeissa maksetaan 3 € tulli tuotetyyppiä kohti. 1. marraskuuta 2026 alkaen peritään myös 2 € unionin käsittelymaksu tuotetyyppiä kohti arvosta riippumatta. Yksi nimike tarkoittaa tässä paketin tavaroita, joilla on sama tulliluokitus ja kuvaus sekä alkuperä silloin kun se on ilmoitettava, kappalemäärästä riippumatta. Mitä ja miten maksat Isossa-Britanniassa, Irlannissa, Yhdysvalloissa, Kanadassa ja Australiassa: katso [tulliin jääneet paketit](guide:customs).

## SXW Express -paketti ei saavu tai seuranta on jumissa

**Vain `Parcel Data Received` tai `货物电子信息已经收到`.** Myyjä on luonut lähetyksen, mutta kukaan ei ole skannannut pakettia. Jos mitään ei seuraa muutaman päivän jälkeen, kysy myyjältä, onko se todella lähetetty.

**"Waiting for SXW Express".** Peekillä ei ole vielä yhtään vaihetta numerollesi: SXW:n seuranta ei tunne sitä, sillä ei ole sille vaiheita tai siinä on vain etukäteen kirjoitettuja vaiheita, eivätkä Peekin kysymät seurantapalvelutkaan löydä mitään. Peek jatkaa tarkistamista. Kun SXW listaa lähetyksen ilman skannausta vielä tai pitää vain etukäteen kirjoitettuja vaiheita, Peek näyttää edelleen "Waiting for SXW Express". Kun kumpikaan — SXW:n seuranta tai seurantapalvelut — ei tunne numeroa, Peek näyttää ensin "Waiting for SXW Express" ja kahden päivän jälkeen "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." Vertaa numeroa myyjän viestiin: SXW ja kaksitoista numeroa.

**`Customs declaration completed`.** Se on vienti-ilmoitus Kiinassa ennen lentoa, ei maasi tulli. Paketti ei ole pysäytetty, joten Peek näyttää "In transit". Jos sinulta pyydetään myöhemmin tuontimaksuja, katso [tulliin jääneet paketit](guide:customs).

**Ei uutta vaihetta päiväkausiin.** Jos Peek näyttää GOFO Express -numeron, tarkista GOFO:n seuranta. Muuten seuraa kaupan toimitusarviota ja kysy myyjältä, kun se on umpeutunut. Lisää oppaissa [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating) ja [Kiinasta tulevan paketin seuranta](guide:tracking-from-china).

**Toimitettu, mutta mitään ei tullut.** Kysy toimittavalta yhtiöltä ja myyjältä. Lisää oppaassa [toimitettu mutta ei saatu](guide:delivered-not-received).

**Kadonnut tai palautettu.** Myyjä tilasi paketin SXW:ltä, joten pyydä myyjältä tai markkinapaikalta hyvitystä tai uutta pakettia. Katso [kadonneet paketit](guide:lost-parcel) ja [palautettu lähettäjälle](guide:returned-to-sender).

## SXW Express -puhelinnumero ja asiakaspalvelu

SXW:n verkkosivusto sxwexpress.cn ei ilmoita puhelinnumeroa, sähköpostia eikä katuosoitetta. Sen "Contact US" -sivulla on vain otsikko eikä mitään muuta, ja "Online Support" -paneeli on tyhjä. Sivuston jäsenkirjautuminen on SXW-tilejä varten: et tarvitse sellaista paketin seuraamiseen.

SXW:n asiakas on myyjä, joten kysy tilauksestasi ensin myyjältä ja markkinapaikalta, jos myyjä ei vastaa. Paketista, jonka GOFO Express toimittaa Yhdysvalloissa, kysy toimituksesta GOFO:lta.

## Seuraa SXW Express -pakettia Peekillä

[Peek](/) tunnistaa SXW Expressin heti numerosta, jossa on SXW ja kaksitoista numeroa, tekstillä "Detected carrier". Mikään muu Peekin luettelon kuljetusyhtiö ei käytä tätä muotoa. Jos myyjä antoi sinulle muunmuotoisen numeron, liitä se silti: Peek seuraa yli 4 500 kuljetusyhtiötä. Asettaaksesi numeron SXW:n alle käsin paina "Change" ja hae SXW Express (myös Shengxingwang tai 胜兴旺 löytää sen), tai käytä "Change carrier" -valintaa jo lisäämässäsi paketissa.

Peek kysyy SXW:n omalta seurannalta — siltä, jonka sxwexpress.cn:n ruutu avaa — ilman tiliä, postinumeroa tai puhelinnumeroa. Se näyttää tilan, kunkin vaiheen paikkakuntineen, kun seuranta sellaisen antaa, sekä kohdemaan. Se jättää pois nimet, osoitteen, postinumerot, painon, kollien määrän, asiakasviitteen, maksutiedot, allekirjoituksen ja toimitustodistuksen, joita tieto voi sisältää. SXW:n seuranta ei anna toimituspäivää, joten Peek ei näytä sitä.

Peek pidättää jokaisen vaiheen, joka on päivätty sen tarkistushetkeä myöhemmäksi, sekä jokaisen vaiheen, joka on kirjattu yli 12 tuntia ennen näyttämäänsä aikaa tai yli 6 tuntia ennen sitä samalla sekunnilla tällaisen vaiheen kanssa: etukäteen kirjoitetut vaiheet ovat suunnitelmia, eivät skannauksia. Historia alkaa silloin tekstillä "SXW Express’s site lists the whole route in advance, delivery included. Those steps aren’t real scans." kunnes paketti on toimitettu tai palautettu, ja "Show them" listaa nämä vaiheet harmaannettuina, kunkin kohdalla "Predicted for" ja sen päivä, kun päivä on vielä edessä, ja "Written in advance for", kun se on ohi. Jos jokin niistä on toimitus, jonka aika on tullut, eikä mikään skannaus kerro, että paketti on toimitettu tai palautettu, Peek lisää tilan alle: "SXW Express’s site shows a delivery it wrote in advance, not a real scan. If nothing came, ask the seller." Tällainen vaihe ei koskaan kelpaa skannaukseksi: se ei muuta tilaa eikä lähetä ilmoitusta. Kun SXW:n seuranta ei tunne numeroasi tai siihen ei saada yhteyttä, Peek kysyy sen sijaan seurantapalveluilta ja näyttää niiden kopion vaiheista niiden omin sanoin.

Yllä mainittuja GOFO Express- ja Swiss Post -luovutuksia lukuun ottamatta Peek pysyy SXW:n seurannassa. Jos myyjä antaa sinulle toimittavan yhtiön numeron, lisää se Peekiin omana pakettinaan.

Kun pidät paketin auki tai sen toimituspäivänä ilmoitusten ollessa päällä, Peek tarkistaa enintään 10 minuutin välein, ja enintään 2 minuutin välein kello 06:00 paikallista aikaa alkaen sinä päivänä, kun paketti on jakelussa, kun SXW Expressin oma seuranta vastaa (pelkkien seurantapalveluiden kautta tunnin välein, hiljaisen vuorokauden jälkeen 3 tunnin välein ja sinä päivänä jopa 15 minuutin välein); muulloin ja kahden uutisettoman päivän jälkeen (12 tuntia, kun paketti näyttää yhä tilaa "Label created" tai "Received by carrier") kerran tunnissa, ja seitsemän uutisettoman päivän jälkeen tilassa "Label created" 6 tunnin välein. Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Se voi ilmoittaa sinulle jokaisesta skannauksesta, vain tärkeistä vaiheista tai vain toimituksesta. "Important steps" kattaa tullin, ongelmat, jakelukierroksen, epäonnistuneet toimitukset, noudon, toimituksen ja palautukset, joten mikään yllä olevan taulukon vaiheista ei laukaise ilmoitusta, `Customs declaration completed` mukaan luettuna. "Delivery only" kattaa jakelukierroksen ja toimituksen. Peek ei voi ottaa yhteyttä SXW Expressiin tai myyjään puolestasi.

## Kysymyksiä SXW Express -seurannasta

### Mikä on SXW Express?

Nimi, jota Peek käyttää Shenzhen Shengxingwang Supply Chain Management Co., Ltd. -yhtiöstä (深圳胜兴旺供应链管理有限公司) osoitteessa sxwexpress.cn. Sivusto kuvaa sitä yhden luukun rajat ylittävän logistiikan tarjoajaksi Shenzhenissä: meri- ja lentorahti, rautatie Eurooppaan, kansainvälinen pikakuljetus ja ovelta ovelle -toimitus viejille ja verkkokauppiaille.

### Missä voin seurata SXW Express -pakettia itse?

Etusivun "Express Tracking" -ruudussa osoitteessa sxwexpress.cn: kirjoita numero ja paina "Track". SXW:n seuranta avautuu kiinaksi, ja siinä on myös englanninkielinen sivu. Ruudun vieressä oleva 17TRACK-logo vie erilliseen seurantapalveluun.

### Mitä "Customs declaration completed" tarkoittaa SXW-seurannassa?

Että vienti-ilmoitus Kiinassa on tehty ennen lentoa. Peek näyttää sen tilana "In transit": kyse on Kiinan tullista, ei maasi tullista, eikä paketti ole pysäytetty.

### Kuka toimittaa SXW Express -paketit maassani?

SXW:n sivusto ei kerro. Yhdysvaltoihin menevälle paketille SXW:n tieto voi antaa GOFO Express -numeron: Peek nimeää tällöin GOFO:n ja jatkaa paketin seurantaa siellä, kun GOFO on skannannut sen. Muuten kysy myyjältä, mikä yhtiö toimittaa, ja pyydä sen seurantanumero.

### Kehen otan yhteyttä kadonneesta SXW Express -paketista?

Myyjään, jolta tilasit: se tilasi paketin SXW:ltä. SXW:n verkkosivusto ei ilmoita puhelinnumeroa tai sähköpostia. Jos myyjä ei vastaa, avaa riita markkinapaikalla.

:::sources
- [SXW Express: Shenzhen Shengxingwang Supply Chain Management Co., Ltd. (etusivu)](http://www.sxwexpress.cn/) – yhtiön nimi, "Express Tracking" -ruutu joka avaa SXW:n seurannan uuteen välilehteen, 17TRACK-logolinkki vieressä, jäsenkirjautuminen, tuotteet, lyhyt yrityskuvaus jossa "DDU/DDP door-to-door delivery"
- [SXW Express: About US](http://www.sxwexpress.cn/about.html) – kotipaikka Shenzhen, rajat ylittävä logistiikka, meri-, lento-, rautatie- ja pikarahti, DDP/DDU-toimitus ja "local last-mile delivery", verkosto Euroopassa, Amerikassa, Kaakkois-Aasiassa, Lähi-idässä ja Afrikassa
- [SXW Express: Products](http://www.sxwexpress.cn/products/default.html) – tuotelista: Hongkongin UPS-linjat, ARAMEX Special Line, Middle East and Europe small package, US Express Mail Small Packet
- [SXW Express: Contact US](http://www.sxwexpress.cn/contact.html) – yhteystietosivu ilman puhelinnumeroa, sähköpostia tai osoitetta, tyhjä "Online Support" -paneeli
- [SXW Express: 会员登录 (jäsenkirjautuminen)](http://www.sxwexpress.cn:8082/) – yhtiön nimi kiinaksi SXW:n seurantajärjestelmässä
- [SXW Express: trace (seuranta, englanninkielinen sivu)](http://www.sxwexpress.cn:8082/en/trackIndex.htm) – SXW:n seuranta englanniksi; kiinankielinen sivu avautuu etusivun ruudusta
- [Euroopan komissio: EU:n tulliuudistus](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € tulli tuotetyyppiä kohti enintään 150 € paketeista 1. heinäkuuta 2026 alkaen, 2 € unionin käsittelymaksu 1. marraskuuta 2026 alkaen
- [Euroopan komissio: Ohjeistus 3 € tullista ja unionin käsittelymaksusta (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – käsittelymaksu nimikettä kohti arvosta riippumatta, mitä nimike tarkoittaa
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nimet, SXW-numeromuoto, Peek lukee SXW:n omaa seurantaa, vaiheiden sanamuodot ja tilat, Pekingin kello, etukäteen päivätyt tai kirjatut vaiheet pidätetään, seurantapalvelut varalla, GOFO Express -numero ja luovutus jollei kanavassa mainita toista kuljetusyhtiötä, mitä Peek näyttää ja jättää pois
:::
