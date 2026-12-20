---
title: Cainiao-seuranta: numerot, tilat ja asiakaspalvelu
description: Seuraa AliExpressin Cainiao-pakettia: mitkä numerot kuuluvat Cainiaolle, mitä kukin tila tarkoittaa, missä noutamaton paketti odottaa ja keneen ottaa yhteyttä.
slug: cainiao-paketin-seuranta
published: 2026-10-11
updated: 2026-11-17
---

Cainiao on Alibaban logistiikkakonserni: se kuljettaa paketteja ulkomaille AliExpressin kaltaisten alustojen myyjille, ja sen seurantasivusto [global.cainiao.com](https://global.cainiao.com/) seuraa vain Cainiaon ja AliExpressin paketteja. Kirjoita numero sinne tai yllä olevaan kenttään. AliExpressissä numero löytyy kohdasta My Orders: etsi tilaus ja klikkaa Tracking.

## Cainiao-seurantanumero: miltä se näyttää

Yksikään Cainiaon sivu ei kerro muotoja LP, CNG, DOFR tai CNFR. Sivusto hyväksyy vain kirjaimia ja numeroita, ja sen oma esimerkki on postilähetysnumero: kaksi kirjainta, yhdeksän numeroa ja perässä HK. Muodot keksityillä numeroilla:

| Numero | Kenelle se kuuluu |
| --- | --- |
| `LP12345678901234` | LP ja 14 numeroa: todennäköisesti Cainiao, mutta ei varmasti. |
| `CNG12345678900000` | CNG ja 14 numeroa: Cainiao. |
| `DOFR1234567890123HD` | DOFR tai CNFR, 13 numeroa ja perässä HD: Cainiao. |
| `RR000000005CN` | [Postilähetysnumero](guide:tracking-number-formats): Cainiaon sivusto seuraa tätä muotoa, mutta niin tekee myös posti, tässä [China Post](carrier:china-post). |
| `YT1234567890123456` | Ei Cainiao vaan [YunExpress](carrier:yunexpress). |

Cainiaon seuranta vastaa myös muihin muotoihin, kuten AP ja 14 numeroa. Yksikään Cainiaon sivu ei kerro, missä numero näkyy AliExpressin ulkopuolella, eikä yksikään mainitse tekstiviestejä vastaanottajille: katso [mistä löydät seurantanumerosi](guide:find-tracking-number). Jos sivusto ei näytä seurantaa, Cainiao pyytää tarkistamaan, että kyseessä on todella Cainiaon tai AliExpressin numero.

## Cainiao-seurantatilat: mitä ne tarkoittavat

Päärivit siinä järjestyksessä kuin paketti kohtaa ne:

| Cainiao sanoo | Mitä se tarkoittaa sinulle |
| --- | --- |
| `Shipment information received by warehouse electronically` | Myyjän varasto on saanut tilauksen tiedot. |
| `Warehouse packaging complete` | Myyjän varasto on pakannut tilauksen; yhdelläkään kuljetusyhtiöllä ei vielä ole sitä. |
| `Received by logistics company` | Ensimmäinen kuljetusyhtiön skannaus. |
| `Export customs clearance complete` | Vientitullaus on valmis; paketti on matkalla. |
| `Departed from departure country/region` | Lähtemässä lähtömaasta. |
| `Import customs clearance started` | Tullissa maassasi ([mitä siellä tapahtuu](guide:customs)). |
| `Received by local delivery company` | Luovutettu sen jakavalle kuljetusyhtiölle, ei sinulle. |
| `Out for delivery` | Jakelussa: viimeinen osuus. |
| `Delivery attempt unsuccessful.Unable to deliver to mailbox` | Yritys epäonnistui; syy seuraa ensimmäisen virkkeen perässä. |
| `Arrived at pick-up point. Package available for collection.` | Odottaa sinua noutopisteessä. |
| `Package delivered` | Toimitettu sinulle tai olet noutanut sen. |

`Carrier update` on Cainiaon ilmoitus: paketti on matkalla. `Accepted for transportation by postal service` tarkoittaa postikumppanin ottavan lähetyksen haltuun luovutuksen jälkeen, ei ensimmäistä skannausta; `Delivery Carrier Accepted` tarkoittaa, että paikallinen kuljetusyhtiö on saanut sen. Noutopisterivin kuittaa noutopiste, et sinä; `Package delivered` seuraa, kun noudat paketin. `Processing delay at sorting center` on viivästys, ei virhe. `Delivery failed` päättää toimituksen yritysten jälkeen. `Shipment cancelled` tarkoittaa, että myyjän noutotilaus suljettiin ennen noutoa: lähetys on peruttu eikä sitä toimiteta, ja Peek näyttää "Needs attention". Paikallisen kuljetusyhtiön omista tiloista katso [mitä seurantatilat tarkoittavat](guide:tracking-statuses).

## Epäonnistunut Cainiao-toimitusyritys, noutopisteet ja pakettiautomaatit

Cainiao kertoo jakelevansa paikallisesti yhdeksässä maassa ja alueella nimeämättä niitä, ja nimeää muualla Espanjan, Ranskan ja Puolan, joissa sillä on omia automaatteja. Britannian, Irlannin ja Yhdysvaltojen osalta yksikään Cainiaon sivu ei nimeä paikallista kuljetusyhtiötä eikä anna sääntöjä toimitusyrityksistä. Luovutuksen jälkeen seurantasivun painike "View Contact Information" näyttää paikallisen kuljetusyhtiön tiedot, kun Cainiaolla on ne.

Cainiaon `Tracking notice` sanoo, että säästötoimitus "ei sisällä seurantaa sen jälkeen, kun paketti on luovutettu kohdemaan tai -alueen kuljetusyhtiölle." Kysy kuljetusyhtiön nimeä myyjältä tai katso [kuka yleensä toimittaa Kiinasta tulevat paketit](guide:tracking-from-china) maassasi.

Cainiaon `Undelivered` kattaa tilanteet, joissa kukaan ei ollut kotona, kuljettaja ei löytänyt osoitetta tai toimitus siirrettiin pyynnöstäsi; se kehottaa pyytämään kuljetusyhtiöltä uutta toimitusta tai noutamaan paketin. `Awaiting Collection` ja `First Notification to recipient` tarkoittavat myös, että paketti odottaa sinua. Nouda se heti, Cainiao neuvoo, "tai se saatetaan palauttaa lähettäjälle."

Espanjassa, missä Cainiaolla on oma verkosto ja se antaa [Ecoscooting](carrier:ecoscooting)in yhteystiedot ominaan, Ecoscootingin UKK kertoo sen yrittävän uudelleen 3 arkipäivän kuluessa epäonnistuneesta yrityksestä ja säilyttävän paketteja noutopisteissään tai automaateissaan 14 päivää lähettäen PIN-koodin sähköpostitse tai tekstiviestillä.

## Cainiao-seuranta ei päivity tai paketti on kadonnut

**Ei vielä seurantaa.** Cainiaon UKK sanoo, että seuranta ilmestyy tavallisesti 11 päivän kuluessa lähettämisestä; jos mikään ei ole muuttunut 12 päivän jälkeen, voit ottaa yhteyttä myyjään. `Not Found` voi tarkoittaa myös väärää numeroa tai sitä, ettei kuljetusyhtiö ole vielä kirjannut pakettia.

**Jumiutunut maahasi saapumisen jälkeen.** Cainiaon UKK sanoo, ettei kohdemaa yleensä ole lähettänyt päivityksiä, ja ehdottaa, että kysyt paikallisesta postista. Väärä osoite tai puhelinnumero voi myös viivyttää sitä; tullissa Cainiao neuvoo vastaanottajia ottamaan yhteyttä tulliin. Pitkistä katkoista katso [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating).

**Erittäin myöhässä tai kadonnut.** Cainiao pyytää odottamaan viimeiseen luvattuun toimituspäivään saakka. Sen jälkeen AliExpress-tilauksessa siirry AliExpressissä kohtaan Customer Service (kohdassa Help) tai Disputes&Reports. Vastaanottajille suunnattua Cainiaon reklamaatiolomaketta ei löytynyt: hyvitykset hoituvat AliExpressin tai myyjän kautta.

**Toimitettu mutta ei löydy.** Cainiao neuvoo ottamaan yhteyttä lähettäjään tai kuljetusyhtiöön. AliExpress-paketeissa sen sivu voi kysyä "Did you receive it?" ja linkittää Help Centeriin. Lisää sivulla [toimitettu mutta ei vastaanotettu](guide:delivered-not-received).

**Palautettu.** `Unclaimed` ja `Storage term expired` tarkoittavat, ettei kukaan noutanut sitä ajoissa, `Unsuccessful delivery` epäselvää osoitetta tai puhelinnumeroa. Kysy myyjältä, mitä tapahtuu seuraavaksi.

## Cainiaon asiakaspalvelu ja puhelinnumero

Tarkistettuna 9. lokakuuta 2026 Cainiaon englanninkielisellä yhteystietosivulla ei ole puhelinnumeroa. Se antaa:

- **Sähköposti**: cainiaoglobalcs@service.cainiao.com nimellä "Customer Service", kertomatta ketä se palvelee.
- **AliExpress-tilaukset**: linkki AliExpressin asiakaspalveluun, jonka Help Center tarjoaa 24/7-merkityn "Online Service" -palvelun.

Kiinankielisen sivuston numerot palvelevat Kiinaa ja kauppiaita. Aloita myyjästä tai AliExpressistä, sitten seurannassa näkyvästä kuljetusyhtiöstä.

Espanjassa Ecoscootingin UKK listaa numerot +34 912 15 93 69, maksuttoman linjan +34 800 00 03 69 ja osoitteen customersupport@ecoscooting.com (arkisin 9:00–18:00, viikonloppuisin 9:00–13:00); Cainiao Españan kauppiassivusto antaa ensimmäisen numeron, sähköpostin ja samat aukioloajat. Portugalissa Ecoscooting ilmoittaa numeron +351 300 609 006.

## Seuraa Cainiao-pakettia Peekillä

[Peek](/) näyttää nämä paketit nimellä "AliExpress / Cainiao". Se tunnistaa DOFR-, CNFR-, CNG-, AP- ja CNBR-numerot heti; LP-numeroille ja muille Cainiaon viitteille kuten CNUSUP tai CNMEX se kysyy Cainiaolta todennäköisten kuljetusyhtiöiden joukossa. Yksinään kirjoitetut postilähetysnumerot menevät postille, paitsi ne, jotka päättyvät kirjaimiin TY, MI, XX tai GO, joiden osalta se kysyy myös Cainiaolta. Muille postilähetysnumeroille liitä global.cainiao.com-linkki parametrilla `mailNoList=`, joka tavoittaa Cainiaon numerosta riippumatta. Se ei tunnista track.cainiao.com-linkkejä eikä AliExpress-tilausten linkkejä.

AliExpress antaa sinulle joskus jakavan kuljetusyhtiön oman numeron, kuten SDA-numeron Italiaan menevälle paketille, vaikka paketti on yhä Cainiaolla. Joissakin näistä muodoista Peek kysyy Cainiaolta kyseisen kuljetusyhtiön rinnalla. Jos molemmat tuntevat sen, paketti pysyy kohdassa AliExpress / Cainiao, ja jakavan kuljetusyhtiön skannaukset liittyvät historiaan heti kun se ilmoittaa paketin.

Kun pidät paketin auki tai sen toimituspäivänä ilmoitusten ollessa päällä, se tarkistaa enintään 30 minuutin välein, myös kun paketti on jakelussa (tunnin kuluttua epäonnistuneesta tarkistuksesta); muulloin tunnin välein. Käsin tehty päivitys odottaa saman verran. Se laittaa jokaisen skannauksen kartalle ja voi ilmoittaa sinulle jokaisesta skannauksesta, vain tärkeistä vaiheista tai valinnalla "Delivery only". Kun toinen kuljetusyhtiö ottaa toimituksen hoitaakseen, Peek noudattaa paketin toimittavan yhtiön tahtia. Kahden uutisettoman päivän jälkeen (12 tunnin jälkeen, kun paketti näyttää yhä "Label created" tai "Received by carrier") Peek tarkistaa tunnin välein ja seitsemän uutisettoman päivän jälkeen tilassa "Label created" 6 tunnin välein. Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Se näyttää tilan, historian, skannauksen paikan kun Cainiao ilmoittaa sen, arvioidun toimituksen päivävälinä kun se on annettu, toimitusajan ja paikallisen kuljetusyhtiön numeron kun Cainiao julkaisee sen. Se ei voi ottaa yhteyttä Cainiaoon tai tehdä reklamaatiota puolestasi.

## Kysymyksiä Cainiao-seurannasta

### Missä Cainiao-pakettini on?

Viimeisin seurantarivi kertoo sen vaiheen, ja paikkakunnan vain jos skannaus nimeää sellaisen. Rivin `Received by local delivery company` jälkeen se on maasi kuljetusyhtiöllä; jos säästöseurantatiedot pysähtyvät siihen, kysy myyjältä mikä yhtiö se on.

### Onko Cainiao luotettava?

Cainiao on Alibaban logistiikkakonserni, perustettu vuonna 2013 ja kotipaikkana Hangzhou, Kiina. AliExpress ohjaa ostajansa Cainiaon seurantasivulle.

### Kuinka kauan Cainiaon toimitus kestää?

Se riippuu toimitustavasta. Cainiaon lupaukset myyjille, eivät päivämäärä tilauksellesi: Premium vie 5–10 kalenteripäivää suuren kysynnän maihin kuten Espanjaan, Alankomaihin, Britanniaan ja Belgiaan; Standard 10–18 päivää keskeisiin maihin (nopeimmillaan 7 noudon jälkeen Britanniaan, Ranskaan tai Saksaan); Economy 20–45.

### Kuinka kauan Cainiao säilyttää paketteja?

Cainiao ei ilmoita päivien määrää ja kehottaa noutamaan paketin heti. Espanjassa Ecoscootingin UKK ilmoittaa 14 päivää noutopisteissään ja pakettiautomaateissaan.

:::sources
- [Cainiao: Global Express Tracking](https://global.cainiao.com/) – vain Cainiao ja AliExpress, esimerkkinumero
- [Cainiao: Guidance](https://global.cainiao.com/helpDoc.htm?slug=ofzig4) – kirjaimet ja numerot
- [Cainiao: Logistics Status Explanation](https://global.cainiao.com/helpDoc.htm?slug=phdx0i) – tilat, noutoaika
- [Cainiao: FAQ](https://global.cainiao.com/helpDoc.htm?slug=bp5fbp) – viivästykset, tulli, palautukset, kiistat
- [Cainiao: tracking page language file](https://lang.alicdn.com/mcms/global-track/0.0.10/global-track.json) – säästötoimitusilmoitus, yhteystietopainike
- [Cainiao: About Cainiao](https://www.cainiao.com/en/about-us-brief-introduction.html) – Alibaba, 2013, yhdeksän maata
- [Cainiao: Overseas Local](https://www.cainiao.com/en/global-local-capabilities.html) – Espanja, Ranska, Puola, automaatit
- [Cainiao: Cross-border Express Delivery](https://www.cainiao.com/en/global-express.html) – toimitusajat
- [Cainiao: Contact Cainiao](https://www.cainiao.com/en/about-us-contact-us.html) – sähköposti, AliExpress-linkki
- [Cainiao: 联系我们](https://www.cainiao.com/about-us-contact-us.html) – kiinalaiset numerot
- [Cainiao España: Sobre Cainiao](https://es.cainiao.com/about-us.html) – oma verkosto Espanjassa, yhteystiedot
- [Ecoscooting: Delivery](https://ecoscooting.com/) – Espanjan ja Portugalin linjat, 3 päivää, 14 päivää
- [AliExpress: How to track my package?](https://service.aliexpress.com/page/knowledge?pageId=82&knowledge=1060063468&language=en) – My Orders, Online Service
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mitä Peek näyttää, `Shipment cancelled` suljetulle noutotilaukselle
:::
