---
title: GlobalPost paketin seuranta: GP-numerot ja jakelu
description: Seuraa GlobalPost-pakettia (GP…US/GB tai SDC): miksi Economy pysähtyy tullin jälkeen, paikalliset jakelukumppanit, toimitusajat, kadonneet paketit ja tuki.
slug: globalpost-paketin-seuranta
published: 2026-12-05
updated: 2026-12-05
---

Seuraa GlobalPost-pakettia (osa Auctanea, jota ShipStation- ja Stamps.com-myyjät käyttävät) liittämällä sen `GP`-numero (`GP`, neljä palvelukirjainta, kymmenen numeroa ja `US` tai `GB` — tai vanhempi `SDC` + 15-numeroinen osoitekortti) yllä olevaan kenttään tai sivulle goglobalpost.com/tracking. GlobalPost käsittelee paketit lähetyskeskuksissaan ja luovuttaa loppujakelun paikalliselle postille tai kuriirille (näkyy seurannassa kohdassa "Final Mile Tracking By"); GlobalPost Economy -palvelussa seuranta päättyy yleensä tuontitullauksen jälkeen. Jos paketti ei ole saapunut 30 päivän kuluessa lähettämisestä, ota ensin yhteyttä myyjään.

## GlobalPost-seurantanumero: miltä se näyttää

Peek tunnistaa GlobalPostin nykyiset numerot niiden muodosta: GP, neljä palvelun kirjainta, kymmenen numeroa sekä US tai GB sen maan mukaan, josta paketti lähetettiin. Keksityillä kirjaimilla ja numeroilla:

| Numero (keksitty) | Mikä se on |
| --- | --- |
| `GPECON4829105736US` | GP, neljä kirjainta, kymmenen numeroa ja US: Yhdysvalloista lähetetty GlobalPost-paketti. |
| `GPSTND4829105736GB` | Sama, mutta päättyy kirjaimiin GB: lähetetty Isosta-Britanniasta. |
| `SDC482910573649182` | SDC ja 15 numeroa: vanhempi GlobalPost-osoitekortti. Peek ei nimeä kuljetusyhtiötä pelkästä numerosta: valitse GlobalPost painikkeella "Change". |
| `GPECON482910573US` | Vain yhdeksän numeroa: Peek ei tunnista mitään kuljetusyhtiötä. Tarkista puuttuva numero. |
| `LZ482910576US` | Yhdysvaltalainen postilähetysnumero, ei GlobalPostin muoto: Peek nimeää [USPS](carrier:usps):n. Jos valitset sille GlobalPostin, Peek sanoo, että se "doesn’t issue numbers like this one". |

Peek jättää huomiotta välilyönnit, yhdysmerkit ja pienet kirjaimet.

**Mistä sen löytää.** Myyjän toimitussähköpostista tai tilaussivultasi. Jos et löydä sitä, katso [miten löydät seurantanumerosi](guide:find-tracking-number) ja [seurantanumeroiden muodot](guide:tracking-number-formats).

**Toinen numero.** Kohdassa "Final Mile Tracking By" GlobalPostin seuranta voi antaa jakeluyhtiön oman numeron paketille, ja paketin voi avata siellä myös tuolla numerolla.

## GlobalPostin seurantatilojen selitykset

GlobalPostin seuranta listaa skannaukset uusin ensin, jokaisen kellonajalla, tekstillä ja useimmiten paikalla, ja kertoo kumppaneidensa skannaukset omin sanoin. Siinä järjestyksessä, jossa paketti kohtaa ne:

| GlobalPost sanoo | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `Label Created` | Myyjä on luonut osoitekortin. Mikään ei ole vielä liikkunut. | "Label created" |
| `Data Received` | GlobalPost on saanut paketin tiedot myyjältä, ei vielä itse pakettia. | "Label created" |
| `Arrived at Partner Facility`, `Departed Partner Facility` | Kumppani on skannannut sen: USPS matkalla GlobalPostille tai oman maasi posti. | "In transit" |
| `Arrived at GlobalPost Facility` | GlobalPostin lähetyskeskuksella on paketti. USPS:n skannaukset matkalta sinne voivat tulla ensin. | "Received by carrier" tai "In transit", jos matkalla on jo skannattu aiemmin |
| `Departed GlobalPost Facility` | Se on lähtenyt tuosta keskuksesta. | "In transit" |
| `Departed from Origin Country` | Se on lähtenyt Yhdysvalloista tai Isosta-Britanniasta. | "In transit" |
| `In Transit`, `In-Transit` | Matkalla. | "In transit" |
| `Arrived in Destination Country` | Se on saapunut maahasi. | "In transit" |
| `In Customs` | Oman maasi tullilla on paketti. | "At customs" |
| `Cleared Customs` | Tulli on päästänyt sen eteenpäin. | "In transit" |
| `Out for Delivery` | Tämän päivän jakelukierroksella. | "Out for delivery" |
| `Attempted Delivery` | Jakeluyhtiö yritti toimitusta; kukaan ei voinut ottaa sitä vastaan. | "Delivery attempted" |
| `Exception, No Action Required` | Ongelma jakelussa maassasi, joka ei vaadi sinulta toimia. | "Needs attention" |
| `Delayed, No Action Required` | Myöhässä; sinun ei tarvitse tehdä mitään. | "Needs attention" |
| `Delivered` | Toimitettu. | "Delivered" |

Rivi voi päättyä GlobalPostin huomautukseen, että seurantapäivitykset voivat viedä aikaa: teksti ennen sitä on tila. Peek lukee kaikki muut rivit niiden sanamuodosta samoilla säännöillä kuin kaikilla kuljetusyhtiöillä; tuntematon rivi näytetään sellaisenaan.

**Palautukset.** GlobalPostin seuranta näyttää palautuksen toimituksena: takaisin lähetetty paketti päättyy sekin tilaan `Delivered` lähettäjän paikkakunnalla. Kun tuo paikkakunta on toisessa maassa kuin omasi, Peek näyttää "Returned to sender".

## Kuka toimittaa GlobalPost-paketit maassasi

GlobalPost luovuttaa Economy- ja Standard-paketit postikuljetusyhtiölle, kuten USPS:lle, ulkomaanmatkaa varten. Sen sivut eivät nimeä jakelukumppania maittain, mutta seuranta voi tehdä sen kumppanin numeron kera.

**Seurannan laajuus riippuu palvelusta**, jonka myyjä valitsi:

| Palvelu | Seuranta | Tullit ja verot | Aika, jonka GlobalPost kertoo myyjälle |
| --- | --- | --- | --- |
| Economy | maahasi asti, kunnes se läpäisee tullin | sinä maksat | 10–14 arkipäivää |
| Standard | ovellesi asti | sinä maksat | 6–10 arkipäivää |
| Plus, Plus – Duties & Taxes Included | ovellesi asti | myyjä maksaa | 5–8 arkipäivää |
| Flat Rate (aiemmin Go) | ovellesi asti | myyjän hinnassa | 6–10 arkipäivää |

Yhdysvalloista Plus tavoittaa yli 30 maata, muun muassa Ison-Britannian, Irlannin, Kanadan ja Australian; Flat Rate kattaa Kanadan, Australian, Uuden-Seelannin, Hongkongin ja Meksikon. Etkö ole varma, mikä palvelu on kyseessä? Kysy myyjältä.

**Epäonnistunut toimitus ja nouto.** Maassasi jakelun hoitava yhtiö tekee toimitusyritykset ja säilyttää toimittamatta jääneen paketin: kysy siltä sen numerolla. Katso [epäonnistunut toimitus](guide:missed-delivery), [noutamatta jääneet paketit](guide:uncollected-parcel) ja postien sivut: [Royal Mail](carrier:royal-mail), [An Post](carrier:an-post), [Canada Post](carrier:canada-post), [Australia Post](carrier:australia-post), [USPS](carrier:usps).

**Tulli.** Economy- ja Standard-palveluissa tullit ja verot ovat sinun maksettaviasi ("Delivered Duties Unpaid"). Irlannissa ja muualla EU:ssa EU:n ulkopuolelta verkossa ostetuista tavaroista peritään 1. heinäkuuta 2026 alkaen €3 tulli tuotetyyppiä kohden enintään €150 arvoisista paketeista sekä 1. marraskuuta 2026 alkaen €2 unionin käsittelymaksu tuotetyyppiä kohden arvosta riippumatta. EU:n alv-alueella maksetaan lisäksi maahantuonnin arvonlisävero, ellei sitä peritty oston yhteydessä IOSS:n kautta. Pohjois-Irlanti lasketaan EU-alueeksi tavaroiden tullin ja arvonlisäveron osalta, Euroopan komissio toteaa. GlobalPostin palvelusivut eivät kerro, miten €2 maksu peritään: kysy myyjältä, sisältyikö se hintaasi. Katso muutoin [tullissa olevat paketit](guide:customs).

## GlobalPost-paketti ei päivity, on kadonnut tai palautettu

**Ei vielä mitään.** Kunnes GlobalPostin seurannassa on rivi numerolle, Peek näyttää "Waiting for GlobalPost" ja jatkaa tarkistamista. Jos GlobalPost ei vieläkään tunne numeroa kahden päivän jälkeen eikä mikään seurantapalvelukaan löydä sitä, Peek sanoo: "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." Pelkällä `Label Created` -tilalla paketti ei ehkä vielä ole saapunut GlobalPostille. Jos muutaman päivän jälkeen ei kuulu mitään, kysy myyjältä, lähetettiinkö se.

**Ei päivitystä päiväkausiin.** GlobalPostin mukaan päivitykset voivat kestää kansainvälisissä lähetyksissä, ja sää, pyhäpäivät, lakot ja tulli voivat viivästyttää niitä. Economy-palvelussa seuranta päättyy oman maasi tullin jälkeen. Kun matkalla olevalla paketilla ei ole ollut uutta skannausta neljään päivään, Peek merkitsee sen viimeisimmän skannauksen päivällä ("No tracking update since Mon 12 Oct") ja huomautuksella, että paketit ovat usein hiljaa pitkillä lennoilla, tullissa tai viikonloppuna; kolmen viikon jälkeen ilman uutta huomautus kehottaa sen sijaan kysymään myyjältä. Huomautus linkittää GlobalPostin tukisivulle ("Get help from GlobalPost") tai jakeluyhtiön ohjesivulle, kun Peek seuraa pakettia siellä ja tuntee sivun. Paketti, joka näyttää yhä "Label created", ei saa huomautusta eikä linkkiä: Peek sanoo "The sender hasn’t handed it to GlobalPost yet." Katso [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating).

**Ei perillä 30 päivän jälkeen.** GlobalPost pyytää sinua ottamaan yhteyttä myyjään, jos paketti ei ole saapunut 30 päivän kuluessa lähetyspäivästä: myyjä voi selvittää asian ja tehdä korvausvaatimuksen GlobalPostille 90 päivän kuluessa lähettämisestä. Korvausvaatimuksen käsittely kestää enintään kolme viikkoa. Katso [kadonneet paketit](guide:lost-parcel).

**Toimitettu, mutta mitään ei tullut.** Kysy seurannassa nimetyltä jakeluyhtiöltä, sitten myyjältä. Katso [toimitettu mutta ei vastaanotettu](guide:delivered-not-received).

**Toimituskelvoton tai palautettu.** GlobalPost nimeää tavallisimmat syyt: väärä tai puutteellinen osoite, maksamattomat tullit tai verot, huomaamatta jääneet tulli-ilmoitukset, kielletyt tavarat tai paketti, jota ei voida tullata maahan. Kohdemaan posti hoitaa sen tämän jälkeen: useimmissa tapauksissa se palaa myyjälle tai odottaa paikallisessa postissa. GlobalPost ei pysty antamaan palautukselle päivämäärää eikä saa sille postilta uutta seurantanumeroa. Sen ehdot jättävät toimituskelvottomat paketit korvausvaatimusten ulkopuolelle, joten kysy myyjältä hyvitystä tai uutta pakettia. Katso [palautettu lähettäjälle](guide:returned-to-sender).

## GlobalPostin asiakaspalvelu ja yhteystiedot

GlobalPostin asiakastuki vastaa osoitteessa info@goglobalpost.com ja numerossa (888) 899-1255 maanantaista perjantaihin klo 6–18 Tyynenmeren aikaa (Pacific time). Sen [yhteydenottolomake](https://www.goglobalpost.com/contact-support/) ottaa vastaan myös vastaanottajia: valitse "Recipient" ja anna seurantanumero. GlobalPost sanoo tukitiiminsä näkevän samat tiedot kuin sen seurantasivu.

Saapumatta jääneen paketin osalta GlobalPost ohjaa sinut ensin myyjän puoleen: myyjä tilasi toimituksen ja tekee mahdolliset korvausvaatimukset. Kiinasta China Postilla lähetetty paketti ei ole GlobalPost-lähetys, GlobalPost toteaa: kysy lähettäjältä.

## Seuraa GlobalPost-pakettia Peekillä

[Peek](/) tunnistaa GlobalPostin heti GP-numerosta ("Detected carrier") ja kysyy GlobalPostin seurannalta pelkällä numerolla: postinumeroa tai tiliä ei tarvita. Myös linkki GlobalPostin seurannasta toimii. Vanhemmalle SDC-numerolle valitse GlobalPost painikkeella "Change". Jos sinulla on vain jakeluyhtiön numero, liitä se silti: Peek seuraa yli 4 500 kuljetusyhtiötä.

Peek näyttää tilan, jokaisen skannauksen paikkoineen, kohdemaan sekä jakeluyhtiön ja sen numeron, kun GlobalPost nimeää ne. Se jättää pois edistymispalkin, lähettäjän ja sinun paikkakuntasi sekä postinumerot. GlobalPost ei anna arvioitua toimituspäivää, painoa eikä toimitustodistusta, joten Peekkään ei näytä niitä. "Open the GlobalPost website" avaa numeron GlobalPostin seurannassa.

GlobalPostin kellonajoissa ei ole aikavyöhykettä: Peek lukee jokaisen skannauksen sen paikan kellonajassa tai sen osuuden ajassa, jolla paketti oli, ja näyttää sen laitteesi aikavyöhykkeessä; peektracker.com-sivustolla sekä iPhone- ja Android-sovelluksissa historia päättyy tekstiin "Times are in your time zone:" ja sen nimeen.

Kun GlobalPost nimeää jakeluyhtiön, jonka Peek tuntee tuolla nimellä, pakettikortissa lukee "Delivery with" ja kyseinen yhtiö sekä sen numero GP-numeron perässä, ja Peek kysyy myös tuolta yhtiöltä. Kun kyseisellä yhtiöllä on vasta ennakkoilmoitus paketista ilman omaa skannausta, kortissa lukee sen sijaan "Announced to …, not received yet". Jos numero on annettu ilman Peekin tuntemaa yhtiötä, Peek kysyy oman maasi postilta postilähetysnumerolle tai siltä yhdeltä kuljetusyhtiöltä, johon numeron muoto viittaa. Heti kun tuolla yhtiöllä on skannaus, joka on vähintään yhtä tuore kuin GlobalPostin uusin, Peek seuraa pakettia siellä ja säilyttää GlobalPostin historian.

Kun pidät paketin auki tai sen toimituspäivänä ilmoitusten ollessa päällä, Peek tarkistaa enintään 10 minuutin välein ja enintään 2 minuutin välein (5 minuutin välein, kun sen on avattava GlobalPostin seuranta selaimessa) klo 6:00 paikallista aikaa alkaen päivänä, jona paketti menee jakeluun, kunhan GlobalPostin oma seuranta vastaa (pelkkien seurantapalvelujen kautta kerran tunnissa, 3 tunnin välein hiljaisen päivän jälkeen ja enintään 15 minuutin välein samana päivänä); muulloin, ja kahden uutisettoman päivän jälkeen (12 tuntia, kun paketti näyttää yhä "Label created" tai "Received by carrier"), se tarkistaa kerran tunnissa, ja 6 tunnin välein seitsemän uutisettoman päivän jälkeen tilassa "Label created". Kun Peek seuraa pakettia jakeluyhtiöllä, se noudattaa kyseisen yhtiön tahtia. Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Se voi ilmoittaa sinulle valinnoilla "Every scan", "Important steps" tai "Delivery only". Peek ei voi ottaa yhteyttä GlobalPostiin tai myyjään puolestasi.

## Kysymyksiä GlobalPost-seurannasta

### Onko GlobalPost luotettava ja miltä GP-seurantanumero näyttää?

Kyllä: GlobalPost on osa Auctanea, toimittaa yli 220 maahan muun muassa ShipStationin ja Stamps.comin kautta ja kertoo toimittaneensa yli 60 miljoonaa lähetystä. Nykyisissä numeroissa on 18 merkkiä — `GP`, neljä palvelun kirjainta, kymmenen numeroa ja `US` tai `GB` — kun taas vanhemmat osoitekortit alkavat etuliitteellä `SDC` ja 15 numerolla.

### Miksi GlobalPost Economy -seurantani pysähtyi tullin jälkeen?

GlobalPost Economy -palvelussa seuranta päättyy, kun paketti saapuu maahasi ja läpäisee tullin, joten paketti voi silti tulla perille ilman lisäpäivityksiä. Standard, Plus ja Flat Rate sisältävät seurannan ovelta ovelle; tarkista GlobalPostin seurannan kohdasta "Final Mile Tracking By" mahdollinen paikallisen kuljetusyhtiön numero.

### Kuka toimittaa GlobalPost-paketit maassani?

Paikallinen posti tai kaupallinen kuljetusyhtiö kohdemaassasi. GlobalPostin seuranta voi näyttää kuljetusyhtiön ja sen oman seurantanumeron kohdassa "Final Mile Tracking By", ja Peek kysyy myös tuolta yhtiöltä, kun se tuntee sen, tai oman maasi postilta postilähetysnumerolle.

### Kuinka kauan GlobalPostin toimitus kestää?

GlobalPost kertoo lähimaihin 5–6 päivää ja kauemmas enintään 20 päivää; myyjille se kertoo 10–14 arkipäivää Economy-palvelulle, 6–10 Standard- ja Flat Rate -palveluille ja 5–8 Plus-palvelulle (tullit ja verot sisältyvät) siitä, kun sen lähetyskeskus käsittelee paketin.

### Miten otan yhteyttä GlobalPostiin tai ilmoitan kadonneesta paketista?

Lähetä sähköpostia osoitteeseen `info@goglobalpost.com`, soita numeroon `(888) 899-1255` (maanantaista perjantaihin klo 6–18 Pacific time) tai käytä valintaa "Recipient" sivulla [goglobalpost.com/contact-support](https://www.goglobalpost.com/contact-support/). Jos pakettisi ei ole saapunut 30 päivän kuluessa lähettämisestä, GlobalPost kehottaa vastaanottajia ottamaan ensin yhteyttä myyjään, sillä myyjä tekee mahdollisen korvausvaatimuksen 90 päivän kuluessa.

:::sources
- [GlobalPost: FAQs](https://www.goglobalpost.com/faqs/) – Auctane, miten se toimii, seuranta, viivästykset, toimitusajat, palautukset, korvausvaatimukset, ei korvausvaatimuksia toimituskelvottomista paketeista
- [GlobalPost: Standard](https://www.goglobalpost.com/standard/) – palvelujen vertailu: seuranta, tullit, kuljetusajat
- [GlobalPost: Contact Support](https://www.goglobalpost.com/contact-support/) – sähköposti, puhelin, aukioloajat, lomake, China Post
- [GlobalPost: Home](https://www.goglobalpost.com/) – maat, toimitetut lähetykset
- [GlobalPost: Track your package](https://www.goglobalpost.com/tracking/) – seuranta
- [GlobalPost: Terms and Conditions](https://www.goglobalpost.com/conditions/) – lähetyskeskukset, kuljetusaika arviona
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 tulli tuotetyypiltä enintään €150 asti, €2 unionin käsittelymaksu, päivämäärät
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 tuotetyypiltä arvosta riippumatta
- [Universal Parcel Scraper: GlobalPost](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/globalpost) – numeromuodot, sanamuodot, jakelukumppani, palautukset, kellonajat
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – USPS:n numeromuoto, luovutus jakeluyhtiölle
:::
