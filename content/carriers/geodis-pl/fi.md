---
title: GEODIS Poland seuranta: PL-numero, tilat ja toimitus
description: Seuraa GEODIS Polandin (ent. PEKAES) lähetystä Strefa Klientassa: PL + 16 numeroa, tilakoodit, lavatoimitus, reklamaatiot ja +48 22 460 26 26.
slug: geodis-poland-paketin-seuranta
published: 2026-12-02
updated: 2026-12-02
---

GEODIS Poland (GEODIS Road Network, kotipaikka Błonie, aiemmin PEKAES siihen asti kun GEODIS osti sen vuonna 2021) on SNCF:n omistaman GEODIS-konsernin puolalainen lava- ja pakettiverkosto, jonka vakiotoimitusaika Puolan sisällä on 24–48 tuntia (lavat yksityisosoitteisiin toimitetaan maanantaista perjantaihin klo 8:00–16:00). Seuraava askel riippuu siitä, mitä lähettäjä on antanut:

- **PL-alkuinen 16-numeroinen koodi tai linkki Strefa Klientaan:** GEODIS Polandin lähetys, paketti tai lava. Liitä jompikumpi yllä olevaan kenttään tai hae numerolla GEODIS Polandin omassa seurannassa, [Strefa Klienta](https://strefaklienta.pekaes.geodis.pl/en/).
- **Muu GEODIS-numero:** Peek lukee yhden toisen GEODIS-seurannan, GEODIS Francen, jonka numerot alkavat 1G:llä (alla). Osoitteen geodis.com haku löytää lento-, meri- ja viimeisen mailin lähetykset ja ohjaa maantiekuljetukset Strefa Klientaan.
- **Ei numeroa:** kauppa tai lähettäjä antaa sen, yleensä tilausvahvistuksessa tai lähetysilmoituksessa.

## GEODIS Polandin seurantanumero: muoto ja mistä sen löytää

GEODIS palvelee vain yrityksiä, joten numero on sillä taholla, joka lähetti sinulle tavaraa GEODISin kautta — tavallisesti verkkokaupalla tai valmistajalla: jos numero puuttuu, kysy lähettäjältä. Eikö vieläkään löydy? Katso [miten löydät seurantanumeron](guide:find-tracking-number).

| Numero (keksitty) | Mikä se on |
| --- | --- |
| `PL4829105736491827` | PL ja 16 numeroa: GEODIS Polandin lähetysnumero, josta seuranta käyttää nimeä "Shipment No.". |
| `1G0000000000` | 1G ja 10 isoa kirjainta tai numeroa: Ranskan [GEODISin](carrier:geodis) numero, jota seurataan GEODISin ranskalaisessa vastaanottajaportaalissa, ei Strefa Klientassa. |

Kirjoita numero Strefa Klientassa kenttään "Enter Shipment No." ja paina "Search". Jos seuranta vastaa `Shipment with such number does not exist`, se ei tunne numeroa: ota yhteyttä kauppaan tai lähettäjään, kuten GEODIS neuvoo numeron ollessa toimimaton. Puolankielinen vastaus `Proszę wprowadzić właściwy numer przesyłki.` pyytää kelvollista lähetysnumeroa: tarkista kirjoitusvirheiden varalta.

## Mitä GEODIS Polandin seurantatilat tarkoittavat

Strefa Klienta toimii puolaksi ja englanniksi. Haku näyttää ensin yhteenvedon: tilan, toimitusmaan, terminaalit, päivämäärät, kollimäärän sekä toimitusosoitteen postinumeron ja paikkakunnan. Linkki "Details" avaa skannaukset kellonaikoineen ja terminaalipaikkakuntineen. Englanninkielisen sivun ilmaukset siinä järjestyksessä kuin lähetys ne yleensä kohtaa:

| GEODIS näyttää | Mitä se tarkoittaa sinulle |
| --- | --- |
| `Received from the sender` | GEODIS on noutanut lähetyksen lähettäjältä. |
| `Inbound Scan From Driver to Terminal` | Kuljettaja on tuonut lähetyksen terminaaliin: keräilyterminaaliin noudon jälkeen tai, tilan `Outbound for Delivery` jälkeen, jakeluterminaaliin ajokierroksen päätteeksi. Jos sitä ennen ei ole merkintää `Consignee Absent` tai `Failed delivery (SMS)`, kyseisellä kierroksella ei tehty toimitusyritystä: lähetys odottaa seuraavaa kierrosta. |
| `Outbound Scan from (Collection) Terminal to Line-haul` | Lähetys on lähtenyt kyseisestä terminaalista runkokuljetuksella kohti osoitettasi palvelevaa terminaalia. |
| `Inbound Scan from Line-haul to (Delivery) Terminal` | Lähetys on saapunut jakelusta vastaavaan terminaaliin. |
| `Awaiting Delivery` | Lähetys odottaa kyseisessä terminaalissa jakelukierrosta. |
| `Outbound for Delivery` | Lähetys on jakeluautossa. |
| `Consignee Absent` | Kuljettaja ei tavoittanut sinua paikalla. |
| `Failed delivery (SMS)` | Toimitusyritys epäonnistui, mikä on vahvistettu tekstiviestillä. |
| `Awaiting designation of new delivery date` | GEODIS odottaa uuden toimituspäivän määrittämistä. |
| `Awaiting Decision` | GEODIS odottaa lähettäjän ohjeita. |
| `Delivery Refusal` | Vastaanottaja kieltäytyi ottamasta lähetystä vastaan. |
| `Request for Return` | GEODIS on saanut palautusohjeen: lähetys on matkalla takaisin lähettäjälle, mutta ei vielä perillä. |
| `Delivered` | Toimitettu. `Delivered (SMS)` tarkoittaa samaa tekstiviestivahvistuksella. |
| `Claim Received` | Reklamaatio on kirjattu. Kyse on vain merkinnästä; lähetys ei liiku. |

Muutama merkintä kertoo viivästyksestä: `Stopped at Hub` ja `Stopped at Collection Terminal` (lähetys on pysäytetty lajittelukeskuksessa tai lähtöterminaalissa), `Not Dispatched` (se myöhästyi suunnitellulta autolta tai kierrokselta, mutta on yhä verkostossa) sekä `Failure`. Rivi, joka alkaa sanalla `Pseudoscan`, kumoaa sitä edeltävät toimitus-, palautus- ja reklamaatioskannaukset. Puolankielinen sivu näyttää samat vaiheet puolaksi, esimerkiksi `wydanie do dostawy` jakelussa olevalle ja `doręczone` toimitetulle lähetykselle. Lisää vaiheista löydät oppaasta [seurantatilat](guide:tracking-statuses).

## GEODISin toimitus Puolassa: kotiintoimitus, ennakkoilmoitus ja nouto

Toimitusehdot määritellään GEODISin yleisissä ehdoissa, jotka tulivat voimaan 4. marraskuuta 2024. Ne sitovat toimeksiantajaa eli kuljetuksen tilannutta yritystä (yleensä kauppaa), ja suurin osa toimitussäännöistä koskee lava- eli kappaletavaralähetyksiä:

- **Epäonnistunut toimitus.** Jos et ole paikalla, kuljettaja jättää ilmoituksen käynnistä. Toisen epäonnistuneen yrityksen jälkeen lähetys palautuu lähettäjälle; se palautuu myös, jos kieltäydyt vastaanotosta tai lähettäjä antoi virheellisen osoitteen. Katso [epäonnistunut toimitus](guide:missed-delivery) ja [palautettu lähettäjälle](guide:returned-to-sender).
- **Lavat yksityisosoitteeseen.** GEODIS toimittaa ne vain arkipäivinä maanantaista perjantaihin klo 8:00–16:00. Toimeksiantajan on annettava matkapuhelinnumerosi: GEODIS lähettää siihen toimitusilmoituksia ja sopii toimituksesta etukäteen puhelimitse, tekstiviestillä tai sähköpostilla soittaen viimeistään sinä päivänä, jona toimitus voidaan tehdä. Jos sinua ei tavoiteta kahden arkipäivän kuluessa, GEODIS ottaa yhteyttä toimeksiantajaan ja palauttaa lähetyksen lähettäjälle.
- **Purku.** Kuljettaja purkaa yksityisosoitteeseen tulevan lavalähetyksen maan tasalle tai lähimmälle turvalliselle päällystetylle paikalle, jos kuorma-auto ei voi pysähtyä turvallisesti osoitteeseen. Sisäänkanto ("wniesienie"), täsmällinen kellonaika sekä toimitus ennen klo 10:00 tai 12:00 (vain tietyt postinumerot) ovat erillisiä lisäpalveluita, jotka toimeksiantaja voi tilata.
- **Nouto terminaalista.** Kun toimeksiantaja pyytää noutoa GEODISin terminaalista, lähetys odottaa 48 tuntia arkipäivinä laskettuna kyseisestä ohjeesta. Nouto onnistuu maanantaista perjantaihin klo 11:00–16:00; sen jälkeen lähetys palautuu lähettäjälle.
- **Postiennakko.** Voit maksaa käteisellä, kortilla, BLIKillä tai muulla GEODISin hyväksymällä käteisettömällä maksutavalla enintään 10 000 PLN:ään asti.
- **Kuittaus.** Allekirjoitat kuljettajan päätteelle tai rahtiasiakirjoihin. GEODISin ehtojen mukaan sisältöä ei saa tarkistaa ennen allekirjoitusta, joten tarkasta pakkaus huolellisesti ja kirjaa mahdolliset vauriot tai puutteet asiakirjoihin heti.

## GEODIS Polandin lähetys myöhässä, vaurioitunut tai kadonnut

**Seuranta ei päivity.** Jos skannaukset pysähtyvät päiviksi, katso [seuranta ei päivity](guide:tracking-not-updating) ja kysy kaupalta.

**Myöhässä.** Puolan kuluttajaviranomainen UOKiK toteaa, että myyjän on toimitettava tavara viivytyksettä ja viimeistään 30 päivän kuluessa ostosta, ellei toisin ole sovittu. Tämän jälkeen voit antaa myyjälle lisäaikaa, ja jos tavara ei silti saavu, purkaa kaupan.

**Vaurioituneet tai puuttuvat tuotteet.** Laadi kuljettajan kanssa toimitushetkellä vahinkoilmoitus ("protokół szkody") GEODISin lomakkeelle molempien allekirjoituksin. Ilmoita piilevistä vaurioista tai puutteista GEODISille 7 päivän kuluessa vastaanotosta; korvausta hakevan on osoitettava vaurion syntyneen ennen toimitusta. Säilytä tavarat GEODISin tarkastusta varten ja ota kuvat, joissa näkyvät päivämäärä ja kellonaika. GEODISin reklamaatiolomake muistuttaa, ettei pelkkä vahinkoilmoitus vielä ole reklamaatio. Katso [vaurioitunut paketti](guide:damaged-parcel).

**Kuka reklamoi.** GEODISin ehtojen mukaan reklamaation tekee toimeksiantaja tai tämän kirjallisesti valtuuttama taho. Reklamaatio toimitetaan kirjallisesti Błonien reklamaatio-osastolle viivytyksettä: 14 päivän kuluessa vastaanotosta vaurion tai puutteen osalta ja 21 päivän kuluessa suunnitellusta toimituspäivästä viivästyksen tai katoamisen osalta. Ostajana asioit kaupan kanssa: UOKiK:n mukaan myyjä vastaa paketista siihen asti, kunnes vastaanotat sen, vaikka vahingon olisi aiheuttanut kuljetusyhtiö, joten teet valituksen myyjälle, joka hakee korvausta kuljetusyhtiöltä.

## GEODIS Polandin yhteystiedot ja asiakaspalvelu

GEODISin kanavat Puolassa, tarkistettu 14. marraskuuta 2026:

- **Asiakaspalvelu (Dział Obsługi Klienta):** +48 22 460 26 26, kuten Strefa Klientan puolankielisellä sivulla ilmoitetaan. Aukioloaikoja ei mainita.
- **Reklamaatiot postitse:** Dział Reklamacji, ul. Spedycyjna 1, 05-870 Błonie. Reklamaatio- ja vahinkoilmoituslomakkeet löytyvät Strefa Klientasta.
- **Toimipisteet:** [GEODISin Puolan yhteystietosivu](https://geodis.com/pl-pl/skontaktuj-sie-z-nami) listaa 42 toimipaikkaa Puolassa osoitteineen, mukaan lukien GEODIS Road Networkin yksiköt.
- **Verkkolomake:** geodis.com-sivuston lomake on tarkoitettu hintatarjouksille ja vaatii yrityksen nimen — se on suunnattu yritysasiakkaille.

## GEODIS Polandin paketin seuranta Peekissä

PL ja 16 numeroa ei ole yksinomaan GEODISin käyttämä muoto (PL viittaa Puolaan), joten Peek ei tunnista GEODIS Polandia pelkästä numerosta. Liitä numero silti: Peek seuraa yli 4 500 kuljetusyhtiötä. Se kysyy GEODIS Polandilta, tunteeko tämä numeron, ja näyttää "GEODIS Poland has this parcel.", kun osuma löytyy. Jos GEODIS ei vielä listaa lähetystä, paketti näyttää tekstit "Probably GEODIS Poland" ja "Waiting for GEODIS Poland’s first scan" Peekin jatkaessa tarkistuksia; jos numero ei näy viikonkaan jälkeen, Peek ehdottaa numeron varmistamista lähettäjältä tai toisen kuljetusyhtiön valitsemista. Voit asettaa yhtiön itse painamalla "Change" kuljetusyhtiöriviltä ja valitsemalla "GEODIS Poland" kohdasta "Fits this number" tai hakemalla sitä — myös hakusana Pekaes löytää sen. Pelkkä "GEODIS" tarkoittaa GEODIS Francea. Jo lisätyllä paketilla käytä vaihtoehtoa "Change carrier". Strefa Klienta -linkki, jossa numero on mukana, ei vaadi tätä: Peek tunnistaa sen suoraan GEODIS Polandiksi.

Peek lukee Strefa Klientaa englanniksi ja näyttää tilan, jokaisen skannauksen GEODISin englanninkielisellä tekstillä terminaalin paikkakuntineen, toimitusajan ja kohdemaan. Puolalaisten terminaalien skannaukset luetaan Varsovan ajassa; ulkomailla sijaitseva terminaali käyttää omaa paikallista aikaansa. Peek näyttää jokaisen kellonajan oman laitteesi aikavyöhykkeessä; osoitteessa peektracker.com sekä iPhone- ja Android-sovelluksissa historian lopussa lukee "Times are in your time zone:" ja aikavyöhykkeen nimi. Kun `Pseudoscan`-rivi kumoaa aiemmat skannaukset, Peek poistaa nekin, ja `Claim Received` jättää tilan ennalleen. GEODISin seuranta ei anna arvioitua toimituspäivää, painoa, palvelun nimeä, vastaanottajan nimeä eikä toimitustodistusta. Peek jättää pois toimituksen postinumeron, kollimäärän, terminaalikoodit sekä huomautukset, joissa voi näkyä allekirjoittajan nimi. Kun lähetys on matkalla, Peek voi päättää karttasi reitin toimituspaikkakunnalle; jaetut linkit eivät näytä sitä.

Kun lähetys on sinulla auki tai toimituspäivänä ilmoitusten ollessa päällä, Peek tarkistaa tilan jopa 10 minuutin välein, ja sinä päivänä jona GEODIS skannaa lähetyksen jakeluun jopa 2 minuutin välein klo 6:00 paikallista aikaa alkaen, kunhan GEODISin oma seuranta vastaa (pelkkien seurantapalveluiden kautta tunnin välein, hiljaisen vuorokauden jälkeen 3 tunnin välein ja sinä päivänä jopa 15 minuutin välein); muulloin tunnin välein. Kahden päivän hiljaisuuden jälkeen (12 tunnin jälkeen, jos tilana on yhä "Label created" tai "Received by carrier") Peek tarkistaa tunnin välein, ja 6 tunnin välein seitsemän päivän jälkeen ilman uutisia tilassa "Label created". Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Voit valita ilmoitukset jokaisesta skannauksesta, tärkeistä vaiheista tai vain toimituspäivästä. Peek ei voi sopia toimituspäivää, järjestää noutoa tai tehdä reklamaatiota: soita GEODISille tai ota yhteyttä kauppaan.

## Kysymyksiä GEODIS Polandin seurannasta

### Onko GEODIS Poland sama kuin PEKAES?

Kyllä. GEODIS osti PEKAESin vuonna 2021, ja verkostoa ylläpitää nykyään GEODIS Road Network. Sen seuranta toimii yhä osoitteessa strefaklienta.pekaes.geodis.pl.

### Kuinka kauan GEODISilla kestää pakettien ja lavojen toimitus Puolassa?

GEODIS ilmoittaa Puolan sisällä vakioajaksi 24–48 tuntia tai pikatoimituksella seuraavan päivän ennen puoltapäivää. Ehtojen mukaan enintään 30 kg:n paketeilla on 48 tuntia noudosta (ilman viikonloppuja ja pyhäpäiviä) ja lavoilla 2 arkipäivää, kummallakin "pääsääntöisesti".

### Toimittaako GEODIS lauantaisin Puolassa ja kantaako kuljettaja tilauksen sisään?

GEODISin ehdot eivät mainitse lauantaitoimituksia: yksityisosoitteiden lavat toimitetaan maanantaista perjantaihin klo 8:00–16:00 maan tasalle. Sisäänkanto ("wniesienie") on saatavilla vain lavalähetyksille lähettäjän tilaamana (enintään 300 kg, enintään 150 m purkupaikasta, enintään toiseen kerrokseen ilman hissiä).

### Montako toimitusyritystä GEODIS Poland tekee ja kuinka kauan terminaalinouto odottaa?

Toisen epäonnistuneen yrityksen jälkeen lähetys palautuu lähettäjälle. Kun lähettäjä pyytää terminaalinoutoa, lähetys odottaa 48 tuntia (arkipäivinä laskettuna) ja sen voi noutaa maanantaista perjantaihin klo 11:00–16:00.

### Mikä on GEODIS Polandin asiakaspalvelunumero ja miten ilmoitan vahingosta?

Soita numeroon +48 22 460 26 26 (Dział Obsługi Klienta). Näkyvästä vauriosta allekirjoita vahinkoilmoitus ("protokół szkody") kuljettajan kanssa; ilmoita piilevästä vauriosta 7 päivän kuluessa vastaanotosta ja ota verkkokauppatilauksissa yhteys kauppaan (toimeksiantaja tekee kirjallisen reklamaation 14 päivän kuluessa vastaanotosta vauriosta tai 21 päivän kuluessa suunnitellusta toimituspäivästä viivästyksestä tai katoamisesta).

:::sources
- [GEODIS Poland: Strefa Klienta, shipment tracking](https://strefaklienta.pekaes.geodis.pl/en/) – hakukenttä ja painike (luettu 14. marraskuuta 2026), tuntemattoman numeron vastaus, reklamaatio- ja vahinkoilmoituslomakkeet
- [GEODIS Poland: Strefa Klienta, Śledzenie przesyłek](https://strefaklienta.pekaes.geodis.pl/pl/) – asiakaspalvelunumero, yleiset ehdot
- [GEODIS Road Network: Ogólny Regulamin Świadczenia Usług, from 4 November 2024](https://strefaklienta.pekaes.geodis.pl/pl/?file=files/pekaes/Dla%20Klienta%20-%20nowe%20www/GEODIS_SK/GEODIS%20RN_Ogolny%20Regulamin%20Swiadczenia%20Uslug_od%2004.11.2024.pdf) – toimeksiantaja, toimitusyritykset, lavat yksityisosoitteisiin, ennakkoilmoitus, purku, sisäänkanto, terminaalinouto, postiennakko, kuittaus, toimitusajat, reklamaatiot
- [GEODIS Road Network: Formularz zgłoszenia reklamacji](https://strefaklienta.pekaes.geodis.pl/pl/?file=files/pekaes/Dla%20Klienta%20-%20nowe%20www/GEODIS_SK/GRN%20Formularz%20zgloszenia%20reklamacji.pdf) – reklamaatio-osoite, vahinkoilmoitus ei ole reklamaatio
- [GEODIS: Śledź swoją przesyłkę](https://geodis.com/pl-pl/sledz-swoja-przesylke) – mistä numero löytyy, lento-, meri- ja viimeisen mailin lähetykset geodis.comissa, maantiekuljetukset omassa seurannassa, toimimaton numero
- [GEODIS: Twój obszar roboczy](https://geodis.com/pl-pl/twoj-obszar-roboczy) – Strefa Klienta GEODISin seurantana
- [GEODIS: Transport palet i paczek](https://geodis.com/pl-pl/uslugi-transportowe/transport-palet-i-paczek) – vain yrityksille, kuljetusajat
- [GEODIS: Skontaktuj się z nami](https://geodis.com/pl-pl/skontaktuj-sie-z-nami) – yhteydenottolomake, 42 toimipaikkaa
- [GEODIS: Historia](https://geodis.com/pl-pl/historia) – PEKAES ostettu 2021, SNCF
- [UOKiK: Odpowiedzialność za przesyłkę](https://prawakonsumenta.uokik.gov.pl/prawa-ogolne/odpowiedzialnosc-sprzedawcy-za-przesylke/) – myyjän vastuu toimitukseen asti
- [UOKiK: Wydanie towaru](https://prawakonsumenta.uokik.gov.pl/prawa-ogolne/wydanie-towaru/) – 30 päivää, lisäaika, kaupan purku
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numeron muoto, linkit Strefa Klientaan, tilamuotoilut, kierrokselta terminaaliin palautuminen, GEODIS Francen numerot, mitä Peek lukee
:::
