---
title: Yanwen-seuranta: UL…YP-muoto ja kuka toimittaa
description: Seuraa Yanwen-pakettia (UL…YP, UK…YP, BYS tai YW): mitä kukin tila tarkoittaa, mikä paikallinen kuljetusyhtiö jakaa sen, toimitusajat ja yhteystiedot.
slug: yanwen-paketin-seuranta
published: 2026-10-11
updated: 2026-11-27
---

Seurantanumero, jossa on kaksi kirjainta (usein `UL` tai `UK`), 9 numeroa ja lopussa `YP` — tai `BYS` ja 9 numeroa — kuuluu Yanwenille, vuonna 1998 Pekingissä perustetulle kiinalaiselle logistiikkayhtiölle, joka lähettää verkkotilauksia ulkomaille ja luovuttaa ne paikalliselle kuljetusyhtiölle loppujakeluun. Seuraa pakettiasi Yanwenin sivustolla osoitteessa [track.yw56.com.cn](https://track.yw56.com.cn/en/index) tai yllä olevassa kentässä; numero tulee kaupalta tai markkinapaikalta tilauksesi toimitustiedoista.

## Yanwen-seurantanumero: miltä se näyttää

Yanwen ei julkaise esimerkkinumeroa eikä tukisivua vastaanottajille. Yanwenin paketeissa näkyvät muodot keksityillä numeroilla:

| Numero | Kenelle se kuuluu |
| --- | --- |
| `BYS123456789` | BYS ja 9 numeroa: Yanwen. |
| `UL000000005YP` | Kaksi kirjainta, 9 numeroa, sitten YP: Yanwen. UL ja UK ovat yleisiä alkuja. |
| `YWABC123456789012` | YW, kolme kirjainta ja 12 numeroa: Yhdysvalloissa toimitetun paketin loppujakelunumero. |
| `RR000000005CN` | Sama postityylinen muoto, joka päättyy kirjaimiin CN: [China Post](carrier:china-post), ei Yanwen. |
| `YT1234567890123456` | Ei Yanwen vaan [YunExpress](carrier:yunexpress). |
| `LP12345678901234` | Ei Yanwen vaan [Cainiao](carrier:cainiao), AliExpressin logistiikkaviite. |

Postityylinen Yanwen-numero päättyy aina kirjaimiin YP; mikä tahansa muu loppu kuuluu toiselle postille. Yanwenin tulossivu näyttää kaksi numeroa: "Tracking Number", joka on Yanwenin oma, ja "Last Mile Tracking", joka kuuluu maassasi jakavalle kuljetusyhtiölle. Jos kauppa antoi sinulle kyseisen paikallisen numeron, Yanwenin sivusto löytää myös sen. Jos et löydä numeroa lainkaan, kysy sitä kaupalta.

Yanwenin sivusto hyväksyy kerralla enintään 100 numeroa, mutta itsepalveluseuranta kattaa vain viimeisen vuoden rahtikirjat. Se ei seuraa China Postin tuotteita.

## Yanwen-seurantatilojen selitykset

Yanwenin seurantasivu on saatavilla vain englanniksi ja kiinaksi, ja Yanwenin omat skannausrivit ovat englanniksi molemmissa. Rivejä, joita ihmiset näkevät, siinä järjestyksessä kuin paketti kohtaa ne:

| Yanwen sanoo | Mitä se tarkoittaa sinulle |
| --- | --- |
| `Order processed by shipper` | Myyjä on varannut lähetyksen. Yanwenilla ei vielä ole pakettia. |
| `Yanwen Pickup Scan` | Yanwen on ottanut paketin haltuunsa Kiinassa. |
| `Yanwen facility - Outbound` | Se on lähtenyt Yanwenin lajittelukeskuksesta. |
| `Tendered for Delivery` | Luovutettu ulkomaanmatkaa varten minuutteja Yanwenin lajittelukeskuksesta lähdön jälkeen ja ennen vientitullausta. Sanoista huolimatta ei jakelukierros. |
| `International shipment release - Export` | Kiinan vientitullaus on valmis. |
| `Port of departure - Departure` | Luovutettu lentoyhtiölle ja lähtenyt lennolle. |
| `Port of destination - Arrival` | Saapunut maahasi tai sen lähelle. |
| `International shipment release - Import` | Tuontitulli on vapauttanut sen. |
| `Batch delivery to carrier` | Luovutettu paikalliselle kuljetusyhtiölle. Sen skannaukset seuraavat. |
| `Parcel is out for delivery.` | Matkalla sinulle (Yanwenin oma palvelu Yhdysvalloissa). |
| `<User not at home>` | Toimitusyritys epäonnistui, välitettynä paikalliselta kuljetusyhtiöltä. |
| `Delivered.` | Toimitettu yhden paikallisen kuljetusyhtiön sanoin. |

`Order Submited.` ja `Waybill Generated` tarkoittavat samaa kuin ensimmäinen rivi: vasta etiketti on olemassa, eikä paketti välttämättä ole lähtenyt myyjältä. `Shipping Order Created.` on kumppanin tilausilmoitus: Peek säilyttää vaiheen, jossa paketti jo oli. `Pick up by local carrier at destination port` tarkoittaa samaa kuin `Batch delivery to carrier`. Sen jälkeen rivit ovat paikallisen kuljetusyhtiön omia, joskus maakoodilla tai hakasulkeissa olevalla terminaalin nimellä: esimerkiksi USPS:n `Out for Delivery` tai `Delivered, In/At Mailbox`. Yhden paikallisen kuljetusyhtiön rivit tulevat suuraakkosin ilman sen nimeä: `ARRIVE TRANSITHUB` (sen kauttakulkukeskus), `TASK ASSIGNED` (sen jakelutehtävä) ja `ORDER SORTED` (sen lajittelu), kaikki "In transit" Peekissä. Italiassa `First parcel scan along Poste Italiane’s logistic network` on Poste Italianen ensimmäinen skannaus Yanwenin luovutuksen jälkeen, ei uusi nouto ("In transit"). USPS:n `Shipping Label Created, USPS Awaiting Item` voi ilmaantua paketin ollessa yhä Kiinassa: se on vain USPS:n kirjaus etiketistä, joten Peek säilyttää paketin aiemman vaiheen eikä näytä sille paikkaa. DHL:n `The recipient has selected a Packstation as the new delivery address.` voi niin ikään tulla paketin ollessa yhä Kiinassa: se vain kirjaa, että valitsit toimitukseen DHL Packstationin, ja Peek kohtelee sitä samoin.

Osa paketeista luovutetaan China Postille rivin `Yanwen facility - Outbound` jälkeen. Yanwen välittää tällöin China Postin kiinankieliset skannaukset, jotka on selitetty [China Post](carrier:china-post) -sivulla; `中国邮政已收取邮件` on kyseinen luovutus. `【…】退回，备注:安检退回` tarkoittaa, että lajittelukeskus palautti paketin turvatarkastuksessa ja käsittelee sen ennen edelleen lähettämistä: se ei ole palautus myyjälle. Peek näyttää sen tilassa "Needs attention".

Skannausten yläpuolella Yanwen luokittelee jokaisen paketin. `Info_Received` on etikettivaihe. `In_Transportation` kattaa kaiken lennosta tulliin ja paikalliseen osuuteen. `End_of_Tracking` tarkoittaa, että Yanwen lopetti paketin seuraamisen: se ei kerro mitään paketin sijainnista eikä ole toimitus tai katoaminen. `Not_Found` yhdessä rivin `No information was found` kanssa tarkoittaa, ettei Yanwenilla ole mitään kyseisellä numerolla. Toimitetun paketin rivi näyttää matkaan kuluneet päivät, kuten "Delivered（7d）".

## Yanwen-toimitus, nouto ja epäonnistunut toimitus

Yanwen ei jakele Euroopassa itse: se kertoo toimivansa "paikallisten kuljetusyhtiöiden kanssa loppujakelun toteuttamiseksi". Kun se nimeää tuon kuljetusyhtiön, tulossivulla näkyy huomautuslaatikko kentillä "Distributor", "Distributor Website" ja "Contact Number". Joillakin paketeilla laatikko on tyhjä.

Jakaja riippuu maasta ja kaupan valitsemasta palvelusta. Yanwenin tuoteluettelo nimeää esimerkiksi Ison-Britannian linjoja yhtiöiden [Royal Mail](carrier:royal-mail), Yodel, Hermes ja [Evri](carrier:evri) kautta. Yhdysvalloissa Yanwenin sivulla seurattuja paketteja ovat toimittaneet [USPS](carrier:usps), [UniUni](carrier:uniuni) tai YanwenExpress, yhdysvaltalainen loppujakeluyhtiö, jonka sivusto ei kerro onko sillä kytköstä Yanweniin (katso [YWE](carrier:ywe)), ja Kanadassa Emile tai UniUni. Australiassa Yanwen luovuttaa pakettinsa erissä yhtiölle [J&T Express Australia](carrier:j-and-t-au) saapumissatamassa; J&T:n skannaukset näkyvät sitten Yanwenin historiassa ja Peek näyttää J&T:n noudon tilassa "In transit".

Yritykset, saapumisilmoitukset, uudelleenjärjestely ja säilytysaika noudattavat paikallisen kuljetusyhtiön sääntöjä: Yanwen ei julkaise omia. `Available_For_Pick_Up` tarkoittaa, että paketti odottaa noutopisteessä; `Undelivered` tarkoittaa, että toimitus epäonnistui. Käytä "Last Mile Tracking" -numeroa ja huomautuslaatikon yhteystietoja uuden toimituksen pyytämiseen kyseiseltä kuljetusyhtiöltä.

Tulossivulla jokainen skannaus näyttää GMT-poikkeamansa.

## Yanwen-paketti ei päivity, kadonnut tai palautettu

**Ei vielä seurantaa.** Kun paketti on tilassa `Info_Received`, myyjä on tehnyt etiketin mutta ei välttämättä ole vielä luovuttanut pakettia. Kysy kaupalta, milloin se lähetettiin.

**Jumiutunut päiviksi.** Kun paketti on paikallisella kuljetusyhtiöllä, tarkista sen oma seuranta "Last Mile Tracking" -numerolla. Lisää sivulla [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating).

**Toimitettu mutta ei löydy.** Paikallinen kuljetusyhtiö teki toimituksen, joten aloita siitä ja ota sitten yhteyttä kauppaan. Katso [toimitettu mutta ei vastaanotettu](guide:delivered-not-received).

**Kadonnut, vahingoittunut tai palautettu.** Yanwen ei julkaise vastaanottajille reklamaatioprosessia, määräaikaa tai korvauksia. Sen sivustot on tarkoitettu myyjille, ja sopimus Yanwenin kanssa on kaupalla tai markkinapaikalla, joten pyydä sieltä hyvitystä tai uutta pakettia. `Exception` ja `Returned` ovat Yanwenin luokkia näille tapauksille.

**Vanhemmat paketit.** Rahtikirjat poistuvat itsepalveluseurannasta vuoden kuluttua; Yanwenin tiedotteen mukaan sen puhelinpalvelun asiakaspalvelija voi yhä hakea ne.

## Yanwenin puhelinnumero ja asiakaspalvelu

Yanwen ilmoittaa nämä kanavat:

- **Puhelinpalvelu**: 400-108-5656, maanantaista lauantaihin klo 9.00–18.00 kiinankielisen yhteystietosivun mukaan. 400-numero on kiinalainen palvelunumero; Yanwen ei kerro toimiiko se ulkomailta tai mitä kieliä siellä puhutaan.
- **Sähköposti**: marketing@yw56.com.cn, ainoa osoite englanninkielisellä sivustolla. Yanwen ei kutsu sitä tukiosoitteeksi.
- **Muut kanavat**: verkkochat osoitteen yw56.com.cn oikeassa alakulmassa, asiakasportaali ja WeChat-tili, kaikki kiinaksi ja myyjille suunnattuja.
- **Yhdysvaltojen loppujakelu**: YanwenExpressin tukisivulla ei näy puhelinnumeroa eikä sähköpostiosoitetta.

Yanwen ei julkaise yhteystietoja yhdellekään Euroopan maalle. Tilauksen osalta kauppa tai markkinapaikka on nopeampi; itse toimituksen osalta käytä huomautuslaatikon kuljetusyhtiötä ja numeroa.

## Seuraa Yanwen-pakettia Peekillä

[Peek](/) tunnistaa BYS-numerot, YP-numerot ja Yhdysvaltojen YW-numerot heti. YP-numeroa, jonka tarkistusnumero on väärä, ei tunnisteta Yanweniksi: valitse Yanwen kohdasta "Change". Linkki sivulta track.yw56.com.cn parametrilla `nums=` luetaan Yanweniksi riippumatta sen sisältämästä numerosta, joten se toimii myös paikalliselle numerolle.

Se näyttää tilan, historian skannausten kaupunkeineen tai alueineen kartalla, toimitusajan, kohdemaan ja paikallisen kuljetusyhtiön numeroineen ("Delivery with" kyseinen yhtiö, tai "Announced to …, not received yet", kun yhtiöllä on vasta ennakkoilmoitus ilman omaa skannausta). Kun Yanwen nimeää Peekin luettelossa olevan paikallisen kuljetusyhtiön ja numero sopii siihen, Peek kysyy tuolta yhtiöltä ja vaihtaa siihen heti, kun se näyttää uudempaa edistymistä. Yanwen ei anna arvioitua toimituspäivää; Peek ei näytä noutopistettä ja jättää pois tilausviitteet, yhteystiedot sekä postinumerot.

Skannausajat luetaan Yanwenin GMT-poikkeamilla ja näytetään laitteesi aikavyöhykkeessä, ja toistuvat skannaukset poistetaan. Välitetty USPS:n vaihe `In Transit to Next Facility`, joka on päivätty keskiyölle, näyttää vain päivänsä, koska USPS päivää nuo vaiheet pelkän päivän mukaan. `Delivered` ja `Out for delivery` näkyvät Peekin omilla sanoilla; muut rivit kirjoitetussa muodossaan, mukaan lukien `Delivered.`. Kun pidät pakettia auki tai sen toimituspäivänä ilmoitusten ollessa päällä, Peek tarkistaa enintään 10 minuutin välein ja enintään 2 minuutin välein klo 6.00 paikallista aikaa alkaen sinä päivänä, jona paketti lähtee jakeluun, kun Yanwenin oma seuranta vastaa; muutoin tunnin välein. Seurantapalvelujen kautta tarkistus on tunnin välein, 3 tunnin välein hiljaisen päivän jälkeen ja enintään 15 minuutin välein toimituspäivänä samalla ehdolla. Kun toinen kuljetusyhtiö ottaa toimituksen hoitaakseen, Peek noudattaa kyseisen yhtiön omaa tahtia. Se voi ilmoittaa sinulle jokaisesta skannauksesta, vain tärkeistä vaiheista tai "Delivery only". Kahden uutisettoman päivän jälkeen (12 tunnin jälkeen, kun paketti näyttää yhä "Label created" tai "Received by carrier") Peek tarkistaa tunnin välein ja seitsemän uutisettoman päivän jälkeen tilassa "Label created" 6 tunnin välein. Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Se ei voi ottaa yhteyttä Yanweniin tai kauppaan puolestasi.

## Kysymyksiä Yanwen-seurannasta

### Mitä YP-loppuinen seurantanumero (kuten UL…YP) tarkoittaa?

Kaksi kirjainta (usein `UL` tai `UK`), 9 numeroa ja `YP` on Yanwenin postityylinen seurantamuoto — `YP` viittaa Yanweniin eikä minkään maan postiin. Yanwen hoitaa kuljetuksen pois Kiinasta ja luovuttaa paketin maasi paikalliselle kuljetusyhtiölle, joka voi antaa toisen loppujakelun seurantanumeron.

### Missä Yanwen-pakettini on?

Uusin skannaus kertoo sen vaiheen ja, jos kirjattu, kaupungin tai alueen. Kun `Batch delivery to carrier` ilmestyy, paketti on maasi paikallisella kuljetusyhtiöllä: tarkista kyseisen yhtiön nimi ja loppujakelunumero Yanwenin tulossivulta tai Peekistä.

### Mitä Yanwen facility - Outbound tarkoittaa?

Paketti on lähtenyt Yanwenin lajittelukeskuksesta Kiinassa. Seuraavaksi tulevat `Arrived at domestic terminal station`, vientitulli (`International shipment release - Export`) ja kansainvälinen lento.

### Onko Yanwen luotettava?

Kyllä. Yanwen on vuonna 1998 Pekingissä perustettu logistiikkayhtiö, josta tuli AliExpressin ja eBayn suosittelema logistiikkakumppani vuonna 2015 ja joka kuljettaa rajat ylittäviä paketteja paikallisten kuljetusyhtiöiden hoitaessa loppujakelun.

### Kuinka kauan Yanwenin toimitus kestää?

Yanwen ei julkaise toimitusaikoja vastaanottajille, joten seuraa kaupan tai markkinapaikan tilauksessasi näyttämää toimitusarviota. Itsepalveluseuranta kattaa viimeisen vuoden rahtikirjat; Kiinasta tulevista paketeista yleisesti katso [paketin seuranta Kiinasta](guide:tracking-from-china).

:::sources
- [Yanwen: YW Tracking](https://track.yw56.com.cn/en/index) – seurantasivu, kielet, tulossarakkeet, luokat, huomautuslaatikko, puhelinpalvelu
- [Yanwen: 燕文追踪 (seuranta, kiinaksi)](https://track.yw56.com.cn/) – skannaukset englanniksi, China Post -huomautus
- [Yanwen: YANWEN EXPRESS home page](https://www.yw56.com.cn/en/) – yhtiö, 1998 Peking, loppujakelu paikallisten kuljetusyhtiöiden kautta, puhelinpalvelu, sähköposti
- [Yanwen: Company Profile](https://www.yw56.com.cn/webfile/Profile/) – AliExpress ja eBay
- [Yanwen: Contact Us](https://www.yw56.com.cn/webfile/ContactUs/) – puhelinpalvelu, sähköposti
- [Yanwen: 联系我们 (yhteystiedot)](https://www.yw56.com.cn/webfile/联系我们/) – puhelinpalvelun ajat, tuotelinjat yhtiöiden Royal Mail, Yodel, Hermes, Evri kautta
- [Yanwen: 关于官方快件查询入口及服务的通告 (viralliset seurantakanavat)](https://www.yw56.com.cn/webfile/ANNOUNCEMENTS/2025/06-30/7345353199651393536.html) – 100 numeroa, yhden vuoden raja, puhelinhaku, chat, portaali, WeChat
- [YanwenExpress: home page](https://www.yanwenexpress.com/) – loppujakelu Yhdysvalloissa
- [YanwenExpress: Customer support](https://www.yanwenexpress.com/contactus.html) – ei puhelinnumeroa tai sähköpostiosoitetta
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mitä Peek näyttää, J&T Express Australian skannaukset eräluovutuksen jälkeen, DHL:n Packstation-ilmoitus, paikallisen kuljetusyhtiön suuraakkosskannaukset, Poste Italianen ensimmäinen skannaus
:::
