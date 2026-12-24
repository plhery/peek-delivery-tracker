---
title: DPD UK seuranta: tilat, Pickup-pisteet ja yhteystiedot
description: Seuraa DPD UK -pakettia pakettinumerolla tai saapumisilmoituskortilla: tilojen merkitykset, 1 tunnin Predict-aikaikkunat, 6 000+ Pickup-pistettä ja 0121 275 0500.
slug: dpd-uk-paketin-seuranta
published: 2026-12-03
updated: 2026-12-25
---

DPD UK (osa Geopostia ja La Poste -konsernia) toimittaa verkkokauppojen paketteja eri puolilla Isoa-Britanniaa. Seuraa pakettiasi [DPD:n seurantasivulla](https://track.dpd.co.uk/) pakettinumerolla (havaituissa on 14 numeroa, ja monet alkavat numeroilla `1550` tai `1597`) tai "sorry we missed you" -kortin numerolla ja postinumerolla, tai liitä pakettinumero yllä olevaan kenttään. Toimituspäivänä DPD Predict lähettää yhden tunnin toimitusikkunan tekstiviestillä ja sähköpostilla ja antaa sinun ohjata paketin naapurille, turvalliseen paikkaan tai yhteen yli 6 000 DPD Pickup -pisteestä.

## Mistä löydän DPD-seurantanumeroni?

Paketin lähettäneellä kaupalla on numero. Voit myös napauttaa linkkiä DPD:n sähköpostissa tai tekstiviestissä. Jos kuljettaja jätti "sorry we missed you" -kortin, numero on viivakoodin vieressä, ja DPD:n seurantasivu hyväksyy myös kortin numeron. Kadonnut? Katso [miten löydät seurantanumerosi](guide:find-tracking-number).

DPD:n omilla sivuilla ei kuvata numeromuotoa. DPD UK:n seurannassa nähdyissä pakettinumeroissa on 14 numeroa, ja monet alkavat numeroilla `1550` tai `1597`; DPD:n sivu saattaa tulostaa niiden perään tarkistusmerkin.

| Numero (keksitty) | Mikä se on |
| --- | --- |
| `15501234567890` | DPD UK -pakettinumero: 14 numeroa, jotka alkavat `1550` (tai `1597`). |
| `15501234567890Q` | Sama numero, jonka lopussa on DPD:n tarkistusmerkki. |
| `19999999999980` | Mitkä tahansa muut 14 numeroa: voi olla DPD UK, muu DPD-maa tai toinen kuljetusyhtiö. |

Myös muut DPD-maat käyttävät 14 numeroa, samoin kuin [DHL eCommerce UK](carrier:dhl-ecommerce-uk), SEUR ja BRT, joten pelkät numerot eivät todista, kenellä pakettisi on. DPD:n viestit sen sijaan todistavat: sen tekstiviestit tulevat nyt lähettäjältä "DPD UK" (tai "DPD Local" tai "DPDgroup UK"), ja tekstissä näkyy kaupan nimi. DPD Local on DPD:n sisarbrändi. Irlannissa paketit kulkevat [DPD Irelandin](carrier:dpd-ie) kautta, jolla on omat numeronsa.

## DPD:n seurantatilojen selitykset

DPD UK:n seuranta on vain englanniksi. Nämä ovat rivit, jotka useimmat paketit näyttävät järjestyksessä:

| DPD sanoo | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `We've received your order details, but have not yet received your parcel` | Kauppa on tilannut toimituksen. Paketti ei ole vielä DPD:llä. | "Label created" |
| `We've received your order details, and we're expecting your parcel shortly` | Etiketti on tilattu, ja DPD odottaa lähettäjän vievän paketin DPD Pickup Shopiin. | "Label created" |
| `Your parcel has been dropped off at a DPD Pickup Shop` | Paketti jätettiin DPD Pickup Shopiin. | "Received by carrier" |
| `We have your parcel and it's on its way to our depot`, `We have your parcel and it's on its way to you` | DPD on noutanut sen ja vie sitä varikolle tai matkalle luoksesi. | "In transit"; varikkorivi näyttää "Received by carrier", kun sitä ei edeltänyt jättö Pickup Shopiin |
| `Your parcel has arrived at our depot`, `Your parcel is at our depot` | DPD:n varikolla lajiteltavana. | "In transit" |
| `Your parcel is at our depot ready for delivery` | Varikolla valmiina jakelukierrokselle. Myöhemmin sama rivi kuuluu `Your parcel is at our depot`. | "In transit" |
| `A notification has been sent to advise you when the delivery will take place` | DPD on lähettänyt sinulle tekstiviestin tai sähköpostin, jossa on toimituspäivä tai tunnin aikaikkuna. | Edellinen tila pysyy |
| `As requested, your parcel will now be delivered on Thu 05 November 2026 at 11:00` | Valitsit toisen toimituspäivän, joskus kellonajan kera. Päivä ja tunti vaihtelevat. | Edellinen tila pysyy |
| `Your parcel will be with you today`, `Your parcel will be with you today between 14:18 and 15:18` | Jakelussa tänään, ja mukana arvioitu kellonaika silloin, kun DPD antaa sellaisen. Ajat vaihtelevat. | "Out for delivery" |
| `As requested, your parcel will now be left in your selected safe place` | Sinä (tai DPD-sovelluksesi asetukset) valitsit turvallisen paikan, ja kuljettaja jättää paketin sinne. | Edellinen tila pysyy |
| `We missed you. Your driver won't be back today but we'll be back Wed 28 October with your parcel` | Kuljettaja ei päässyt toimittamaan ja palaa DPD:n ilmoittamana päivänä; päivä vaihtelee. DPD:n rivillä näkyy myös kuljettajan nimi, jonka Peek jättää pois. | "Delivery attempted" |
| `Your parcel has been delivered` | Toimitettu. Otsikko lisää kellonajan ja päivän. | "Delivered" |
| `Your parcel is waiting for you at home (left in safe place)` | Toimitettu ja jätetty turvalliseen paikkaasi. | "Delivered" |
| `Your delivery has been cancelled` | Lähettäjä perui toimituksen. DPD pyytää sinua ottamaan yhteyttä nimettyyn kauppaan. | "Needs attention" |

`We have X-rayed your parcel as part of our normal security procedures` on rutiinitarkistus: mitään ei tarvitse tehdä ("In transit" Peekissä). DPD UK:n ulkomaille lähettämässä paketissa rivi `Your parcel has left our sortation facility and is on it's onwards journey` (DPD:n kirjoitusasu) tarkoittaa, että se on lähtenyt Isosta-Britanniasta, ja historia jatkuu jakelukumppanin riveillä: `The parcel is in transit to its final destination`, `The parcel is undergoing customs clearance` ja `Duties and Taxes paid` ("At customs" Peekissä), `The parcel has now cleared customs`, `The parcel has arrived at the delivery depot`, `The parcel is on the vehicle for delivery` ("Out for delivery") ja `The parcel has been delivered` ("Delivered"). Rivit ilman sulkeissa olevaa vaihetta näkyvät tilassa "In transit".

## DPD:n toimitusvaihtoehdot, Pickup-pisteet ja epäonnistuneet toimitukset

**Predict.** DPD lähettää yhden tunnin toimitusikkunan tekstiviestillä ja sähköpostilla. Se saapuu toimituspäivänä, kun kuljettaja on lastannut pakettiauton, yleensä kello 12:00 mennessä. Reaaliaikainen kartta tarkentaa sen sitten 15 minuutin aikaikkunaksi. Itse aikaikkunaa ei voi vaihtaa.

**Toimituksen muuttaminen.** Edellisenä iltana ja toimituspäivänä tekstiviesti, sähköposti tai DPD-sovellus antaa sinun valita toisen päivän, naapurin, turvallisen paikan tai DPD Pickup Shopin, tai korottaa toimituksen ajalle ennen 10:30 tai ennen 12:00, iltapäiväksi tai lauantaiksi tai sunnuntaiksi. Jos lähettäjä pyysi kuittauksen, osaa näistä vaihtoehdoista ei tarjota. Jos haluat lähettää sen [toiseen osoitteeseen](guide:change-delivery-address), ota yhteyttä kauppaan.

**Et ollut kotona.** DPD kokeilee automaattisesti naapuria. Sen ehtojen mukaan naapuri on joku, joka asuu tai työskentelee 50 metrin kävelymatkan sisällä. Voit nimetä etukäteen ensisijaisen naapurin tai turvallisen paikan. Muutoin kuljettaja jättää kortin, ja voit valita uuden päivän, turvallisen paikan, naapurin tai Pickup Shopin viitenumerollasi ja postinumerollasi. DPD:n sivuilla ei kerrota, kuinka monta yritystä se tekee. Jos olit kotona eikä kuljettaja tullut, DPD:n seurantasivu näyttää, mihin kuljettaja jätti "sorry we missed you" -kortin, ja antaa sinun valita uuden toimituksen tai noudon; kuljettaja ei voi palata samana päivänä. Sanooko seuranta toimitetuksi, mutta et löydä pakettia? Tarkista ensin turvallinen paikkasi ja naapurisi, sillä DPD kokeilee naapuria automaattisesti, ja katso sitten [merkitty toimitetuksi, mutta ei vastaanotettu](guide:delivered-not-received).

**Pickup-pisteet.** DPD:llä on yli 6 000 Pickup-pistettä, mukaan lukien Sainsbury'sin, Post Officen, Co-opin, Morrisonsin, Argosin ja Matalanin toimipaikat. Sinne ohjattu paketti on yleensä noudettavissa seuraavana päivänä. Ota mukaan kaksi henkilötodistusta: kuvallinen henkilötodistus ja jokin asiakirja, jossa näkyy osoitteesi, kuten sähkölasku. DPD:n seurantasivu näyttää päivän, johon mennessä paketti on noudettava; DPD ei julkaise kiinteää päivien määrää. DPD-sovellus tarjoaa myös toimituksen pakettiautomaattiin.

## DPD-paketti jäänyt saapumatta, myöhässä tai vahingoittunut

**Viivästykset.** DPD:n toimitusajat ovat arvioita. Jos alueellasi on viivästys, seurantasivu voi näyttää sen uudella arvioidulla päivällä, ja DPD:n [Service Disruption -sivu](https://www.dpd.co.uk/content/products_services/uk_issues.jsp) tarkistaa postinumerosi. Jos mikään ei liiku päiviin, lue [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating) ja kysy kaupalta.

**Kadonnut tai vahingoittunut.** Sopimus DPD:n kanssa on kaupalla, joten se tekee korvausvaatimuksen. DPD:n ehtojen mukaan lähettäjän on ilmoitettava katoamisesta tai vahingosta 14 päivän kuluessa lähettämisestä ja tehtävä vaatimus vuoden kuluessa. Säilytä pakkaus ja ota valokuvia. Kadonneesta paketista DPD voi pyytää sinua allekirjoittamaan kirjeen, joka vahvistaa, ettei paketti koskaan saapunut.

**Toimittamatta jäänyt.** DPD voi palauttaa paketin, jota se ei pysty toimittamaan, aikaisintaan 5 kalenteripäivän kuluttua.

**Tuontimaksut.** Ison-Britannian ulkopuolelta saapuviin paketteihin voi sisältyä arvonlisävero tai tulli, jonka kuljetusyhtiö laskuttaa. GOV.UK kertoo, että yhtiö säilyttää pakettia yleensä noin 3 viikkoa ja palauttaa sen lähettäjälle, jos maksua ei makseta.

> DPD ei koskaan pyydä sinua maksamaan "redelivery fee" -maksua sähköpostissa, tekstiviestissä tai iMessage-viestissä olevan linkin kautta. Viesti sähköpostiosoitteesta tai satunnaisesta numerosta lähettäjän "DPD" sijaan on huijaus. Välitä epäilyttävät tekstiviestit numeroon 7726. DPD sanoo, että se lähettää päivitykset nyt WhatsAppilla tai, jos et käytä WhatsAppia, tekstiviestillä, ei koskaan iMessagella, ja sen linkit käyttävät vain sen omia sivustoja dpd.co.uk, dpdlocal.co.uk ja dpdgroup.co.uk: samankaltaiset kirjoitusasut ovat huijauksia. Ilmoita epäilyttävistä sähköposteista osoitteeseen report@phishing.gov.uk.

## DPD UK puhelinnumero ja asiakaspalvelu

Sivustolla dpd.co.uk 14. marraskuuta 2026 ilmoitettujen tietojen mukaan:

- **Puhelin:** 0121 275 0500, maanantaista perjantaihin 8:00–18:30, lauantaina 8:00–16:00, sunnuntaina 9:00–15:00, pois lukien pyhäpäivät. DPD arvioi jonotusajaksi 5–10 minuuttia. Pidä pakettinumerosi ja postinumerosi valmiina.
- **Chat:** [yhteystietosivulla](https://www.dpd.co.uk/content/how-can-we-help/contact.jsp), joka kertoo chatin olevan auki 24/7; aloita syöttämällä viitenumero ja toimituspostinumero.
- **DPD-sovellus:** chattaa tai soita seurantakartan alla olevista painikkeista; DPD kertoo sovelluksesta soitetun puhelun menevän jonon kärkeen.
- **Posti:** Customer Services, DPD UK, Roebuck Lane, Smethwick, B66 1BY.

## Seuraa DPD UK -paketteja Peekillä

[Peek](/) tunnistaa 14-numeroisen DPD-numeron, mutta muoto on yhteinen muillekin, joten Peek kysyy sitä käyttäviltä kuljetusyhtiöiltä, tuntevatko ne numeron: DPD UK:lta ensin, kun numero alkaa `1550` tai `1597`, muutoin ensin omaa maatasi palvelevilta yhtiöiltä. Kun DPD UK tuntee sen, kuljetusyhtiörivi sanoo DPD UK "has this parcel", ja Peek seuraa sitä siellä. Jos rivi sanoo "not found yet · Peek keeps checking" tai nimeää toisen yhtiön, paina "Change" ja valitse "DPD UK". Linkki sivulle track.dpd.co.uk tai tracking.dpd.co.uk parametrilla `reference=` tai `parcelNumber=` nimeää DPD UK:n heti. Tilaus- ja noutoviitteitä, jotka vaativat postinumeron, ei seurata.

DPD UK:n skannauksissa ei ole aikavyöhykettä: Peek lukee ne Ison-Britannian ajassa, näyttää ne omalla aikavyöhykkeelläsi ja listaa DPD:n oman historian. Osoitteessa peektracker.com sekä iPhone- ja Android-sovelluksissa historia päättyy tekstiin "Times are in your time zone:" ja aikavyöhykkeen nimeen. Tilat säilyttävät DPD:n englanninkielisen sanamuodon, ja peruttu toimitus näkyy tilassa "Needs attention". Peek voi ilmoittaa sinulle tilan muuttuessa.

DPD ei anna paikkakuntaa skannauksilleen, eikä Peek lue DPD:n arvioitua päivää tai Predict-ikkunaa. Se jättää pois tietosi, viitteet ja toimituskuvat. Peek näyttää toimituksen tilanneen kaupan muodossa "From …" DPD:n sivun mukaisesti, paitsi paketissa, jonka lähettäjä vei Pickup Shopiin: sen etiketin tilannut tili ei lähettänyt sitä (palautusetiketissä se on kauppa, jonne paketti palaa). DPD kierrättää numeroita muutaman kuukauden jälkeen, joten vanha numero voi näyttää uudemman paketin.

Kun pidät pakettia auki tai sen toimituspäivänä ilmoitusten ollessa päällä, Peek tarkistaa enintään 10 minuutin välein tai enintään 2 minuutin välein (5 minuutin välein, kun tarkistus avaa DPD UK:n seurannan selaimessa) kello 6:00 Ison-Britannian aikaa alkaen päivänä, jona DPD ilmoittaa paketin olevan jakelussa, kunhan DPD UK:n oma seuranta vastaa; muutoin tunnin välein. Seurantapalveluiden kautta tahti on tunnin välein, hiljaisen vuorokauden jälkeen 3 tunnin välein ja enintään 15 minuutin välein päivänä, jona paketti on jakelussa, samalla ehdolla. Kun toimituspäivänä on kulunut muutama tunti ilman uutisia, Peek tarkistaa harvemmin. Kahden uutisettoman päivän jälkeen (12 tunnin kuluttua, kun paketti näyttää yhä "Label created" tai "Received by carrier") Peek tarkistaa tunnin välein, ja 6 tunnin välein seitsemän päivän jälkeen ilman uutisia tilassa "Label created". Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Sen ilmoitukset voivat kattaa jokaisen skannauksen, vain tärkeät vaiheet (toimitus, nouto, tulli, epäonnistuneet yritykset ja palautukset) tai vain toimituspäivän. Se ei voi muuttaa toimitusta puolestasi: käytä DPD:n seurantasivua tai sovellusta.

## Kysymyksiä DPD UK -seurannasta

### Kauanko DPD UK:n toimitus kestää?

Se riippuu kaupan valitsemasta palvelusta. DPD Next Day tähtää seuraavaan arkipäivään; Kanaalisaaret, Mansaari ja Scillynsaaret vievät vakiona kaksi päivää.

### Miten seuraan DPD UK -kuljettajaani reaaliajassa?

Toimituspäivänä DPD:n Predict-tekstiviesti tai -sähköposti lähettää tunnin aikaikkunasi, kuljettajan nimen, vuoronumerosi jonossa ja reaaliaikaisen kartan, joka tarkentaa arvion 15 minuutin aikaikkunaksi.

### Kuinka kauan DPD säilyttää pakettia Pickup-pisteessä tai varikolla?

DPD UK ei julkaise kiinteää säilytysaikaa Pickup-pisteille: seurantasivu näyttää päivän, johon mennessä paketti on noudettava. Jos DPD ei pysty toimittamaan pakettia, se voi palauttaa sen lähettäjälle aikaisintaan 5 kalenteripäivän kuluttua.

### Mikä on DPD UK:n asiakaspalvelun puhelinnumero?

Soita numeroon 0121 275 0500 (maanantaista perjantaihin 8:00–18:30, lauantaina 8:00–16:00, sunnuntaina 9:00–15:00, pois lukien pyhäpäivät), käytä DPD:n yhteystietosivun 24/7-chattia viitenumerollasi ja postinumerollasi, tai soita DPD-sovelluksesta päästäksesi jonon kärkeen.

### Kuuluuko DPD Royal Mailiin?

Ei. DPD UK:ta ylläpitää DPDgroup UK Ltd, ja se kuuluu Geopostille, joka on osa ranskalaista [La Poste](carrier:la-poste) -konsernia.

:::sources
- [DPD UK: Help](https://www.dpd.co.uk/content/how-can-we-help/index.jsp) – pakettinumero, saapumisilmoituskortti, tunnin aikaikkuna, naapuri, turvallinen paikka, Pickup-pisteet, henkilötodistus, epäonnistunut toimitus, minne kuljettaja jätti kortin, osoitteenmuutos, yritys (luettu 8. marraskuuta 2026)
- [DPD UK: Contact Us](https://www.dpd.co.uk/content/how-can-we-help/contact.jsp) – puhelin, aukioloajat ja arvioitu jonotusaika, chat, sovelluksen chat ja sovelluspuhelut jonon kärkeen (luettu 14. marraskuuta 2026)
- [DPD UK: Predict & Follow My Parcel](https://www.dpd.co.uk/content/products_services/predict_fmp.jsp) – tunnin aikaikkuna, 15 minuutin aikaikkuna, kuljettajan nimi, toimitusvaihtoehdot, korotukset ennen 10:30 tai 12:00, iltapäivä, lauantai tai sunnuntai (luettu 14. marraskuuta 2026)
- [DPD UK: Follow My Parcel](https://track.dpd.co.uk/) – seurantakentät, viimeinen noutopäivä, viivästykset, tuontimaksut, tilasanamuodot
- [DPD UK: Cyber Security, phishing and smishing](https://www.dpd.co.uk/content/about_dpd/phishing.jsp) – tekstiviestien lähettäjänimet, huijausvaroitus, 7726, päivitykset WhatsAppilla tai tekstiviestillä, linkkien sivustot, report@phishing.gov.uk (luettu 3. joulukuuta 2026)
- [DPD UK: DPD Pickup](https://www.dpd.co.uk/content/products_services/dpd_pickup.jsp) – ohjaus matkan aikana Pickup-pisteeseen
- [DPD UK: The DPD app](https://www.dpd.co.uk/dpdapp/) – sovelluksen toimitusvaihtoehdot, pakettiautomaatti
- [DPD UK: App FAQs](https://www.dpd.co.uk/lp/app/index.html) – DPD UK- ja DPD Local -paketit, puhelu ja chat sovelluksessa
- [DPD UK: Standard Terms & Conditions of Carriage](https://www.dpd.co.uk/pdf/dpd-stcc.pdf) – asiakas ja vastaanottaja, naapuri, arviot, reklamaatioajat (luettu 8. marraskuuta 2026)
- [DPD UK: Complaints Charter](https://www.dpd.co.uk/pdf/dpd-complaints-charter.pdf) – valitusten käsittelyajat, chatin aukioloajat, postiosoite
- [DPD UK: Return, Disposal and Destruction of Goods Policy](https://www.dpd.co.uk/return-disposal-of-goods-policy.jsp) – palautus 5 kalenteripäivän jälkeen (luettu 8. marraskuuta 2026)
- [DPD UK: UK Delivery Services](https://www.dpd.co.uk/content/products_services/uk_delivery_services.jsp) – Next Day, 10:30 ja 12:00, saarten toimitusajat
- [DPD UK: Service Disruption](https://www.dpd.co.uk/content/products_services/uk_issues.jsp) – postinumerotarkistus häiriöalueille
- [GOV.UK: Tax and customs for goods sent from abroad](https://www.gov.uk/goods-sent-from-abroad/tax-and-duty) – lasku kuljetusyhtiöltä, säilytys noin 3 viikkoa (luettu 8. marraskuuta 2026)
- [Geopost: About us](https://www.geopost.com/en/about-us/) – osa La Poste Groupea
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mitä Peek lukee: 1550- tai 1597-alkuiset numerot, tunnistus, tilasanamuodot ja niiden vaiheet, ilmoitukset, kaupan nimi (luettu 8. marraskuuta 2026)
:::
