---
title: Techlink seuranta: ZHPHD-numerot, tilat ja ohjeet
description: Seuraa Techlink-pakettia (智禾) Kiinasta: miltä ZHPHD-numero näyttää, mitä skannaukset tarkoittavat, kuka toimittaa ja mitä tehdä seurannan pysähtyessä.
slug: techlink-paketin-seuranta
published: 2026-12-01
updated: 2026-12-01
---

Techlink (智禾国际物流, Zhihe International Logistics) on shenzheniläinen logistiikkayhtiö, joka kuljettaa paketteja Kiinasta Eurooppaan ja Amerikkaan verkkomyyjien puolesta. Sen numerot alkavat kirjaimilla ZHPHD ja päättyvät kirjaimiin ML: kirjoita omasi Techlinkin seurantasivulle osoitteessa www.techlinksz.cn/trajectory tai yllä olevaan kenttään. Tilauksesi lähettänyt kauppa antaa numeron lähetystietojensa mukana.

## Techlink-seurantanumero: miltä se näyttää

Techlink ei julkaise numeromuotoa. Sen rahtikirjat ovat 19 merkkiä pitkiä: ZHPHD, kuusi numeroa jotka muodostavat päivämäärän (vuosi, kuukausi, päivä), kuusi lisänumeroa ja ML. Keksityillä numeroilla:

| Numero | Mikä se on |
| --- | --- |
| `ZHPHD260101000000ML` | ZHPHD, päivämäärä, kuusi numeroa, ML: Techlinkin rahtikirja. |
| `ZHPHD261301000000ML` | Kuukausi 13 ei ole päivämäärä: ei Techlinkin muotoa. Tarkista näppäilyvirheen varalta. |
| `RR482910576CN` | Kaksi kirjainta, yhdeksän numeroa ja CN: [China Postin](carrier:china-post) numero, ei Techlinkin. |

Pienillä kirjaimilla ja välilyönneillä ei ole merkitystä, kun liität numeron Peekiin. Jos sinulla on toisenmuotoinen numero, katso [seurantanumeroiden muodot](guide:tracking-number-formats).

**Mistä sen löytää.** Techlinkin asiakkaita ovat myyjät. Sen etusivulla kerrotaan Eurooppaan ja Amerikkaan kulkevien pikkupakettilinjojen palvelevan myyjiä Amazonissa, Walmartissa ja "TK"-alustalla sekä itsenäisissä verkkokaupoissa. AliExpressiä, Temua tai Sheiniä ei mainita. Myyjä varaa kuljetuksen ja välittää numeron eteenpäin, yleensä lähetysvahvistussähköpostissa tai tilaussivullasi. Jos et löydä sitä, katso [miten seurantanumeron löytää](guide:find-tracking-number).

## Techlinkin seurantatilat selitettynä

Techlinkin seurantasivu ottaa vastaan enintään 40 numeroa kerrallaan, yhden riville tai pilkuilla eroteltuina. Sivu on kiinaksi, vaikka vaihtaisit valikon englanniksi. Kullekin numerolle se näyttää viimeisimmän skannauksen, skannausten määrän (`条轨迹`, "skannaukset") sekä lähtö- ja kohdemaan kiinaksi. Napsauta riviä tai kohtaa `展开全部` ("näytä kaikki") nähdäksesi jokaisen skannauksen aikoineen ja paikkoineen.

Värillinen merkki kunkin numeron edessä tiivistää viimeisimmän skannauksen: ▤ Techlinkin varastolla, ➤ matkalla tai jakelussa, vihreä ✓ toimitettu, punainen ! ongelma kuten epäonnistunut toimitus, ja ? mitään ei löytynyt.

Techlink ei julkaise luetteloa skannauksistaan. Se kirjaa jokaisen englanniksi ja kiinaksi, kellonajan ja useimpien osalta maan kanssa. Sen seurannassa tähän mennessä nähdyt rivit:

| Techlink ilmoittaa | Mitä se tarkoittaa sinulle |
| --- | --- |
| `Parcel electronic information received` (收到电子信息) | Myyjä on lähettänyt tilauksen tiedot Techlinkille. Paketti ei ole vielä Techlinkillä. |
| `Parcel has been received and processed at original facility` (仓库入库) | Paketti on kirjattu sisään Techlinkin varastolla Kiinassa. |
| `Parcel has been packed and is ready for outbound shipping` (包裹装箱) | Se on pakattu ulkomaanlinjaa varten ja lähdössä Kiinasta. |
| `Departed from the original facility` | Se on lähtenyt Techlinkin varastolta Kiinassa. |
| `Export customs declaration completed` | Manner-Kiinan vienti-ilmoitus, kirjattu paketin lähdettyä varastolta. Paketti ei ole jumissa tullissa. |
| `Parcel is in transit to origin airport` | Maantiekuljetuksessa Kiinassa varastolta lähtölentokentälle. |
| `Depart from the original airport` | Lento on lähtenyt lentokentältä Kiinassa. |
| `Arrive at the destination airport` | Lento on laskeutunut kohdemaahan. Seuraavaksi tulee tuontitullaus. |
| `Shipment Received at Facility` | Paketti on saapunut kohdemaan solmukohtaan lennon jälkeen. |
| `Your shipment has arrived at sorting center` | Se on kohdemaan lajittelukeskuksessa lennon jälkeen. |
| `Your shipment has been processed at sorting center and ready for shipping` | Lajittelukeskus on lajitellut sen seuraavaa osuutta varten. |
| `Your shipment has departed from the transit origin` | Se on lähtenyt kyseisestä lajittelukeskuksesta seuraavalle osuudelle. |
| `In transit, it is currently in transit to the next facility` | Se on matkalla kahden toimipisteen välillä kohdemaassa. |
| `The parcel has been successfully picked up and is being prepared for transportation.` | Australiaan menevälle paketille: J&T Express Australia on ottanut sen haltuun Techlinkiltä lennon jälkeen. J&T:n asiakaspalvelunumero voi seurata. |
| `The parcel is dispatched from the transit center to the next destination` | J&T Express Australian skannaus: paketti on lähtenyt kauttakulkukeskuksesta seuraavalle osuudelle. |
| `The parcel arrives at the distribution center and is prepared for transport to the next destination.` | J&T Express Australian skannaus: paketti on jakelukeskuksessa valmisteltavana seuraavaa osuutta varten. |

Peekissä paketin tila on "Label created" ensimmäisen rivin jälkeen, "Received by carrier" toisen jälkeen ja "In transit" minkä tahansa muun rivin jälkeen.

Tuntemattomalle numerolle sivu näyttää `查询不到轨迹` ("seurantaa ei löytynyt"), `未知 → 未知` (tuntemattomat maat) ja `暂无最新轨迹` ("ei vielä viimeisintä skannausta").

## Kuka toimittaa Techlink-paketit

Techlink ei kerro sitä. Sen etusivu kuvaa ovelta ovelle -linjoja: lentorahti Kiinasta, tulliselvitys vuonna 2023 perustetun oman ulkomaisen yhtiön kautta ja jakelu omien sopimustilien kautta kohdemaan kuljetusyhtiöillä. Yhtäkään näistä kuljetusyhtiöistä ei nimetä sivustolla, eikä seuranta kerro kuljetusyhtiön nimeä. Italiassa Peekin lukemat historiat kuitenkin näyttävät pakettien menevän [iMilelle](carrier:imile): Techlinkin seuranta välittää iMilen rivejä, jotka alkavat keskuksen nimellä hakasulkeissa, kuten `【Milan center】Parcel shipped to【VEN 07】.` Australiassa [J&T Express Australia](carrier:j-and-t-au) ottaa paketit haltuun Techlinkiltä lennon jälkeen: sen skannaukset näkyvät Techlinkin historiassa rivistä `The parcel has been successfully picked up and is being prepared for transportation.` alkaen (katso yllä oleva taulukko). Yhdysvalloissa Techlink välittää osan paketeista siellä toimittavan [YWE:n](carrier:ywe) skannauksia, kuten `Parcel departed from Facility.` ja `Parcel received by local Facility.` (sen jakeluasema), aina riviin `Parcel is out for delivery.` tai epäonnistuneeseen toimitukseen saakka.

Seurannan tiedoissa voi olla jakelusta vastaavan kuljetusyhtiön oma numero, mutta ilman yhtiön nimeä, eikä Techlinkin sivulla ole kenttää sille. Kun tiedät, mikä kuljetusyhtiö paketin toimittaa, sen omasta seurannasta näet loput ja sen säännöt koskevat toimitusyrityksiä, saapumisilmoituksia, noutopisteitä ja säilytysaikoja. Techlink ei julkaise näistä yhtäkään.

Techlinkin ovelta ovelle -pikapalvelu on saatavilla tullit maksettuna (DDP) tai maksamatta (DDU). Se, kumman myyjä varasi, määrittää voivatko tuontimaksut tulla sinun maksettaviksesi: katso [tullissa olevat paketit](guide:customs).

## Techlink-paketti ei saavu tai seuranta on jumissa

**Vain `Parcel electronic information received`.** Myyjä on varannut lähetyksen, mutta se ei ole vielä saapunut Techlinkin varastolle. Jos mitään ei tule useaan päivään, kysy myyjältä, onko paketti lähetetty.

**Jumissa rivin `Arrive at the destination airport` jälkeen.** Lento on laskeutunut maahasi. Tuontitullaus ja luovutus paikalliselle kuljetusyhtiölle seuraavat seuraavaksi, ja ne voivat tuoda päiviä ilman skannausta. Tämän rivin jälkeen Techlinkin seuranta on tähän mennessä näyttänyt vain vaiheita kohdemaan sisällä: solmukohdan, lajittelukeskuksen ja matkan sieltä eteenpäin — viisi riviä alkaen rivistä `Shipment Received at Facility` yllä olevassa taulukossa — sekä joillakin paketeilla jakelusta vastaavan kuljetusyhtiön omat skannaukset sen omin sanoin aina riviin `Parcel is out for delivery.`, toimitukseen tai epäonnistuneeseen toimitukseen asti. Jos tilanne pysyy hiljaisena, kysy myyjältä, mikä kuljetusyhtiö toimittaa maassasi, ja pyydä sen numero. Lisää oppaissa [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating) ja [paketin seuranta Kiinasta](guide:tracking-from-china).

**Mitään ei löytynyt.** Tarkista numero myyjältä: ZHPHD-numerossa on tasan 19 merkkiä. Juuri myyjän varaama paketti ei myöskään välttämättä näytä vielä mitään.

**Kadonnut, vahingoittunut tai toimitettu, mutta puuttuu.** Techlink ei julkaise korvausprosessia vastaanottajille. Sopimus Techlinkin kanssa on myyjällä, joten pyydä myyjältä tai kauppapaikalta hyvitystä tai uutta pakettia. Katso [kadonneet paketit](guide:lost-parcel) ja [toimitettu, mutta ei vastaanotettu](guide:delivered-not-received); Amazon-tilaukselle [Amazon-tilausten seuranta](guide:amazon-orders).

## Techlinkin yhteystiedot ja asiakaspalvelu

Techlinkin sivustolla, www.techlinksz.cn, ei ole puhelinnumeroa, sähköpostiosoitetta tai toimiston osoitetta. Linkki 联系我们 (ota yhteyttä) ei johda minnekään, eikä sivustolla ole chattia tai yhteydenottolomaketta.

Kaikessa tilaukseesi liittyvässä oikea taho on myyjä. Maassasi tapahtuvan jakeluongelman kohdalla kysy paikalliselta kuljetusyhtiöltä, kun tiedät mikä yhtiö se on.

## Techlink-paketin seuranta Peekissä

[Peek](/) tunnistaa Techlinkin heti ZHPHD-numerosta: mikään muu sen luettelon kuljetusyhtiö ei käytä tätä muotoa. Techlink-linkkiä ei voi liittää, koska sen seurantasivu ei sisällytä numeroa verkko-osoitteeseen.

Peek lukee Techlinkin omaa seurantaa, samaa jota sen seurantasivu käyttää, ja näyttää tilan, jokaisen skannauksen sen maan kanssa sekä kohdemaan. Techlinkin englanninkieliset rivit näkyvät sellaisina kuin se ne kirjoittaa. Sen omat skannaukset Kiinassa sekä kaikki ulkomailla tehdyt skannaukset, jotka alkavat keskuksen nimellä hakasulkeissa (`【…】`), luetaan Kiinan ajassa; J&T Express Australian skannaukset Australiaan menevälle paketille Sydneyn ajassa riippumatta siitä, missä osavaltiossa varasto sijaitsee; kaikki muut skannaukset kunkin maan ajassa. Peek näyttää jokaisen laitteesi aikavyöhykkeessä. Techlink ei anna arvioitua toimituspäivää, painoa tai palvelun nimeä, joten Peek ei näytä niitä.

Kun Techlinkin kirjauksessa on jakelusta vastaavan kuljetusyhtiön numero, Peek tutkii sen muodon. Kansainvälinen postilähetysnumero (kaksi kirjainta, yhdeksän numeroa, kaksi kirjainta) viittaa kohdemaan postiin; numero, jota käyttää vain yksi kuljetusyhtiö Peekin luettelossa, viittaa kyseiseen yhtiöön. Kun Peek lukee tuon yhtiön omaa seurantaa, se kysyy sieltä ja vaihtaa siihen heti, kun se näyttää vähintään yhtä tuoretta etenemistä kuin Techlink. Paketti säilyttää ZHPHD-numeronsa ja näyttää toisen numeron sen rinnalla. Muuten Peek pysyy Techlinkin seurannassa, jonka tähän asti nähdyt rivit päättyvät riviin `Arrive at the destination airport` tai muutamaa vaihetta myöhemmin kohdemaassa: odota historian päättyvän sinne.

Kun paketti on sinulla auki, tai sen toimituspäivänä ilmoitusten ollessa päällä, Peek tarkistaa enintään 10 minuutin välein, ja enintään 2 minuutin välein alkaen klo 6 paikallista aikaa päivänä, jona se lähtee jakeluun, niin kauan kuin Techlinkin oma seuranta vastaa (pelkkien seurantapalveluiden kautta tunnin välein, hiljaisen vuorokauden jälkeen 3 tunnin välein ja sinä päivänä jopa 15 minuutin välein); muuten tunnin välein. Kahden uutisettoman päivän jälkeen (12 tunnin jälkeen, jos paketti näyttää yhä tilaa "Label created" tai "Received by carrier") Peek tarkistaa tunnin välein, ja 6 tunnin välein seitsemän päivän jälkeen ilman uutisia tilassa "Label created". Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Ilmoituksia varten valitse "Every scan", "Important steps" tai "Delivery only". Se ei voi ottaa puolestasi yhteyttä Techlinkiin tai myyjään.

## Kysymyksiä Techlink-seurannasta

### Mikä on Techlink?

Techlink on 智禾国际物流(深圳)有限公司, Zhihe International Logistics (Shenzhen), yritys joka kuljettaa paketteja Kiinasta verkkomyyjien puolesta pikkupakettilinjoilla Eurooppaan ja Amerikkaan. Sen verkkosivusto on www.techlinksz.cn.

### Mikä on ZHPHD-seurantanumero?

Techlinkin rahtikirja: ZHPHD, kuusi päivämäärän muodostavaa numeroa, kuusi lisänumeroa ja ML. Seuraa sitä Techlinkin seurantasivulla tai Peekissä, joka tunnistaa sen heti.

### Kuka toimittaa Techlink-paketit?

Maassasi toimiva kuljetusyhtiö, jota Techlink ei nimeä; Italiassa sen seuranta on välittänyt iMilen skannauksia, Yhdysvalloissa YWE:n ja Australiassa J&T Express Australian, joka ottaa paketit haltuun lennon jälkeen. Seurannassa voi olla kyseisen yhtiön numero ilman nimeä, joten kysy myyjältä mikä yhtiö se on, tai anna Peekin seurata numeroa, kun sen muoto paljastaa kuljetusyhtiön.

### Miksi Techlink-seurantani on pysähtynyt?

Techlinkin seurannassa tähän mennessä nähdyt skannaukset päättyvät lennon laskeutuessa maahasi (`Arrive at the destination airport`) tai muutamaa vaihetta myöhemmin sikäläisessä solmukohdassa, lajittelukeskuksessa tai matkalla kahden toimipisteen välillä (`In transit, it is currently in transit to the next facility`); joillakin paketeilla Techlink välittää myös jakelusta vastaavan kuljetusyhtiön skannauksia aina riviin `Parcel is out for delivery.`, toimitukseen tai epäonnistuneeseen toimitukseen asti. Luovutuksen jälkeiset vaiheet näkyvät paikallisen kuljetusyhtiön seurannassa, joten kysy myyjältä kyseinen yhtiö ja sen numero, ja ota yhteyttä myyjään, jos paketti on myöhässä.

:::sources
- [Techlink: 智禾官网 (etusivu)](http://www.techlinksz.cn/) – yrityksen nimi, pikkupakettilinjat Eurooppaan ja Amerikkaan, Amazon, Walmart, TK ja itsenäiset kaupat, DDU ja DDP ovelta ovelle, tulliselvitys ulkomailla ja vuoden 2023 yhtiö, jakelutilit kohdemaassa, yhteystietolinkki ilman kohdetta
- [Techlink: 轨迹跟踪 (seuranta)](http://www.techlinksz.cn/trajectory) – enintään 40 numeroa, kiinankielinen sivu, maat, tilasymbolit, vastaus tuntemattomalle numerolle
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ZHPHD-numeromuoto, skannaustekstit englanniksi ja kiinaksi, iMilen rivit Italiassa, J&T Express Australian haltuunotto Australiassa, YWE:n skannaukset Yhdysvalloissa, seurannan vastaukset ja jakelusta vastaavan kuljetusyhtiön numero, mitä Peek näyttää
:::
