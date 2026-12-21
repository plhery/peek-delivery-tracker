---
title: GOFO Express seuranta: tilat, kuvat ja asiakaspalvelu
description: Seuraa GOFO Express -pakettia Yhdysvalloissa: seurantanumeron muoto, tilojen merkitys, epäonnistuneet toimitukset, toimituskuvat ja asiakaspalvelu.
slug: gofo-express-paketin-seuranta
published: 2026-11-29
updated: 2026-11-29
---

GOFO Express on yhdysvaltalainen pakettikuljetusyhtiö: se noutaa paketit lähettäjän varastolta ja kuljettaa ne keskustensa kautta alueesi jakelupisteeseen. Liitä numero yllä olevaan kenttään seurataksesi pakettiasi; myös GOFO:n omalla sivustolla on seuranta. Numero tulee tilauksesi lähettäneeltä kaupalta, yleensä toimitusviestissä tai tilaussivullasi. Etkö löydä sitä? Katso [miten löydät seurantanumeron](guide:find-tracking-number).

## GOFO-seurantanumero: miltä se näyttää

GOFO:n yhdysvaltalaiset numerot esiintyvät neljässä muodossa. Ne, jotka Peek yhdistää GOFO:on, keksityillä numeroilla:

| Muoto (keksitty) | Mikä se on |
| --- | --- |
| `GFUS12345678901234` | GFUS ja sen jälkeen 14 numeroa: GOFO:n yhdysvaltalainen rahtikirjanumero. Peek lukee heti GFUS:n jälkeen kirjoitetun O-kirjaimen nollaksi |
| `GF1234567890123` | GF ja 13 numeroa: vanhempi sarja, jota GOFO edelleen seuraa |
| `CR123456789012` | CR ja 12 numeroa: toinen vanhempi sarja |
| `MGP1234567890123` | MGP ja 13 numeroa: seurantanumero, joka joillakin paketeilla on GFUS-rahtikirjan rinnalla |

Joillakin paketeilla on sekä GFUS-rahtikirjanumero että CR-seurantanumero tai MGP-seurantanumero (MGP ja 13 numeroa), ja kumpi tahansa löytää saman paketin. DHgate-paketeissa, jotka GOFO toimittaa [DHLink](carrier:dhlink) -yhtiön puolesta, seurantanumero on DHLinkin oma `FC` ja 13 numeroa, ja GOFO:n seuranta löytää paketin myös sillä.

**Samankaltaiset numerot.** GOFO:lla on verkostoja muissa maissa, joista jokaisella on omat numeronsa: 14-numeroinen `GFCA`-numero kuuluu [GOFO Canada](carrier:gofo-ca) -verkostolle, `GFFR`- ja `CIFR`-numerot [GOFO France](carrier:gofo-fr) -verkostolle, `GFIT`- ja `CIIT`-numerot [GOFO Italy](carrier:gofo-it) -verkostolle, `GFES`- ja `CIES`-numerot GOFO Spainille sekä `GFNL`- ja `CINL`-numerot GOFO Netherlandsille. Peek tunnistaa ne heti ja seuraa niitä kyseisen maan verkostolla. `YT`-numero kuuluu [YunExpress](carrier:yunexpress) -yhtiölle silloinkin, kun GOFO hoitaa lopputoimituksen: GOFO:n Yhdysvaltain seuranta hyväksyy saman numeron, ja YunExpressin seuranta näyttää myös GOFO:n skannaukset.

## GOFO-seurantatilojen selitykset

GOFO:n skannaukset ovat englanniksi. Alla ovat tilat, jotka paketti voi kohdata suunnilleen järjestyksessä; kaikki paketit eivät käy läpi kaikkia:

| GOFO:n tila | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `Shipping Label Created` | Lähettäjä loi osoitekortin. GOFO:lla ei vielä ole pakettia. | "Label created" |
| `Pick Up Start` | GOFO on lähtenyt noutamaan pakettia lähettäjältä, mutta ei ole vielä saanut sitä. | "Label created" |
| `Pickup Exception, GOFO has not Received the Package from the Warehouse yet.` | GOFO ei ole vielä saanut pakettia lähettäjän varastolta. | "Label created" |
| `Pick Up Success` | GOFO nouti paketin lähettäjältä. | "Received by carrier" |
| `Arrived at GOFO Regional Origin Hub` | Paketti saapui GOFO:n ensimmäiseen keskukseen. | "Received by carrier" |
| `Arrived at Sorting Center` | Paketti saapui lajittelukeskukseen ennen alueellista keskusta. | "In transit" |
| `Arrived at GOFO Regional Hub` | Paketti saapui matkan varrella olevaan keskukseen. | "In transit" |
| `Processing at GOFO Facility` | Lajitellaan GOFO:n toimipaikassa. | "In transit" |
| `Departed GOFO Regional Hub` | Lähti kyseisestä keskuksesta. | "In transit" |
| `Loaded on Vehicle` | Lastattu ajoneuvoon seuraavaa etappia varten. | "In transit" |
| `In Transit to Next Facility` | Matkalla GOFO:n toimipaikkojen välillä. | "In transit" |
| `Arrived at GOFO Delivery Station` | Paikallisessa jakelupisteessä, joka palvelee aluettasi. GOFO kertoo toimituksen seuraavan yleensä 1–2 kalenteripäivän kuluessa. | "In transit" |
| `Departed GOFO Delivery Station` | Lähti jakelupisteestä. | "In transit" |
| `Out for Delivery` | Kuljettajan mukana jakelussa tänään. | "Out for delivery" |
| `Delivered` | Kuljettaja toimitti paketin. | "Delivered" |
| `Delivery Exception, Business Closed` | Kuljettaja ei voinut toimittaa, koska yritys oli suljettu. | "Delivery attempted" |
| `Incorrect/Insufficient Address, Additional Details Required for Delivery.` | Osoite on virheellinen tai puutteellinen, joskus kirjattu epäonnistunutta toimitusta seuraavana päivänä: paketti odottaa, kunnes joku lisää puuttuvat tiedot. | "Needs attention" |
| `Label Cancelled` | Osoitekortti on peruttu: tällä numerolla ei ole tulossa pakettia. | "Needs attention" |

GOFO:n toimitusskannaus voi lisätä tarkennuksen pilkun jälkeen, ja sen seurantasivulla näkyy myös arvioitu toimituspäivä.

## GOFO-toimitus: kuvat ja epäonnistuneet toimitukset

**Toimituskuvat.** Kun syötät tilauksessa käytetyn vastaanottajan nimen, GOFO:n seurantasivu näyttää toimitustodistuksen, useimmissa tapauksissa kuvan kanssa paikasta, johon paketti jätettiin. Peek jättää kuvat pois.

**Epäonnistunut toimitus.** `Delivery Exception` tarkoittaa, että kuljettaja yritti muttei voinut toimittaa. Syy seuraa pilkun jälkeen ja vaihtelee; `Business Closed` on yksi niistä. Peek näyttää paketin silloin tilassa "Delivery attempted" ja lainaa GOFO:n rivin otsikon "What GOFO Express says" alla. GOFO kertoo yrittävänsä yleensä uudelleen 24 tunnin kuluessa. Osoiteongelma, kuten puuttuva huoneiston numero — jonka GOFO:n seuranta voi näyttää muodossa `Incorrect/Insufficient Address…` (katso yllä oleva taulukko) — voi palauttaa paketin paikalliselle varastolle: ilmoita asiasta paketin lähettäneelle kaupalle. Et voi noutaa pakettia GOFO:lta itse.

## GOFO-paketti viivästyy, puuttuu tai sitä ei ole tilattu

**Ei liiku.** Jos näkyy vain `Shipping Label Created`, `Pick Up Start` tai `Pickup Exception…`, GOFO:lla ei vielä ole pakettia: kysy kaupalta, onko se lähetetty. Päivän kuluttua tästä Peek kertoo, ettei lähettäjä ole vielä luovuttanut pakettia. Jos neljä päivää kuluu ilman uutta skannausta ennen kuin paketti on jakelussa, Peek näyttää ilmoituksen, jossa on linkki "Get help from GOFO Express" GOFO:n asiakaspalvelusivulle. Lisätietoa oppaassa [kun seuranta ei päivity](guide:tracking-not-updating).

**Oikeutesi, kun tilaus myöhästyy.** FTC:n säännön (Mail, Internet, or Telephone Order Merchandise Rule) mukaan myyjän on lähetettävä tilaus ilmoittamassaan ajassa tai 30 päivän kuluessa tilauksesta, jos aikaa ei ole ilmoitettu. Jos lähetys viivästyy, myyjän on ilmoitettava sinulle ja annettava sinun valita viivästyksen hyväksymisen ja täyden hyvityksen tuovan peruutuksen välillä. Jos myyjä ei lähetä tilausta, se on velvollinen maksamaan täyden rahapalautuksen, ei pelkkää lahjakorttia tai kaupan hyvityssaldoa. FTC:n ensimmäinen askel: ota yhteyttä myyjään.

**Merkitty toimitetuksi, mutta ei saapunut.** Tarkista toimituskuva GOFO:n seurantasivulta, katso postilaatikkosi ympäristö ja kysy naapureilta tai rakennuksen vastaanotosta. Ilmoita sen jälkeen GOFO:lle, kerro kaupalle ja katso [merkitty toimitetuksi, mutta ei saapunut](guide:delivered-not-received). Jos et koskaan saanut tilausta eikä yritys peruuta veloitusta, FTC kehottaa riitauttamaan veloituksen kortinmyöntäjälläsi. Luottokortilla reklamointi on tehtävä kirjallisesti 60 päivän kuluessa siitä, kun ensimmäinen veloituksen sisältävä tiliote lähetettiin sinulle.

**Sinulle lähetetty paketti, jota et tilannut.** Yhdysvaltain lain mukaan sinun ei tarvitse maksaa tilaamattomista tavaroista eikä lähettää niitä takaisin: FTC:n mukaan voit pitää ne ilmaisena lahjana.

**Kadonnut.** Ota yhteyttä kauppaan: GOFO kertoo, että lähettäjä voi avata selvityspyynnön GOFO:lle puolestasi. Pyydä kaupalta myös hyvitystä tai uutta lähetystä; lisätietoa oppaassa [kadonnut paketti](guide:lost-parcel).

**Palautettu.** GOFO palauttaa kuljetuksessa vaurioituneen paketin tai paketin, jonka osoite on virheellinen, puutteellinen tai sellainen, jonne se ei toimita, kuten sotilasosoite. Kun paketti on jo paluumatkalla, sitä ei voi pysäyttää: pyydä kaupalta uutta lähetystä. Lisätietoa oppaassa [palautettu lähettäjälle](guide:returned-to-sender).

## GOFO Expressin asiakaspalvelu

Kaikessa itse tilaukseen liittyvässä aloita paketin lähettäneestä kaupasta. Toimituksen osalta GOFO:n asiakaspalvelusivulla — samalla, jonka Peekin linkki "Get help from GOFO Express" avaa — oli 4. marraskuuta 2026 seuraavat tiedot (ajat Yhdysvaltain itärannikon aikaa, Eastern Time):

- **Puhelin, vastaanottajien linja:** +1 (949) 688-6032, klo 9–21 maanantaista perjantaihin, klo 11–19 lauantaisin ja sunnuntaisin.
- **WhatsApp:** +1 (787) 469-5811, klo 9–21 maanantaista perjantaihin, klo 11–20 lauantaisin ja sunnuntaisin.
- **Sähköposti:** cs@mail.gofo.com, tai kyselylomake ja chat samalla sivulla. Lomake kysyy rahtikirjanumeroa, joten pidä GOFO-numerosi käsillä.

## GOFO Express -pakettien seuranta Peekissä

[Peek](/) tunnistaa GOFO Expressin heti `GFUS`-numerosta ("Detected carrier"). Kun kyseessä on `GF`-, `CR`- tai `MGP`-numero, Peek kysyy GOFO:lta, onko paketti sillä, ja nimeää GOFO Expressin sen löytyessä. Numeron välilyönneillä ei ole väliä. Kunnes GOFO tuntee numeron, Peek jatkaa tarkistamista; GOFO Expressille kirjattu paketti (`GFUS`-numero tai paketti, jolle olet valinnut GOFO:n) näyttää sillä välin tilan "Waiting for GOFO Express". Jos GOFO ei kahden päivän kuluttuakaan tunne tällaisen paketin numeroa eikä mikään muu palvelu ole vastannut siihen, Peek kertoo siitä ja lisää, että voi kestää päiviä, ennen kuin ulkomailta tuleva paketti näkyy seurannassa. Peek-tilillä numero tarkistetaan sen jälkeen uudelleen vain 3 ja 7 päivän kuluttua lisäämisestä eikä enää 14 päivän jälkeen, ellei pakettia päivitetä manuaalisesti tai sen linkkiä avata. AliExpress / Cainiao seuraa osaa AliExpress-paketeista GOFO:n `GFUS`-numerolla: kun GOFO on näyttänyt pelkkää osoitekorttia kaksi päivää, Peek kysyy myös Cainiaolta matkasta ennen GOFO:a. Voit myös valita GOFO Expressin painikkeella "Change" tai liittää yhdysvaltalaisen GOFO-seurantalinkin, jossa on `searchID=` ja numero.

Kun pidät paketin auki tai sen toimituspäivänä ilmoitusten ollessa päällä, Peek lukee GOFO:n Yhdysvaltain seurantaa enintään 30 minuutin välein, myös jakelun aikana; muulloin tunnin välein. Se odottaa tunnin epäonnistuneen tarkistuksen jälkeen, ja käsin tehty päivitys odottaa saman verran. Kahden päivän kuluttua ilman uusia tietoja (12 tunnin kuluttua, kun paketti näyttää yhä tilaa "Label created" tai "Received by carrier") Peek tarkistaa tunnin välein ja seitsemän uutisettoman päivän jälkeen tilassa "Label created" 6 tunnin välein. Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Se näyttää tilan, jokaisen skannauksen GOFO:n antamine kaupunkeineen ja osavaltioineen, nämä paikat kartalla, kunkin skannauksen tarkan ajan, toimitusajan ja määränpään. Peek poistaa GOFO:n tukirivin jokaisesta skannauksesta ja näyttää jokaisen skannauksen sellaisena kuin GOFO sen kirjoittaa, toimituksessa myös pilkun jälkeisen tarkennuksen. Peek näyttää GOFO:n arvioidun toimituspäivän siihen asti, kunnes paketti on jakelussa, toimitettu tai palautettu, ja jättää pois toimituskuvat, koordinaatit ja painon — avaa siis GOFO:n sivu kuvia varten. Peek voi ilmoittaa sinulle jokaisesta skannauksesta, vain tärkeistä vaiheista tai vain toimituspäivänä. Se ei voi ottaa yhteyttä GOFO:on tai kauppaan puolestasi.

## Usein kysyttyä GOFO-seurannasta

### Onko GOFO Express luotettava?

Kyllä. GOFO Express on yhdysvaltalainen pakettikuljetusyhtiö, jolla on oma seuranta pakettien kululle lähettäjän varastolta GOFO:n keskusten kautta jakelupisteisiin. GOFO kertoo Yhdysvaltain verkostonsa kattavan yli 12 000 postinumeroaluetta (ZIP code) ja tavoittavan 75% väestöstä. GOFO:lla on verkostot myös Kanadassa, Ranskassa, Italiassa, Espanjassa ja Alankomaissa, jokaisella omat numeronsa.

### Mitä Shipping Label Created tarkoittaa GOFO:lla?

Lähettäjä on luonut osoitekortin, eikä GOFO:lla vielä ole pakettia. Sen jälkeen tulevat `Pick Up Start`, kun GOFO lähtee noutamaan sitä, ja `Pick Up Success`, kun paketti on sen hallussa.

### Miksi GOFO-seurantanumeroni ei toimi?

Tarkista, että kyseessä on yhdysvaltalainen GOFO-numero: GFUS, GF, CR tai MGP. `GFCA`-, `GFFR`-, `GFIT`-, `GFES`- ja `GFNL`-numerot kuuluvat GOFO:n muiden maiden verkostoihin ja `YT`-numerot YunExpressille. GOFO:n toimittaman DHgate-paketin voi hakea GOFO:n seurannasta myös DHLinkin `FC`-numerolla. Jos kauppa antoi numeron vasta äskettäin, GOFO ei ehkä vielä tunne sitä: Peek jatkaa tarkistamista. Jos GOFO ei tunne sitä vielä kahden päivän kuluttuakaan ja paketti on kirjattu GOFO Expressille, Peek pyytää sinua tarkistamaan numeron, valitsemaan toisen kuljetusyhtiön tai poistamaan paketin. Jos tilana näkyy `Label Cancelled`, tällä numerolla ei tule mitään, joten pyydä kaupalta oikea numero.

### Miksi AliExpress-tilauksellani on GOFO-numero?

AliExpress-tilauksia seuraava Cainiao seuraa osaa niistä GOFO:n GFUS-numerolla, kun GOFO toimittaa ne Yhdysvalloissa. GFUS-numerolle Peek kysyy GOFO:lta, ja lisäksi Cainiaolta niin kauan kuin GOFO näyttää vain osoitekortin. Lisätietoa oppaassa [AliExpress-tilaukset](guide:aliexpress-orders).

:::sources
- [GOFO: Customer Service](https://www.gofo.com/us/customer-service) – puhelin, WhatsApp, sähköposti ja aukioloajat, lomake ja chat, ei itsepalvelunoutoa; UKK: toimitustodistus, uusintatoimitus, osoiteongelmat, 1–2 päivää jakelupisteeltä, lähettäjän selvityspyyntö, palautukset
- [GOFO: Home](https://www.gofo.com/us/) – yli 12 000 ZIP-koodia, 75% väestöstä
- [FTC: What To Do if You're Billed for Things You Never Got, or You Get Unordered Products](https://consumer.ftc.gov/articles/what-do-if-youre-billed-things-you-never-got-or-you-get-unordered-products) – lähetysmääräajat, viivästykset ja hyvitykset, korttireklamaatiot, tilaamattomat tavarat
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – GOFO:n numeromuodot ja verkostot muissa maissa, GFUS-, CR- ja MGP-numerot, DHLinkin FC-numerot, YunExpress-numerot, GOFO:n seuranta ja tukisivu, skannausten sanamuodot, niiden merkitys ja mitä Peek näyttää kunkin kohdalla, mitä GOFO:n sivu näyttää ja mitä Peek lukee, Cainiao
:::
