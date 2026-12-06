---
title: GZYL seuranta: YL…YQ-numerot, tapahtumat ja yhteys
description: Seuraa GZYL-pakettia (广州云链, Guangzhou Yunlian): YL…YQ-muoto, tapahtumien merkitykset, miksi Delivered voi olla etukäteen ajoitettu ja yhteystiedot.
slug: gzyl-paketin-seuranta
published: 2026-11-29
updated: 2026-11-29
---

GZYL (广州云链, Guangzhou Yunlian, 广州云链货运代理有限公司) on guangzhoulainen huolintayritys, jonka rahtikirjanumerot ovat muotoa `YL`, kymmenen numeroa ja `YQ`. Liitä `YL…YQ`-numerosi yllä olevaan kenttään seurataksesi sitä englanniksi ja suodattaaksesi etukäteen ajoitetut ennusteet: GZYL:n seuranta (linkitetty sivulta yunlianhouyun.com) voi kirjoittaa paketin aikajanan etukäteen, joten `Delivered`-rivi siellä ei aina ole todellinen toimitusskannaus.

## GZYL-seurantanumero: miltä se näyttää

GZYL:n rahtikirjanumerot koostuvat kirjaimista YL, kymmenestä numerosta ja kirjaimista YQ — yhteensä 14 merkkiä. Keksityillä numeroilla:

| Numero | Mikä se on |
| --- | --- |
| `YL0000000000YQ` | YL, kymmenen numeroa ja YQ: GZYL:n rahtikirjanumeron muoto. Peek tarkistaa sen GZYL:n seurannasta. |
| `YL7380000000YQ` | YL738, seitsemän numeroa ja YQ: tästä muodosta Peek tunnistaa GZYL:n heti. |
| `YL000000000YQ` | Vain yhdeksän numeroa: ei GZYL:n muoto. Tarkista puuttuva numero. |
| `GZXH0000000000YQ` | GZXH, kymmenen numeroa ja YQ: Xinghe Freight (星和货运), toinen huolitsija. Sen seuranta toimii GZYL:n seurannassa GZYL:n sanamuodoilla. |
| `JXCAA0000000000YQ` | Päättyy myös kirjaimiin YQ, kuten monien kiinalaisten huolitsijoiden numerot, mutta alkaa kirjaimilla JXC: [Juxi Express](carrier:juxi-express) -numero. |

Välilyönneillä ja pienillä kirjaimilla ei ole merkitystä, kun liität numeron Peekiin.

**Mistä sen löytää.** Myyjä tilaa kuljetuksen GZYL:ltä ja välittää numeron sinulle. Jos et löydä sitä, katso [miten löydät seurantanumerosi](guide:find-tracking-number) (englanniksi).

## GZYL:n seurantatilojen merkitykset

GZYL kirjoittaa omat vaiheensa englanniksi, kirjoitusvirheet mukaan lukien. Järjestyksessä, jossa paketti saa ne:

| GZYL ilmoittaa | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `Order information received` | Myyjä on lähettänyt tilauksen tiedot GZYL:lle. GZYL:llä ei ole pakettia vielä. | "Label created" |
| `Arrive at the cross border receiving point` | GZYL:llä on paketti: ensimmäinen skannaus sen hallussa. | "Received by carrier" |
| `Goods leave the operation center` | Paketti on lähtenyt GZYL:n toimintakeskuksesta. | "In transit" |
| `Arrive at the international airport` | Lentokentällä odottamassa lentoaan. | "In transit" |
| `Departing from the airport` | Lento on lähtenyt. | "In transit" |
| `Item arrives at destination airport` | Laskeutunut maahasi. | "In transit" |
| `local carrier Agent Import customs clearance` | Agentti maassasi tekee paketille tuontitullausta. | "At customs" |
| `The import customs keep it for inspection` | Maasi tulli tarkastaa pakettia. | "At customs" |
| `Customs clearance completed` | Tullista läpi ja taas matkalla. | "In transit" |
| `Internationaliy Package received at processing center` | Käsittelykeskus maassasi on vastaanottanut tullatun paketin. Kyse ei ole uudesta noudosta. | "In transit" |
| `Leave the email processing center` | Paketti on lähtenyt kyseisestä käsittelykeskuksesta. | "In transit" |
| `Arrival sorting, distribution center` | Jakelukeskuksessa maassasi, paikkakunta perässä. | "In transit" |
| `Leaving the sorting center` | Lähtenyt lajittelukeskuksesta, paikkakunta perässä. | "In transit" |
| `Package is on the way` | Liikkuu eteenpäin maassasi, paikkakunta mainittuna. Ei kerro, että paketti olisi jaossa. | "In transit" |
| `Delivered` | Toimitus paikkakuntineen. Voi olla suunnitelma, ei skannaus: katso alta. | "Delivered" ja huomautus, ellei Peek pidätä sitä (alla) |

**Yhdysvaltojen kautta.** Paketti voi näyttää myös rivin `Los Angeles Processing Center has received it` ja kaupungin suluissa sen perässä: yhdysvaltalainen käsittelykeskus on ottanut sen vastaan matkalla määränpäähän. Peek näyttää "In transit".

**Kiinankielinen rivi.** Tilaukselle, jolla ei ole vielä skannauksia, GZYL:n seuranta-alusta kirjoittaa itsestään `货物电子信息已经收到`: "tavaran sähköiset tiedot on vastaanotettu". Myyjä on luonut tilauksen, mutta kukaan ei ole skannannut pakettia. Peek näyttää rivin kiinaksi kohdassa "Label created".

**China Postin kautta.** Paketti voi näyttää myös rivin `广州处理中心已收寄` ja kaupungin suluissa sen perässä: China Postin vastaanotto Guangzhoun käsittelykeskuksessa, jonka GZYL välittää kiinaksi. Xinghe Freightin numeroilla `香港处理中心已收寄` on sama vastaanotto Hongkongin käsittelykeskuksessa. Peek näyttää kumman tahansa rivin kiinaksi kohdassa "Received by carrier".

**Ajat.** Jokainen kellonaika GZYL:n seurannassa on Pekingin aikaa, myös maassasi näkyvät vaiheet, ilman aikavyöhykettä. Talvella kello 20.00 siellä on kello 12.00 Lontoossa ja kello 7.00 New Yorkissa.

**Etukäteen kirjoitetut vaiheet.** GZYL voi kirjoittaa koko paketin aikajanan etukäteen noudosta aina viimeiseen vaiheeseen maassasi hyvissä ajoin ennen rivien näyttämiä kellonaikoja, ja seuranta näyttää kunkin rivin, kun sen aika koittaa. Tällä tavoin kirjoitettu vaihe on suunnitelma, ei skannaus paketistasi. [Meiteshun](carrier:mtscn), joka käyttää samaa seuranta-alustaa, tekee samoin. GZYL:n suunnitelma päättyy silloin `Delivered`-riviin, jonka alusta lisää iltaerässä kyseisenä päivänä: päivättynä suunnitelman viimeistä vaihetta seuraavalle päivälle, Pekingin toimistoaikaan, maastasi riippumatta. GZYL:n tietoja kopioivat seurantapalvelut voivat näyttää samat vaiheet, joten `Delivered` GZYL:n seurannassa tai seurantapalvelussa ei todista paketin saapuneen.

## Kuka toimittaa GZYL-paketit

Peek ei tiedä, kuka toimittaa GZYL-paketit Yhdysvalloissa, Isossa-Britanniassa, Irlannissa, Kanadassa tai Australiassa: GZYL:n vaiheet maassasi eivät nimeä mitään yhtiötä. Ainoa jakeluyhtiö, jolle Peek voi siirtää GZYL-paketin seurannan, on [Swiss Post](carrier:swiss-post) Sveitsissä ja Liechtensteinissa.

Peek ei löytänyt GZYL:ltä toimitusaikoja eikä sääntöjä toimitusyrityksistä, noutopisteistä tai säilytysajasta: ne määräytyvät jakeluyhtiön mukaan. Katso GZYL:n seurantasivulta sarake 渠道转单号 (siirtonumero) sekä 跟踪号码 (seurantanumero), jos siinä on muu kuin oma YL…YQ-numerosi: kumpi tahansa voi olla jakeluyhtiön numero, jonka voit lisätä Peekiin omana pakettinaan. Jos sitä ei ole, kysy myyjältä, mikä yhtiö toimittaa tilauksesi ja mikä sen seurantanumero on.

## GZYL-paketti ei saavu tai seuranta on jumissa

**Vain `Order information received` tai `货物电子信息已经收到`.** Myyjä on luonut tilauksen, mutta GZYL ei ole skannannut pakettia. Jos muutaman päivän jälkeen ei näy uutta, kysy myyjältä, onko paketti oikeasti lähetetty.

**Jumissa tullissa.** Jos sinulta pyydetään tuontimaksuja, katso [tullissa olevat paketit](guide:customs) (englanniksi). Irlannissa 1. marraskuuta 2026 alkaen tullin päälle tulee 2 € EU-käsittelymaksu jokaisesta eri tuotelajista (kaksi samanlaista lasketaan yhdeksi) paketin arvosta riippumatta; jos kauppa ei perinyt molempia kassalla, kuljetusyhtiö voi pyytää niitä ennen toimitusta. Jos paketti jää tulliin päiviksi, ilmoita myyjälle.

**GZYL:n seuranta tai seurantapalvelu näyttää enemmän kuin Peek.** Peek pidättää vaiheet, jotka on kirjoitettu ennen niiden näyttämää kellonaikaa, GZYL:n suunnitelman päättävän `Delivered`-rivin sekä viimeisen tarkistuksensa jälkeiselle ajalle päivätyt vaiheet (alla), joten ylimääräiset rivit voivat olla GZYL:n suunnitelma eivätkä skannauksia. GZYL:n etukäteen kirjoittama vaihe ei koskaan kelpaa skannaukseksi: se ei muuta tilaa eikä arvioitua päivää eikä lähetä ilmoitusta. Kun Peek on pidättänyt GZYL:n etukäteen kirjoittamia vaiheita, seuranta alkaa paketin toimitukseen tai palautukseen asti rivillä: "GZYL’s site lists the whole route in advance, delivery included. Those steps aren’t real scans." Sen perässä "Show them" listaa nämä vaiheet harmaana uusin ensin, kunkin perässä GZYL:n antama päivä ("Predicted for Mon 12 Oct", kun päivä on vielä edessä, ja "Written in advance for Mon 12 Oct", kun se on ohi). Jos jokin niistä on toimitus, jonka aika on tullut, eikä mikään skannaus kerro, että paketti on toimitettu tai palautettu, Peek lisää tilan alle: "GZYL shows estimates rather than real scans. If you have any questions, contact the seller or GZYL." Seuraa kaupan antamaa toimitusarviota ja kysy myyjältä, kun se on umpeutunut. Lisää aiheesta oppaissa [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating) ja [paketin seuranta Kiinasta](guide:tracking-from-china) (englanniksi).

**`Delivered`, mutta mitään ei saapunut.** Vaihe voi olla osa GZYL:n suunnitelmaa eikä oikea skannaus. Ellei Swiss Post toimita pakettia, Peek kertoo tästä "Delivered"-tilan alla: "GZYL shows estimates rather than real scans. If you have any questions, contact the seller or GZYL." Kerro myyjälle, ettei paketti ole saapunut, ja kysy jakeluyhtiötä ja sen numeroa. Lisää oppaassa [toimitettu, mutta ei vastaanotettu](guide:delivered-not-received) (englanniksi).

**Ei tuloksia.** Tuntemattomalle numerolle GZYL:n seuranta näyttää yhden tuloksen, jossa numerosi on sarakkeessa 参考号 (viite) ja kaikki muut kentät ovat tyhjiä. Peek tulkitsee tämän niin, ettei numeroa löydy: se näyttää "Waiting for GZYL" ja kahden päivän kuluttua "Check the tracking number". Vertaa numeroa myyjän viestiin.

**Kadonnut tai palautettu.** Myyjä tilasi kuljetuksen GZYL:ltä, joten pyydä myyjältä tai kauppapaikalta hyvitystä tai uutta lähetystä. Katso [kadonneet paketit](guide:lost-parcel) ja [palautettu lähettäjälle](guide:returned-to-sender) (englanniksi).

## GZYL:n yhteystiedot ja asiakaspalvelu

GZYL:n kiinankielisen verkkosivuston yhteystietosivu (联系我们), luettu 10. marraskuuta 2026, listaa 24 tunnin palvelulinjan (全国24小时服务热线), WeChat-tilin ja jälkimarkkinoinnin QQ-tilin (售后QQ), mutta ei mitään vastaanottajille: nämä kanavat palvelevat GZYL:n asiakkaita eli myyjiä. Myyjä tilasi kuljetuksen ja on oikea taho kysyä tilauksestasi, ja kauppapaikka jos myyjä ei vastaa.

## GZYL-paketin seuranta Peekillä

[Peek](/) tunnistaa GZYL:n heti numerosta, joka alkaa `YL738`, jatkuu seitsemällä numerolla ja päättyy `YQ` ("Detected carrier"). Muut muotoa YL, kymmenen numeroa ja YQ olevat numerot ovat vain heikko osuma. Liitä omasi silti: Peek seuraa yli 5 500 kuljetusyhtiötä. Kun lisäät sen, Peek kysyy GZYL:n seurannasta ("Checking tracking services…") ja näyttää "GZYL has this parcel.", kun seuranta palauttaa numerolle tuloksen — jopa tyhjän rivin, jonka se näyttää tuntemattomalle numerolle. Muussa tapauksessa paina "Change" ja valitse GZYL kohdasta "Fits this number" (myös haku 广州云链 löytää sen), tai käytä "Change carrier" jo lisätyssä paketissa. Myös myyjän viitenumero toimii, mutta vasta kun valitset GZYL:n itse: paina "Change" (tai "Change carrier") ja hae GZYL. Peek näyttää silloin tilauksen oman numeron tekstillä "GZYL tracks this as". Peek poistaa kuitenkin väliviivat, joten väliviivoja sisältävää viitettä ei löydy: pyydä myyjältä YL…YQ-numero.

Peek lukee GZYL:n omaa seurantaa ja näyttää tilan, jokaisen vaiheen paikkoineen sekä kohdemaan, kun GZYL:n tieto antaa sen. Ajat luetaan Pekingin ajassa ja näytetään laitteesi aikavyöhykkeessä; osoitteessa peektracker.com sekä iPhone- ja Android-sovelluksissa historia päättyy tekstiin "Times are in your time zone:" ja aikavyöhykkeen nimeen. Peek jättää pois nimet, osoitteen, postinumerot, painon, maksut, allekirjoituksen ja toimitustodistuksen, joita tietueessa voi olla, eikä näytä arvioitua toimituspäivää: GZYL ei anna sellaista.

Peek pidättää jokaisen vaiheen, joka on kirjoitettu yli kaksitoista tuntia ennen sen näyttämää aikaa, jokaisen vaiheen, joka on kirjoitettu samalla sekunnilla yli puoli tuntia etukäteen kirjoitetun vaiheen kanssa (lukuun ottamatta tilauksen rekisteröintiä), sekä jokaisen Pekingin ajassa tarkistushetken jälkeiselle ajalle päivätyn vaiheen. Tilauksella, jolla on etukäteen kirjoitettuja vaiheita, se pidättää myös `Delivered`-rivin, vaikka se olisi kirjoitettu samana päivänä. Kun seurannan rajapinnassa ei ole vaiheita numerolle, Peek lukee sen sijaan GZYL:n seurantasivun; sivu ei kerro, milloin vaihe kirjoitettiin, joten sieltä Peek pidättää jokaisen `Delivered`-rivin. Peek toimii säilyttämiensä vaiheiden eikä tietueen yhteenvetotilan mukaan. Tilauksella, jonka kaikki vaiheet on pidätetty, ei ole Peekissä vielä seurantahistoriaa. Peek näyttää silloin "Waiting for GZYL" pyytämättä tarkistamaan numeroa: se laskee etukäteen kirjoitetut vaiheet merkiksi siitä, että tilaus on GZYL:llä, samoin kuin ilman skannausta listatun lähetyksen, ja jatkaa GZYL:n seurannan kysymistä. Peek siirtää syrjään myös seurantapalveluiden kopiot pidättämistään suunnitelmavaiheista, `Delivered` mukaan lukien, vaikka se säilyttäisi muita tilauksen vaiheita. Kun GZYL:n omaan seurantaan ei kuitenkaan saada yhteyttä, Peek kysyy seurantapalveluilta, ja niiden kopioissa voi olla GZYL:n etukäteen kirjoittamia vaiheita.

Swiss Postille siirtoa lukuun ottamatta Peek pysyy GZYL:ssä: jos myyjä antaa sinulle jakeluyhtiön numeron, lisää se omana pakettinaan. Kun sinulla on paketti auki tai toimituspäivänä ilmoitusten ollessa päällä, Peek tarkistaa jopa 10 minuutin välein ja jopa 2 minuutin välein päivänä, jona paketti näyttää "Out for delivery" (kello 6.00 paikallista aikaa alkaen tai aikaikkunan tapauksessa puoli tuntia ennen sen alkua), kunhan GZYL:n tai Swiss Postin oma seuranta vastaa, vaikkakaan mikään Peekin tuntema GZYL-vaihe ei anna kyseistä tilaa. Muulloin se tarkistaa tunnin välein. Seurantapalveluiden kautta tarkistus on tunnin välein, 3 tunnin välein hiljaisen päivän jälkeen ja jopa 15 minuutin välein toimituspäivänä samoin ehdoin. Kun Swiss Post on ottanut paketin haltuunsa, Peek noudattaa sen tahtia. Kahden päivän hiljaisuuden jälkeen (12 tunnin, kun paketti näyttää vielä "Label created" tai "Received by carrier") Peek tarkistaa tunnin välein ja seitsemän uutisettoman päivän jälkeen tilassa "Label created" 6 tunnin välein. Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Se voi ilmoittaa jokaisesta skannauksesta, vain tärkeistä vaiheista tai vain toimituksesta: "Important steps" kattaa GZYL:n kaksi tullivaihetta ja `Delivered`-tilan, ei lentoja eikä lajittelua. Peek ei voi ottaa yhteyttä GZYL:ään eikä myyjään puolestasi.

## Kysymyksiä GZYL-seurannasta

### Mikä on GZYL (广州云链)?

GZYL on 广州云链货运代理有限公司 (Guangzhou Yunlian), huolintayritys Guangzhoussa Kiinassa, jolla on kiinankielinen verkkosivusto osoitteessa yunlianhouyun.com. Sen rahtikirjanumerot käyttävät 14 merkin muotoa `YL`, kymmenen numeroa ja `YQ`.

### Onko jokainen YL…YQ-seurantanumero GZYL:n?

Ei automaattisesti. `YL`, kymmenen numeroa ja `YQ` on GZYL:n muoto — Peek tunnistaa GZYL:n heti `YL738…YQ`-numeroista ja tarkistaa muut `YL…YQ`-koodit GZYL:n seurannasta. Yhdeksän tai yksitoista numeroa ei vastaa GZYL:ää, ja `GZXH…YQ` kuuluu Xinghe Freightille.

### Miksi GZYL näyttää "Delivered", vaikka mitään ei saapunut?

GZYL kirjoittaa usein suuren osan paketin aikajanasta etukäteen ja lisää `Delivered`-rivin kiinteän aikataulun mukaan, ei paikallisen toimitusskannauksen perusteella. Peek pidättää ennustetut vaiheet ja kertoo, että GZYL näyttää arvioita eikä oikeita skannauksia — ilmoita myyjälle, ettei mitään saapunut, ja kysy jakeluyhtiötä.

### Kuka toimittaa GZYL-paketit maassani?

GZYL:n skannaukset eivät koskaan nimeä paikallista jakeluyhtiötä (vain Sveitsissä ja Liechtensteinissa Peek voi siirtää seurannan Swiss Postille). Tarkista sarake 渠道转单号 (siirtonumero) GZYL:n sivulta tai kysy myyjältä paikallinen kuljetusyhtiö ja sen seurantanumero.

### Miten otan yhteyttä GZYL:ään kadonneesta tai myöhästyneestä paketista?

Ota ensin yhteyttä myyjään tai kauppapaikkaan. Vaikka yunlianhouyun.com listaa kiinankielisen 24 tunnin palvelulinjan, WeChatin ja jälkimarkkinoinnin QQ:n yritysasiakkaille (myyjille), GZYL ei julkaise tukikanavaa vastaanottajille.

:::sources
- [广州云链货运代理有限公司 (GZYL): Home](http://yunlianhouyun.com/) – yhtiön nimi, kiinankielinen sivusto, pakettihaku (小包查询) GZYL:n seurannassa
- [广州云链货运代理有限公司 (GZYL): 联系我们 (contact)](http://yunlianhouyun.com/contact.html) – palvelulinja, WeChat ja jälkimarkkinoinnin QQ
- [Revenue: Union Handling Fee](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – 2 € EU-käsittelymaksu jokaisesta eri tuotelajista Irlannissa 1. marraskuuta 2026 alkaen arvosta riippumatta 3 € tullin lisäksi, kassalla tai ennen toimitusta
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – yhtiön ja muiden nimet, seuranta paljaalla osoitteella, YL…YQ-muodot, YL738 heti tunnistettuna ja muut heikkona osumana, Xinghe Freight GZYL:n seurannassa, haku numerolla tai viitteellä väliviivoineen, vaiheiden sanamuodot ja tilat, alustan kiinankielinen rivi, paikkakunnat sanamuotojen jälkeen, Pekingin aika, etukäteen kirjoitettu aikajana, vastaus tuntemattomalle numerolle, seurantasivun siirtonumero- ja seurantanumerosarakkeet, Swiss Post ainoana siirtona, mitä Peek näyttää, pidättää ja jättää pois
:::
