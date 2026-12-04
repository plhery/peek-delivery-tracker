---
title: 4PX-seuranta: numerot, tilat ja yhteystiedot
description: Seuraa 4PX-pakettia Kiinasta: miltä 4PX-numero näyttää, mitä kukin tila tarkoittaa, kuka hoitaa loppujakelun ja keneen ottaa yhteyttä viiveessä.
slug: 4px-paketin-seuranta
published: 2026-12-02
updated: 2026-12-02
---

4PX (递四方速递, 4PX Express Co., Ltd.) on Shenzhenissä Kiinassa toimiva rajat ylittävä logistiikkayhtiö, joka kuljettaa verkkokauppiaiden paketteja ulkomaille ja luovuttaa ne kohdemaan kuljetusyhtiölle loppujakelua varten. Seuraa numeroa 4PX:n omalla sivulla osoitteessa [track.4px.com](https://track.4px.com/) tai yllä olevassa kentässä. Numeron saat verkkokaupalta tai markkinapaikalta, josta ostit, tilauksesi toimitustiedoista.

## 4PX-seurantanumero: miltä se näyttää

4PX ei julkaise esimerkkinumeroa; sen sivusto hyväksyy 5–50 kirjainta ja numeroa. Yleisimmät muodot keksityillä numeroilla:

| Numero | Kenelle se kuuluu |
| --- | --- |
| `4PX1234567890128CN` | 4PX, sitten 13 numeroa ja CN: 4PX:n oma numero. |
| `LP1234567890123CN` | LP, 13 numeroa ja CN: todennäköisesti 4PX. |
| `LP12345678901234` | LP ja 14 numeroa ilman CN-päätettä: [Cainiao](carrier:cainiao), AliExpressin logistiikkaviite. |
| `RR000000005GB` | Maakoodiin päättyvä [postin seurantanumero](guide:tracking-number-formats): kyseisen maan posti, tässä Royal Mail. |
| `YT1234567890123456` | Ei 4PX, vaan [YunExpress](carrier:yunexpress). |

Peek hyväksyy myös pienet kirjaimet ja välilyönnit. 4PX:n tulossivu voi näyttää kaksi numeroa: "4PX Order No." sekä "Tracking No.", joka kuuluu omassa maassasi jakelun hoitavalle kuljetusyhtiölle. Kauppa saattaa antaa sinulle tuon paikallisen numeron 4PX:n numeron sijaan; 4PX:n sivusto tunnistaa osan niistäkin.

## 4PX:n seurantatilojen selitykset

4PX:n skannausrivit ovat yleensä englanniksi, ja sivusto voi kääntää ne yksinkertaistetulle kiinalle tai näyttää alkuperäisen tekstin. Tavallisimmat rivit siinä järjestyksessä kuin paketti ne kohtaa:

| 4PX näyttää | Mitä se tarkoittaa sinulle |
| --- | --- |
| `Parcel information received` | Myyjä on luonut lähetyksen. Paketti ei vielä ole 4PX:llä. |
| `4px received shipment.` | 4PX on vastaanottanut paketin varastollaan. |
| `Shipment arrived at facility and measured.` | Mitattu 4PX:n toimipisteessä. |
| `Hand over to airline.` | Luovutettu lentoyhtiölle ulkomaan lentoa varten. |
| `Arrival to the destination airport` | Laskeutunut kotimaahasi. |
| `Customs clearance agent received the shipment in destnation country.` | Tullissa kotimaassasi (kirjoitusvirhe on 4PX:n oma). |
| `Released from customs: customs cleared.` | Tullaus on valmis; paketti jatkaa matkaa. |
| `In transit, it's progressing through post network` | Paikallinen kuljetusyhtiö on ottanut sen haltuun. |
| `Out for delivery` | Kuljettajan kyydissä, matkalla luoksesi. |
| `Delivery attempt unsuccessful` | Kuljettaja ei pystynyt toimittamaan pakettia. |
| `Delivered, in/at mailbox` | Toimitettu postilaatikkoosi. |

`Shipping information received`, `Waybill generated`, `Shipping label created` ja `Advance notice - package information received.` tarkoittavat samaa kuin ensimmäinen rivi. `Shipping label created, usps awaiting item` tarkoittaa, että USPS-osoitekortti on luotu, mutta USPS ei ole vielä skannannut pakettia; pääte "usps awaiting item" voi esiintyä myöhempienkin rivien perässä.

Skannausten lisäksi 4PX luokittelee jokaisen paketin yhteen yhteenvetotilaan. `receive forecast` on ennakkoilmoitus: 4PX:llä on tilaus, muttei itse pakettia. `In Transit` kattaa kaiken varastolta loppujakeluun. `Arrived for Pickup` tarkoittaa, että paketti odottaa noutopisteessä. `Exception` kattaa tavoittamattoman vastaanottajan, väärän osoitteen, kieltäytymisen, vaurion, katoamisen, noutamatta jääneen paketin, viiveen, epäonnistuneen ensimmäisen yrityksen tai tulliongelman. `Suspected return` tarkoittaa, että jakeluyhtiö saattaa palauttaa paketin. `Trajectory stalled` tarkoittaa 15 päivää ilman päivityksiä, ja `No Data Found` tarkoittaa, ettei 4PX löydä numerolla mitään: siinä voi olla kirjoitusvirhe tai päivityksiä ei vielä ole.

## 4PX-toimitus, nouto ja epäonnistunut jakelu

4PX ei toimita pakettia kotiovellesi itse. Sen sivusto sanoo paketin "siirtyvän kohdemaan toimitusyhtiölle", esimerkiksi [Royal Mailille](carrier:royal-mail) Isossa-Britanniassa tai [USPS:lle](carrier:usps) Yhdysvalloissa. Kun näin käy, tulossivun "Terminal Service Provider" -ruutu näyttää kyseisen yhtiön yhteystiedot ja verkkosivun.

Toimitusyritykset, saapumisilmoitukset, uudelleenajoitus ja säilytysaika määräytyvät tuon kuljetusyhtiön sääntöjen mukaan, eivät 4PX:n: 4PX ei julkaise omia sääntöjä. Sen `Arrived for Pickup` -huomautus pyytää noutamaan paketin "mahdollisimman pian, jottei palveluntarjoaja palauta sitä". Tilanteen `Delivery attempt unsuccessful` jälkeen käytä "Tracking No." -numeroa ja ruudun yhteystietoja kysyäksesi paikalliselta kuljetusyhtiöltä uutta toimitusta tai noutoa.

## 4PX-paketti ei päivity, on kadonnut tai palautunut

**Ei vielä seurantaa.** 4PX:n sivusto sanoo: "Paketistasi ei ole tällä hetkellä jälkeäkään. Odota kärsivällisesti tai ota yhteyttä myyjään toimitustilan selvittämiseksi." `No Data Found` voi myös merkitä näppäilyvirhettä numerossa.

**Jumiutunut päiviksi.** Kun 15 päivään ei ole tullut skannauksia, 4PX luokittelee paketin tilaan `Trajectory stalled` ja kertoo, että se saattaa olla kadonnut tai myöhässä, tai ettei kuljetusyhtiö ole kirjannut skannauksiaan. Tarkista ensin paikallisen kuljetusyhtiön oma seuranta "Tracking No." -numerolla. Lisätietoa oppaassa [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating).

**Toimitettu, mutta paketti puuttuu.** 4PX:n huomautus kohdassa `Successful delivery` pyytää ottamaan yhteyttä asiakaspalveluun vahvistusta varten. Aloita paikallisesta kuljetusyhtiöstä, joka teki toimituksen: katso [merkitty toimitetuksi, mutta ei saapunut](guide:delivered-not-received).

**Palautettu tai kadonnut.** 4PX ei julkaise reklamaatioprosessia tai määräaikaa vastaanottajille, ja sen sivustot kuvaavat palautukset ja reklamaatiot myyjien palveluina. Sopimus 4PX:n kanssa on kaupalla tai markkinapaikalla, joten pyydä siltä hyvitystä tai uutta lähetystä ja selvitä jakelun tapahtumat paikallisen kuljetusyhtiön kanssa.

## 4PX:n asiakaspalvelu ja puhelinnumero

Tarkistettu 11. lokakuuta 2026: 4PX:n seurantasivusto ilmoittaa kaikille yhden yhteystiedon kohdassa Help, Contact Us:

- **Puhelin**: 0755-23508000, numero Shenzhenissä Kiinassa (+86 755 2350 8000 ulkomailta). Aukioloaikoja tai kieliä ei mainita.
- **Sähköposti**: track@4px.com.
- **Osoite**: 4PX Express Co., Ltd., No.12 Building, FuYong e-cool, BaoAn District, ShenZhen, GuangDong, China.

4PX ei ilmoita erillistä vastaanottajan yhteystietoa Isossa-Britanniassa, Irlannissa, Yhdysvalloissa tai missään muussakaan maassa. Tilausta koskevissa asioissa kauppa on nopeampi; loppujakelua varten ota yhteyttä paikalliseen kuljetusyhtiöön ruudusta "Terminal Service Provider".

## 4PX-paketin seuranta Peekissä

[Peek](/) tunnistaa `4PX…CN`-numeron heti. CN-päätteisellä LP-numerolla sovellus näyttää tekstin "Checking tracking services…" ja sitten "4PX has this parcel.", kun 4PX tuntee sen; jos ei, valitse kuljetusyhtiö painikkeella "Change". Linkki osoitteesta track.4px.com, jossa on `#/result/0/` ja numero, luetaan 4PX:nä riippumatta numeron muodosta, joten se toimii myös paikalliselle "Tracking No." -numerolle. Usean paketin tilaukset menevät yleisten seurantapalveluiden kautta.

Peek lukee 4PX:ää englanniksi ja näyttää tilan, historian ja kunkin skannauksen sijainnin kartalla, toimitusajan, kohdemaan sekä paikallisen kuljetusyhtiön numeroineen, kun kyseinen yhtiö on Peekin listalla (esimerkiksi USPS). Pakettia voidaan silloin seurata siellä heti, kun se näyttää tuoreempaa etenemistä. `Out for delivery`, `Delivery attempt unsuccessful` ja rivi, jossa lukee pelkkä `In transit`, näkyvät Peekin omilla ilmaisuilla; muut rivit sellaisina kuin 4PX ne kirjoittaa. 4PX ei anna arvioitua toimituspäivää tai painoa.

Skannausajat luetaan 4PX:n aikavyöhykkeissä — ilman aikavyöhykettä oleva skannaus paikkakunnan kellon mukaan — ja näytetään laitteesi aikavyöhykkeessä. Kun paketti on sinulla auki tai toimituspäivänä ilmoitusten ollessa päällä, Peek tarkistaa tilan jopa 10 minuutin välein, ja sinä päivänä, jona paketti lähtee jakeluun, klo 6:00 paikallista aikaa alkaen jopa 2 minuutin välein, kunhan 4PX:n oma seuranta vastaa; muulloin tunnin välein. Seurantapalveluiden kautta tahti on kerran tunnissa, hiljaisen vuorokauden jälkeen 3 tunnin välein ja toimituspäivänä samalla ehdolla jopa 15 minuutin välein. Kun toinen kuljetusyhtiö ottaa jakelun hoitaakseen, Peek siirtyy jakeluyhtiön tahtiin. Se voi ilmoittaa sinulle jokaisesta skannauksesta, vain tärkeistä vaiheista tai vaihtoehdolla "Delivery only". Kahden päivän hiljaisuuden jälkeen (12 tunnin jälkeen, jos paketti näyttää yhä tilaa "Label created" tai "Received by carrier") Peek tarkistaa tunnin välein, ja 6 tunnin välein seitsemän päivän jälkeen ilman uutisia tilassa "Label created". Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Se ei voi ottaa puolestasi yhteyttä 4PX:ään tai kauppaan.

## Kysymyksiä 4PX-seurannasta

### Missä 4PX sijaitsee?

Shenzhenissä Kiinassa: sen seurantasivusto ilmoittaa osoitteeksi 4PX Express Co., Ltd., BaoAn District, ShenZhen. 4PX kertoo olevansa perustettu vuonna 2004.

### Onko 4PX luotettava?

Kyllä, 4PX on vakiintunut kiinalainen logistiikkayhtiö, joka ylläpitää omaa maailmanlaajuista seurantasivustoaan ja yhdessä Cainiaon kanssa logistiikkapuistoa Dongguanissa. Jos sivusto näyttää `No Data Found`, 4PX:n mukaan numero voi olla väärä tai päivittämättä: tarkista se ja kysy sitten kaupalta.

### Mitä "Parcel information received" tarkoittaa 4PX-paketilla?

Myyjä on luonut lähetyksen ja lähettänyt sen tiedot, mutta 4PX ei ole vielä saanut pakettia. Seuraava vaihe, kuten `4px received shipment.`, tulee näkyviin, kun paketti saapuu 4PX:n varastolle.

### Kuinka kauan 4PX-toimitus kestää?

4PX ei julkaise toimitusaikoja vastaanottajille, joten luotettavin arvio on se, jonka kauppa tai markkinapaikka näyttää tilauksellesi. Jos mikään ei liiku 15 päivään, 4PX käsittelee pakettia pysähtyneenä.

:::sources
- [4PX: Global Order Tracking](https://track.4px.com/) – numerosäännöt, yhteenvetotilat, käännös, Terminal Service Provider -ruutu
- [4PX: tracking site language file](https://track.4px.com/js/index.6aecf0a2c58f0d7c56a3.js) – tilaohjeet, luovutus paikalliselle kuljetusyhtiölle, ei jälkeä -ilmoitus
- [4PX: Contact Us](https://track.4px.com/#/help/contact) – puhelin, sähköposti, osoite
- [4PX: Privacy Policy](https://track.4px.com/#/help/privacy) – 4PX Group, reklamaatiot
- [4PX: For Perfect X-border](https://www.4px.com/view/index.html) – yhtiö ja myyjien palvelut
- [4PX: 退换货 (returns)](https://www.4px.com/view/return.html) – palautukset myyjien palveluna
- [4PX: 递四方成都至伦敦全货机航线成功首航](https://www.4px.com/view/newsCenterContentfive.html) – perustettu 2004
- [4PX: 菜鸟&递四方国际智慧物流园盛大开园](https://www.4px.com/view/newsCenterContentsix.html) – Cainiaon ja 4PX:n logistiikkapuisto
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mitä Peek näyttää
:::
