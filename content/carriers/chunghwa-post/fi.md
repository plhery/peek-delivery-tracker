---
title: Chunghwa Post (Taiwan Post) seuranta: numerot ja tilat
description: Seuraa Chunghwa Postin (Taiwan Post / 中華郵政) pakettia: 13-merkkiset TW-numerot, kiinankieliset tilat, Euroopan postiluovutus, tulli ja 0800-700-365.
slug: chunghwa-post-paketin-seuranta
published: 2026-12-05
updated: 2026-12-25
---

Seuraa Chunghwa Postin (Taiwan Post / 中華郵政, Taiwanin kansallinen posti) pakettia liittämällä sen 13-merkkinen kansainvälinen numero (kaksi kirjainta kuten `EE`, `RR`, `LX` tai `CP`, yhdeksän numeroa ja `TW`) yllä olevaan kenttään tai Chunghwa Postin [Track & Trace Service](https://postserv.post.gov.tw/pstmail/main_mail.html?targetTxn=EB500201) -palveluun. Heti kun merkinnät näyttävät `已出口－資料詳如右方` (viety Taiwanista), kohdemaasi kansallinen posti jatkaa samalla `TW`-numerolla — Peek tarkistaa sekä Chunghwa Postin että oman paikallisen postisi automaattisesti.

## Chunghwa Postin seurantanumero: miltä se näyttää

Kansainvälisessä lähetyksessä Taiwanista on 13 merkkiä: kaksi kirjainta, yhdeksän numeroa ja `TW`. Chunghwa Postin seuranta kertoo, mitä ensimmäinen kirjain tarkoittaa. Keksityillä numeroilla:

| Muoto (keksitty) | Mikä se on |
| --- | --- |
| `EE482910576TW` | E: EMS, kansainvälinen pikapalvelu. |
| `RR482910576TW` | R: kansainvälinen kirjattu kirje. |
| `LX482910576TW` | L: kansainvälinen ePacket, pikkupaketti. |
| `CP482910576TW` | C: kansainvälinen paketti. |
| `48291057364918` | 14 numeroa (tai 20): Taiwanin sisällä lähetetty lähetys, Chunghwa Postin kotimaan seurannassa. |

Chunghwa Postin mukaan tavallisia pikkupaketteja, joiden numero alkaa kirjaimella U, ei voi seurata verkossa. Katso [miten löydät seurantanumeron](guide:find-tracking-number), jos sinulla ei ole sitä.

## Chunghwa Postin seurantatilojen merkitykset

Nämä ovat skannaukset, jotka Peek tunnistaa Chunghwa Postin kiinaksi, suunnilleen siinä järjestyksessä kuin paketti kohtaa ne:

| Chunghwa Post sanoo | Mitä se tarkoittaa sinulle |
| --- | --- |
| `交寄郵件` | Postitettu: lähettäjä jätti sen postikonttorin tiskille. |
| `運輸途中` | Matkalla Chunghwa Postin toimipaikkojen välillä. |
| `離開進口局` | Lähti toimipaikasta matkallaan eteenpäin. |
| `到達出口互換局` | Saapui ulkomaan vaihto-osastolle, joka lähettää sen ulkomaille. |
| `已出口－資料詳如右方` | Viety maasta: se on lähtenyt Taiwanista. |
| `郵袋接收` | Postisäkki, jossa se matkustaa, vastaanotettiin. |
| `到達寄達國互換局` | Saapui kohdemaan ulkomaan vaihto-osastolle. |
| `海關查驗` | Tullissa tarkastettavana. |
| `離開寄達國互換局` | Lähti kohdemaan ulkomaan vaihto-osastolta. |
| `到達寄達國投遞局` | Saapui kohdemaan jakelutoimipaikkaan. |
| `到達寄達地投遞局` | Ulkomailta tullut lähetys saapui jakelutoimipaikkaansa Taiwanissa. |
| `安排投遞中` | Jakelutoimipaikassa odottamassa jakelukierrokselle lähtöä. |
| `郵件投遞中` | Jakelussa. |
| `投遞不成功` | Toimitus epäonnistui. Syy ja mahdollinen palautus lähettäjälle näkyvät huomautuksessa, jonka Peek jättää pois: katso Chunghwa Postin seuranta. |
| `投遞成功` | Toimitettu. |
| `出口國際郵件交寄註銷` | Vienti peruttiin, ja lähetys palaa lähettäjälle. Sen jälkeisen toimituksen Peek näyttää tilana "Returned to sender". |

`安排投遞中` ja `郵件投遞中` ovat Chunghwa Postin omia jakeluvaiheita Taiwaniin saapuville paketeille. Taiwanista lähtevän paketin viimeiset vaiheet tulevat omalta postiltasi.

Jos seuranta ei löydä numerolla mitään, tarkista 13 merkkiä ja että lähetys on postitettu viimeisten kuuden kuukauden aikana.

## Chunghwa Postin paketit Eurooppaan: missä niitä seurataan

Chunghwa Post kuljettaa lähetyksen pois Taiwanista, minkä jälkeen kohdemaan posti ottaa sen haltuunsa. Chunghwa Postin seuranta linkittää yleisten kohdemaiden sivustoille:

- **Italia**: [Poste Italiane](carrier:poste-italiane) EMS:lle ja paketeille, ei kirjeille.
- **Saksa**: [DHL](carrier:dhl) EMS:lle ja paketeille, Deutsche Post kirjeille.
- **Ranska**: [Chronopost](carrier:chronopost) EMS:lle ja paketeille, ei kirjeille.
- **Espanja**: [Correos](carrier:correos-spain).
- **Iso-Britannia**: [Royal Mail](carrier:royal-mail) ja Parcelforce.
- **Irlanti**: [An Post](carrier:an-post).
- **Alankomaat**: [PostNL](carrier:postnl) EMS:lle ja paketeille, ei kirjeille.
- **Portugali**: ei mitään.

Hae kyseiseltä sivustolta samalla `TW`-numerolla heti kun Chunghwa Post näyttää `已出口－資料詳如右方`. Toimitusyritykset, noutoilmoitukset ja säilytysaika postissa noudattavat oman postisi sääntöjä: katso sen sivu ja [epäonnistunut toimitus](guide:missed-delivery).

**Kirjatut kirjeet.** Chunghwa Post kertoo, että Yhdysvallat, Kanada, Australia, Tanska, Etelä-Afrikka, Alankomaat, Italia, Iso-Britannia, Bahrain, Jemen, Romania, Brasilia ja Ranska eivät enää tarjoa seurantaa kansainvälisille kirjatuille lähetyksille. Taiwanista näihin maihin lähetettyä kirjattua kirjettä ei siis voi seurata verkossa; sen etsimiseksi lähettäjä jättää kirjallisen tiedustelun missä tahansa Taiwanin postikonttorissa.

**Tulli.** Taiwan on EU:n ulkopuolella, joten sieltä tuleva paketti kulkee maasi tullin kautta. 1. heinäkuuta 2026 lähtien EU:n ulkopuolelta verkosta ostetuista tavaroista enintään €150 tilauksissa kannetaan €3 EU-tulli tuotetyyppiä kohti arvonlisäveron lisäksi. 1. marraskuuta 2026 lähtien peritään lisäksi €2 EU-käsittelymaksu tuotetyyppiä kohti tilauksen arvosta riippumatta. Lisää oppaassa [tullissa olevat paketit](guide:customs).

## Paketin lähettäminen Taiwaniin: toimitus ja tulli

Oma postisi kuljettaa paketin Taiwaniin, ja Chunghwa Post toimittaa sen perille.

Jokainen maahan tuotu paketti kulkee Taiwanin tullin kautta, ja tulli päättää veron perimisestä, Chunghwa Post kertoo. Taipein tulli antaa paketeille seuraavat rajat:

- **Enintään NT$2 000**, mukaan lukien tavarat, vakuutus ja rahti: ei tullia tai veroa.
- **NT$2 000–US$5 000**: tulli antaa yleensä postin periä tullin pakettia luovutettaessa asiakirjalla "Duty Memo for Foreign Imports by Parcel Post".
- **Yli US$5 000**: vastaanottaja hoitaa tullauksen ja maksaa tullitoimipaikassa.

Taipein tulli varoittaa myös, että osa tavaroista on maahantuonnissa rajoitettuja tai kiellettyjä, kuten lääkinnälliset laitteet, kasvien siemenet, lihatuotteet ja sähkösavukkeet: tarkista ennen lähettämistä.

## Chunghwa Postin seuranta ei päivity, kadonnut tai viivästynyt

**Hiljaista Taiwanista lähdön jälkeen.** Merkinnän `已出口－資料詳如右方` jälkeen paketti on matkalla kohdemaan postille tai jo siellä: tarkista kyseisen postin seuranta samalla numerolla. Lisää oppaassa [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating).

**EMS Saksaan.** Toistaiseksi Chunghwa Post ei näytä tietoja Saksaan lähetetylle EMS:lle vaan ohjaa sinut Deutsche Postin/DHL:n sivustolle samalla numerolla. Sen kiinankieliset huomautukset lisäävät, että Deutsche Postin sivusto näyttää "Delivered" sekä silloin, kun lähetys luovutetaan, että silloin, kun se siirretään tullin tarkastukseen.

**Kadonnut tai myöhässä.** Lähettäjä pyytää tiedustelua: kirjallinen selvityspyyntö siinä postikonttorissa, josta lähetys lähetettiin, alkuperäisen kuitin kanssa. EMS:lle määräaika on 4 kuukautta postitusta seuraavasta päivästä; paketeille ja kirjatulle postille 6 kuukautta. Sen jälkeen Chunghwa Post voi evätä tiedustelun eikä maksa korvausta. Pyydä siis Taiwanista tulevalle paketille lähettäjää tai kauppaa tekemään pyyntö ajoissa ja katso [kadonneet paketit](guide:lost-parcel). Taiwaniin lähettämäsi paketin kohdalla kysy postilta, jonka kautta sen lähetit.

**Toimitettu mutta ei perillä.** Euroopassa toimituksen teki oma postisi, joten aloita sen seurannasta ja toimitustodistuksesta. Katso [merkitty toimitetuksi, mutta ei saapunut](guide:delivered-not-received).

## Chunghwa Postin asiakaspalvelu ja puhelinnumero

Chunghwa Postin yhteyskanavat:

- **Asiakaspalvelulinja**, 24 tuntia: 0800-700-365, paina sitten 3 englanniksi. Matkapuhelimesta soita maksulliseen numeroon (04) 2354-2030.
- **Taiwaniin saapuvat lähetykset**: (03) 3180-700, alanumero 2431 EMS:lle, 2432 paketeille, 2430 kirjeille. Maanantaista perjantaihin paitsi pyhäpäivinä klo 8:00–12:00 ja 13:30–16:30 (kirjeet 13:00–16:00), Taiwanin aikaa.
- **Taiwanista lähtevät lentopaketit**: (03) 383-3776, alanumero 271 tai 272, maanantaista perjantaihin.
- **Verkossa**: Opinion Box -lomake [englanninkielisellä sivustolla](https://www.post.gov.tw/post/internet/U_english2/index.jsp?ID=35090601), vastaus 7 päivän kuluessa. Anna postilähetyksestä sen numero sekä lähettäjän ja vastaanottajan nimet ja osoitteet.

Ulkomailta soittaessasi valitse +886 ja jätä numeroiden (03) ja (04) ensimmäinen 0 pois, kuten Chunghwa Postin englanninkielinen sivusto kirjoittaa pääkonttorinsa numerot.

## Seuraa Chunghwa Postin pakettia Peekillä

[Peek](/) tunnistaa kaksi kirjainta, yhdeksän numeroa ja `TW`:n heti Chunghwa Postiksi, kun ensimmäinen kirjain on C, E, L tai R (tai kirjaimet ovat FT, FZ tai UC) ja tarkistusnumero, yhdeksästä viimeinen, täsmää. Jos se on väärin, Peek ei pidä sitä Chunghwa Postina: tarkista numero kuitista. Myös muotoa `CSController?MAILNO=` olevat linkit Chunghwa Postin seurantaan toimivat. Peek ei pidä UH-numeroa muodon perusteella Chunghwa Postina eikä lue 14- tai 20-numeroisia kotimaan numeroita Chunghwa Postilta: liitä ne silti, sillä Peek seuraa yli 5 500 kuljetusyhtiötä.

Peek lukee Chunghwa Postin kansainvälistä seurantaa ja näyttää jokaisen skannauksen kiinaksi sellaisena kuin Chunghwa Post sen kirjoitti, sekä toimipaikan, joka sen teki (kiinaksi kirjoitettu toimipaikka nimetään paikkakuntansa mukaan, jos Peek pystyy sijoittamaan sen). Se tunnistaa yllä olevan taulukon rivien vaiheet. Peek lukee Chunghwa Postin omat skannaukset Taiwanin ajassa ja ulkomailla tehdyt skannaukset ne tehneen postin paikallisessa ajassa. Chunghwa Post ei anna arvioitua toimituspäivää tai painoa, ja Peek jättää kunkin skannauksen vieressä olevat huomautukset pois.

`TW`-päätteiselle numerolle Peek kysyy samalla numerolla myös sen maan kansalliselta postilta, josta seuraat sitä: Poste Italianelta Italiasta, DHL:ltä Saksasta, Correosilta Espanjasta, Royal Maililta Isosta-Britanniasta (Parcelforcelta EMS:lle). Se siirtyy kyseiseen postiin heti, kun sillä on tuoreita skannauksia, ja säilyttää Chunghwa Postin historian. Vastaavasti kun oman postisi seuranta nimeää määränpääksi Taiwanin, Peek kysyy Chunghwa Postilta postisi numerolla, ellei se ala kirjaimella U.

Kun pidät paketin auki tai sen toimituspäivänä ilmoitusten ollessa päällä, Peek tarkistaa enintään 10 minuutin välein ja enintään 2 minuutin välein, kun paketti on jakelussa; muulloin, ja kahden uutisettoman päivän jälkeen (12 tuntia, kun paketti näyttää yhä "Label created" tai "Received by carrier"), se tarkistaa tunnin välein, ja 6 tunnin välein seitsemän uutisettoman päivän jälkeen tilassa "Label created". Kahden minuutin tarkistukset käyvät klo 6:00 paikallista aikaa alkaen päivänä, jona paketti menee jakeluun, kunhan Chunghwa Postin tai oman postisi oma seuranta vastaa (luovutuksen jälkeen oman postisi tahdissa); seurantapalvelujen kautta tahti on enintään 15 minuutin välein samana päivänä ja muulloin tunnin välein tai 3 tunnin välein uutisettoman vuorokauden jälkeen. Kun toimituspäivänä on kulunut muutama tunti ilman uutisia, Peek tarkistaa harvemmin. Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Se voi ilmoittaa sinulle vaihtoehdoilla "Every scan", "Important steps" tai "Delivery only". Se ei voi ottaa yhteyttä Chunghwa Postiin, postiisi tai kauppaan puolestasi.

## Kysymyksiä Chunghwa Postin seurannasta

### Onko Chunghwa Post sama asia kuin Taiwan Post?

Kyllä. Chunghwa Post Co., Ltd. (中華郵政) on Taiwanin valtion omistama kansallinen postilaitos, ja Peek tunnistaa molemmat nimet. Kansainvälisissä seurantanumeroissa on 13 merkkiä ja pääte `TW` (alkukirjain `E` EMS:lle, `R` kirjatulle, `L` ePacketille tai `C` paketeille).

### Missä seuraan Chunghwa Postin pakettia Taiwanista lähdön jälkeen?

Merkinnän `已出口－資料詳如右方` (viety maasta) jälkeen seuraa samaa `TW`-numeroa sivustolla, johon Chunghwa Postin seuranta linkittää: Poste Italiane Italiassa, DHL Saksassa, Chronopost Ranskassa ja PostNL Alankomaissa EMS:lle ja paketeille (kirjeille Deutsche Post Saksassa ja ei mikään kolmessa muussa), Correos Espanjassa, Royal Mail ja Parcelforce Isossa-Britanniassa, An Post Irlannissa. Peek kysyy myös sen maan kansalliselta postilta, josta seuraat sitä, ja seuraa pakettia siellä heti kun tuo posti näyttää tuoreita skannauksia.

### Mitä 海關查驗 tarkoittaa ja mitä tullimaksuja peritään?

`海關查驗` tarkoittaa, että paketti on tullitarkastuksessa. EU:n ulkopuolelta, myös Taiwanista, verkosta ostetuista tavaroista peritään €3 EU-tulli tuotetyyppiä kohti enintään €150 tilauksissa 1. heinäkuuta 2026 lähtien arvonlisäveron lisäksi sekä €2 EU-käsittelymaksu tuotetyyppiä kohti 1. marraskuuta 2026 lähtien tilauksen arvosta riippumatta; Taiwaniin saapuva paketti on tulliton ja veroton NT$2 000 arvoon asti tavarat, vakuutus ja rahti mukaan lukien.

### Mikä on kadonneen Chunghwa Post -paketin tiedustelun määräaika?

Lähettäjän on jätettävä kirjallinen tiedustelu Taiwanin postikonttoriin alkuperäisen kuitin kanssa **4 kuukauden** kuluessa EMS:lle tai **6 kuukauden** kuluessa paketeille ja kirjatulle postille postitusta seuraavasta päivästä — sen jälkeen Chunghwa Post voi evätä tiedustelun ja korvauksen.

### Miten otan yhteyttä Chunghwa Postin asiakaspalveluun englanniksi?

Soita ympärivuorokautiseen asiakaspalvelunumeroon `0800-700-365` ja paina `3` englanniksi (matkapuhelimesta tai ulkomailta: `+886-4-2354-2030`), tai lähetä Opinion Box -lomake osoitteessa [post.gov.tw](https://www.post.gov.tw/post/internet/U_english2/index.jsp?ID=35090601) (vastaus 7 päivän kuluessa). Taiwaniin saapuvista lähetyksistä soita numeroon `+886-3-3180-700` (alanumero 2431 EMS, 2432 paketit, 2430 kirjeet).

:::sources
- [Chunghwa Post: Company Profile](https://www.post.gov.tw/post/internet/U_english2/index.jsp?ID=1637282383451) – valtion omistama kansallinen posti, posti, säästäminen ja henkivakuutus
- [Chunghwa Post: Tracking Service](https://www.post.gov.tw/post/internet/U_english2/index.jsp?ID=351402) – EMS, kirjeet ja paketit samassa seurannassa
- [Chunghwa Post: Track & Trace Service](https://postserv.post.gov.tw/pstmail/main_mail.html?targetTxn=EB500201) – captcha, kuusi kuukautta, numeromuodot, U-lähetykset, kirjatut kirjeet, tiedustelun määräajat, EMS Saksaan, kohdepostien sivustot, kansainvälisen postin yhteystiedot, kotimaan numerot
- [Chunghwa Post: 國際郵件查詢電話 (kansainvälisen postin puhelinlinjat)](https://www.post.gov.tw/post/internet/Customer_service/index.jsp?ID=160101) – alanumerot ja aukioloajat
- [Chunghwa Post: English home page](https://www.post.gov.tw/post/internet/U_english2/) – asiakaspalvelulinja, matkapuhelinnumero, kansainvälinen numeromuoto
- [Chunghwa Post: 客服專線語音操作手冊 (asiakaspalveluvalikko)](https://www.post.gov.tw/post/internet/Customer_service/index.jsp?ID=160103) – 24 tuntia, 3 englanniksi
- [Chunghwa Post: Contact Us](https://www.post.gov.tw/post/internet/U_english2/index.jsp?ID=35090601) – Opinion Box, 7 päivää, annettavat tiedot
- [Chunghwa Post: 國際包裹 (kansainvälisten pakettien UKK)](https://www.post.gov.tw/post/internet/Customer_service/index.jsp?ID=16020307&defaultAllOpen=1&sn=24FA12A9-11A6-4365-A8F5-C154C379AF02) – jokainen tuontipaketti tarkastetaan, tulli päättää veron
- [Chunghwa Post: 郵件查詢的期限 (tiedustelujen määräaikojen UKK)](https://www.post.gov.tw/post/internet/Customer_service/index.jsp?ID=16020315&defaultAllOpen=1&sn=44431DCF-5197-43D5-95B6-5EFE13F5D67B) – ei tiedustelua tai korvausta määräajan jälkeen
- [Taipei Customs: International Parcel](https://web.customs.gov.tw/etaipei/singlehtml/1342) – NT$2 000 ja US$5 000 rajat, tulli-ilmoitus
- [Taipei Customs: Review import requirements for cross-border online purchases](https://web.customs.gov.tw/etaipei/singlehtml/1373?cntId=1a74ff69fdd0483085a6a8c9eda54b07) – rajoitetut tai kielletyt tavarat
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – €3 tulli tuotetyyppiä kohti enintään €150 tilauksissa
- [European Commission: Temporary flat fee on low-value imports](https://taxation-customs.ec.europa.eu/news/guidance-and-legal-text-temporary-flat-fee-low-value-imports-which-will-apply-until-1-july-2028-2026-06-08_en) – €3 tulli 1. heinäkuuta 2026 alkaen
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €2 käsittelymaksu tuotetyyppiä kohti 1. marraskuuta 2026 alkaen
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – Chunghwa Postin skannausten sanamuodot, mitä Peek lukee ja miltä postilta se kysyy seuraavaksi
:::
