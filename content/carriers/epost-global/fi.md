---
title: ePost Global paketin seuranta: EPG-numerot ja jakelu
description: Seuraa ePost Global -pakettia (PPX Track / RRD): 10–15-numeroinen EPG-muoto, "Data Received", "In transit to" -siirrot kumppaneille, EU-tulli ja jakelu.
slug: epost-global-paketin-seuranta
published: 2026-12-04
updated: 2026-12-25
---

Seuraa ePost Globalin (tunnetaan myös nimillä PPX Track, RR Donnelley tai RRD International Logistics) pakettia liittämällä sen `EPG`-numero (`EPG` ja 10–15 numeroa) yllä olevaan kenttään tai sivulle epgtrack.com. Peekin koodin tuntemissa seurantahistorioissa jokin sen yhdysvaltalaisista käsittelykeskuksista skannaa paketin sisään, minkä jälkeen ePost Global luovuttaa sen paikalliselle posti- tai kuriirikumppanille, joka nimetään rivillä `In transit to … tracking #: …` — kun Peek tuntee kumppanin, se seuraa siirtoa automaattisesti.

## ePost Global -seurantanumero: miltä se näyttää

Peek tuntee ePost Globalille yhden muodon: EPG ja 10–15 numeroa. Keksityillä numeroilla:

| Numero (keksitty) | Mikä se on |
| --- | --- |
| `EPG482910573649182` | EPG ja 15 numeroa: ePost Globalin numero. |
| `EPG4829105736` | EPG ja 10 numeroa: myös ePost Globalin, lyhin jonka Peek hyväksyy. |
| `EPG482910573` | Vain yhdeksän numeroa: ei ole ePost Globalin muoto. Kolme kirjainta ja yhdeksän numeroa sopivat [Purolator](carrier:purolator)ille ja muille kuljetusyhtiöille, muun muassa TNT Australialle, joten Peek kysyy Purolatorilta ja TNT Australialta, kumpi tuntee numeron. Jos valitset sille ePost Globalin, Peek sanoo, että se "doesn’t issue numbers like this one". Tarkista puuttuva numero. |
| `EPG4829105736491827` | 16 numeroa, yksi liikaa: Peek ei tunnista mitään kuljetusyhtiötä. Tarkista ylimääräinen numero. |
| `LZ482910576US` | Kaksi kirjainta, yhdeksän numeroa ja US: yhdysvaltalainen postilähetysnumero. Peek nimeää [USPS](carrier:usps):n useimmille C-, E-, L- tai R-alkuisille koodeille. Nähdäksesi myös ePost Globalin omat rivit lisää EPG-numero. |

Välilyönneillä, yhdysmerkeillä ja pienillä kirjaimilla ei ole merkitystä, kun liität numeron Peekiin.

**Mistä sen löytää.** Kaupan toimitusviestistä tai tilaussivultasi. Jos et löydä sitä, katso [miten löydät seurantanumerosi](guide:find-tracking-number) ja [seurantanumeroiden muodot](guide:tracking-number-formats).

## ePost Globalin seurantatilojen selitykset

ePost Globalin seuranta listaa jokaisen rivin kellonajalla, tekstillä ja useimmiten paikalla. Sen omat rivit siinä järjestyksessä, jossa paketti kohtaa ne:

| ePost Global sanoo | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `Data Received` | Kauppa on lähettänyt paketin tiedot ePost Globalille. Paketti ei ole vielä ePost Globalilla. | "Label created" |
| `Shipment in Transit to the ePost Global Processing Center` | Lisätään minuutin kuluttua tiedoista joka kerta: osa osoitekorttia, ei merkki paketin liikkumisesta. | "Label created" |
| `Parcel Received and Processing` | Yksi ePost Globalin käsittelykeskuksista on saanut paketin. Rivi kertoo keskuksen kaupungin ja osavaltion. | "Received by carrier" |
| `Parcel Shipped` | Paketti on lähtenyt käsittelykeskuksesta. | "In transit" |
| `In transit to … tracking #: …` | Luovutettu kumppanille, joka kuljettaa sen eteenpäin, minuutin kuluttua lähetyksestä. Rivi nimeää kumppanin palvelun ja antaa kumppanin oman numeron paketille. Se voi lukea myös `In transit via …` tai `tracking#:`. | "In transit" |
| `In transit` | Sama luovutus ilman palvelun nimeä tai numeroa. | "In transit" |

**Kumppanin rivit.** Luovutuksen jälkeen ePost Globalin seuranta välittää eteenpäin kumppanin omat rivit. Ne, jotka Peekin koodi tuntee:

| Luovutuksen jälkeen | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `Shipping label created - OSM awaiting item` | Kumppani OSM Worldwide on saanut paketin tiedot. | ei muutosta |
| `Arrived at OSM facility`, `Departed OSM facility` | OSM Worldwiden toimipisteessä, sitten matkalla ulos sieltä. | "In transit" |
| `Package accepted at courier partner`, `Package processed by courier partner` | OSM Worldwiden oma jakelukumppani on saanut paketin. | "In transit" |
| `Parcel has arrived at export distribution warehouse` | Kumppani [ECMS Express](carrier:ecms-express) on saanut paketin vientivarastolleen. | "In transit" |
| `Customer Information Manifested` | DAI Post, Uuden-Seelannin kumppani, on saanut paketin tiedot. | ei muutosta |
| `Checked in at origin hub` | DAI Postin keskuksessa Yhdysvalloissa. | "In transit" |
| `Airline Delay` | Lento on myöhässä: viivästys, ei ongelma paketin kanssa. | "In transit" |
| `Collected from the airline for processing` | Noudettu lennolta kohdemaassa. | "In transit" |
| `Consignment received at the PostNL Acceptance Centre`, `The item has been manifested and ready to transport` | PostNL Springin kautta on saanut paketin ja kirjannut sen kuljetettavaksi. | "In transit" |
| `The item is tied to a MAWB and ready for shipment` | PostNL Springin kautta on liittänyt sen lentorahtilähetykseen. | "In transit" |
| `Your item has been dropped off by the sender with our postal partner in the country of origin.`, `Your item is ready to be forwarded from its foreign territory. It will be given to the carrier for forwarding.` | La Posten ilmoitukset paketille, jonka PostNL tuo Ranskaan: se on yhä matkalla sinne. | "In transit" |
| `The parcel has left the parcel center.`, `The parcel has reached the parcel center.` | GLS:n Euroopan verkosto: paketti on lähtenyt keskuksestaan ja saapunut sitten pakettikeskukseen maassasi. | "In transit" |
| `The parcel is expected to be delivered during the day.` | GLS:n Euroopan verkosto: paketti on kuljettajalla jakelussa tänään. | "Out for delivery" |
| `The parcel has been delivered.` | GLS:n Euroopan verkosto: toimitettu. | "Delivered" |
| `Departed Hub`, `Shipment Received in Depot`, `Shipment Departed Depot` | Paketille, jonka [Royal Mail](carrier:royal-mail) toimittaa, sen kumppani Isossa-Britanniassa: matkalla Isoon-Britanniaan, varikolla ennen tullia ja sen jälkeen, sitten edelleen jakelutoimipaikkaan. | "In transit" |
| `Arrived in customs` | Sama kumppani: Ison-Britannian tullissa samalla minuutilla, kun varikko skannaa paketin sisään. | "At customs" |
| `Ready for Collection` | Sama kumppani: paketti odottaa sinua noutopisteessä. | "Ready for pickup" |

Kumppanin vastaanotto `Parcel Shipped` -rivin jälkeen lasketaan kuljetuksessa olevaksi, ei uudeksi aluksi. Peek lukee muut kumppanin rivit, kuten toimituksen, niiden sanamuodosta samoilla säännöillä kuin kaikilla kuljetusyhtiöillä. Tuntematon rivi näytetään sellaisenaan ja lasketaan tilaksi "In transit", ellei paketti ole jo jakelussa tai sitä pidemmällä: silloin tila pysyy ennallaan.

## Kuka toimittaa ePost Globalin paketit

ePost Global sanoo posti- ja jakelukumppanuuksiensa ulottuvan kuudelle mantereelle. Peekin koodin tuntemissa historioissa kumppaneihin kuuluvat OSM Worldwide, DAI Post Uudelle-Seelannille, ECMS Express, GLS:n Euroopan verkosto, Royal Mail Isossa-Britanniassa ja [PostNL](carrier:postnl) Springin kautta, ja Ranskassa [La Poste](carrier:la-poste) ottaa kuljetuksen haltuun PostNL:n jälkeen. Kun ePost Global ei nimeä kumppania mutta antaa postilähetysnumeron (kaksi kirjainta, yhdeksän numeroa, kaksi kirjainta), Peek kysyy kohdemaan postilta, kuten [USPS](carrier:usps), [Royal Mail](carrier:royal-mail), [An Post](carrier:an-post), [Canada Post](carrier:canada-post) tai [Australia Post](carrier:australia-post): katso alta.

**Toimitusyritykset ja nouto.** Yritysten määrä ja se, missä toimittamatta jäänyt paketti odottaa, noudattavat kumppanin sääntöjä: kysy kumppanilta sen numerolla. Katso [epäonnistunut toimitus](guide:missed-delivery) ja [noutamatta jääneet paketit](guide:uncollected-parcel).

**Tulli EU:ssa.** EU:n ulkopuolelta verkossa ostetuista tavaroista peritään 1. heinäkuuta 2026 alkaen 3 euron tulli tavaraerää kohden enintään 150 euron arvoisista paketeista sekä 1. marraskuuta 2026 alkaen 2 euron unionin käsittelymaksu tavaraerää kohden arvosta riippumatta. Tavaraerä tarkoittaa tavaroita, joilla on sama tullinimike, kuvaus ja tarvittaessa alkuperä. EU:n alv-alueella maksetaan lisäksi maahantuonnin arvonlisävero, ellei sitä peritty oston yhteydessä IOSS:n kautta. ePost Globalin mukaan tulli ja maksu koskevat yhtä lailla DDP- ja DDU-lähetyksiä: DDP:ssä lähettäjä maksaa kulut ennen paketin saapumista, joten et maksa mitään toimituksen yhteydessä; DDU:ssa maksat ne toimituksen yhteydessä. Saksa ei enää ota vastaan DDU-lähetyksiä, ja ePost poisti DDU-reitityksen sinne käytöstä 26. lokakuuta. Muualla maksettava summa riippuu maastasi. Katso [tullissa olevat paketit](guide:customs).

## ePost Global -paketti ei päivity, on kadonnut tai palautettu

**Ei vielä mitään.** Kun ePost Globalin seurannassa ei ole päivitystä numerolle, Peek näyttää "Waiting for ePost Global" ja jatkaa tarkistamista. Tarkista numero: EPG ja 10–15 numeroa. Jos ePost Global ei vieläkään tunne numeroa kahden päivän jälkeen eikä mikään seurantapalvelukaan löydä sitä, Peek kertoo siitä ja lisää, että voi kestää päiviä, ennen kuin ulkomailta tuleva paketti näkyy seurannassa. Jos muutaman päivän jälkeen ei kuulu mitään, kysy kaupalta, lähetettiinkö paketti todella.

**Ei uutta luovutuksen jälkeen.** Paketti on kumppanilla, ja sen oma seuranta voi olla edellä ePost Globalia. Peek seuraa pakettia siellä, kun pystyy (katso alta). Muutoin etsi kumppanin nimi ja numero luovutusriviltä.

**Ei päivitystä päiväkausiin.** Neljän päivän jälkeen ilman uutta riviä Peek merkitsee paketin viimeisimmän rivin päivällä ("No tracking update since Mon 12 Oct"), huomauttaa pakettien olevan usein hiljaa pitkillä lennoilla, tullissa tai viikonloppuna (kolmen viikon jälkeen ilman uutta se kehottaa sen sijaan kysymään myyjältä) ja lisää linkin "Get help from ePost Global" tai kumppanin oman linkin heti, kun Peek seuraa pakettia kumppanilla, jonka ohjesivun se tuntee. Lähetys, joka on yhä tilassa "Label created", ei saa huomautusta eikä linkkiä: Peek sanoo "The sender hasn’t handed it to ePost Global yet." Katso [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating).

**Toimitettu, mutta mitään ei tullut.** Kysy kumppanilta, sitten kaupalta. Katso [toimitettu mutta ei vastaanotettu](guide:delivered-not-received).

**Kadonnut tai palautettu.** Kysy kaupalta tai markkinapaikalta hyvitystä tai uutta pakettia. Katso [kadonneet paketit](guide:lost-parcel) ja [palautettu lähettäjälle](guide:returned-to-sender).

## ePost Globalin asiakaspalvelu ja yhteystiedot

Sivustolla epostglobalshipping.com ePost Global antaa maksuttoman numeron +1 866-784-8444 ja paikallisnumeron +1 310-784-8485 ilman aukioloaikoja ja ilman tukisähköpostia. Sen verkkoavustaja ePost Assist on osoitteessa epostassist.epgtrack.com, ja tuen yhteydenottosivulla on tukilomake. Pysähtyneelle paketille Peek linkittää ePost Globalin yhteydenottosivun tekstillä "Get help from ePost Global".

Kaupasta tehdyn tilauksen kohdalla kysy ensin kaupalta: se tilasi toimituksen. Kun paketti on kumppanilla, kysy kumppanilta itse toimituksesta.

## Seuraa ePost Global -pakettia Peekillä

[Peek](/) tunnistaa ePost Globalin heti EPG:stä ja 10–15 numerosta ("Detected carrier") ja kysyy ePost Globalin seurannalta pelkällä numerolla: postinumeroa tai tiliä ei tarvita. Myös seurantalinkki ePost Globalin seurannasta tai PPX Trackista toimii: Peek poimii numeron siitä, ensimmäisen jos linkissä on useita. Jos sinulla on vain kumppanin numero, liitä se silti: Peek seuraa yli 5 500 kuljetusyhtiötä.

Peek näyttää tilan, jokaisen rivin paikkoineen, kohdemaan sekä kumppanin ja sen numeron, kun ePost Global antaa ne. Se jättää pois seurannan edistymispalkin, postinumerot ja lentorahtikirjanumerot. ePost Globalin seuranta ei anna arvioitua toimituspäivää, painoa eikä toimitustodistusta, joten Peekkään ei näytä niitä. Pakettisivun linkki "Open the ePost Global website" avaa numeron ePost Globalin seurannassa.

Seuranta tulostaa kellonajat ilman aikavyöhykettä. Peek lukee rivit `Parcel Received and Processing` ja `Parcel Shipped` keskuksen osavaltion kellonajassa, kun koko osavaltio noudattaa yhtä aikaa, GLS:n rivit Keski-Euroopan ajassa ja Royal Mailin Ison-Britannian ajassa, ja muut rivit niiden paikan tai paketin kulkuosuuden kellonajassa. Jokainen aika näytetään laitteesi aikavyöhykkeessä; peektracker.com-sivustolla sekä iPhone- ja Android-sovelluksissa historia päättyy tekstiin "Times are in your time zone:" ja sen nimeen.

Kun ePost Global nimeää kumppanin, jonka Peek tuntee, pakettikortti kertoo sen (esimerkiksi "Delivery with PostNL" tai "Announced to PostNL, not received yet", kun kumppanilla on vasta ilmoitus paketista ilman omaa skannausta) ja listaa kumppanin numeron EPG-numeron perään, jos ePost Global antaa sellaisen. Peek kysyy silloin myös tuolta kumppanilta: sen numerolla tai EPG-numerolla, jos ePost Global ei anna muuta. Ilman nimettyä kumppania Peek kysyy kohdemaan postilta postilähetysnumerolle, kuten yllä, ja muulle numerolle siltä yhdeltä kuljetusyhtiöltä, johon muoto viittaa. Peek kysyy vain yhtiöiltä, joiden omaa seurantaa se lukee. Heti kun tuo yhtiö näyttää skannauksen, joka on vähintään yhtä tuore kuin ePost Globalin uusin, Peek seuraa pakettia siellä ja säilyttää ePost Globalin historian. Muulloin Peek pysyy ePost Globalin seurannassa ja sen kopioissa kumppanin riveistä. Näin on myös GLS:n Euroopan verkoston toimittaman paketin kohdalla: ePost Global ei kerro, mikä kansallinen GLS-yhtiö sen toimittaa.

Kun pidät paketin auki tai sen toimituspäivänä ilmoitusten ollessa päällä, Peek tarkistaa enintään 10 minuutin välein ja enintään 2 minuutin välein klo 6:00 paikallista aikaa alkaen päivänä, jona paketti menee jakeluun, kunhan ePost Globalin oma seuranta vastaa (pelkkien seurantapalvelujen kautta kerran tunnissa, 3 tunnin välein hiljaisen päivän jälkeen ja enintään 15 minuutin välein samana päivänä); muulloin kerran tunnissa. Kun toimituspäivänä on kulunut muutama tunti ilman uutisia, Peek tarkistaa harvemmin. Kun toinen kuljetusyhtiö ottaa toimituksen haltuun, Peek noudattaa sen tahtia. Kahden uutisettoman päivän jälkeen (12 tuntia, kun paketti näyttää yhä "Label created" tai "Received by carrier") Peek tarkistaa kerran tunnissa, ja 6 tunnin välein seitsemän uutisettoman päivän jälkeen tilassa "Label created". Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Se voi ilmoittaa sinulle valinnoilla "Every scan", "Important steps" tai "Delivery only". Peek ei voi ottaa yhteyttä ePost Globaliin tai kauppaan puolestasi.

## Kysymyksiä ePost Global -seurannasta

### Mikä on PPX Track (RRD) ja miltä EPG-numero näyttää?

PPX Track (ja RR Donnelley / RRD International Logistics) ovat muita nimiä, jotka Peekin luettelo yhdistää ePost Globaliin. Sen seurantanumerot koostuvat etuliitteestä `EPG` ja 10–15 numerosta, ja Peek hyväksyy myös seurantalinkit osoitteista epgtrack.com tai PPX Track.

### Mitä "In transit to" tarkoittaa ePost Global -seurannassa?

`In transit to … tracking #: …` (tai `In transit via …`) ilmestyy heti rivin `Parcel Shipped` jälkeen ja merkitsee luovutusta ePost Globalin yhdysvaltalaisesta käsittelykeskuksesta kumppanille, joka kuljettaa pakettisi eteenpäin, yhdessä kumppanin oman seurantanumeron kanssa.

### Miksi ePost Global -seurantani on jumissa tilassa "Data Received"?

`Data Received` (ja `Shipment in Transit to the ePost Global Processing Center` minuuttia myöhemmin) tarkoittaa vain, että kauppa välitti tilaustiedot. ePost Globalilla ei ole pakettia fyysisesti ennen riviä `Parcel Received and Processing` — kysy kaupalta, milloin se lähetti lähetyksen.

### Kuka toimittaa ePost Global -paketit maassani?

ePost Globalin luovutusrivillä nimetty paikallinen kumppani: Peekin koodin tuntemissa historioissa kumppaneihin kuuluvat OSM Worldwide, DAI Post (Uusi-Seelanti), ECMS Express, GLS:n Euroopan verkosto, Royal Mail (Iso-Britannia), PostNL Springin kautta ja La Poste (Ranska) sekä kohdemaan kansalliset postit kansainvälisille postilähetysnumeroille.

### Miten otan yhteyttä ePost Globaliin?

Kysy ensin kaupalta: se tilasi toimituksen. ePost Global antaa kaksi puhelinnumeroa, +1 866-784-8444 ja +1 310-784-8485, mutta ei tukisähköpostia, ja pysähtyneellä paketilla Peekin "Get help from ePost Global" -linkki avaa ePost Globalin tuen yhteydenottosivun.

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 euron tulli tavaraerältä enintään 150 euroon asti 1. heinäkuuta 2026 alkaen, 2 euron unionin käsittelymaksu 1. marraskuuta 2026 alkaen
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 euroa tavaraerältä arvosta riippumatta, mikä on tavaraerä
- [Universal Parcel Scraper: ePost Global](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/epost-global) – nimet, EPG-muoto, seurantalinkit, seuranta, sanamuodot ja vaiheet, kumppanien rivit, kellonajat, kumppani ja sen numero, kohdemaa, mitä jätetään pois, ohjesivu
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – Purolatorin ja USPS:n numeromuodot, luovutus kumppanille tai maasi postille
:::
