---
title: TSJY-paketin seuranta (通世集运): numerot ja tilat
description: Seuraa TSJY:n (通世集运) yhdisteltyä pakettia Kiinasta: TSJY…CN- ja CFJY…CN-numerot, varastotilat, 17FEIA-luovutus, 180 päivän säilytys ja tuki.
slug: tsjy-paketin-seuranta
published: 2026-11-29
updated: 2026-12-25
---

Seuraa TSJY:n (通世集运, 苏州通世供应链有限公司, Suzhou) yhdisteltyä pakettia Kiinasta liittämällä `TSJY`- tai `CFJY`-alkuinen tilausnumerosi (alkukirjaimet + yhdeksän numeroa + `CN`) yllä olevaan kenttään tai kohtaan 订单查询 osoitteessa [tsjy56.com](https://www.tsjy56.com/). TSJY yhdistelee Taobao-, Tmall-, Pinduoduo-, JD- ja Douyin-tilauksia; sen verkkosivuston mukaan yritys on perustettu vuonna 2005, säilyttää paketteja maksutta 180 päivää ja toimittaa yli 220 maahan lento- tai merirahtina. Kun tilaus luovutetaan kuljetusyhtiölle [17FEIA](carrier:17feia) (`FEI…YQ`) tai toiselle tunnetulle kuljetuslinjalle, Peek jatkaa luovutuksen seurantaa automaattisesti.

## TSJY-seurantanumero: miltä se näyttää

TSJY:n verkkosivusto ei kuvaa numeroidensa muotoa, mutta niillä on kiinteä rakenne. TSJY tulee sanojen 通世集运 (Tongshi Jiyun) alkukirjaimista. Kaikki alla olevat esimerkit ovat keksittyjä:

| Numero | Mikä se on |
| --- | --- |
| `TSJY482917365CN` | TSJY, yhdeksän numeroa ja CN: TSJY-tilausnumero. |
| `CFJY482917365CN` | CFJY, yhdeksän numeroa ja CN: myös TSJY-tilausnumero, toisesta sarjasta. |
| `TSJY48291736CN` | Vain kahdeksan numeroa: ei vastaa TSJY:n muotoa, eikä Peek tunnista sitä TSJY:ksi. Tarkista, puuttuuko yksi numero. |
| `FEIKM4829173650YQ` | FEI, kaksi kirjainta, kymmenen numeroa ja YQ: [17FEIA](carrier:17feia)-numero linjalta, joka kuljettaa osan TSJY-tilauksista ulkomaille. |

Peekissä pienillä kirjaimilla, välilyönneillä ja viivoilla ei ole merkitystä.

**Mistä löydät sen.** Kyseessä on lähetystilauksesi numero (订单号), jonka saat tehdessäsi tilauksen TSJY:n verkkotilaussivulla (网页下单) tai WeChatissa (微信下单), kun tavarasi ovat saapuneet varastoon. Jos joku muu teki lähetyksen puolestasi, kysy numeroa häneltä.

**Kaksi numeroa.** TSJY:n hakukenttä hyväksyy myös kuljetuslinjan numeron (运单号). Puhelimessa jokaisen tilauksen tuloskortti näyttää TSJY:n numeron ja vinoviivan jälkeen kuljetuslinjan numeron. Napauta korttia nähdäksesi seurantarivit (轨迹详情).

## TSJY-seurantatilojen selitykset

TSJY:n seurantapalvelu on kiinankielinen. Puhelimessa jokainen tuloskortti näyttää yhden lyhyen tilan koko tilaukselle:

| Kortissa lukee | Mitä se tarkoittaa sinulle |
| --- | --- |
| `等待处理` | Odottaa käsittelyä: TSJY on vastaanottanut lähetystilauksesi. |
| `开始拣货`, `正在拣货`, `拣货完成`, `开始打包`, `已称重`, `已录单` | Varasto keräilee tavarasi, pakkaa ja punnitsee paketin sekä kirjaa tilauksen. |
| `等待出库`, `已出库`, `运输途中` | Odottaa varastosta lähtöä; lähtenyt varastosta; kuljetuksessa. |
| `已送达`, `已完成` | Toimitettu; valmis. |
| `运输异常` | Ongelma matkan varrella. Ota yhteyttä TSJY:hyn. |

Peek ei lue tätä korttitilaa. Se lukee kortin takana olevat seurantarivit (轨迹). Ensin tulevat TSJY:n omat vaiheet sen varastossa kiinaksi:

| TSJY sanoo | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `订单已提交，等待系统确认` | Tilaus lähetetty, odottaa järjestelmän vahvistusta. Mitään ei ole vielä keräilty. | "Label created" |
| `仓库开始拣货` | Varasto aloittaa tavaroidesi keräilyn. | "Received by carrier" |
| `仓库拣货完成` | Keräily on valmis. | "Received by carrier" |
| `订单打包完成，等待出库` | Pakattu, odottaa lähtöä varastosta. Voi näkyä kahdesti minuutin sisällä. | "Received by carrier" |
| `订单已出库，开始国际运输` | Paketti lähti TSJY:n varastosta ja kansainvälinen kuljetus alkaa. | "In transit" |

17FEIA-linjalla TSJY kopioi tämän jälkeen 17FEIA:n rivit englanniksi:

| Kuljetuslinja sanoo | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `Item information received.` | 17FEIA on saanut tilauksen tiedot. Paketti saattaa olla vielä TSJY:llä. | "Received by carrier" |
| `The package is on the way to the facility.`, `Warehouse receipt.` | Matkalla 17FEIA:n varastoon Kiinassa, ja sen jälkeen vastaanotettu sinne. | "In transit" |
| `The order has information pending customer confirmation.`, `Order Confirmed.` | 17FEIA:n varasto pitää pakettia hallussaan, kunnes tilaus on vahvistettu. | "In transit" |
| `Order dispatched from warehouse.` | Paketti lähti 17FEIA:n varastosta. | "In transit" |
| `Export declaration in progress.` | Paketista tehdään vienti-ilmoitusta Kiinasta — rutiinivaihe ennen lentoa. Tulli ei pidättele sitä, eikä kyse ole oman maasi tullista. | "In transit" |
| `Flight has departed.` | Lento on lähtenyt. | "In transit" |
| `Flight delayed.` | Lento on myöhässä. Paketti ei ole liikkunut. | edellisen rivin tila |
| `Flight Arrived at Transit Hub.`, `Flight Departed from Transit Hub.` | Välipysähdys matkan varrella. | "In transit" |
| `Flight Arrived at Clearance Port.` | Laskeutunut paikkaan, jossa tuontitulli käsittelee sen. | "In transit" |
| `Broker picked up Shipment and delivered to warehouse.` | Tullihuolitsija nouti paketin ja vei sen omaan varastoonsa tullausta varten. Kyse ei ole toimituksesta sinulle. | "At customs" |
| `Customs Clearance is in progress.` | Tuontitulli tarkastaa pakettia. | "At customs" |
| `Customs Clearance Completed.` | Tulli on vapauttanut paketin. | "In transit" |

Toisella kuljetuslinjalla myös kyseisen linjan tilaus voi näkyä: `已下单` (tilaus tehty), kiinaksi ja ilman paikkakuntaa, TSJY:n pakkaamisen ja lähettämisen välissä. Kuten 17FEIA:n `Item information received.`, se tulee silloin, kun paketti on vielä TSJY:llä: "Received by carrier". TSJY:n varastosta lähdön jälkeen `已出库` (kirjattu ulos varastosta), myös kiinaksi ja ilman paikkakuntaa, tarkoittaa, että kuljetuslinjan varasto on lähettänyt paketin eteenpäin päivä sen vastaanottamisen jälkeen: "In transit".

Peek jättää pois 17FEIA:n arvioidun lähtöpäivän rivin, koska se ei ole skannaus, sekä kaikki tulevaisuuteen päivätyt rivit. Muut rivit, kuten jakeluyhtiön merkinnät, Peek tulkitsee niiden sanojen perusteella, kuten toimitus tai tulli.

**Kellonajat.** TSJY:n tietosivu näyttää jokaisen ajan laitteesi kellon mukaan, ja Peek näyttää TSJY:n omat vaiheet samalla tavalla. Peek lukee 17FEIA:n varastorivit Pekingin ajassa (UTC+8), kuten 17FEIA ne kirjaa. Kun myöhemmän rivin paikkakunta päättyy maakoodiin, kuten `(DE)`, Peek lukee ajan kyseisen maan kellon mukaan, jos maassa on yksi aikavyöhyke.

## Kuka toimittaa TSJY-paketit

TSJY:n verkkosivuston mukaan se toimittaa yli 220 maahan ja alueelle pikarahtina lentoteitse (加急空运) tai edullisena merirahtina (经济海运). Sivusto ei kerro, kuka jakaa paketit missäkin maassa, eikä anna toimitusaikoja. Tilauksen tietosivu nimeää kuljetuslinjan (渠道, kanava), jolla kukin tilaus kulkee.

Peek tuntee yhden linjan nimeltä: [17FEIA](carrier:17feia) (一起飞), kiinalainen logistiikkayritys, jolla on oma seurantapalvelunsa osoitteessa www.17feia.com. 17FEIA:n seuranta voi nimetä yrityksen, joka toimittaa paketin maassasi, sekä kyseisen yrityksen seurantanumeron.

TSJY ei julkaise sääntöjä toimitusyrityksistä tai noutopisteistä: ne määräytyvät jakeluyhtiön mukaan. Katso [epäonnistunut toimitus](guide:missed-delivery) (englanniksi).

**Tullaus EU:ssa.** EU:n ulkopuolelta verkosta ostetuista ja EU:hun tuotavista tavaroista peritään 1. heinäkuuta 2026 alkaen tilapäinen 3 € tullimaksu tavaralajia kohti enintään 150 € arvoisista paketeista ja 1. marraskuuta 2026 alkaen 2 € unionin käsittelymaksu tavaralajia kohti arvosta riippumatta. Yhdeksi tavaraeräksi katsotaan tavarat, joilla on sama tullinimike, kuvaus ja tarvittaessa alkuperä. Molemmat koskevat etämyyntiä: tavaroita, jotka myyjä lähettää sinulle tai lähetyttää puolestaan. Euroopan komission ohjeen mukaan tavarat eivät ole myyjän lähettämiä, kun asiakas järjestää kuljetuksen itse ilman myyjän osallistumista, mikä saattaa päteä silloin, kun varaat TSJY:n itse — oman maasi tulli päättää asian. TSJY:n verkkosivusto ei kerro, miten tullit tai maksut maksetaan. Katso [tullissa olevat paketit](guide:customs) (englanniksi).

## TSJY-paketti ei päivity, on kadonnut tai palautettu

TSJY:n kohdalla asiakas olet yleensä sinä itse, koska varasit kuljetuksen. Ota siis myöhästyneestä, kadonneesta tai vahingoittuneesta paketista ensin yhteyttä TSJY:hyn.

**Tavarat eivät ole vielä varastolla.** Ennen kuin tavarasi saapuvat TSJY:lle, ne kulkevat verkkokauppojen käyttämien kiinalaisten kuriirien mukana: seuraa niitä siellä, mistä ostit ne. TSJY:n verkkosivuston mukaan sen seuranta alkaa, kun paketti saapuu sen varastoon, ja jatkuu siihen asti, kunnes se on kuitattu vastaanotetuksi.

**Numerolle ei löydy tietoja.** Jos TSJY ei tunne numeroa, sen mobiilitulossivulla lukee `未找到相关的轨迹信息。` (seurantatietoja ei löytynyt). Tarkista kirjoitusvirheiden varalta. Paketin tilana näkyy "Waiting for TSJY", ja Peek jatkaa tarkistamista. Jos TSJY ei vieläkään tunne numeroa kahden päivän kuluttua eikä mikään muu palvelu ole vastannut siihen, Peek kertoo siitä ja lisää, että voi kestää päiviä, ennen kuin ulkomailta tuleva paketti näkyy seurannassa. Peek-tilillä numero tarkistetaan sen jälkeen uudelleen vain 3 ja 7 päivän kuluttua lisäämisestä eikä enää 14 päivän jälkeen, ellei pakettia päivitetä manuaalisesti tai sen linkkiä avata.

**Jumissa varastolla.** Jos TSJY:n omat vaiheet pysähtyvät useaksi päiväksi, ota yhteyttä sen asiakaspalveluun.

**Hiljaista lennon jälkeen.** Rivin `Flight has departed.` jälkeen uusia tietoja ei välttämättä tule ennen laskeutumista tai tullausta. Kun uusin rivi on neljä päivää vanha ja paketti on edelleen tilassa "Label created", "Received by carrier" tai "In transit", Peek merkitsee sen kyseisen rivin päivällä, esimerkiksi "No tracking update since Mon 12 Oct". Paketin sivulla lukee silloin "Parcels often go quiet on long flights, at customs or over a weekend." TSJY:llä ja 17FEIA:lla ei ole tukisivua Peekissä, joten "Get help from …" -linkki ilmestyy vasta, kun Peek seuraa jakeluyhtiötä, ja vain jos kyseisellä yhtiöllä on sellainen. Kolmen viikon hiljaisuuden jälkeen sivulla lukee "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." Lähetys, joka on yhä tilassa "Label created", ei saa kumpaakaan ilmoitusta: Peek sanoo silloin "The sender hasn’t handed it to TSJY yet." Katso [miksi seuranta pysähtyy](guide:tracking-not-updating) (englanniksi) ja [pakettien seuranta Kiinasta](guide:tracking-from-china) (englanniksi).

**Kadonnut tai vahingoittunut.** TSJY:n verkkosivusto lupaa korvata kadonneet tai vahingoittuneet paketit täysimääräisesti (丢破必赔), mutta sen julkisilla sivuilla ei kerrota korvaussääntöjä tai määräaikoja: ota heti yhteyttä asiakaspalveluun ja säilytä pakkaus ja tavarat. Katso [kadonneet paketit](guide:lost-parcel) (englanniksi) ja [vahingoittuneet paketit](guide:damaged-parcel) (englanniksi).

**Merkitty toimitetuksi, mutta pakettia ei näy — tai se palautettiin.** Tarkista kotisi ympäristö ja kysy naapureilta, ja ilmoita sitten TSJY:lle. Sen sivustolla ei kerrota mitään palautuksista. Katso [toimitettu mutta ei vastaanotettu](guide:delivered-not-received) (englanniksi) ja [palautettu lähettäjälle](guide:returned-to-sender) (englanniksi).

## TSJY-asiakaspalvelu ja yhteystiedot

[TSJY:n etusivun](https://www.tsjy56.com/) kohdassa 客服中心 (asiakaspalvelukeskus) mainitaan:

- **Puhelin ja sähköposti**: asiakaspalvelun puhelinnumero (客户服务电话) ja sähköpostiosoite (客服邮箱). Aukioloaikoja ei ilmoiteta.
- **WeChat**: QR-koodi TSJY:n asiakaspalvelun lisäämiseen (添加微信客服) sekä yrityksen WeChat-palvelutili ja minisovellus.
- **Varasto**: Huaqiaossa (花桥镇), Suzhoussa; koko osoite näkyy sivulla.

Sivusto on vain kiinaksi eikä mainitse englanninkielistä palvelua.

## Seuraa TSJY-pakettia Peekissä

[Peek](/) tunnistaa TSJY:n heti `TSJY…CN`- tai `CFJY…CN`-numerosta ("Detected carrier"): mikään muu Peekin seuraama kuljetusyhtiö ei käytä näitä muotoja. Myös linkki TSJY:n tulossivulle, jossa TSJY-numero on kohdan `nos=` jälkeen, toimii; jos linkissä on useita numeroita, Peek ottaa ensimmäisen. TSJY-linkkiä, joka sisältää kuljetuslinjan numeron tai muun kuin TSJY:n muotoisen numeron, ei kirjata TSJY:lle: Peek lukee kyseisen numeron sellaisenaan, ikään kuin olisit liittänyt sen suoraan.

Liitä mikä tahansa muu numero joka tapauksessa: Peek seuraa yli 5 500 kuljetusyhtiötä. Kun muoto sopii useammalle kuljetusyhtiölle, Peek näyttää "Checking tracking services…" kysellessään eri palveluilta; kun se ei sovi millekään, Peek tarkistaa numeron sen jälkeen, kun olet lisännyt sen. Jos Peek ei nimeä kuljetusyhtiötä, napauta "Change" ja valitse se kohdasta "All carriers" tai käytä myöhemmin "Change carrier". Jos valitset TSJY:n toisenmuotoiselle numerolle, Peek ilmoittaa, että TSJY "doesn’t issue numbers like this one".

Peek lukee TSJY:n seurantapalvelua: jokaisen rivin paikkakuntineen ja aikoineen. Se jättää pois lähtömaan, kohdemaan ja kuljetuslinjan nimen. TSJY ei ilmoita toimituspäivää tai painoa. Peekin tila määräytyy uusimman sen ymmärtämän rivin mukaan.

Kun TSJY antaa 17FEIA-numeron tai kuljetuslinjan numeron, jonka muoto viittaa yhteen Peekin tuntemaan kuljetusyhtiöön, Peek kysyy kyseiseltä yhtiöltä. Kunnes kyseinen yhtiö näyttää vähintään yhtä uuden skannauksen kuin TSJY:n uusin merkintä, Peek pysyy TSJY:n seurannassa, mutta paketissa näkyy jo jakelija ("Delivery with 17FEIA" tai "Announced to 17FEIA, not received yet", kun 17FEIA:lla on vasta ennakkoilmoitus ilman omaa skannausta) ja sen numero. Sen jälkeen Peek seuraa pakettia siellä ja säilyttää TSJY:n historian.

Kun paketti on auki Peekissä tai sen toimituspäivänä ilmoitusten ollessa päällä, Peek tarkistaa tilanteen jopa 10 minuutin välein niin kauan kuin TSJY:n oma seurantapalvelu vastaa (pelkkien seurantapalveluiden kautta tunnin välein, hiljaisen vuorokauden jälkeen 3 tunnin välein ja toimituspäivänä jopa 15 minuutin välein). Muutoin, ja kahden päivän hiljaisuuden jälkeen (12 tunnin jälkeen, jos paketti näyttää yhä "Label created" tai "Received by carrier") Peek tarkistaa tunnin välein, ja 6 tunnin välein sen jälkeen, kun paketti on näyttänyt tilaa "Label created" seitsemän päivää. Kun Peek siirtyy seuraamaan 17FEIA:ta tai jakeluyhtiötä, se tarkistaa kyseisen yhtiön tahdissa, jopa 2 minuutin välein klo 6.00 alkaen paikallista aikaa sinä päivänä, jona yhtiö skannaa paketin jakeluun, kun Peek lukee yhtiön omaa seurantapalvelua. Kun toimituspäivänä on kulunut muutama tunti ilman uutisia, Peek tarkistaa harvemmin. Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa.

Peek voi lähettää ilmoituksia asetuksilla "Every scan", "Important steps" tai "Delivery only". Se ei voi ottaa yhteyttä TSJY:hyn, 17FEIA:han tai verkkokauppoihin puolestasi.

## Usein kysyttyä TSJY-seurannasta

### Mikä on TSJY (通世集运)?

TSJY (苏州通世供应链有限公司, Suzhoussa, varasto Huaqiaossa) on kiinalainen pakettien yhdistelypalvelu (集运) Taobao-, Tmall-, Pinduoduo-, JD- ja Douyin-ostoksille. Sivustonsa mukaan yritys perustettiin vuonna 2005, säilyttää paketteja maksutta 180 päivää ja toimittaa pikarahtina lentoteitse tai edullisena merirahtina yli 220 maahan ja alueelle.

### Miltä `TSJY…CN`- ja `CFJY…CN`-seurantanumerot näyttävät?

Molemmat ovat 15-merkkisiä TSJY-lähetystilausnumeroita (`TSJY` tai `CFJY`, yhdeksän numeroa ja `CN`). Liitä omasi Peekiin (joka tunnistaa TSJY:n heti ja hyväksyy myös `tsjy56.com`-linkit parametrilla `nos=`) tai syötä se kohtaan 订单查询 osoitteessa [tsjy56.com](https://www.tsjy56.com/).

### Mitä `订单打包完成，等待出库` tarkoittaa TSJY-seurannassa?

Se tarkoittaa, että TSJY:n varasto on pakannut yhdistellyn tilauksesi valmiiksi ja odottaa sen lähettämistä ("Received by carrier" Peekissä). Kun paketti lähtee varastosta kansainväliseen kuljetukseen, seuranta päivittyy tilaan `订单已出库，开始国际运输` ("In transit").

### Miksi TSJY-pakettini vaihtuu 17FEIA-numeroon (`FEI…YQ`)?

[17FEIA](carrier:17feia) on yksi kansainvälisistä kuljetuslinjoista, jotka kuljettavat TSJY-tilauksia ulkomaille. Kun TSJY:n seuranta antaa `FEI…YQ`-rahtikirjanumeron, Peek näyttää "Delivery with 17FEIA" (tai "Announced to 17FEIA, not received yet") ja siirtyy seuraamaan 17FEIA:n seurantapalvelua, kun sen skannaukset ottavat TSJY:n kiinni.

### Miten otan yhteyttä TSJY:hyn myöhästyneestä, kadonneesta tai vahingoittuneesta paketista?

Koska olet yleensä varannut yhdistelykuljetuksen itse, ota suoraan yhteyttä TSJY:hyn osoitteen [tsjy56.com](https://www.tsjy56.com/) kohdassa 客服中心 (puhelin, sähköposti ja WeChat-QR-koodi, kaikki kiinaksi). TSJY:n sivusto lupaa korvata kadonneet tai vahingoittuneet paketit (`丢破必赔`), mutta julkista korvausmääräaikaa ei mainita, joten ilmoita ongelmasta heti.

:::sources
- [TSJY: 通世集运 (etusivu)](https://www.tsjy56.com/) – yritys, palvelut, korvauslupaus, seurannan kattavuus, tilaushaku ja tulossivu puhelimella, tilaaminen, yhteystiedot, varasto
- [TSJY: 轨迹查询 (seurantatulokset)](https://www.tsjy56.com/orderResult.html) – tulokset puhelimella: molemmat numerot näyttävät kortit, korttitilat, ei tuloksia -viesti
- [TSJY: 轨迹详情 (seurantatiedot)](https://www.tsjy56.com/orderDetail.html) – kuljetuslinjan (渠道) nimi ja numero, seurantarivit, kellonajat laitteen kellon mukaan
- [Euroopan komissio: EU:n tulliuudistus](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € tulli 1.7.2026 alkaen, 2 € unionin käsittelymaksu 1.11.2026 alkaen
- [Euroopan komissio: Ohje 3 € tullimaksusta ja unionin käsittelymaksusta (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € tavaraerää kohti arvosta riippumatta, mikä on tavaraerä, etämyynti ja asiakkaan itse järjestämä kuljetus
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numeromuoto, linkki, sanamuodot ja vaiheet, aikavyöhykkeet, luovutus linjalle, mitä Peek lukee
:::
