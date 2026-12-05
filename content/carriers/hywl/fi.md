---
title: HYWL-seuranta: Huiyi Logistics TRK-numerot ja skannaukset
description: Seuraa HYWL-pakettia (Huiyi Logistics, 汇一物流) Kiinasta: miltä TRK-numerot näyttävät, mitä englannin- ja kiinankieliset skannaukset tarkoittavat.
slug: hywl-paketin-seuranta
published: 2026-12-03
updated: 2026-12-03
---

Huiyi Logistics (HYWL, 汇一物流) on 深圳市汇一物流有限公司, Shenzhenissä Kiinassa toimiva logistiikkayhtiö, joka kuljettaa verkkokauppiaiden paketteja ulkomaille. Jos kauppa lähetti tilauksesi HYWL:llä, numerosi on TRK ja kaksitoista lisämerkkiä, tai neljä kirjainta, kaksi numeroa, D, neljä numeroa ja neljä kirjainta: liitä se yllä olevaan kenttään. HYWL:n oma seuranta on sen kiinankielisellä sivustolla, ja vaiheet tulevat englanniksi, kiinaksi tai molemmilla kielillä. HYWL ei kerro, mikä yhtiö toimittaa paketin kotimaassasi.

## HYWL-seurantanumero: miltä se näyttää

HYWL:n numerot ovat kahta muotoa, molemmat 15 merkkiä pitkiä. Keksityillä merkeillä:

| Numero | Mikä se on |
| --- | --- |
| `TRK000000000000` | TRK ja kaksitoista merkkiä, jokainen numero tai kirjain väliltä A–F: muoto, jonka HYWL:n sivusto antaa esimerkkinä. |
| `AAAA00D0000AAAA` | Neljä kirjainta, kaksi numeroa, D, neljä numeroa ja neljä kirjainta: HYWL:n toinen muoto. |
| `TRK00000000000` | Vain yksitoista merkkiä TRK:n jälkeen: ei HYWL:n muoto. Tarkista puuttuva merkki. |

Mikään muu Peekin luettelon kuljetusyhtiö ei käytä kumpaakaan muotoa, mutta molemmat ovat vain heikkoja osumia, joten Peek varmistaa asian HYWL:n seurannasta ennen kuin luokittelee numeron HYWL:n numeroksi (lisää alla). Välilyönnit, viivat ja pienet kirjaimet eivät haittaa Peekissä. HYWL:n oma seuranta lukee numeron täsmälleen kirjoitetussa muodossa, joten kirjoita se sinne isoilla kirjaimilla.

**Mistä sen löytää.** Myyjä varaa kuljetuksen HYWL:ltä ja välittää numeron lähetyssähköpostissa tai tilaussivullasi. Jos et löydä sitä, katso [miten löydät seurantanumeron](guide:find-tracking-number).

**Seurantalinkki.** Linkki HYWL:n seurantaan, joka päättyy merkkijonoon `?number=` tai `?trackingNumber=` ja numeroon, avaa juuri kyseisen paketin. Liitä koko linkki Peekiin: se lukee numeron ja kirjaa paketin suoraan Huiyi Logisticsille.

## HYWL:n seurantatilojen selitykset

HYWL:n kirjaus antaa jokaiselle vaiheelle tilan ja sanamuodon. Sen seuranta näyttää paketin tilan ylinnä ja sen jälkeen kunkin vaiheen ajan, sanamuodon ja paikan vanhimmasta alkaen. Tilat:

| HYWL:n tila | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `Picked Up` | Paketti on HYWL:llä. | "Received by carrier" |
| `In Transit` | Kaikki HYWL:n Kiinan noutopisteestä lähdöstä kotimaasi sisäiseen kuljetukseen asti. | "In transit" |
| `Customs` | Tullivaihe. Peekin koodissa olevat tarkoittavat Kiinan vientitullauksen valmistumista. | "In transit" näille, "At customs" kaikille muille |
| `Out for Delivery` | Jakelussa. | "Out for delivery" |
| `Delivered` | Toimitettu. | "Delivered" |

Sanamuodot kertovat enemmän. Siinä järjestyksessä kuin paketti ne saa:

| HYWL näyttää | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `Shipment accepted, received by SZHYWL`, `SZHYWL已收取邮件` | HYWL (SZHYWL) on ottanut paketin vastaan. Se on ensimmäinen vaihe, mukana paikkakunta ja toimistokoodi. | "Received by carrier" |
| `Departed Pickup Point`, `离开收寄点` | Lähtenyt pisteestä, jossa HYWL otti sen vastaan. | "In transit" |
| `Arrival at Origin Processing Center`, `Departure from Origin Processing Center` | Käsittelykeskuksessa Kiinassa ja sieltä lähtenyt. | "In transit" |
| `邮件到达处理中心`, `邮件离开处理中心` | Saapunut käsittelykeskukseen ja lähtenyt sieltä. | "In transit" |
| `Received by Carrier`, `承运商接收` | HYWL:n linjalla toimiva kuljetusyhtiö on ottanut paketin vastaan HYWL:ltä. Kyse ei ole uudesta lähetyksestä. | "In transit" |
| `Departure from`, `启运` | Lähtenyt suluissa mainitusta paikasta. | "In transit" |
| `In Transit`, `快件在该国内转运中, 干线中转` | Matkalla. Kiinankielinen teksti kertoo paketin liikkuvan Kiinan sisällä runkolinjalla. | "In transit" |
| `Customs Clearance Completed`, `出口清关完成` | Kiinan vientitullaus on valmis. Ei oman maasi tulli. | "In transit" |
| `Departure from International Hub`, `Arrival at Transit Hub` | Lähtenyt kansainvälisestä keskuksesta ja saapunut sitten kauttakulkukeskukseen matkalla. | "In transit" |
| `Arrival at` | Saapunut kohdemaahan, joka on merkitty maakoodilla suluissa. | "In transit" |
| `邮件在该国内转运中` | Liikkuu kohdemaan sisällä. | "In transit" |
| `Arrival at Processing Center`, `Departure from Processing Center` | Käsittelykeskuksessa kotimaassasi ja lähtenyt sieltä, paikkakuntasi suluissa. | "In transit" |
| `Dispatching`, `出门投递` | Jakelussa. | "Out for delivery" |
| `Delivered`, `已妥投` | Toimitettu. | "Delivered" |

**Paikat.** HYWL:n vaiheet kotimaassasi mainitsevat paikkakuntasi ja postinumerosi, ja ensimmäinen vaihe paikkakunnan ja toimistokoodin. Peek antaa kunkin vaiheen paikaksi vain paikkakunnan, mutta vaiheen teksti säilyttää postinumeron ja nimen sanojen "signed by" tai 签收人 perässä sellaisina kuin HYWL ne kirjoittaa. Jaettu linkki näyttää toimituksen muodossa "Delivered" ja jättää pois muut vaiheet, joissa mainitaan paikkakuntasi ja postinumerosi.

**Kaksikieliset vaiheet.** Kun HYWL kirjoittaa vaiheen englanniksi ja sitten kiinaksi samalla paikalla (esimerkiksi `Dispatching`, sitten `出门投递`), Peek säilyttää vain englanninkielisen puoliskon ja paikan hakasuluissa.

**Ajat.** HYWL:n seuranta tulostaa jokaisen ajan ilman aikavyöhykettä. Vaiheet, joiden paikka on kiinaksi tai Shenzhenissä, Guangzhoussa, Dongguanissa, Huizhoussa tai Hongkongissa, ovat Pekingin ajassa: talvella klo 20:00 siellä on keskipäivä Lontoossa ja klo 7 aamulla New Yorkissa.

**Eteenpäin päivätyt vaiheet.** HYWL:n seurantasivu kertoo henkilöstön luovan tilaukset ja ylläpitävän seurantaa sisäisessä taustajärjestelmässä. Kirjaus voi sisältää vaiheita, jotka on päivätty tarkistushetkeä myöhemmäksi, ja HYWL:n seuranta näyttää ne silti tilassa, joka voi myös olla edellä. Peek pidättelee kutakin tällaista vaihetta HYWL:n seurannasta, kunnes sen aika on kulunut: Kiinassa olevan vaiheen Pekingin ajan mukaan, muun UTC-aikana luettuna. Peek nojaa säilyttämiinsä vaiheisiin, ei HYWL:n tilaan. Eteenpäin päivätty vaihe ei ole vielä tapahtunut, ei edes `Delivered`.

## Kuka toimittaa HYWL-paketit

HYWL:n verkkosivusto kertoo tarjoavansa ulkomaantoimituslinjoja, mutta ei nimeä yhtäkään toimitusyhtiötä, eikä HYWL:n seuranta anna sen enempää yhtiötä kuin sen numeroakaan paketille. Peekin koodikaan ei nimeä yhtäkään yhtiötä millekään maalle. Niinpä Peek ei tiedä, kuka toimittaa HYWL-paketit Yhdysvalloissa, Isossa-Britanniassa, Irlannissa, Kanadassa tai Australiassa, eikä voi siirtää pakettia niille.

HYWL:n omat vaiheet jatkuvat toimitukseen saakka: `Dispatching`, sitten `Delivered`. Peek ei löytänyt HYWL:n toimitusaikoja eikä sääntöjä toimitusyrityksistä, saapumisilmoituksista, noutopisteistä tai säilytysajasta: ne kuuluvat jakeluyhtiölle. Jos toimitus menee pieleen, kysy myyjältä, mikä yhtiö toimittaa tilauksesi ja mikä on sen seurantanumero, ja katso sitten [epäonnistunut toimitus](guide:missed-delivery).

## HYWL-paketti ei saavu tai seuranta on jumissa

**"暂时无法获取轨迹，请确认单号是否正确或稍后再试。"** HYWL:n seuranta sanoo näin, kun se ei löydä numeroa tai ei pysty vastaamaan: "seurantaa ei saada juuri nyt, tarkista että numero on oikein tai yritä myöhemmin uudelleen". Tarkista numero merkki merkiltä isoilla kirjaimilla. Jos muutamaan päivään ei tule mitään, kysy myyjältä, onko paketti todella lähetetty.

**"已查到单号，暂无更多轨迹节点。"** "Numero löytyi, ei vielä muita seurantavaiheita": tilaus on olemassa, mutta HYWL ei ole lisännyt sille vielä vaiheita. Kysy myyjältä, milloin paketti luovutettiin.

**HYWL:n seuranta näyttää enemmän kuin Peek.** Peek pidättelee HYWL:n seurannassa olevia tarkistushetkeä myöhemmäksi päivättyjä vaiheita, joten HYWL:n sivu voi näyttää vaiheita, joita Peek ei näytä. Tarkista niiden ajat: eteenpäin päivätty vaihe ei ole vielä tapahtunut. Luota kaupan antamaan toimitusarvioon ja ota yhteyttä myyjään, kun se on umpeutunut. Lisää oppaissa [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating) ja [paketin seuraaminen Kiinasta](guide:tracking-from-china).

**Ei mitään kohdan `Arrival at` jälkeen.** Paketti on saapunut maahasi. Irlannissa ja muualla EU:ssa EU:n ulkopuolelta tehdystä verkkotilauksesta peritään €3 tullimaksu tuotetyyppiä kohti arvon ollessa enintään €150 (1. heinäkuuta 2026 alkaen) sekä 1. marraskuuta 2026 alkaen €2 EU-käsittelymaksu tuotetyyppiä kohti arvosta riippumatta. HYWL ei kerro, kumpi osapuoli ne maksaa. Jos sinua pyydetään maksamaan tuontimaksuja, katso [tullissa olevat paketit](guide:customs). Jos paketti seisoo päiviä, kysy myyjältä, mikä yhtiö sen toimittaa ja millä numerolla.

**`Delivered`, mutta mitään ei tullut.** Tarkista ensin vaiheen kellonaika: jos se on vielä tulevaisuudessa, vaihe ei ole tapahtunut. Jos aika on jo mennyt, kerro myyjälle ja kysy, mikä yhtiö teki toimituksen. Katso [merkitty toimitetuksi, mutta ei saapunut](guide:delivered-not-received).

**Kadonnut tai palautettu.** Myyjä varasi kuljetuksen HYWL:ltä, joten myyjältä tai markkinapaikalta pyydät hyvitystä tai uutta pakettia. Katso [kadonneet paketit](guide:lost-parcel) ja [palautettu lähettäjälle](guide:returned-to-sender).

## HYWL:n puhelinnumero ja asiakaspalvelu

Tarkistettu 30. lokakuuta 2026: HYWL:n verkkosivusto on kiinankielinen ja suunnattu kuljetuksia varaaville myyjille. Se ilmoittaa osoitteen Shenzhenin Yantianin alueella sekä merkinnän 待补充 ("lisätään myöhemmin") puhelinnumeron ja sähköpostiosoitteen kohdalla.

Myyjä varasi kuljetuksen HYWL:ltä ja vastaa tilaustasi koskeviin kysymyksiin, ja markkinapaikka, jollei myyjä vastaa.

## HYWL-paketin seuranta Peekissä

[Peek](/) ei voi olla varma HYWL-numerosta pelkän muodon perusteella. Liitä se silti: Peek seuraa yli 5 500 kuljetusyhtiötä. Lisäämisen aikana Peek kysyy HYWL:n seurannalta ("Checking tracking services…") ja näyttää tekstin "Huiyi Logistics has this parcel.", kun seuranta tuntee numeron. Muuten paina "Change" ja valitse Huiyi Logistics kohdasta "Fits this number" (myös HYWL tai 汇一物流 löytää sen), tai käytä jo lisätyllä paketilla toimintoa "Change carrier".

Jos lisäät TRK-numeron valitsematta kuljetusyhtiötä eikä HYWL vielä listaa sitä, Peek näyttää tekstit "Probably Huiyi Logistics" ja "Waiting for Huiyi Logistics’s first scan" ja jatkaa kysymistä. Viikon kuluttua se pyytää tarkistamaan numeron tai valitsemaan toisen kuljetusyhtiön.

Peek näyttää tilan, jokaisen vaiheen paikkakuntineen sekä kohdemaan, kun HYWL:n kirjaus sen antaa. Se lukee Kiinan vaiheet Pekingin ajassa, päättelee muiden kellonajan paikasta tai osuudesta ja näyttää jokaisen ajan laitteesi aikavyöhykkeessä uusin ylimpänä; osoitteessa peektracker.com sekä iPhone- ja Android-sovelluksissa historia päättyy riviin "Times are in your time zone:" ja vyöhykkeen nimeen. Se jättää pois lähtömaan. Kun paketti on matkalla, oman karttasi reitti voi päättyä paikkakunnallesi; jaetut linkit eivät näytä sitä. HYWL ei anna arvioitua toimituspäivää, painoa, toimitusyhtiötä tai sen numeroa, lähettäjän tai vastaanottajan nimeä eikä toimitustodistusta, joten Peek ei näytä mitään niistä.

Kun HYWL:n seurantaan ei saada yhteyttä, Peek kysyy sen sijaan seurantapalveluilta ja näyttää niiden tallentaman historian niiden omin sanoin. Niiden kopioissa voi olla eteenpäin päivättyjä vaiheita, mutta yli tuntia Peekin tarkistushetken jälkeiseksi päivätty vaihe ei koskaan muutu paketin tilaksi. Tarkista siis jokaisen vaiheen aika.

Peek pysyy HYWL:n seurannassa: jos myyjä antaa sinulle toimitusyhtiön numeron, lisää se omaksi paketikseen. Kun paketti on sinulla auki tai toimituspäivänä ilmoitusten ollessa päällä, Peek tarkistaa tilan jopa 10 minuutin välein. Vaiheella `Dispatching` tai `出门投递` paketti näyttää tilan "Out for delivery", ja samoilla ehdoilla Peek tarkistaa jopa 2 minuutin välein, mutta vain kun HYWL:n oma seuranta vastaa, kyseisen vaiheen päivänä ja klo 6:00 paikallista aikaa alkaen; seurantapalveluiden vastatessa tahti on kerran tunnissa, hiljaisen vuorokauden jälkeen 3 tunnin välein ja sinä päivänä jopa 15 minuutin välein vain, kun paketti on sinulla auki tai ilmoitukset päällä. Muulloin ja kahden päivän hiljaisuuden jälkeen (12 tunnin jälkeen, kun paketti näyttää yhä tilaa "Label created" tai "Received by carrier") Peek tarkistaa tunnin välein, ja 6 tunnin välein seitsemän päivän jälkeen ilman uutisia tilassa "Label created". Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Se voi ilmoittaa sinulle jokaisesta skannauksesta, vain tärkeistä vaiheista tai vain toimituksesta: "Important steps" kattaa kohdat `Dispatching` ja `Delivered`, ei HYWL:n vientitullausta tai lajittelua. Peek ei voi ottaa puolestasi yhteyttä HYWL:ään tai myyjään.

## Kysymyksiä HYWL-seurannasta

### Mikä on HYWL (汇一物流)?

深圳市汇一物流有限公司 (Huiyi Logistics), logistiikkayhtiö Shenzhenissä Kiinassa. Se kertoo olevansa perustettu vuonna 2013 ja lähettävänsä paketteja ulkomaille rajat ylittäville verkkokauppiaille ja kauppayhtiöille. Sen numerot alkavat TRK:lla tai niissä on D numeroiden välissä.

### Missä voin seurata HYWL-pakettia?

Yllä olevassa kentässä tai HYWL:n kiinankielisessä seurannassa osoitteessa szhywl.it.com: kirjoita numero isoilla kirjaimilla ja paina 官网查询. Toinen painike, 17TRACK 查询, avaa saman numeron 17TRACK-seurantapalvelussa.

### Mitä 出门投递 ja 已妥投 tarkoittavat HYWL-seurannassa?

出门投递 tarkoittaa jakelussa, HYWL:n englanninkielisellä ilmaisulla `Dispatching`. 已妥投 tarkoittaa toimitettua: `Delivered`. Tarkista vaiheen aika: HYWL:n seuranta näyttää myös eteenpäin päivättyjä vaiheita, eivätkä ne ole vielä tapahtuneet.

### Kuka toimittaa HYWL-paketit maassani?

HYWL ei kerro sitä, eikä sen seuranta anna toimitusyhtiötä tai numeroa; Peekin koodikaan ei nimeä yhtäkään. Kysy myyjältä, mikä yhtiö toimittaa tilauksesi.

### Keneen otan yhteyttä kadonneesta HYWL-paketista?

Myyjään, jolta tilasit: se varasi kuljetuksen HYWL:ltä. HYWL:n verkkosivustolla ei ole puhelinnumeroa tai sähköpostiosoitetta, vain 待补充 ("lisätään myöhemmin").

:::sources
- [Huiyi Logistics: 深圳市汇一物流有限公司 (home page)](https://www.szhywl.it.com/) – yhtiön nimi, Shenzhen, 2013, asiakkaat ja palvelut, toimitus ulkomaille, seurannan kaksi painiketta, osoite Yantianissa, puhelin ja sähköposti "lisätään myöhemmin"
- [Huiyi Logistics: 物流轨迹查询 (tracking)](https://www.szhywl.it.com/track.html) – julkinen seuranta, tilausten ja seurannan ylläpito taustajärjestelmässä, sen ilmoitukset, ajat tulostettuna tallennettuina, linkki yhdelle paketille
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 tullimaksu tuotetyyppiä kohti enintään €150 tilauksille 1. heinäkuuta 2026 alkaen, €2 käsittelymaksu 1. marraskuuta 2026 alkaen
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nimet, numeromuodot ja niiden heikko osuma, linkit, koodit, sanamuodot ja vaiheet, kaksikielisten vaiheiden englanninkielinen osa, paikat ja postinumerot, Pekingin kello, eteenpäin päivättyjen vaiheiden pidättely, ei toimitusyhtiötä, mitä Peek näyttää ja jättää pois
:::
