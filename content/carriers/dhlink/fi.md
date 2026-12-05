---
title: DHLink-seuranta: numerot, tilat ja kuka toimittaa
description: Seuraa DHgate-tilauksen DHLink-pakettia: mitkä numerot DHLinkin seuranta hyväksyy, mitä skannaukset tarkoittavat, kuka toimittaa ja keneltä kysyä.
slug: dhlink-paketin-seuranta
published: 2026-10-22
updated: 2026-11-28
---

DHLink (驼飞侠) on DHgaten (敦煌网) rajat ylittävä logistiikka-alusta. Vuonna 2014 perustettu alusta kuljettaa DHgate-myyjien ja muiden asiakkaiden tilauksia Kiinasta tai ulkomaisista varastoistaan ja luovuttaa ne maasi kuljetusyhtiölle viimeistä osuutta varten. Seuraa numeroa DHLinkin [seurantasivulla](https://www.dhlink.com/trackQuery?lang=en) tai yllä olevassa kentässä. Ota numero DHgate-tilauksestasi tai kysy sitä myyjältä.

## DHLink-seurantakoodi: miltä se näyttää

DHLink ei julkaise numeromuotoa. Sen seuranta hyväksyy enintään 40 numeroa kerrallaan ja hyväksyy numerot, joita se kutsuu nimillä Global Tracking No., Logistics Delivery No. ja DHLinkin noutonumero. DHLink-paketeissa näkyviä muotoja keksityillä numeroilla:

| Numero | Mikä se on |
| --- | --- |
| `FC0000000000000` | FC ja 13 numeroa: DHLinkin oma numero, "DHLink No.". Joillakin linjoilla se on myös seurantakoodi. |
| `XZG000000000WL` | XZG, 9 numeroa, WL: linjakumppanin numero, jonka DHLink löytää seurantakoodina. |
| `YLUS0000000000` | YLUS ja 10 numeroa: USA-linja, jonka toimittaa GOFO. |
| `QH000000000000FS` | QH, 12 numeroa, FS: toinen USA-linja, jonka toimittaa GOFO. |
| `EYT0000000000HZ` | EYT, 10 numeroa, HZ: USA-linja, jonka toimittaa SwiftX. |
| `CYS00000000000` | CYS ja 11 numeroa: USA-linja, jonka toimittaa [UniUni](carrier:uniuni). |
| `JXCYI0000000000YQ` | JXC, sitten YI, ZO, US tai ZI, 10 numeroa ja YQ: yksi [Juxi Expressin](carrier:juxi-express) rahtikirjamuodoista, johon myös DHLinkin seuranta vastaa osassa USA-linjan paketteja. Peek tunnistaa jokaisen JXC-numeron Juxi Expressiksi ja kysyy siitä myös DHLinkiltä. |
| `RR000000005CN` | Kaksi kirjainta, 9 numeroa ja CN: [China Postin](carrier:china-post) numero. Osa DHLink-paketeista kulkee China Postilla tällaisella numerolla. |
| `GFUS00000000000000` | Ei DHLinkin: [GOFO Expressin](carrier:gofo) numero, joidenkin USA-linjojen viimeinen osuus. |

Tuloksessa DHLink listaa kohdat "DHLink No." ja "Tracking No." sekä toisen kuljetusyhtiön jakaessa kohdan "Last Leg No." sille yhtiölle. Jos seurantakoodi eroaa DHLink-numerosta, käytä seurantakoodia: pelkällä DHLink-numerolla haettuna tällainen paketti ei välttämättä näy. Ilman osoitteen `lang=en`-osaa sivu avautuu kiinaksi.

## DHLinkin seurantatilojen selitykset

Tulos näyttää tilan (`In transit`, `Delivered`), lähetys- ja kohdemaan koodit, linjan koodin, edistymispalkin vaiheilla `Original Leaving`, `Destination Arrived`, `Pending delivery` ja `Delivered` sekä jokaisen skannauksen ajan kanssa. Toimitettu paketti näyttää myös "Signed for - Signed for time". Rivit tulevat useista syötteistä, joten sama skannaus näkyy usein useammin kuin kerran. DHLinkin englanninkieliset rivit siinä järjestyksessä kuin paketti kohtaa ne:

| DHLink sanoo | Mitä se tarkoittaa sinulle |
| --- | --- |
| `Data Received; Data transferred and received by carrier` | Linjalla Kaakkois-Eurooppaan: Pactic, Unkarissa toimiva alusta jonka kautta linja kulkee, on saanut paketin tiedot. Ennen DHLinkin varastoskannausta Peek näyttää "Label created"; kun rivi palaa lennon jälkeen, paketti pysyy tilassa "In transit". |
| `Arrive at the collection warehouse` | DHLinkin keräilyvarasto Kiinassa on saanut paketin. |
| `The collection warehouse has completed sorting` | Lajiteltu siellä. |
| `Package received & scanned at warehouse` | Kirjattu sisään DHLinkin varastolla. |
| `Parcel handed over to carrier,waiting for transportation` | Keräilypisteellä ja odottaa kuljetusta. |
| `Package departed from the warehouse`, `The package has sent from the warehouse` | Lähtenyt varastolta. |
| `Warehouse scanning bagging`, `Master airway bill number received`, `Leave the warehouse` | Joillakin linjoilla: linjan varasto Kiinassa on pakannut paketin lentosäkkiin, lennon päärahtikirjan numero on saapunut ja paketti on lähtenyt varastolta. Peek näyttää "In transit". |
| `Customs export clearance completed`, `Package handed over to airline` | Kiinan vientitulli on vapauttanut sen, minkä jälkeen lentoyhtiö otti sen vastaan. |
| `Flight departure`, `The flight has taken off` | Lentänyt ulos Kiinasta. |
| `Shipment Departed From Original Country at …` | Sama asia: lähtenyt Kiinasta. |
| `Departed from airport of origin` | Lento on lähtenyt Kiinasta ("In transit" Peekissä). |
| `The flight has arrived and the board is being dismantled` | Laskeutunut; lentolavoja puretaan. |
| `Dismantling the board` | Sama asia: lavaa puretaan saapumislentokentällä ("In transit" Peekissä). |
| `Shipment has arriveved at destination Country at …` | Maassasi. Kirjoitusasu on DHLinkin. |
| `Arrived to … hub`, `Linehaul transit; Parcel has entered the linehaul network.` | Lennon jälkeen kumppanin keskus Euroopassa, nimettynä koodilla pisteiden kohdalla, sitten runkokuljetus eteenpäin. Kaakkois-Euroopan linjalla nämä ovat Pacticin rivejä sen Unkarin keskuksesta (koodi HU). Peek näyttää "In transit". |
| `Customs clearance completed`, `Customs import clearance completed, awaiting pickup by local carrier` | Tuontitulli on vapauttanut sen; maasi kuljetusyhtiö noutaa sen seuraavaksi. |
| `UPS/USPS/Fedex` | Luovutus yhdysvaltalaiselle kuljetusyhtiölle on tulossa. |
| `货物已交UPS/USPS/Fedex,The goods have been delivered to UPS/USPS/Fedex` | Luovutettu yhdysvaltalaiselle kuljetusyhtiölle. Ei vielä toimitettu sinulle. |
| `Package picked up by last-mile carrier` | Maasi kuljetusyhtiö on ottanut sen hoitoonsa. |
| `Scheduled for Delivery` | Jakelussa. |
| `Shipment has delivered at …` | Toimitettu. |

USA-linjat lisäävät keskusskannauksia kuten `Arrived at Origin Hub` ja `Departed Destination Hub`; yhdellä niistä `Shipping Order Created.` on linjan tilaus tunti ennen kuin sen varasto saa paketin ("Label created" Peekissä). Viimeisen mailin kuljetusyhtiön laitos voi kirjoittaa `Parcel received by ABC01.`, omalla koodillaan ABC01:n paikalla, noudettuaan paketin DHLinkin varastolta, ja minuutteja myöhemmin `Parcel departed from Facility.`, molemmat "In transit". Luovutuksen jälkeen tulevat jakavan yhtiön rivit, kuten GOFOn `Arrived at GOFO Delivery Station` tai USPS:n `No Access to Delivery Location` (epäonnistunut yritys). UniUnin rivit ovat `Parcel received at UniUni sorting hub.`, `Parcel processed.` (tuossa keskuksessa minuutteja ennen jakelukierrosta) ja `Parcel scanned and in transit.`, joskus keskuksen kaupungin ja osavaltion perässä, kaikki "In transit" Peekissä. China Post -linjoilla näkyvät myös China Postin rivit, osa vain kiinaksi: `中国邮政 已收取邮件` (China Post vastaanotti lähetyksen), `送交出口海关` (esitetty vientitullille), `已妥投` maakoodin jälkeen (toimitettu). Tuntemattomalle numerolle sivu sanoo `There is no track for this waybill number`.

## Kuka toimittaa DHLink-paketit

DHLinkin sivusto on kirjoitettu myyjille eikä nimeä viimeisen mailin kumppaneita maittain. Sen seuranta näyttää kuka toimittaa. USA-linjoilla yksi skannaus kertoo paketin menneen kohteelle "UPS/USPS/Fedex" täsmentämättä mille; seuraavat rivit kuuluvat tuolle yhtiölle, kuten [USPS:lle](carrier:usps). Osa USA-linjoista päättyy yhtiöille [GOFO Express](carrier:gofo) tai SwiftX, joiden numero näkyy kohdassa "Last Leg No." (GOFOn oma seuranta löytää sen jakamat DHgate-paketit myös niiden DHLink-numerolla, FC ja 13 numeroa); Sveitsissä tuo numero voi olla [DPD Switzerlandin](carrier:dpd-ch). China Postin kuljettamat paketit pitävät CN-numeronsa loppuun asti: katso [China Post](carrier:china-post) siitä, kuka ne maassasi toimittaa.

Kun tiedät kuljetusyhtiön ja sen numeron, sen oma seuranta sisältää paikalliset tiedot, ja sen säännöt koskevat toimitusyrityksiä, ilmoituslappuja ja noutoa: katso [epäonnistunut toimitus](guide:missed-delivery). Marraskuun 1. päivästä 2026 lähtien EU perii 2 € käsittelymaksun tuotetyyppiä kohden EU:n ulkopuolelta tilatuista verkkokauppatilauksista; myyjä tai jakeluyhtiö maksaa sen ja voi periä sen sinulta kassalla tai ennen toimitusta. Kiinasta tilattujen tavaroiden tulleista ja muista maksuista kertoo [tulliin jääneet paketit](guide:customs).

## DHLink-paketti ei päivity, kadonnut tai merkitty toimitetuksi puuttuvana

**Ei löydy.** Tarkista numero DHgate-tilauksestasi ja kokeile mieluummin seurantakoodia kuin DHLink-numeroa. Viimeisen mailin numero ei löydä mitään DHLinkin sivulta: tarkista se tuolta kuljetusyhtiöltä. Jos valitsit DHLinkin "Change"-valinnalla numerolle, jota DHLink ei tunne, Peek näyttää "Waiting for DHLink" ja jatkaa tarkistamista. Jos DHLink ei kahden päivän kuluttua edelleenkään tunne numeroa eikä mikään muu ole vastannut sille, Peek näyttää "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel."

**Jumiutunut lennon tai tullin jälkeen.** Etsi "Last Leg No." ja tarkista se kyseiseltä kuljetusyhtiöltä, jonka skannaukset voivat olla uudempia kuin DHLinkin. Lisää oppaissa [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating) ja [paketin seuranta Kiinasta](guide:tracking-from-china).

**Toimitettu mutta puuttuu, kadonnut tai myöhässä.** DHLinkin hyvitys- ja korvaussäännöt ongelmapaketeille on kirjoitettu myyjille: myyjä hakee korvausta DHLinkiltä, ja sinä asioit myyjän tai DHgaten kanssa. Ne sulkevat pois ostajan aiheuttamat tilanteet: myöhästyneen toimituksen koska pakettia ei noudettu tai kuitattu, tai epäonnistuneen tullauksen koska ostaja ei auttanut ajoissa. Nouda siis paketti ja vastaa tullipyyntöihin ripeästi, ja kerro myyjälle ajoissa: se voi tehdä reklamaation vain 90 päivän kuluessa lähetyksen varaamisesta. Katso [toimitettu mutta ei saatu](guide:delivered-not-received) ja [kadonneet paketit](guide:lost-parcel).

## DHLink-yhteystiedot ja asiakaspalvelu

Marraskuun 4. päivänä 2026 tarkistettuna DHLinkin yhteystietosivulla on yksi asiakaspalveluosoite, dhlinkservice@dhlink.com, ja alustan tiedustelulomake. Sivustolla on myös chat-avustaja "AI 小飞". Yhteystietosivu on kiinaksi eikä ilmoita puhelinnumeroa. Tilauksestasi ota ensin yhteys myyjään DHgaten kautta; maassasi tapahtuvassa toimitusongelmassa jakavaan kuljetusyhtiöön.

## DHLink-paketin seuranta Peekillä

[Peek](/) tunnistaa 10-numeroisen `YLUS`-numeron heti DHLinkiksi. Sen FC-, XZG-, QH-, EYT- ja CYS-numerot ovat pelkän muodon perusteella vain heikkoja osumia: liitä ne silti — Peek seuraa yli 5 500 kuljetusyhtiötä. Se näyttää "Checking tracking services…" ja sitten "DHLink has this parcel.", kun DHLink tuntee numeron; muuten valitse DHLink "Change"-valinnalla. Peek tunnistaa `JXC`-numeron (JXC, kaksi kirjainta, 10 numeroa ja `YQ`) heti [Juxi Expressiksi](carrier:juxi-express), ja koska DHLinkin seuranta vastaa osalle `JXCYI`-, `JXCZO`-, `JXCUS`- ja `JXCZI`-paketeista, Peek kysyy myös DHLinkiltä jokaisesta `JXC`-numerosta kun se on lisätty: kun DHLink tuntee numeron, Peek seuraa sitä DHLinkin alla; muuten se seuraa sitä Juxi Expressinä. China Post -numero (kaksi kirjainta, 9 numeroa, CN) menee China Postille.

Peek lukee DHLinkin seurantaa. Se näyttää tilan, historian kunkin skannauksen paikan kanssa ja kohdemaan, listaten jokaisen skannauksen kerran. Kiinan skannaukset luetaan Pekingin ajassa, USPS-skannaukset niiden yhdysvaltalaisen osavaltion ajassa ja Pacticin rivit Unkarin kautta kulkevalla linjalla Budapestin ajassa; muut säilyttävät DHLinkin antaman ajan. DHLink ei anna toimitusaikaa, painoa eikä palvelun nimeä, ja Peek jättää pois postinumerot ja tilausviitteet. Sen ainoa toimitusarvio on välitetty USPS-skannaus "Out for Delivery, Expected Delivery …" luettuna kyseisen osavaltion ajassa: niin kauan kuin tuo skannaus on uusin, Peek näyttää kyseisen päivän aikaikkunan kun skannaus sellaisen antaa; skannaus, jossa on vain viimeinen kellonaika, ei lisää arviota, koska "Out for delivery" tarkoittaa jo tätä päivää. Kun "Last Leg No." on GOFO-numero (GFUS ja 14 numeroa), SwiftX-numero (SWX ja 18 numeroa) tai DPD Switzerland -numero (14 numeroa alkaen 060 tai 061), Peek näyttää tuon yhtiön ja sen numeron, kysyy siltä ja vaihtaa siihen, kun se näyttää uudempaa edistymistä. Muut viimeisen osuuden numerot pysyvät DHLinkin historiassa.

Niin kauan kuin DHLinkin seuranta vastaa, Peek tarkistaa enintään 10 minuutin välein paketin ollessa näytöllä tai ilmoitusten ollessa päällä, jos toimitusta odotetaan tänään. Klo 6.00 alkaen kuljetusyhtiön kellon mukaan sinä päivänä, jona paketti lähtee jakeluun, tarkistukset voivat kulkea 2 minuutin välein paketin ollessa näytöllä tai ilmoitusten ollessa päällä. Jos kuljetusyhtiö antaa toimitusikkunan, tiheämmät tarkistukset alkavat aikaisintaan puoli tuntia ennen sen avautumista. Muutoin tarkistukset tehdään tunnin välein. Kun vain seurantapalvelu vastaa, Peek tarkistaa tunnin välein, 3 tunnin välein kun uusin skannaus on päivän vanha, ja enintään 15 minuutin välein jakeluunlähtöpäivänä pitäessäsi pakettia auki tai ilmoitusten ollessa päällä. Kun se seuraa pakettia jakavalla yhtiöllä, Peek tarkistaa tuon yhtiön omaan tahtiin. Se voi ilmoittaa sinulle jokaisesta skannauksesta, tärkeistä vaiheista tai vain toimituspäivänä. Itse kuljetusyhtiöltä tehtävissä tarkistuksissa kahden uutisettoman päivän jälkeen (12 tunnin jälkeen, kun paketti näyttää yhä "Label created" tai "Received by carrier") Peek tarkistaa tunnin välein ja seitsemän uutisettoman päivän jälkeen tilassa "Label created" 6 tunnin välein. Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Se ei voi ottaa yhteyttä DHLinkiin, DHgateen tai myyjään puolestasi.

## Kysymyksiä DHLink-seurannasta

### Mikä on DHLink?

DHgaten rajat ylittävä logistiikka-alusta, jota pyörittää Pekingissä toimiva 驼飞侠科技（北京）有限公司. Vuonna 2014 perustettu alusta lähettää tilauksia Kiinasta ja ulkomaisista varastoista omien linjojensa ja kumppaniyhtiöiden kautta.

### Kuka toimittaa DHLink-pakettini?

Kuljetusyhtiö maassasi. USA-linjoilla DHLink luovuttaa paketit UPS:lle, USPS:lle tai FedExille tai GOFOlle, SwiftX:lle tai UniUnille; Sveitsissä joskus DPD:lle. Etsi "Last Leg No." DHLinkin tuloksesta.

### Mitä "The goods have been delivered to UPS/USPS/Fedex" tarkoittaa?

DHLink on luovuttanut paketin yhdysvaltalaiselle kuljetusyhtiölle. Sitä ei ole vielä toimitettu sinulle: kyseisen yhtiön skannaukset seuraavat perässä.

:::sources
- [DHLink: About us (关于我们)](https://www.dhlink.com/about/introduce) – perustettu 2014, DHgaten rajat ylittävä logistiikka-alusta DHgatelle ja muille asiakkaille
- [DHLink: Home page (首页)](https://www.dhlink.com/) – suora lähetys Kiinasta, ulkomaiset varastot, linkki DHgaten tilausseurantaan
- [DHLink: Tracking (轨迹查询)](https://www.dhlink.com/trackQuery?lang=en) – 40 numeroa, hyväksytyt numerot, tuloskentät, DHLink No., Tracking No., Last Leg No., edistymispalkki, "There is no track for this waybill number"
- [DHLink: Contact us (联系我们)](https://www.dhlink.com/about/connect) – asiakaspalvelun sähköposti, tiedustelulomake, chat
- [DHLink: Service agreement (服务协议)](https://www.dhlink.com/agreementPage/service) – operaattori 驼飞侠科技（北京）有限公司
- [DHgate Seller Help: DHLink物流异常件赔付规则 (DHLink compensation rules)](https://seller.dhgate.com/help/c7502/516002.html) – korvaukset myyjille, logistiikkatyypit, poikkeukset ostajan aiheuttamalle viivästykselle ja epäonnistuneelle tullaukselle, vaatimukset 90 päivän kuluessa logistiikkatilauksesta
- [Revenue: Union Handling Fee press release](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – 2 € tuotetyyppiä kohden 1. marraskuuta 2026 alkaen EU:n ulkopuolelta ostetuille tavaroille, maksajana myyjä tai kuljetusyhtiö, joka voi periä sen kassalla tai ennen toimitusta
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numeromuodot (YLUS tunnistetaan heti; CYS UniUnin USA-linjalla; JXC tunnistetaan Juxi Expressiksi ja myös DHLinkiltä kysytään), skannausten sanamuodot (Pacticin tieto-, keskus- ja runkorivit; linjan säkitys-, lentorahtikirja- ja lentorivit; UniUnin keskus- ja läpikulkuskannaukset; USA-linjan tilaus; viimeisen mailin laitoksen vastaanotto ja lähtö), viimeisen osuuden kumppanit, GOFOn seuranta joka hyväksyy DHLinkin FC-numerot, mitä Peek lukee ja näyttää
:::
