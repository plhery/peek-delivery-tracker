---
title: Meiteshun seuranta: AMTS-numerot, tapahtumat ja tuki
description: Seuraa Meiteshun Logisticsin (MTSCN / 美特顺) pakettia Shenzhenistä: AMTS…FS-numerot, etukäteen kirjatut tapahtumat, paikallinen jakelu ja tuki.
slug: meiteshun-paketin-seuranta
published: 2026-11-29
updated: 2026-11-29
---

Meiteshun Logistics (MTSCN, 深圳市美特顺物流有限公司) on Shenzhenissä Kiinassa toimiva rajat ylittävä huolintayritys, jonka rahtikirjanumerot muodostuvat kirjaimista `AMTS`, yhdeksästä numerosta ja lopusta `FS`. Liitä `AMTS…FS`-numerosi yllä olevaan kenttään seurataksesi tilaustasi ja suodattaaksesi etukäteen kirjoitetut vaiheet pois: Meiteshunin seuranta kirjaa paketin koko aikajanan — myös `Delivered`-merkinnän — heti tilausta luotaessa, joten pelkkä `Delivered`-rivi sen sivulla ei yksinään todista pakettisi saapuneen.

## Meiteshunin seurantanumero: miltä se näyttää

Meiteshunin rahtikirjanumerot ovat AMTS, yhdeksän numeroa ja FS. Keksityillä numeroilla:

| Numero | Mikä se on |
| --- | --- |
| `AMTS000000017FS` | AMTS, yhdeksän numeroa ja FS: Meiteshunin rahtikirjanumero. |
| `AMTS00000001FS` | Vain kahdeksan numeroa: ei Meiteshunin muoto. Tarkista, puuttuuko numero. |
| `RR482910576CN` | Kaksi kirjainta, yhdeksän numeroa ja CN: [China Post](carrier:china-post) -lähetyksen numero, ei Meiteshunin. |

Pienillä kirjaimilla ja välilyönneillä ei ole väliä, kun liität numeron Peekiin.

**Mistä numeron löytää.** Myyjä varaa kuljetuksen Meiteshunilta ja välittää numeron sinulle. Jos et löydä sitä, katso [miten löydät seurantanumerosi](guide:find-tracking-number).

**Kaupan viite.** Meiteshunin seuranta löytää tilauksen myös myyjän omalla viitteellä, kirjoitettuna täsmälleen annetussa muodossa yhdysmerkit mukaan lukien, ja näyttää sen jälkeen AMTS-numeron.

**Linkki numeroilla nimen sijaan.** Meiteshunin seuranta toimii pelkällä palvelimen numero-osoitteella salaamattomassa HTTP-yhteydessä ilman verkkotunnusta. Siihen johtavassa linkissä on tuo numero-osoite verkkosivun nimen paikalla, ja se sisältää kohdat `trackIndex.htm`, `documentCode=` sekä numerosi tai viitteesi: voit liittää linkin Peekiin sellaisenaan.

## Meiteshunin seurantatilojen selitykset

Jokainen Meiteshunin tilaus etenee saman käsikirjoituksen mukaan, ja suurin osa vaiheista on kirjoitettu etukäteen (katso alla). Sanamuodot siinä järjestyksessä kuin käsikirjoitus kulkee sekä mitä Peek näyttää kunkin ollessa viimeisin:

| Meiteshun sanoo | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `The package has been collected and is ready to be sent to the distribution center` | Ensimmäinen vaihe: Meiteshunin nouto Shenzhenissä. | "Received by carrier" |
| `item inbound in sorting center` | Lajittelukeskuksessa, paikkana `ShenZhen`. | "In transit" |
| `item outbound in sorting center` | Lähtee kyseisestä lajittelukeskuksesta. | "In transit" |
| `Arriving at the terminal` | Lentoaseman terminaalissa, paikkana `Hong Kong`. | "In transit" |
| `Leaving the terminal, the airline will take off` | Lento lähtee Hongkongista. | "In transit" |
| `Arriving at the destination country` | Laskeutunut maahasi, näytettynä kaksikirjaimisella maakoodilla (`US` Yhdysvalloille). | "In transit" |
| `Customs clearanceisin progress` | Tuontitullaus maassasi. Puuttuvat välilyönnit ovat Meiteshunin omia. | "At customs" |
| `Customs clearance completed` | Tullista läpi ja taas matkalla. | "In transit" |
| `Arriving at the mail processing center` | Käsittelykeskuksessa maassasi. | "In transit" |
| `Arrive at the sorting and distribution center` | Lähialueesi lajittelukeskuksessa, paikkakuntasi tai alueesi kanssa. | "In transit" |
| `package is on the way` | Vaihe ennen toimitusta. Se ei tarkoita, että paketti olisi vielä jakelussa. | "In transit" |
| `Delivered` | Käsikirjoituksen viimeinen vaihe (katso alla). | "Delivered", ellei Peek pidätä vaihetta (katso alla) |

Tilaukselle, jolla ei ole vielä vaiheita, alusta kirjoittaa pelkän merkinnän `货物电子信息已经收到`: "tavaroiden sähköiset tiedot on vastaanotettu". Myyjä on luonut tilauksen, mutta kukaan ei ole skannannut pakettia; Peek näyttää rivin kiinaksi tilassa "Label created".

Vaiheen paikka tulee alussa ennen pilkkua, ja maassasi oleviin vaiheisiin lisätään tekstin perään paikkakuntasi tai alueesi ja postinumero. Jokainen kellonaika on Pekingin ajassa myös oman maasi vaiheissa: kello 21.00 Meiteshunin seurannassa on iltapäivää Lontoossa ja aamua New Yorkissa.

**Etukäteen kirjoitetut vaiheet.** Meiteshun käyttää omaa seurantaa Hualei (华磊) -huolinta-alustalla, jota käyttävät muutkin kiinalaiset huolitsijat, kuten [Pengyou](carrier:pengyou). Meiteshunilla kaikki tilauksen vaiheet kirjataan jo tilausta luotaessa, jokainen sille suunnitellulla ajankohdalla, noudosta merkintään `Delivered` saakka. Ne ovat ennuste, eivät skannauksia paketistasi: ne kertovat, missä paketin oli määrä olla tiettynä päivänä. Meiteshunin tietoja kopioivat seurantapalvelut näyttävät samat vaiheet.

## Kuka toimittaa Meiteshunin paketit

Meiteshunin maassasi näkyvät vaiheet eivät nimeä paikallista kuljetusyritystä. Palvelun nimi sen tiedoissa on MTS全球小包, MTS global small parcel. Meiteshunin seurantasivulla numero sarakkeessa 渠道转单号 (siirtonumero) tai sarakkeessa 跟踪号码 (seurantanumero), kun se ei ole AMTS-numerosi, voi kuulua toimittavalle yhtiölle: lisää se Peekiin omana pakettinaan.

Peek ei löytänyt Meiteshunilta toimitusaikoja eikä sääntöjä toimitusyrityksistä, noutopisteistä tai säilytysajasta. Kysy myyjältä, mikä yhtiö toimittaa tilauksesi, ja pyydä sen numero: kyseisen yhtiön seuranta ja säännöt ratkaisevat. Jos sinulta pyydetään tuontimaksuja — joihin EU:ssa kuuluu nyt €2 käsittelymaksu tuotetyyppiä kohden paketin arvosta riippumatta (voimassa 1. marraskuuta 2026 alkaen) — katso [tulliin jääneet paketit](guide:customs).

## Meiteshunin paketti ei saavu tai seuranta on jumissa

**"Delivered", mutta mitään ei tullut.** Vaihe voi olla käsikirjoituksen ennuste eikä todellinen skannaus. Kerro myyjälle, ettei paketti ole saapunut, ja pyydä toimittavan yhtiön numero. Lisätietoa oppaassa [merkitty toimitetuksi, mutta ei saapunut](guide:delivered-not-received).

**Jokainen vaihe ajallaan, mutta paketti puuttuu.** Vaiheet kirjattiin tilausta luotaessa, joten ne näyttävät suunnitelman eivätkä paketin todellista sijaintia. Seuraa kaupan antamaa toimitusarviota ja ota yhteyttä myyjään sen ylityttyä.

**Jumissa Shenzhenissä Peekissä.** Jos Peek näyttää vain ensimmäiset vaiheet Shenzhenissä samalla kun myyjän seurantalinkki näyttää enemmän, Peekin skannauksista puuttuvat vaiheet on kirjoitettu etukäteen tai päivätty Peekin tarkistushetken jälkeiselle ajalle (katso alla). Etukäteen kirjoitettu vaihe ei koskaan kelpaa skannaukseksi: se ei muuta tilaa tai arvioitua päivää eikä lähetä ilmoitusta. Kunnes paketti on toimitettu tai palautettu, Peek aloittaa seurantahistorian tekstillä "Meiteshun Logistics’s site lists the whole route in advance, delivery included. Those steps aren’t real scans." ja luettelee pidätetyt vaiheet harmaana kohdassa "Show them", jokaisen kohdalla "Predicted for" ja sen päivä, kun päivä on vielä edessä, ja "Written in advance for", kun se on ohi. Jos jokin niistä on toimitus, jonka aika on tullut, eikä mikään skannaus kerro, että paketti on toimitettu tai palautettu, Peek lisää tilan alle: "Meiteshun Logistics’s site shows a delivery it wrote in advance, not a real scan. If nothing came, ask the seller." Katso Meiteshunin seurantasivulta maassasi toimittavan yhtiön nimi ja seurantanumero; jos niitä ei ole, kysy myyjältä. Lisää oppaissa [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating) ja [paketin seuranta Kiinasta](guide:tracking-from-china).

**Mitään ei löytynyt.** Numerolle, jota Meiteshunin seuranta ei tunne, se näyttää numeron viitteenä kaikkien muiden kenttien ollessa tyhjiä. Peek tulkitsee tämän vastauksen niin, ettei lähetystä löytynyt: se näyttää tilan "Waiting for Meiteshun Logistics" ja kahden päivän kuluttua tekstin "Check the tracking number". Tarkista numero myyjältä.

**Kadonnut, vaurioitunut tai palautettu.** Myyjä varasi paketin Meiteshunilta, joten pyydä myyjältä tai kauppapaikalta hyvitystä tai uutta pakettia. Katso [kadonneet paketit](guide:lost-parcel) ja [palautettu lähettäjälle](guide:returned-to-sender).

## Meiteshunin puhelinnumero ja asiakaspalvelu

Kaikessa tilaukseesi liittyvässä kysy ensin myyjältä, sillä se varasi paketin Meiteshunilta. Jos myyjä ei vastaa, käänny kauppapaikan puoleen. Jos kumpikaan ei auta, 17TRACKin Meiteshun-sivulla mainitaan sähköpostiosoite szmeiteshun@163.com, verkkosivusto mtswl.com.cn ja toimisto Shenzhenin Longgangin piirikunnassa, mutta ei puhelinnumeroa (luettu 10. marraskuuta 2026): mainitse viestissäsi AMTS-numerosi ja myyjän nimi.

## Seuraa Meiteshunin pakettia Peekissä

[Peek](/) tunnistaa Meiteshunin numeron sen muodosta: AMTS, yhdeksän numeroa ja FS, jota yksikään toinen luettelon kuljetusyhtiö ei käytä. Myös Meiteshunin seurantaan vievän linkin, jossa on `documentCode=` ja numero tai myyjän viite, voi liittää. Kun kyseessä on 22-merkkinen viite, joka alkaa merkeillä `N20` (päivämäärä, kellonaika ja seitsemän numeroa), Peek kysyy suoraan Meiteshunilta ja valitsee sen, jos Meiteshun tuntee viitteen. Muunlaisia myyjän viitteitä Peek ei tunnista muodosta: liitä viite silti, sillä Peek seuraa yli 5 500 kuljetusyhtiötä, paina sitten "Change" ja valitse Meiteshun Logistics (haku sanoilla 美特顺 tai MTSCN löytää sen myös), tai käytä painiketta "Change carrier" jo lisätylle paketille. Peek näyttää silloin myös tilauksen AMTS-numeron. Peek poistaa kuitenkin yhdysmerkit sekä kirjoitettuna että linkistä, joten etsi yhdysmerkkejä sisältävä viite Meiteshunin omasta seurannasta.

Peek lukee Meiteshunin omaa seurantaa ja näyttää tilan, jokaisen skannauksen paikkakuntineen sekä kohdemaan. Skannaukset näytetään sellaisina kuin Meiteshun ne kirjoittaa: `Customs clearanceisin progress` lasketaan tulliksi ja `package is on the way` kuljetuksessa olevaksi, ei jakelussa olevaksi. Peek säilyttää kaupunkisi maassasi kirjatuista vaiheista ja jättää postinumeron pois. Skannausajat luetaan Pekingin ajassa ja näytetään laitteesi aikavyöhykkeessä. Peek jättää pois nimet, osoitteen, painon, maksut, allekirjoituksen ja toimitustodistuksen, joita Meiteshunin merkintä voi sisältää, eikä näytä arvioitua toimituspäivää, koska Meiteshun ei anna sellaista.

Peek pidättää jokaisen vaiheen, joka on kirjoitettu yli kaksitoista tuntia ennen siihen merkittyä aikaa, sekä jokaisen vaiheen, joka on päivätty tarkistushetken jälkeiseksi Pekingin ajassa. Se noudattaa säilyttämiään vaiheita eikä merkinnän yhteenvetotilaa. Kun tilauksen koko käsikirjoitus on kirjoitettu sen luomishetkellä, Peek säilyttää vain sitä hetkeä edeltävät tai enintään kuusi tuntia sen jälkeiset vaiheet, joten tuolloin kirjoitettu `Delivered` pidätetään. Kun Peekin täytyy lukea sivu `trackIndex.htm`, koska seurannan haku ei palauta numerolle vaiheita, se pidättää jokaisen siellä olevan `Delivered`-merkinnän, sillä kyseinen sivu ei kerro, milloin vaihe on kirjoitettu. Tilauksella, jonka kaikki vaiheet pidätetään, ei ole vielä seurantahistoriaa Peekissä, ja se näyttää tilan "Waiting for Meiteshun Logistics" ilman pyyntöä tarkistaa numero: Peek katsoo etukäteen kirjoitetut vaiheet merkiksi siitä, että tilaus on Meiteshunilla, aivan kuten ilman skannausta listatun lähetyksenkin, ja jatkaa Meiteshunin seurannan kyselyä. Pidättipä Peek osan vaiheista tai kaikki, se sivuuttaa myös seurantapalvelujen kopiot kyseisistä vaiheista.

Peek seuraa pakettia Meiteshunin seurannassa. Meiteshunin tiedot eivät koskaan nimeä ulkomailla toimittavaa kuljetusyhtiötä, joten Peek ei tee luovutusta toiselle yhtiölle: lisää myyjältä saamasi toimittavan yhtiön numero omana pakettinaan.

Kun paketti on sinulla auki tai sen toimituspäivänä ilmoitusten ollessa päällä, Peek tarkistaa tiedot enintään 10 minuutin välein, ja enintään 2 minuutin välein sinä päivänä, jona paketti siirtyy jakeluun (paikallista aikaa klo 6 alkaen tai, jos kuljetusyhtiö antaa aikaikkunan, puoli tuntia ennen sen alkua), kun Meiteshunin oma seuranta vastaa — vaikkei mikään Peekin tuntema Meiteshunin vaihe annakaan tuota tilaa. Muulloin tarkistus tehdään tunnin välein. Seurantapalvelujen kautta väli on tunti, hiljaisen päivän jälkeen 3 tuntia ja jakelupäivänä enintään 15 minuuttia samalla ehdolla. Kahden hiljaisen päivän jälkeen (tai 12 tunnin jälkeen, kun paketti näyttää yhä tilaa "Label created" tai "Received by carrier") tarkistus tapahtuu tunnin välein, minkä koko käsikirjoitukseltaan luomishetkellä kirjoitettu tilaus saavuttaa pian, ja seitsemän uutisettoman päivän jälkeen tilassa "Label created" 6 tunnin välein. Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Peek voi ilmoittaa jokaisesta skannauksesta, vain tärkeistä vaiheista tai vaihtoehdolla "Delivery only", eikä se voi ottaa yhteyttä Meiteshuniin tai myyjään puolestasi.

## Usein kysyttyä Meiteshunin seurannasta

### Mikä on Meiteshun Logistics (MTSCN / 美特顺)?

Se on 深圳市美特顺物流有限公司 (Shenzhen Meiteshun Logistics), huolintayritys Shenzhenissä Kiinassa. Sen rahtikirjanumerot muodostuvat kirjaimista `AMTS`, yhdeksästä numerosta ja lopusta `FS`, ja sen tiedoissa näkyy palvelunimi MTS全球小包.

### Onko AMTS…FS-seurantanumero China Postin numero?

Ei. `AMTS`, yhdeksän numeroa ja `FS` on Meiteshunin muoto (kahdeksan numeroa tarkoittaa puuttuvaa numeroa). China Postin kansainväliset numerot muodostuvat kahdesta kirjaimesta, yhdeksästä numerosta ja lopusta `CN`.

### Miksi Meiteshun näyttää "Delivered", vaikka pakettini ei ole saapunut?

Meiteshunin Hualei-seuranta kirjaa koko suunnitellun aikajanan — toimitus mukaan luettuna — tilausta luotaessa. Peek pidättää nuo ennustetut vaiheet, jotta ne eivät laukaise vääriä ilmoituksia; kerro myyjälle, ettei paketti ole saapunut, ja pyydä paikallisen kuljetusyhtiön numero.

### Kuka toimittaa Meiteshunin (MTSCN) paketit maassani?

Meiteshunin vaiheet eivät koskaan nimeä paikallista jakeluyhtiötä. Tarkista Meiteshunin seurantasivulta sarakkeesta 渠道转单号 (siirtonumero) tai 跟踪号码, näkyykö siellä toinen seurantanumero, tai kysy myyjältä, mikä yhtiö hoitaa jakelun paikallisesti, ja lisää tuo numero Peekiin.

### Miten otan yhteyttä Meiteshun Logisticsiin kadonneesta paketista?

Aloita myyjästä (tai kauppapaikasta), koska myyjä varasi lähetyksen. Jos kumpikaan ei vastaa, 17TRACK ilmoittaa sähköpostiosoitteen szmeiteshun@163.com ja sivuston mtswl.com.cn (toimisto Shenzhenin Longgangissa, ei puhelinnumeroa); liitä mukaan `AMTS`-numerosi ja myyjän nimi.

:::sources
- [17TRACK: MTSCN tracking](https://www.17track.net/en/carriers/mtscn) – Meiteshunille listattu sähköpostiosoite, verkkosivusto ja Shenzhenin toimisto, ei puhelinnumeroa
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €2 unionin käsittelymaksu 1. marraskuuta 2026 alkaen
- [European Commission: Guidance on the 3 EUR customs duty and Union handling fee](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 etämyytyä tuotetyyppiä kohti arvosta riippumatta, lasketaan tulli-ilmoituksen riviä kohden (yksi tuotetyyppiä kohti) samoin kuin €3 tulli
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – yrityksen nimi, Hualei-alusta, AMTS-numeron muoto, seuranta ja sen linkit, haku viitteellä, käsikirjoitus ja sanamuodot, paikat ja Pekingin aika, etukäteen kirjoitetut vaiheet, vastaus tuntemattomalle numerolle, alustan kiinankielinen rivi, palvelunimi, ei jakeluyhtiötä vaiheissa, seurantasivun siirto- ja seurantanumerosarakkeet, mitä Peek näyttää, pidättää ja jättää pois
:::
