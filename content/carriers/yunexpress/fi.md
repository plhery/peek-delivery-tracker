---
title: YunExpress paketin seuranta: YT-numerot, tilat ja toimitus
description: Seuraa YunExpress (YT / YT2) -pakettia yuntrack.comissa: mikä kuljetusyhtiö käyttää YT-numeroita, tilojen merkitykset, kuka toimittaa ja toimitusajat.
slug: yunexpress-paketin-seuranta
published: 2026-11-29
updated: 2026-11-29
---

YunExpress (kirjoitetaan myös Yun Express) on shenzheniläinen logistiikkayhtiö `YT`-alkuisten — mukaan lukien `YT2` ja `YT22` — seurantanumeroiden takana, joissa on lisäksi 16 numeroa (yhteensä 18 merkkiä); sitä käyttävät Amazonin, Temun, SHEINin ja AliExpressin myyjät. Seuraa `YT`-lähetystä [yuntrack.com](https://www.yuntrack.com/)-sivulla, YunExpressin omalla seuranta-alustalla, tai liitä numero yllä olevaan ruutuun. YunExpress ei mainitse vastaanottajille lähetettäviä tekstiviestejä tai sähköposteja, joten katso kaupan lähetyssähköpostista tai tilaussivultasi.

## YunExpress-seurantanumero: YT ja 16 numeroa

Yuntrack pyytää "your YunExpress tracking number (starting with YT)" eikä mainitse pituutta. Keksityt esimerkit ja [muiden kuljetusyhtiöiden samankaltaiset numerot](guide:tracking-number-formats):

| Numero | Peek lukee sen näin |
| --- | --- |
| `YT1234567890123456` | YunExpress (YT ja 16 numeroa). |
| `YT1234567890123` | [YTO Express](carrier:yto), toinen kuljetusyhtiö (YT ja 13 numeroa). |
| `YT123456789012345` | Ei YunExpress (YT ja 15 numeroa): etsi puuttuva numero. |
| `LP12345678901234` | AliExpressin logistiikkaviite (LP ja 14 numeroa), katso [Cainiao](carrier:cainiao). |

Alkaako YT2:lla tai YT22:lla? Se on silti YunExpress-numero: YT ja sitten 16 numeroa, alkoivatpa ne millä tahansa. YunExpress ei kerro, mitä numerot tarkoittavat, joten laske ne sen sijaan että tulkitsisit niitä.

Etkö löydä sitä kaupan viesteistä? Katso [miten löydät seurantanumerosi](guide:find-tracking-number).

Yuntrack hyväksyy enintään 100 numeroa yhdellä haulla pilkuilla, välilyönneillä tai rivinvaihdoilla erotettuina. Kun paikallinen kuljetusyhtiö ottaa paketin vastaan, paketin tietosivu voi näyttää kyseisen kuljetusyhtiön oman numeron kohdassa "Additional Notes". YunExpress ei anna aikarajaa uuden numeron näkymiselle; jos yuntrack vastaa `Not Found`, tarkista YT ja kaikki 16 numeroa ja pyydä sitten kauppaa vahvistamaan se.

## Mitä YunExpress-seurantatilat tarkoittavat

Yuntrack on vain englanniksi. Se ryhmittelee jokaisen paketin välilehden alle (`Processing`, `Transit`, `Delivered`, `Not Found`, `Alert` tai `Returned`) ja listaa sen skannaukset. Tavallisimmat suunnilleen järjestyksessä:

| YunExpress sanoo | Mitä se tarkoittaa sinulle |
| --- | --- |
| `Shipment information received` | Myyjä on lähettänyt tiedot; paketti ei ehkä ole vielä YunExpressillä. |
| `Shipment picked up` | YunExpress on noutanut sen myyjältä. |
| `The country of origin commences customs declaration.` | Vientitulli lähtömaassa, ei sinun maassasi. |
| `International flight has departed`, `Departed from AIRPORT` | Kansainvälisellä lennolla. |
| `Start Customs Clearence` | Tuontitullaus on alkanut (YunExpressin kirjoitusasu). |
| `Customs inspection - Import` | Valittu tullitarkastukseen. |
| `Clearance processing completed - Import` | Läpäissyt tullin. |
| `Delivered to local carrier` | Luovutettu kuljetusyhtiölle, joka toimittaa sen, ei sinulle. |
| `Item accepted` | Välitetty kyseiseltä kuljetusyhtiöltä: se on vastaanottanut paketin YunExpressiltä. Luovutus, ei toimitus sinulle. |
| `Arrived at GOFO Regional Destination Facility` | Saapunut GOFO:lle, skannauksessa nimetylle viimeisen osuuden kuljetusyhtiölle. |
| `The driver is out for delivery` | Kuljettajalla matkalla jakeluun. |
| `Your parcel is out for delivery.` | Välitetty J&T Express Australialta Australiaan menevälle paketille: kuljettajalla jakelussa. Voi päättyä J&T:n asiakaspalvelunumeroon. |
| `Item is out for delivery` | Välitetty `Item accepted` -rivin kuljetusyhtiöltä: kuljettajalla jakelussa. |
| `Delivered by Mailbox` | Postilaatikossasi. |

`Transit` tarkoittaa matkalla; uusin skannaus kertoo vaiheen. YunExpress ei selitä `Alert`-välilehteä, johon ongelmapaketit sijoitetaan: lue sen alla oleva rivi ja kysy kaupalta, jos mikään ei muutu.

Rivin `Delivered to local carrier` jälkeen seuraavat paikallisen kuljetusyhtiön omat rivit, myös englanniksi ([mitä ne tarkoittavat](guide:tracking-statuses)). DPD:n `Sender goods issue` on paketin ollessa yhä Kiinassa kirjattu tietue, ei ongelma tavaroissasi. Jos Saksan DHL ottaa paketin haltuunsa, YunExpress välittää sen rivit: `The instruction data for this shipment have been provided by the sender to DHL electronically` on DHL:n tietue, "Label created" Peekissä; `Pick-up was successful.` on DHL:n nouto luovutuksen jälkeen, ei ensimmäinen nouto. Sitten tulevat `The shipment has been processed in the parcel center of origin`, `Loaded to movement / tour vehicle` (pakettikeskusten välillä, ei jakelukierros) ja `The shipment has been processed in the destination parcel center`, lähelläsi oleva keskus, sekä `Movement / tour vehicle arrived`, jakeluvarikolla ennen kierroksen lastausta: kaikki "In transit" Peekissä. `Not delivered-Consignee could not be reached` on kierros, joka ei tavoittanut ketään: "Delivery attempted". Yuntrackin sivukoodissa on myös etenemisrivi (`Pickup`, `Departed from origin`, `Arrived at destination`, `Local carrier on the way`, `Delivered successfully`); sen `Pickup` on nouto myyjältä, ei noutopiste. Joillakin paketeilla yuntrack näyttää myös `Estimated delivery time`.

## Kuka toimittaa YunExpress-paketit Isossa-Britanniassa ja Yhdysvalloissa

YunExpress lennättää paketit pois Kiinasta, tullauttaa ne ja luovuttaa sitten paikalliselle kuljetusyhtiölle — [tavallinen reitti Kiinasta tuleville paketeille](guide:tracking-from-china). Rivin `Delivered to local carrier` jälkeiset rivit nimeävät joskus kuljetusyhtiön, jolla pakettisi on.

**Iso-Britannia ja Irlanti.** YunExpress käynnisti oman Iso-Britannia -linjan vuonna 2016, mutta sen sivuilla ei mainita toimituskumppania Isossa-Britanniassa tai Irlannissa eikä toimistoa tai puhelinlinjaa vastaanottajille siellä: kysy toimituksesta seurannassasi nimetyltä kuljetusyhtiöltä. Yksi sen linjoista toimittaa koko Isoon-Britanniaan, mukaan lukien sen sisäiset saaret, mutta ei ulkosaarille kuten Jersey ja Guernsey. Sivut eivät sano brittiläisille ostajille mitään arvonlisäverosta tai tullista; katso [mitä voit joutua maksamaan](guide:customs).

**Yhdysvallat.** YunExpressin kiinankielinen sivusto tarjoaa myyjille viimeisen mailin palvelua CIRRO-E-COMMERCE sanomatta, mitkä paketit se kuljettaa. YunExpress käynnisti myös "US Standard Postal Service" -linjan vuonna 2020, mutta ei kerro, mikä paikallinen kuljetusyhtiö toimittaa yksittäisen Yhdysvaltain paketin. Joissakin yhdysvaltalaisissa historioissa toimittajana on [GOFO](carrier:gofo): niiden skannaukset välitetään niissä nimetyltä viimeisen osuuden kuljetusyhtiöltä GOFO:lta, ja GOFO:n oma seuranta tuntee samat paketit samalla YT-numerolla.

YunExpress ei kerro vastaanottajille toimitusyrityksistä, saapumisilmoituksista, säilytysajoista tai uuden toimitusajan sopimisesta; tarkista ne seurannassa nimetyltä paikalliselta kuljetusyhtiöltä.

Päiväämätön kiinankielinen YunExpress-artikkeli kuvaa noutopistelinjoja Euroopassa: YunExpress valitsee sinua lähimmän pisteen tai automaatin 3 km säteellä, tai sinä valitset. Se antaa keskimäärin 6–10 kalenteripäivää sisäänkirjauksesta noutopisteeseen ja sanoo, että seuranta näyttää pisteen osoitteen.

## YunExpress-seuranta ei päivity, viivästynyt tai kadonnut

YunExpress ei anna vastaanottajille ohjeita, reklamaatiolomaketta tai määräaikaa jumiutuneelle, myöhästyneelle, kadonneelle tai vahingoittuneelle paketille. Sen asiakas on sopimuksen tekevä tilinhaltija, joten korvausvaatimus kuuluu myyjälle tai kaupalle: ota yhteyttä kauppaan tai markkinapaikkaan tilaus- ja YT-numeroiden kanssa. Pitkistä tauoista skannausten välillä katso [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating).

Jumissa tilassa `Customs inspection - Import`? YunExpressin myyjille suunnattu blogi sanoo, ettei tarkastukseen valikoituminen tarkoita sellaisenaan pitkää viivettä; tarkastustaso ratkaisee. Asiakirjatarkastus lisää yleensä muutaman arkipäivän noin viikkoon; skannaus tai fyysinen tarkastus usein yhdestä kahteen viikkoa, joskus varasto- tai tarkastusmaksuin; viranomaisten selvitys viikoista yli kuukauteen. Mahdolliset maksut löydät oppaasta [paketti pysäytetty tullissa](guide:customs).

Merkitty toimitetuksi, mutta pakettia ei näy? Seurantasivulla voi olla toimitustodistus; kysy sitten paikalliselta kuljetusyhtiöltä ja kaupalta, ja katso [mitä muuta tarkistaa](guide:delivered-not-received). `Returned` tarkoittaa, että se on menossa takaisin; YunExpress ei julkaise palautussääntöjä vastaanottajille, joten kysy kaupalta.

## YunExpress-puhelinnumero ja asiakaspalvelu

Lokakuussa 2026 YunExpress ei ilmoittanut puhelinnumeroa, lomaketta tai toimistoa vastaanottajille Isossa-Britanniassa, Irlannissa tai Yhdysvalloissa. Se ilmoitti:

- **Sähköposti** info@yunexpress.com, nimellä "Customer Service" yunexpress.comin alatunnisteessa, klo 8.00–23.00 ilman aikavyöhykettä. Se ei kerro palvelevansa vastaanottajia; etusivu tarjoaa "Human experts with rapid responses (EN/CN)".
- **Puhelin** 400-8575-500 sivulla yunexpress.cn, Manner-Kiinan numero; se ei kerro, toimiiko se ulkomailta.
- **Alueelliset yhteystiedot** vain Aasiaan ja Australiaan.

Yuntrackin Feedback-ruutu koskee verkkosivustoa. Aloita kaupasta, jolla on sopimus, ja sitten seurannassa nimetystä paikallisesta kuljetusyhtiöstä. Jos se on GOFO Yhdysvalloissa, sen asiakaspalvelu on Yhdysvaltain sivustolla gofo.com.

## YunExpress-paketin seuranta Peekillä

[Peek](/) tunnistaa YT:n ja 16 numeroa YunExpressiksi ja hyväksyy yuntrack.com-linkit. Kun pidät paketin auki tai sen toimituspäivänä ilmoitusten ollessa päällä, se tarkistaa enintään 10 minuutin välein (5 minuutin välein klo 6.00 paikallista aikaa alkaen sinä päivänä, jona paketti skannataan jakeluun, kun YunExpressin oma seuranta vastaa); muulloin kerran tunnissa. Seurantapalvelujen kautta tarkistus on kerran tunnissa, 3 tunnin välein hiljaisen päivän jälkeen ja enintään 15 minuutin välein toimituspäivänä samalla ehdolla. Se sijoittaa jokaisen skannauksen kartalle ja voi ilmoittaa sinulle tilan muuttuessa. Kahden uutisettoman päivän jälkeen (12 tunnin jälkeen, kun paketti näyttää yhä "Label created" tai "Received by carrier") Peek tarkistaa tunnin välein ja seitsemän uutisettoman päivän jälkeen tilassa "Label created" 6 tunnin välein. Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Se näyttää tilan, historian, kunkin skannauksen paikan ja toimitusajan. Kiinan skannaukset se lukee Kiinan kellon mukaan; lennon laskeutumisen ja `- Import` -päätteiset rivit, kun ne eivät mainitse paikkakuntaa, YunExpressin antaman saapumislentokentän kellon mukaan; J&T Express Australian skannaukset Australiaan menevästä paketista Sydneyn ajassa riippumatta siitä, missä osavaltiossa varikko sijaitsee; ja useimmat muut niiden paikan kellon mukaan tai, jos paikkaa ei mainita, edeltävien tai seuraavien skannausten mukaan. Se näyttää jokaisen ajan laitteesi aikavyöhykkeessä.

Kun YunExpress nimeää paikallisen kuljetusyhtiön ja sen numeron, Peek voi seurata pakettia kyseiselle kuljetusyhtiölle, ei kuitenkaan jokaisen paketin kohdalla. Se ei näytä arvioitua toimituspäivää tai noutopistettä YunExpress-paketeille, jättää pois tilausviitteet eikä voi ottaa yhteyttä YunExpressiin tai tehdä reklamaatiota puolestasi.

## Kysymyksiä YunExpress-seurannasta

### Mikä kuljetusyhtiö käyttää YT- ja YT2-seurantanumeroita?

YunExpress, kun `YT`:tä seuraa 16 numeroa (yhteensä 18 merkkiä), mukaan lukien numerot, jotka alkavat `YT2` tai `YT22`. Sekä YunExpressin sivusto että yuntrack pyytävät numeroa "starting with YT". `YT` ja 13 numeroa on [YTO Express](carrier:yto), toinen kiinalainen kuljetusyhtiö. Seuraa YunExpress-numeroa yuntrack.comissa tai liitä se yllä olevaan ruutuun; kun paikallinen kuljetusyhtiö ottaa paketin vastaan, seuranta voi näyttää myös sen numeron.

### Mikä on yuntrack.com ja millä alalla se toimii?

`yuntrack.com` on YunExpressin oma Track & Trace Platform. YunExpress on rajat ylittävän pakettien logistiikan ja kuljetuksen tarjoaja, joka perustettiin Shenzhenissä vuonna 2014. YunExpress linkittää siihen nimellä "Tracking" sivulta yunexpress.com, ja yunexpress.comin seurantaruutu avaa tuloksesi sinne. Se on englanniksi, ottaa jopa 100 YT-numeroa haulla eikä vaadi tiliä.

### Onko YunExpress luotettava?

Kyllä, se on todellinen logistiikkayhtiö: Shenzhen Qianhai YunExpress Logistics Co., Ltd., perustettu Shenzhenissä vuonna 2014. Oman ilmoituksensa mukaan siitä tuli Amazonin suosittelema logistiikkakumppani vuonna 2017 ja virallinen AliExpress-kumppani huhtikuussa 2025.

### Missä YunExpress sijaitsee?

Longgangin piirikunnassa Shenzhenissä Kiinassa. Se ei ilmoita toimistoa vastaanottajille Isossa-Britanniassa, Irlannissa tai Yhdysvalloissa; vuoden 2024 tietosuojakäytäntö nimeää Hongkong YunExpress Logistics Limitedin rekisterinpitäjäksi Manner-Kiinan ulkopuolella.

### Kuinka kauan YunExpressin toimitus kestää?

YunExpressin omien myyjille antamien arvioiden mukaan Standard Express kestää 3–5 arkipäivää Isoon-Britanniaan, 5–8 Yhdysvaltoihin, 8–10 Kanadaan ja 4–7 Australiaan. Vuonna 2024 lanseerattu Priority Express, joka kattaa Ison-Britannian ja Yhdysvallat, antaa samat 3–5 päivää Isoon-Britanniaan syrjäisiä postinumeroita lukuun ottamatta ja 5–8 Yhdysvaltoihin. Kiinankielinen tuotesivu toiselle linjalle antaa 5–8 arkipäivää Isoon-Britanniaan, 6–10 Irlantiin ja 8–15 Yhdysvaltoihin. Yleensä et näe, minkä linjan myyjä valitsi, ja tullitarkastukset lisäävät aikaa.

:::sources
- [YunExpress: Track & Trace Platform, Yuntrack](https://www.yuntrack.com/) – YunExpressin seurantasivusto, YT-numerot, vain englanniksi, Feedback
- [YunExpress: Yuntrackin sivukoodi](https://www.yuntrack.com/static/js/0.38a2ccebfb56bd50819e.js) – "starting with YT", erottimet, välilehdet, Alert, etenemisrivi, Additional Notes, toimitustodistus, arvioitu toimitusaika
- [YunExpress: Yuntrackin tulossivukoodi](https://www.yuntrack.com/static/js/6.9b7c1a51737b2bcaa67c.js) – välilehdet, Not Found, Last Mile Tracking, 100 numeroa per haku, tiliä ei tarvita
- [YunExpress: the Best Logistics Service Provider](https://www.yunexpress.com/) – yritys, osoite, sähköposti, aukioloajat, "starting with YT", seurantaruutu ja linkki "Tracking" yuntrackiin
- [YunExpress: About Us](https://www.yunexpress.com/about-us) – 2014, UK-linja 2016, Yhdysvaltain postilinja 2020, Priority Express 2024, Amazon
- [YunExpress: Privacy Policy](https://www.yunexpress.com/privacy-policy) – sopimuksen haltija asiakkaana, hongkongilainen yhtiö
- [YunExpress: Partners](https://www.yunexpress.com/yun-ecosystem/partners) – markkinapaikat
- [YunExpress: Standard Express](https://www.yunexpress.com/our-solutions/b2c/33) – vakioajat
- [YunExpress: Priority Express](https://www.yunexpress.com/our-solutions/b2c/priority-express) – UK- ja USA-linjat, ajat, syrjäiset postinumerot
- [YunExpress: 全球专线挂号（特惠带电）](https://www.yunexpress.com/our-solutions/b2c/7) – toisen linjan ajat, Ison-Britannian kattavuus ilman Jerseytä tai Guernseytä
- [YunExpress: 最高省21%！云途自提服务上线](https://www.yunexpress.com/newsroom/detail/3) – noutopistelinjat
- [YunExpress: 云途物流成为速卖通官方物流合作伙伴](https://www.yunexpress.com/newsroom/detail/1) – AliExpress-kumppani
- [YunExpress: 為什麼你的包裹會被海關抽查？](https://hk.yunexpress.com/blog/2179/) – tullitarkastukset
- [YunExpress: 云途物流YunExpress](https://www.yunexpress.cn/) – pienpaketit, Kiinan numero, CIRRO-E-COMMERCE
- [YunExpress: Contact Us](https://sg.yunexpress.com/contact/) – alueelliset yhteystiedot
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mitä Peek lukee ja näyttää, GOFO:n skannaukset YunExpress-historioissa, skannausten kellot
:::
