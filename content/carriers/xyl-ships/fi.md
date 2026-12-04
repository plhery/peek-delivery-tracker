---
title: XYL-Ships seuranta: NUDE- ja XLWL-numerot sekä tilat
description: Seuraa XYL-Ships (FXYL) -pakettia Kiinasta: NUDE- ja XLWL-seurantanumerot, kuljetus- ja toimitustilat, hiljaiset katkot ja kehen ottaa yhteyttä.
slug: xyl-ships-paketin-seuranta
published: 2026-12-01
updated: 2026-12-01
---

XYL-Ships (XYL-ships International Logistics, tunnetaan myös nimellä FXYL) on kiinalainen rajat ylittävän logistiikan tarjoaja, jolla on Kiinan siviili-ilmailuhallinnon (CAAC) ja IATA:n tunnustamat lentorahdin myyntiagentin pätevyydet. Kaupallisen lento-, meri-, rautatie- ja maantierahdin ohella se kuljettaa rajat ylittäviä yksittäisiä verkkokaupan pikkupaketteja Kiinasta kansainvälisiin kohteisiin ja luovuttaa ne paikallisille posti- tai kuriirikumppaneille lopullista toimitusta varten. Voit hakea pakettia [xylships.com](https://xylships.com/)-sivuston "Track Order" -valinnalla tai liittämällä seurantanumerosi yllä olevaan kenttään.

## XYL-Ships-seurantanumerot: NUDE- ja XLWL-muodot

Tarkista seurantanumero verkkokaupan lähetysvahvistuksesta tai tilaushistoriasivultasi. XYL-Ships-pikkupaketeissa on yleensä 16- tai 17-merkkinen kirjain- ja numerokoodi, joka alkaa tunnuksella `NUDE`, `XLWL` tai `FXLP` ja päättyy tunnukseen `EX`, `EXP` tai `DH`:

| Muoto (keksitty) | Mikä se on |
| --- | --- |
| `NUDE4829173640EX` | `NUDE`, 10 numeroa ja `EX`. |
| `XLWL4829173640EX` | `XLWL`, 10 numeroa ja `EX`. |
| `XLWL4829173640EXP` | `XLWL`, 10 numeroa ja `EXP`. |
| `FXLP4829173640DH` | `FXLP`, 10 numeroa ja `DH`. |

Koska nämä koodit ovat ominaisia XYL-Shipsille, ne eivät mene päällekkäin kansallisten postiviivakoodien kanssa. Jos kauppa antoi sinulle sen sijaan postin kansainvälisen S10-koodin (kaksi kirjainta, yhdeksän numeroa ja kaksi maakirjainta, kuten `CN`) tai kuriirikohtaisen koodin, tarkista [seurantanumeromuodot](guide:tracking-number-formats) nähdäksesi, mille kuljetusyhtiölle se kuuluu.

## Mitä XYL-Ships-seurantatilat tarkoittavat

XYL-Ships julkaisee seurantatapahtumansa englanniksi seuraten pakettia lähtölajittelusta Kiinasta runkokuljetuksen kautta kohdemaan paikalliselle jakelukumppanille:

| XYL-Ships sanoo | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `Shipment inbound in sorting center` | XYL-Ships vastaanotti ja skannasi paketin lähtölajittelukeskuksessaan. | "In transit" |
| `Departed from sorting center`, `Arrived at sorting warehouse`, `Leaving warehouse` | Liikkuu lähtömaan lajitteluvarastojen läpi ennen luovutusta runkokuljetukseen. | "In transit" |
| `Hand over to transportation company`, `Departed from origin transportation center`, `Arrived at destination transportation center` | Luovutettu kansainväliselle runkokuljetusyhtiölle, lähtenyt Kiinasta ja saapunut kohdemaan vastaanottokeskukseen. | "In transit" |
| `Package in transit. Flight containing package has departed.`, `Package in transit. Flight containing package has arrived.` | Pakettia kuljettava lento on lähtenyt ja sen jälkeen laskeutunut, ennen tullausta. | "In transit" |
| `Arrival at the entry customs checkpoint`, `Initiated customs clearance at destination country.` | Kohdemaan rajatullissa; tuontitullaus on käynnissä. | "At customs" |
| `Detained by customs officials`, `The package is currently under inspection at locally ,awaiting release` | Tulli pitää pakettia hallussaan tai tarkastaa sitä eikä ole vielä vapauttanut sitä (ensimmäinen rivi toistuu joka päivä, kun paketti on pidätettynä). | "At customs" |
| `Customs clearance delayed: … in duties pending payment` | Tulli pitää pakettia, kunnes rivillä mainitut tullimaksut (summa ja sen valuutta) on maksettu. | "At customs" |
| `Arriving at the local sorting warehouse` | Kohdemaan lajitteluvarastossa tuontitullauksen jälkeen. | "In transit" |
| `Released and the package is being transferred`, `Package is being transferred locally` | Vapautettu kohdemaahan ja siirtymässä paikalliseen kotimaan kuljetukseen. | "In transit" |
| `Transfer again, send to the transportation partner department`, `Arrival at transportation partner department, waiting for processing`, `Leaving transportation partner department, sent to the transit hub` | Siirretty paikallisen toimituskumppanin käsittelyosastolle ja lähetetty kohti sen kuljetussolmua. | "In transit" |
| `Arriving at the transit hub, waiting for distribution`, `Leave the transit hub, transport to the destination city`, `Arriving at the destination city, about to distribute to the post office` | Lajiteltu alueellisessa kuljetussolmussa ja kuljetettu kohdekaupunkiisi paikallista luovutusta varten. | "In transit" |
| `The courier has received this parcel for delivery and will set a delivery time shortly` | Paikallinen jakelukuriiri on saanut paketin, mutta jakelukierros ei ole vielä alkanut. | "In transit" |
| `Parcel currently being delivered` | Paikallisen kuriirin jakelukierroksella tänään. | "Out for delivery" |
| `Delivered` | Kirjattu toimitetuksi määränpäähäsi. | "Delivered" |

Huomaa kaksi matkan loppupuolella näkyvää riviä, jotka on helppo tulkita väärin. `Arriving at the destination city, about to distribute to the post office` tarkoittaa, että paketti luovutetaan paikalliseen posti- tai kumppaniverkostoon, ei sitä, että se odottaisi sinua noudettavaksi postitoimiston tiskillä. Vastaavasti `The courier has received this parcel for delivery and will set a delivery time shortly` pysyy yhä tilassa "In transit", koska jakelukierros ei ole vielä alkanut — odota tekstiä `Parcel currently being delivered`, jotta voit odottaa pakettia saapuvaksi sinä päivänä.

## Miten XYL-Ships-yhtiön rajat ylittävä toimitus toimii

Sivustolla [xylships.com](https://xylships.com/) XYL-Ships esittelee kaupallisen lentorahdin (mukaan lukien kotimaisen 6 tunnin ja 12 tunnin pikarahtipalvelun sekä FBA ovelta ovelle -yhdistelyn), merikonttiyhdistelyn, rautatie- ja maantiekuljetukset sekä rajat ylittävien yksittäisten verkkokaupan pikkupakettien käsittelyn — ja mainitsee yksittäisten pikkupakettien asiakastapauksen, jossa 99% toimitettiin 20 päivässä.

**Paikallinen loppujakelu.** Kuten XYL-Ships-yhtiön omat seurantarivit osoittavat, paketti siirretään kohdemaahan saavuttuaan paikalliselle kuljetuskumppanille tai postilaitokselle lopullista toimitusta varten.

**Toimitusehdot ja puuttuvat tiedot.** `xylships.com` ei julkaise vastaanottajan toimitusyritysten määrää, pakettiautomaattisääntöjä, säilytysaikoja, kuljetusaikatakuita eikä korvausvaatimusten määräaikoja. Kun paketti saapuu maahasi, todelliset jakelukäytännöt (jättäminen naapurille, turvalliseen paikkaan tai noutoilmoituksen säilytyspäivät) riippuvat siitä paikallisesta posti- tai kuriirikumppanista, joka hoitaa toimituksen loppuun.

**Tuontitullit ja tullaus.** Koska XYL-Ships-lähetykset tulevat Kiinasta, EU:hun, Iso-Britanniaan, Yhdysvaltoihin tai muille alueille saapuvat paketit kuuluvat maasi tuonnin arvonlisävero- ja tullisääntöjen piiriin. EU:hun saapuvissa lähetyksissä muista, että enintään €150 arvoisista paketeista peritään €3 tulli tavaralajia kohden ja lisäksi €2 EU-käsittelymaksu tavaralajia kohden arvosta riippumatta. Katso [tulliin jääneet paketit](guide:customs), miten kohdemaan tullitarkastukset vaikuttavat toimitukseen.

## XYL-Ships-paketti jumissa, hiljaa tai kateissa

Kun olet ostanut tuotteen verkkokaupasta XYL-Ships-toimituksella, myyjä on sopimuskumppanisi ja ensisijainen yhteyshenkilö viivästysten, hyvitysten tai korvaavien tilausten osalta.

**Pitkä tauko kuljetuksen aikana.** Usean päivän tauot ovat tavallisia merkintöjen `Departed from origin transportation center` ja `Arrived at destination transportation center` välillä, kun paketit odottavat lentoja, tullausta ja kohdemaan saapumisskannauksia. Katso [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating).

**Ei paikallista seurantanumeroa Peekissä.** Peek seuraa pakettia paikallisen kumppanin kautta `NUDE`- tai `XLWL`-numerollasi eikä näytä erillistä paikallista viitettä. Jos toimitus epäonnistuu ja tarvitset paikallisen kumppanin nimen tai numeron, kysy myyjältä.

**Merkitty `Delivered`, mutta ei löydy mistään.** Tarkista ensin postilaatikko, kuisti, rakennuksen vastaanotto ja naapurit. Jos pakettia ei vieläkään löydy, ilmoita siitä myyjälle välittömästi ja pyydä toimitustodistus. Katso [toimitettu mutta ei vastaanotettu](guide:delivered-not-received).

**Vaurioitunut, kadonnut tai palautettu.** Säilytä kuvat vaurioituneesta pakkauksesta ja ota heti yhteyttä kauppaan tai avaa maksupalvelun tai markkinapaikan ostajansuojakiista ennen tilausaikasi päättymistä. Katso [vaurioitunut paketti](guide:damaged-parcel), [kadonnut paketti](guide:lost-parcel) ja [palautettu lähettäjälle](guide:returned-to-sender).

## Yhteydenotto XYL-Shipsiin (ja miksi kysyä ensin myyjältä)

`xylships.com` on yritysten huolintasivusto, jolla on vain vähän tietoja kuluttajatuesta:

- **Sähköposti:** `fzxyl9527@163.com` (ainoa yhteystieto, joka on listattu sivuston [xylships.com](https://xylships.com/) alatunnisteessa).
- **Puhelin, katuosoite ja reklamaatioportaali:** ei julkaistu sivustolla `xylships.com`.

Koska XYL-Ships toimii yrityslähettäjien eikä yksittäisten vähittäisasiakkaiden kanssa, ota puuttuvissa paketeissa, osoitevirheissä tai hyvityksissä ensin yhteyttä verkkokauppaan tai markkinapaikkaan — kauppiaalla on suora pääsy rahtitiliinsä ja ostajansuojaprosesseihin.

> Suhtaudu epäillen odottamattomiin tekstiviesteihin tai sähköposteihin, joissa sinua pyydetään napsauttamaan maksulinkkiä XYL-Ships-paketin "avaamiseksi" tai "uudelleen ajoittamiseksi". Vahvista kaikki aidot tullimaksut suoraan maasi postilaitokselta tai tulliviranomaiselta, älä koskaan vahvistamattoman tekstiviestin kautta. Katso [toimitushuijausviestit](guide:delivery-scam-texts).

## Seuraa XYL-Ships-pakettia Peekillä

[Peek](/) tunnistaa `NUDE`- (`NUDE` + 10 numeroa + `EX`), `XLWL`- (`XLWL` + 10 numeroa + `EX` tai `EXP`) ja `FXLP`- (`FXLP` + 10 numeroa + `DH`) seurantanumerot automaattisesti ja suurella varmuudella XYL-Ships-lähetyksiksi. Koska XYL-Ships ei käytä kuljetusyhtiökohtaisia seurantaosoitteita Peekissä, liitä itse seurantanumero linkin sijaan; jos sinun tarvitsee koskaan valita kuljetusyhtiö käsin, napauta lisätessäsi "Change" tai pakettinäkymässä "Change carrier" ja valitse XYL-Ships (haku sanalla "FXYL" löytää sen myös).

Peek lukee XYL-Ships-yhtiön JSON-seurantasyötettä suoraan ja näyttää vaiheen ("In transit", "At customs", "Out for delivery" tai "Delivered"), XYL-Ships-yhtiön englanninkieliset skannauskuvaukset, skannauspaikan kun syöte sisältää sellaisen, sekä aikaleimat nimenomaisilla aikavyöhykepoikkeamilla (näytetään laitteesi aikavyöhykkeessä). Peek jättää pois lähettäjän osoitekentät sekä sisäiset asiakasviitteet. Se ei näytä odotettua päivämäärää, painoa, paikallisen kuljetusyhtiön numeroa eikä toimituskuvaa. Kun paketti on vielä matkalla, oman karttasi reitti voi päättyä vastaanottajan kaupunkiin; jaetut linkit eivät näytä kaupunkia.

Kun sinulla on paketti auki Peekissä tai sen toimituspäivänä ilmoitusten ollessa päällä, Peek tarkistaa tilan enintään 10 minuutin välein; päivänä, jona XYL-Ships näyttää tekstin `Parcel currently being delivered`, 2 minuutin välein kello 6.00 alkaen XYL-Ships-yhtiön uusimman skannauksen kellon mukaan, kunhan XYL-Ships-yhtiön oma seuranta vastaa. Muulloin Peek tarkistaa tunnin välein. Kun tilana on ollut 12 tunnin ajan pelkästään "Label created" tai "Received by carrier", tai kahden päivän ajan ilman uusia tietoja, se tarkistaa tunnin välein, ja seitsemän päivän jälkeen tilassa "Label created" 6 tunnin välein. Kun XYL-Ships-yhtiön seuranta ei vastaa ja Peek seuraa pakettia yksinomaan seurantapalveluiden kautta, se tarkistaa tunnin välein, 3 tunnin välein hiljaisen päivän jälkeen ja enintään 15 minuutin välein päivänä, jona paketti on jakelussa, kun se on auki tai ilmoitukset ovat päällä. Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa.

Kun uusin skannaus on neljä päivää vanha ja paketti on yhä tilassa "Label created", "Received by carrier" tai "In transit", Peek merkitsee sen kyseisen skannauksen päivällä, kuten "No tracking update since Mon 12 Oct". Paketin sivulla lukee silloin "Parcels often go quiet on long flights, at customs or over a weekend.". Kolmen viikon kuluttua ilman uutta skannausta sivulla lukee "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.". Lähetys, joka on yhä tilassa "Label created", ei saa kumpaakaan ilmoitusta: Peek sanoo silloin "The sender hasn’t handed it to XYL-Ships yet."

Voit valita ilmoitusasetuksiksi "Every scan", "Important steps" tai "Delivery only". Peek seuraa vain tapahtumia eikä voi nimetä paikallista kuljetusyhtiötä tai ottaa yhteyttä XYL-Shipsiin puolestasi.

## Kysymyksiä XYL-Ships-seurannasta

### Mikä on XYL-Ships (FXYL)?

XYL-Ships International Logistics on kiinalainen huolitsija ja rajat ylittävä verkkokauppakuljettaja, jolla on CAAC:n ja IATA:n lentoagenttipätevyydet. Kauppiaat käyttävät sitä pikkupakettien kuljettamiseen Kiinasta ennen luovutusta maasi paikallisille kuljetusyhtiöille.

### Mitä `NUDE...EX`- ja `XLWL...EX`-seurantanumerot tarkoittavat?

Molemmat etuliitteet ovat XYL-Ships-seurantamuotoja: `NUDE` tai `XLWL`, jota seuraa 10 numeroa ja `EX` (tai `EXP` joissakin `XLWL`-paketeissa). Liitä koko koodi Peekiin tai Track Order -kenttään osoitteessa [xylships.com](https://xylships.com/).

### Miksi XYL-Ships-seurannassani lukee `about to distribute to the post office`?

Se tarkoittaa, että paketti on saapunut kohdekaupunkiisi ja sitä luovutetaan paikalliselle posti- tai toimituskumppanille loppujakelua varten. Odota merkintää `Parcel currently being delivered` ennen kuin odotat toimitusta sille päivälle.

### Kuka toimittaa XYL-Ships-paketit maassani?

XYL-Ships siirtää paketit paikalliselle kuljetuskumppanille tai postilaitokselle kohdemaan vastaanoton jälkeen, eivätkä sen seurantarivit nimeä kyseistä paikallista kuljetusyhtiötä; Peek ei näytä toista seurantanumeroa. Jos toimitus epäonnistuu, kysy paikallisen kuljetusyhtiön tiedot myyjältä.

:::sources
- [XYL-Ships International Logistics](https://xylships.com/) – CAAC- ja IATA-pätevyydet lentorahdin myyntiagenttina, lento-, meri-, rautatie-, maantie- ja rajat ylittävien yksittäisten pikkupakettien palvelut, Track Order -haku ja sähköposti `fzxyl9527@163.com`
- [Universal Parcel Scraper: xyl-ships](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/xyl-ships) – `NUDE`-, `XLWL`- ja `FXLP`-muotojen tunnistus, FXYL-alias, JSON-seurannan integraatio, englanninkielisten tilojen vastaavuudet, pois jätetyt kentät ja päivitysväli
:::
