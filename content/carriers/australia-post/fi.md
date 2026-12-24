---
title: Australia Post -seuranta: numerot, tilat ja lokerot
description: Seuraa Australia Post -pakettia: mistä seurantanumero löytyy, mitä tilat tarkoittavat, nouto postista ja Parcel Lockerista sekä yhteystiedot.
slug: australia-post-paketin-seuranta
published: 2026-12-04
updated: 2026-12-25
---

Australia Post on Australian kansallinen postipalvelu. Seuraa pakettia osoitteessa [auspost.com.au/mypost/track](https://auspost.com.au/mypost/track), AusPost-sovelluksessa tai liittämällä numero yllä olevaan kenttään, ilman tiliä. Numero tulee lähettäjältä: kaupan tilausvahvistuksesta, Australia Postin sähköpostista tai postitoimiston kuitista.

## Australia Post -seurantanumero: mistä sen löytää ja miltä se näyttää

Australia Post kutsuu sitä nimellä "tracking number, or article ID". Se löytyy jostakin näistä paikoista:

- **Ostettu verkosta:** kaupan tilausvahvistus tai lasku. Jos lähettäjä antoi sähköpostiosoitteesi Australia Postille, se lähettää numeron ja etenemistiedot itse.
- **Lähetetty postitoimistosta:** usein kuitissasi.
- **Ennakkoon maksettu pussi:** viivakoodissa ja irrotettavassa tarrassa.

Australia Post ei voi hakea pakettia nimellä tai osoitteella, joten jos sinulla ei ole numeroa, kysy lähettäjältä. MyPost-sähköpostiisi tai matkapuhelinnumeroosi liitetyt paketit ilmestyvät tiliisi ja sovellukseen itsestään.

Australia Post ei julkaise numeromuotoa. Nämä ovat Peekin tuntemat muodot keksityin esimerkein:

| Muoto (esimerkki) | Mikä se on |
| --- | --- |
| `ABC123456789000123452` | Article ID, 21 merkkiä: 3 kirjainta tai numeroa, 9 numeroa, `000`, 6 numeroa. |
| `12ABC123456789000123455` | Sama, mutta edessä 2 numeroa (23 merkkiä). |
| `94001234567890000123451` | 23 numeroa alkaen `9400`: edelleen Australia Post. |
| `12ABC1234567` | Lähetysnumero (consignment number), 12 merkkiä. |
| `ABC4829105` | Lähetysnumero (consignment number), 10 merkkiä. |
| `ABCZ48291057` | StarTrack-lähetysnumero: 3 kirjainta tai numeroa, `Z`, 8 numeroa. |
| `0012345678901234567890` | Ennakkoon maksettu viivakoodi: 22 numeroa alkaen `00`–`03`. |
| `EE482910576AU` | EMS-, paketti- tai seurattavan kirjeen numero: `C`, `E` tai `L`, kirjain, 9 numeroa, `AU`. |
| `RR482910576AU` | Muu `AU`-päätteinen kansainvälinen postilähetysnumero, kuten kirjattu kirje. |

Samannäköiset: 2 kirjainta ja 10 numeroa (`AB4829105736`) kuuluvat [Aramex Australialle](carrier:aramex-au) tai [Aramex New Zealandille](carrier:aramex-nz); 22-numeroinen `9400`-numero kuuluu USPS:lle. Numeroa ei löydy? Se voi olla väärä tai skannaamatta vielä: Australia Post suosittelee yrittämään uudelleen 24 tunnin kuluttua. Lisää: [seurantanumeroiden muodot](guide:tracking-number-formats).

## Mitä Australia Postin seurantatilat tarkoittavat

Seurantasivu näyttää lyhyen virstanpylvään skannausten yläpuolella.

| Australia Postin tila | Mitä se tarkoittaa sinulle |
| --- | --- |
| `Label created by sender` | Lähettäjä on luonut osoitekortin; paketti ei ole vielä Australia Postilla. |
| `Pending` | Ei vielä skannattu Australia Postin järjestelmään. Sen pitäisi päivittyä 24–48 tunnissa. |
| `We've got it` | Paketti on Australia Postilla. |
| `It's on its way` | Postitettu, käsitelty ja matkalla lajittelukeskusten läpi. |
| `International arrival - awaiting clearance` | Ulkomailta: odottaa Australian tullia. |
| `Possible delay` | Sää, hätätilanne, lähettäjän virhe tai tulli hidastaa sitä. Se on silti tulossa. |
| `It's coming today` | Jakeluautossa tänään. |
| `Attempted delivery` | Kukaan ei ollut tavoitettavissa tai kuljettaja ei päässyt sisään. |
| `Awaiting collection` | Odottaa postitoimistossa tai Parcel Lockerissa; skannaus kertoo kummassa. |
| `Delivered` | Toimitettu osoitteeseen. |
| `Delivered - Left in a safe place` | Jätetty turvalliseen paikkaan osoitteessa. |
| `Returning to sender` | Noutamatta, tuntematon osoitteessa, kieltäydytty tai vahingoittunut: palaa takaisin. |

Jos `Pending` tai `Ready for processing` kestää yli viikon, kysy lähettäjältä, lähetettiinkö paketti todella. Osavaltioiden väliset paketit kulkevat suurten keskusten kautta (Redbank QLD, Chullora NSW tai Sunshine West VIC), joten skannaus kaukana teistä kummastakin on normaalia. Ulkomailta tulevassa paketissa `It's on its way` ei yksinään kerro, onko paketti vielä ulkomailla vai jo Australiassa; `Cleared by Customs` -skannaus tarkoittaa, että paketti on selvitetty Australian tullissa. Tila pysyy samana, kunnes paketti on jakeluautossa.

Postinjakajat toimittavat yleensä klo 7–17 maanantaista perjantaihin; paketti, joka ei saavu klo 17 mennessä, asetetaan todennäköisesti etusijalle seuraavana päivänä. Tilan `It's coming today` yhteydessä joillakin alueilla tulee myös tekstiviesti, jossa on 2 tunnin toimitusikkuna.

`Contact sender` tarkoittaa, että paketti lähti takaisin väärien tai puutteellisten tietojen vuoksi tai koska noutoilmoitukseen ei vastattu 10 arkipäivässä. `Returned` tarkoittaa, että se on palannut lähettäjälle: hän järjestää uuden toimituksen.

## Epäonnistunut toimitus, nouto postitoimistosta ja Parcel Lockerit

Jos kukaan ei ole kotona eikä turvallista paikkaa ole, paketti menee lähimpään postitoimistoon, tai se voi mennä Parcel Lockeriin, jos matkapuhelinnumerosi on paketissa (saat pääsykoodin). MyPost-käyttäjät saavat ilmoituksen sähköpostilla, sovelluksessa tai tekstiviestillä; muut voivat silti saada "Sorry We Missed You" -kortin.

Postitoimisto säilyttää pakettia 10 arkipäivää ja palauttaa sen sitten. Postitoimistosta ei tehdä uudelleentoimitusta; siirto toiseen toimistoon maksaa $7.55, joka maksetaan noudettaessa (itse siirtolomakkeessa lukee yhä $7.20), ja jos et tiedä miksi paketti päätyi kyseiseen toimistoon, voit ilmoittaa toimitusongelmasta ja pyytää maksun poistamista. Ota mukaan yksi kuvallinen henkilöllisyystodistus tai kaksi kuvatonta, joista toisessa näkyy osoitteesi. Joku muu voi noutaa sovelluksen valtuutuksella, lomakkeella tai kortilla sekä omalla henkilöllisyystodistuksellaan.

Parcel Lockerit ovat maksuttomia ja useimmissa paikoissa avoinna 24/7. Nouda 2 arkipäivän kuluessa (48 tuntia ilman viikonloppuja ja pyhäpäiviä) pääsykoodilla tai sovelluksen QR-koodilla; sen jälkeen paketti siirtyy lähimpään postitoimistoon 10 arkipäiväksi, ja siitä lähetetään muistutussähköposti 24 tuntia ennen.

Ilmaisella MyPost-tilillä voit ohjata liitetyn paketin toiseen osoitteeseen siihen asti, kunnes se on jakelussa (varaa yksi ylimääräinen arkipäivä), ja valita Safe Dropin enintään tuntia ennen.

## Australia Post -seuranta ei päivity, myöhässä tai toimitettu mutta ei vastaanotettu

Skannausten puuttuminen hetkeen ei tarkoita, että se olisi pysähtynyt: Australia Post sanoo paketin liikkuvan edelleen. Useimmat myöhästyneet paketit saapuvat 5 arkipäivän kuluessa arvioidusta päivästä. Katso [seuranta ei päivity](guide:tracking-not-updating).

Australia Post ohjaa vastaanottajat ensin lähettäjän puoleen: vahvista numero ja osoite, niin lähettäjä tekee tiedustelun puolestasi. Jos se ei auta, käytä myöhästyneen tai kadonneen lähetyksen lomaketta (vaatii ilmaisen MyPost-tilin), kun arvioidusta päivästä on kulunut 10 arkipäivää. Ulkomailta tulevat paketit voivat viipyä Australian tullissa jopa 15 päivää, pidempään jos maksuja peritään; `Possible delay` voi tarkoittaa tullin pidätystä, ja jos tulli tai karanteeni pitää sitä pitkään, he kirjoittavat sinulle. Ulkomailta tulevan paketin pitkä viivästys selvitetään lähetysmaan postin kautta, joten kysy lähettäjältä.

Merkitty toimitetuksi, mutta ei paikalla? Tarkista turvalliset paikat, kotitaloutesi ja postihuone, etsi toimituskuva sovelluksesta tai lomakkeesta ja lähetä sitten lomake; jos kuva näyttää sen toimitetuksi sinulle ja se on kadonnut, tee ilmoitus poliisille. Vahingoittunut: vie paketti ja pakkaus postitoimistoon, joka tekee vahinkoarviointeja. Useimpiin palveluihin sisältyy enintään $100 korvaus katoamisesta tai vahingosta; Australia Post maksaa kadonneista kotimaan paketeista yleensä lähettäjälle ja vahingoittuneista vastaanottajalle, ja vaatimukset on tehtävä 6 kuukauden kuluessa postituksesta. Ostettu verkosta? Ota ensin yhteyttä myyjään. Lisää: [toimitettu, mutta ei vastaanotettu](guide:delivered-not-received).

## Australia Postin puhelinnumero ja apu

Kuten sivulla auspost.com.au ilmoitetaan:

- Puhelin: 13 76 78 (13POST) Australiassa, +61 3 8340 7239 ulkomailta, klo 8–18 maanantaista perjantaihin paitsi kansallisina pyhäpäivinä.
- Verkossa: myöhästyneen tai kadonneen lähetyksen ja toimitusongelmien lomakkeet sekä chat botin tai asiakaspalvelijan kanssa osoitteessa [auspost.com.au/help](https://auspost.com.au/help).
- Paikan päällä: mikä tahansa postitoimisto voi auttaa valituksen tekemisessä.

StarTrackilla, Australia Postin kuriiri- ja rahtiyksiköllä, on oma puhelinlinja (13 23 45) ja omat kyselylomakkeet; sen paketit seurataan saman verkoston kautta ja ne näkyvät myös AusPost-sovelluksessa.

> Australia Post ei koskaan soita, tekstaa tai lähetä sähköpostia kysyäkseen luvattomia henkilö- tai maksutietoja taikka odottamatonta maksua. Huijausviestit mainitsevat maksun "redelivery fee", postinumerosi vahvistamisen tai kuljettajan, joka ei löytänyt turvallista paikkaa, ja osa tulee lähettäjänimellä "AusPost". Lähetä ne edelleen osoitteeseen scams@auspost.com.au. Australia Post havaitsi 4. joulukuuta 2026, että joku oli päässyt luvatta käsiksi joidenkin asiakkaiden nimiin, osoitteisiin ja sähköpostiosoitteisiin; pankki- tai korttitietoja asia ei koske ([tiedote, englanniksi](https://auspost.com.au/disruptions-and-updates/domestic-service-updates/cyber-security-incident)). Rahaa tai tietoja pyytävä huijausviesti voi siksi näyttää tavallista uskottavammalta.

## Australia Post -pakettien seuranta Peekillä

[Peek](/) tunnistaa Australia Postin heti 21- ja 23-merkkisistä article ID -numeroista. Lähetysnumerot, mukaan lukien StarTrackin, sekä 22-numeroiset ennakkoon maksetut viivakoodit eivät ratkaise kuljetusyhtiötä yksinään, joten Peek kysyy todennäköisiltä yhtaikaa ja nimeää numeron tuntevan (10-merkkisestä lähetysnumerosta se kysyy vain seurantapalveluilta, ei Australia Postilta); jos se ei pysty ratkaisemaan, valitse Australia Post painikkeella "Change". Se tunnistaa Australia Postin heti myös `AU`-päätteisestä EMS-, paketti- tai seurattavan kirjeen numerosta, jossa on kelvollinen tarkistusnumero; muut `AU`-päätteiset postilähetysnumerot näkyvät postilähetyksenä, kun Peek kysyy Australia Postilta. Linkit sivustolta auspost.com.au, joissa on `id=` (mukaan lukien `#/search?id=`) tai `/mypost/track/details/`, toimivat ja nimeävät Australia Postin numerosta riippumatta; muut vanhemmat `#/`-linkit toimivat vain article ID -numeroille ja `AU`-päätteisille numeroille, joten liitä kaikki muut numerot.

Jos Australia Post hylkää Peekin tavallisen pyynnön, Peekin palvelimen selain avaa sen sijaan sivun auspost.com.au. Seurantapalveluilla on vain vähän Australia Postin historiaa, joten jos myös selain hylätään, historia voi jäädä niukaksi.

Peek näyttää tilan, jokaisen skannauksen paikkoineen kartalla, toimitusajan, kohdemaan sekä pakettia säilyttävän postitoimiston tai Parcel Lockerin nimen. Paketin ollessa matkalla se näyttää Australia Postin arvioidun toimituspäivän tai päivävälin, kunnes päivä on mennyt, ja toimituspäivänä aikaikkunan, kun Australia Post antaa sellaisen; se piilottaa päivän epäonnistuneen toimituksen tai ongelman jälkeen sekä kun paketti on toimitettu, palautettu tai odottaa noutoa. Kun Australia Post ei anna päivää, kuten kadun kirjelaatikkoon jätetylle tai käsin osoitetulle paketille, Peek ei liioin näytä sitä; Australia Postin oma seurantatyökalu voi silti arvioida sen postinumerostasi. Se ei voi ohjata pakettia uudelleen eikä vaihtaa lokeroa.

Kun pidät pakettia auki tai sen toimituspäivänä ilmoitusten ollessa päällä, se tarkistaa enintään 10 minuutin välein ja enintään 2 minuutin välein (5 minuutin välein silloin, kun selain tarvitaan) heti kun Australia Post skannaa paketin jakeluun: sinä päivänä klo 6:00 paikallista aikaa alkaen tai, kun Australia Post antaa toimitusikkunan, puoli tuntia ennen sen alkamista, kunhan Australia Postin oma seuranta vastaa; muulloin kerran tunnissa. Kun toimituspäivänä on kulunut muutama tunti ilman uutisia, Peek tarkistaa harvemmin, ellei aikaikkunaa ole ilmoitettu. Pelkkien seurantapalvelujen kautta se tarkistaa kerran tunnissa, hiljaisen päivän jälkeen 3 tunnin välein ja toimituspäivänä enintään 15 minuutin välein, kun pidät sen auki tai ilmoitukset ovat päällä. Kun toinen kuljetusyhtiö ottaa toimituksen hoitaakseen, Peek noudattaa pakettia toimittavan kuljetusyhtiön tahtia. Kahden uutisettoman päivän jälkeen (12 tunnin jälkeen, kun paketti näyttää yhä "Label created" tai "Received by carrier") Peek tarkistaa kerran tunnissa ja 6 tunnin välein seitsemän uutisettoman päivän jälkeen tilassa "Label created". Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Se voi ilmoittaa jokaisesta skannauksesta, tärkeistä vaiheista tai vain toimituspäivänä. Ulkomailla postitettua, Australiaan matkalla olevaa postilähetysnumerollista pakettia voidaan seurata Australia Postissa heti, kun Australia Post näyttää edistymistä.

## Kysymyksiä Australia Post -seurannasta

### Mitä pending tarkoittaa Australia Postin seurannassa?

Pakettia ei ole vielä skannattu Australia Postin järjestelmään: sitä ei ehkä ole vielä postitettu tai se jätettiin kadun kirjelaatikkoon. Sen pitäisi päivittyä 24–48 tunnissa. Myös vanha numero, jolla ei ole ollut tapahtumia yli 3 kuukauteen, näyttää tilan `Pending`.

### Kuinka kauan Australia Post säilyttää paketteja Parcel Lockerissa?

2 arkipäivää. Sen jälkeen paketti siirtyy lähimpään noutoa tarjoavaan postitoimistoon, joka säilyttää sitä 10 arkipäivää ennen palauttamista.

### Onko kaikissa Australia Postin paketeissa seurantanumero?

Ei. International Post Registered- ja International Economy (Air and Sea) -lähetyksissä ei ole seurantaa vakiona. Australiaan tulevassa paketissa seuranta riippuu lähettäjämaan postista tai kuriirista.

:::sources
- [Australia Post: Lost tracking number](https://auspost.com.au/help/parcel-tracking/tracking-support/lost-tracking-number) – mistä numero löytyy, ei nimihakua, ei-löytynyt-ilmoitukset
- [Australia Post: Help with tracking](https://auspost.com.au/help/parcel-tracking/tracking-support/help-with-tracking) – article ID, käsittelykeskukset, vain tuoreet tapahtumat
- [Australia Post: What your status means](https://auspost.com.au/help/parcel-tracking/tracking-support/what-your-status-means) – Pending, toimitusyritys, Sorry We Missed You -kortti, It's on its way ulkomailta tuleville lähetyksille, 2 tunnin aikaikkunan tekstiviesti
- [Australia Post: Tracking service](https://auspost.com.au/personal/receiving/tracking-service) – seuranta ilman tiliä, It's on its way, Redbank, Chullora ja Sunshine West
- [Australia Post: Taking longer than expected](https://auspost.com.au/help/parcel-tracking/taking-longer-than-expected) – Pending ja Ready for processing, 5 arkipäivää, käsittelykeskukset
- [Australia Post: Delays and disruptions](https://auspost.com.au/help/parcel-tracking/delays-and-disruptions) – Possible delay
- [Australia Post: Return to sender](https://auspost.com.au/help/delivered-parcel/return-to-sender) – Returned, Returning to sender, Contact sender
- [Australia Post: Missed parcel deliveries](https://auspost.com.au/personal/receiving/parcel-deliveries/missed-parcel-deliveries) – postitoimisto tai lokero epäonnistuneen toimituksen jälkeen, henkilöllisyystodistus, valtuutus noutoon, $7.55 siirto
- [Australia Post: Requested delivery but parcel at Post Office](https://auspost.com.au/help/delivered-parcel/parcel-at-post-office) – 10 arkipäivän säilytys, ei uudelleentoimitusta, $7.55 siirto, maksun poisto toimitusongelmailmoituksella
- [Australia Post: Transfer to another post office](https://helpandsupport.auspost.com.au/s/products-and-services?transfertoPO) – siirtolomake, näyttää yhä $7.20
- [Australia Post: 24/7 Parcel Lockers](https://auspost.com.au/help/collection-delivery/parcel-lockers) – 24/7 useimmissa paikoissa, 48 tuntia ilman viikonloppuja ja pyhäpäiviä, pääsykoodi, muistutus
- [Australia Post: Redirect parcel or change address](https://auspost.com.au/help/parcel-tracking/redirect-parcel-change-address) – uudelleenohjaussäännöt, ylimääräinen arkipäivä
- [Australia Post: Leave in a safe place (Safe Drop)](https://auspost.com.au/help/collection-delivery/safe-drop) – Safe Drop, toimituspäivän tekstiviesti, toimitusajat klo 7–17
- [Australia Post: AusPost app](https://auspost.com.au/personal/receiving/australia-post-app) – digitaaliset ilmoitukset, kortit kun ei liitetty, 2 tunnin toimitusikkuna
- [Australia Post: No recent update](https://auspost.com.au/help/parcel-tracking/no-recent-update) – ei skannauksia, 5 päivää, 10 arkipäivää, puhelinajat
- [Australia Post: Lost or late items](https://auspost.com.au/personal/receiving/parcel-deliveries/lost-late-items) – tiedustelulomake, MyPost-tili
- [Australia Post: Customs](https://auspost.com.au/help/parcel-tracking/international-parcel/customs) – enintään 15 päivää, pidempään maksujen kanssa, tullin kirjeet, Possible delay, tiedustelu lähettävältä postilta
- [Australia Post: International tracking](https://auspost.com.au/help/parcel-tracking/international-parcel/tracking) – palvelut ilman seurantaa, saapuva seuranta
- [Australia Post: Delivered status but parcel not received](https://auspost.com.au/help/delivered-parcel/parcel-not-received) – tarkistukset, toimituskuva, poliisi
- [Australia Post: Damaged parcel](https://auspost.com.au/help/delivered-parcel/damaged-parcel) – vahinkoarviointi
- [Australia Post: Compensation](https://auspost.com.au/personal/receiving/parcel-deliveries/compensation) – $100, kenelle maksetaan, 6 kuukautta, ota ensin yhteyttä myyjään
- [Australia Post: Complaints and feedback](https://auspost.com.au/about-us/corporate-information/complaints-and-feedback) – puhelinnumerot, StarTrack, postitoimiston apu
- [Australia Post: Help & support](https://auspost.com.au/help) – lomakkeet, chat
- [Australia Post: Expected delivery date](https://auspost.com.au/help/parcel-tracking/tracking-support/expected-delivery-date) – päivä tai väli, milloin sitä ei ole, arvio postinumerostasi
- [Australia Post: StarTrack tracking](https://auspost.com.au/help/startrack/tracking) – StarTrack samassa seurannassa ja AusPost-sovelluksessa
- [Australia Post: Scam alerts](https://auspost.com.au/about-us/about-our-site/online-security-scams-fraud/scam-alerts) – huijausviestit, scams@auspost.com.au
- [Australia Post: About us](https://auspost.com.au/about-us) – 4 100 postitoimistoa
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mitä Peek lukee, arvioitu päivä ja aikaikkuna, linkit
:::
